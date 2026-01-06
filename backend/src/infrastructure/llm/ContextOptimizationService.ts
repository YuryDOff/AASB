import { PrismaClient } from '@prisma/client';
import { encoding_for_model } from 'tiktoken';
import { createHash } from 'crypto';
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage } from '@langchain/core/messages';

export interface OptimizedContext {
  worldBibleRules: string;
  characters: string;
  previousScenes: string;
  sceneGoal: string;
  sceneConflict: string;
  sceneOutcome: string;
  totalTokens: number;
}

export class ContextOptimizationService {
  private prisma: PrismaClient;
  private chatModel: ChatOpenAI;
  private encoding: any;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY не установлен');
    }

    this.chatModel = new ChatOpenAI({
      modelName: 'gpt-4-turbo-preview',
      temperature: 0.3, // Низкая температура для суммаризации
      openAIApiKey: apiKey,
    });

    // Инициализация tiktoken для подсчета токенов
    try {
      this.encoding = encoding_for_model('gpt-4-turbo-preview');
    } catch (error) {
      console.warn('Не удалось инициализировать tiktoken, используем приблизительный подсчет');
      this.encoding = null;
    }
  }

  /**
   * Подсчет токенов в тексте
   */
  countTokens(text: string): number {
    if (!text) return 0;
    
    if (this.encoding) {
      return this.encoding.encode(text).length;
    }
    
    // Приблизительный подсчет: ~4 символа = 1 токен
    return Math.ceil(text.length / 4);
  }

  /**
   * Создает хеш текста для кэширования
   */
  private createHash(text: string): string {
    return createHash('sha256').update(text).digest('hex');
  }

  /**
   * Суммаризирует длинный текст через LLM с кэшированием
   */
  async summarizeText(text: string, maxTokens: number): Promise<string> {
    if (!text || text.trim().length === 0) return '';
    
    const currentTokens = this.countTokens(text);
    if (currentTokens <= maxTokens) {
      return text; // Текст уже достаточно короткий
    }

    // Проверяем кэш
    const textHash = this.createHash(text);
    const cached = await this.prisma.textSummary.findUnique({
      where: {
        originalHash_maxTokens: {
          originalHash: textHash,
          maxTokens: maxTokens,
        },
      },
    });

    if (cached) {
      return cached.summary;
    }

    // Суммаризируем через LLM
    const summaryPrompt = `Суммаризируй следующий текст, сохраняя ключевую информацию. 
Цель: сократить до примерно ${maxTokens} токенов, сохранив важные детали.

Текст для суммаризации:
${text}

Суммаризация:`;

    try {
      const response = await this.chatModel.invoke([new HumanMessage(summaryPrompt)]);
      const summary = response.content as string;

      // Сохраняем в кэш
      await this.prisma.textSummary.create({
        data: {
          originalText: text,
          summary: summary,
          originalHash: textHash,
          maxTokens: maxTokens,
        },
      });

      return summary;
    } catch (error) {
      console.error('Ошибка при суммаризации:', error);
      // В случае ошибки возвращаем обрезанный текст
      return this.truncateText(text, maxTokens);
    }
  }

  /**
   * Обрезает текст до указанного количества токенов
   */
  truncateText(text: string, maxTokens: number): string {
    if (!text) return '';
    
    const currentTokens = this.countTokens(text);
    if (currentTokens <= maxTokens) {
      return text;
    }

    // Приблизительно вычисляем, сколько символов нужно оставить
    const ratio = maxTokens / currentTokens;
    const targetLength = Math.floor(text.length * ratio * 0.9); // 0.9 для запаса
    
    return text.substring(0, targetLength) + '...';
  }

  /**
   * Оптимизирует правила мира
   */
  async optimizeWorldBibleRules(rules: string | null, maxTokens: number): Promise<string> {
    if (!rules) return 'Не указаны';
    
    const currentTokens = this.countTokens(rules);
    if (currentTokens <= maxTokens) {
      return rules;
    }

    // Пытаемся суммаризировать
    return await this.summarizeText(rules, maxTokens);
  }

  /**
   * Оптимизирует список персонажей
   */
  async optimizeCharacterList(
    characters: Array<{ name: string; role: string; externalGoal?: string | null; internalDesire?: string | null }>,
    maxTokens: number
  ): Promise<string> {
    if (characters.length === 0) return 'Персонажи не указаны';

    // Формируем краткое описание каждого персонажа
    let formatted = characters
      .map(c => 
        `${c.name} (${c.role}): цель - ${c.externalGoal || 'не указана'}, ` +
        `желание - ${c.internalDesire || 'не указано'}`
      )
      .join('\n');

    const currentTokens = this.countTokens(formatted);
    if (currentTokens <= maxTokens) {
      return formatted;
    }

    // Если слишком длинно, оставляем только последние N персонажей
    const tokensPerCharacter = currentTokens / characters.length;
    const maxCharacters = Math.floor(maxTokens / tokensPerCharacter);
    const limited = characters.slice(-maxCharacters);
    
    formatted = limited
      .map(c => 
        `${c.name} (${c.role}): цель - ${c.externalGoal || 'не указана'}`
      )
      .join('\n');

    // Если все еще слишком длинно, суммаризируем
    const finalTokens = this.countTokens(formatted);
    if (finalTokens > maxTokens) {
      return await this.summarizeText(formatted, maxTokens);
    }

    return formatted;
  }

  /**
   * Оптимизирует список предыдущих сцен
   */
  async optimizePreviousScenes(
    scenes: Array<{ goal: string }>,
    maxTokens: number
  ): Promise<string> {
    if (scenes.length === 0) return 'Это первая сцена';

    // Ограничиваем количество сцен (например, последние 5)
    const maxScenes = 5;
    const limited = scenes.slice(-maxScenes);
    
    let formatted = limited.map(s => `- ${s.goal}`).join('\n');
    
    const currentTokens = this.countTokens(formatted);
    if (currentTokens <= maxTokens) {
      return formatted;
    }

    // Если слишком длинно, суммаризируем
    return await this.summarizeText(formatted, maxTokens);
  }

  /**
   * Приоритизирует и оптимизирует весь контекст сцены
   */
  async prioritizeContext(
    context: {
      worldBible?: { rules: string | null } | null;
      characters: Array<{ name: string; role: string; externalGoal?: string | null; internalDesire?: string | null }>;
      previousScenes: Array<{ goal: string }>;
      scene: { goal: string; conflict: string; outcome: string };
    },
    maxTotalTokens: number
  ): Promise<OptimizedContext> {
    // Распределяем токены по приоритету:
    // 1. Сцена (goal, conflict, outcome) - 20%
    // 2. Правила мира - 30%
    // 3. Персонажи - 30%
    // 4. Предыдущие сцены - 20%

    const sceneTokens = Math.floor(maxTotalTokens * 0.2);
    const worldBibleTokens = Math.floor(maxTotalTokens * 0.3);
    const charactersTokens = Math.floor(maxTotalTokens * 0.3);
    const previousScenesTokens = Math.floor(maxTotalTokens * 0.2);

    const [worldBibleRules, characters, previousScenes] = await Promise.all([
      this.optimizeWorldBibleRules(context.worldBible?.rules || null, worldBibleTokens),
      this.optimizeCharacterList(context.characters, charactersTokens),
      this.optimizePreviousScenes(context.previousScenes, previousScenesTokens),
    ]);

    const sceneGoal = this.truncateText(context.scene.goal, sceneTokens / 3);
    const sceneConflict = this.truncateText(context.scene.conflict, sceneTokens / 3);
    const sceneOutcome = this.truncateText(context.scene.outcome, sceneTokens / 3);

    const totalTokens = 
      this.countTokens(worldBibleRules) +
      this.countTokens(characters) +
      this.countTokens(previousScenes) +
      this.countTokens(sceneGoal) +
      this.countTokens(sceneConflict) +
      this.countTokens(sceneOutcome);

    return {
      worldBibleRules,
      characters,
      previousScenes,
      sceneGoal,
      sceneConflict,
      sceneOutcome,
      totalTokens,
    };
  }
}
