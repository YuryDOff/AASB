import OpenAI from 'openai';
import { PrismaClient } from '@prisma/client';
import { WorldBible } from '../../domain/world-bible/WorldBible';
import { Character } from '../../domain/character/Character';
import { Scene } from '../../domain/scene/Scene';
import { PromptService } from './PromptService';
import { ContextOptimizationService } from './ContextOptimizationService';
import { LangchainService } from './LangchainService';
import { BaseMessage } from '@langchain/core/messages';

export interface SceneContext {
  worldBible: WorldBible | null;
  characters: Character[];
  previousScenes: Scene[];
  scene: {
    goal: string;
    conflict: string;
    outcome: string;
  };
}

export interface GeneratedScene {
  text: string;
  metadata: {
    wordCount: number;
    estimatedReadingTime: number;
  };
}

export interface ChatContext {
  entityType: 'scene' | 'character' | 'world-bible';
  entityId: string;
  currentText?: string;
  worldBible?: { rules: string | null } | null;
  characters?: Character[];
  scene?: { goal: string; conflict: string; outcome: string };
}

export class OpenAIService {
  private client: OpenAI;
  private model: string = 'gpt-4-turbo-preview';
  private promptService: PromptService;
  private contextOptimizer: ContextOptimizationService;
  private langchainService: LangchainService;
  private prisma: PrismaClient;

  constructor(
    promptService: PromptService,
    prisma: PrismaClient
  ) {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error(
        'OPENAI_API_KEY не установлен. ' +
        'Проверьте файл .env в корне backend/ директории.'
      );
    }

    if (!apiKey.startsWith('sk-')) {
      throw new Error(
        'OPENAI_API_KEY имеет неверный формат. ' +
        'Ключ должен начинаться с "sk-"'
      );
    }

    this.client = new OpenAI({ apiKey });
    this.promptService = promptService;
    this.prisma = prisma;
    this.contextOptimizer = new ContextOptimizationService(prisma);
    this.langchainService = new LangchainService();
  }

  async generateScene(context: SceneContext): Promise<GeneratedScene> {
    const { systemPrompt, userPromptTemplate } = 
      await this.promptService.getPromptTemplate('scene');

    // Оптимизируем контекст перед использованием
    const maxContextTokens = 10000; // Лимит для входного контекста
    const optimized = await this.contextOptimizer.prioritizeContext(
      {
        worldBible: context.worldBible,
        characters: context.characters,
        previousScenes: context.previousScenes,
        scene: context.scene,
      },
      maxContextTokens
    );

    const variables = {
      worldBibleRules: optimized.worldBibleRules,
      characters: optimized.characters,
      previousScenes: optimized.previousScenes,
      sceneGoal: optimized.sceneGoal,
      sceneConflict: optimized.sceneConflict,
      sceneOutcome: optimized.sceneOutcome
    };

    const userPrompt = await this.promptService.renderPrompt(
      userPromptTemplate,
      variables
    );

    // Проверяем длину контекста перед отправкой
    const systemTokens = this.contextOptimizer.countTokens(systemPrompt);
    const userTokens = this.contextOptimizer.countTokens(userPrompt);
    const totalTokens = systemTokens + userTokens;

    if (totalTokens > 120000) { // Лимит для gpt-4-turbo-preview
      throw new Error(
        `Контекст слишком длинный: ${totalTokens} токенов. ` +
        `Максимум: 120000 токенов. Попробуйте сократить входные данные.`
      );
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const content = response.choices[0].message.content || '';
    return this.parseSceneResponse(content);
  }

  async generateCharacter(
    name: string,
    role: string,
    worldBible: WorldBible | null | { rules: string | null }
  ): Promise<Partial<Character>> {
    const { systemPrompt, userPromptTemplate } = 
      await this.promptService.getPromptTemplate('character');

    let worldBibleRules: string | null = null;
    if (worldBible) {
      if (worldBible instanceof WorldBible) {
        worldBibleRules = worldBible.rules;
      } else if ('rules' in worldBible) {
        worldBibleRules = worldBible.rules;
      }
    }
    
    // Оптимизируем правила мира, если они слишком длинные
    const optimizedRules = await this.contextOptimizer.optimizeWorldBibleRules(
      worldBibleRules,
      2000 // Максимум 2000 токенов для правил мира
    );
    
    const worldBibleContext = optimizedRules && optimizedRules !== 'Не указаны'
      ? `Правила мира: ${optimizedRules}`
      : '';

    const variables = {
      characterName: name,
      characterRole: role,
      worldBibleContext
    };

    const userPrompt = await this.promptService.renderPrompt(
      userPromptTemplate,
      variables
    );

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.8,
      max_tokens: 1000
    });

    return this.parseCharacterResponse(response.choices[0].message.content || '');
  }

  async generateWorldBible(
    projectDescription: string
  ): Promise<Partial<WorldBible>> {
    const { systemPrompt, userPromptTemplate } = 
      await this.promptService.getPromptTemplate('world-bible');

    const variables = {
      projectDescription
    };

    const userPrompt = await this.promptService.renderPrompt(
      userPromptTemplate,
      variables
    );

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 1500
    });

    return this.parseWorldBibleResponse(response.choices[0].message.content || '');
  }

  private formatCharacters(characters: Character[]): string {
    return characters
      .map(c => 
        `${c.name} (${c.role}): цель - ${c.externalGoal || 'не указана'}, ` +
        `желание - ${c.internalDesire || 'не указано'}`
      )
      .join('\n');
  }

  private formatPreviousScenes(scenes: Scene[]): string {
    if (scenes.length === 0) return 'Это первая сцена';
    return scenes.map(s => `- ${s.goal}`).join('\n');
  }

  private parseSceneResponse(content: string): GeneratedScene {
    const wordCount = content.split(/\s+/).length;
    const estimatedReadingTime = Math.ceil(wordCount / 200);

    return {
      text: content,
      metadata: {
        wordCount,
        estimatedReadingTime
      }
    };
  }

  private parseCharacterResponse(content: string): Partial<Character> {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          externalGoal: parsed.externalGoal || null,
          internalDesire: parsed.internalDesire || null,
          fear: parsed.fear || null,
          falseBelief: parsed.falseBelief || null
        };
      }
    } catch (error) {
      console.error('Error parsing character response:', error);
    }
    return {};
  }

  private parseWorldBibleResponse(content: string): Partial<WorldBible> {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          history: parsed.history || null,
          rules: parsed.rules || null,
          limitations: parsed.limitations || null,
          themes: parsed.themes || null
        };
      }
    } catch (error) {
      console.error('Error parsing world bible response:', error);
    }
    return {};
  }

  /**
   * Чат с историей через Langchain
   */
  async chatWithLangchain(
    memory: BaseMessage[],
    userMessage: string,
    systemPrompt: string
  ): Promise<string> {
    return await this.langchainService.chatWithMemory(
      memory,
      userMessage,
      systemPrompt
    );
  }

  /**
   * Редактирование текста через LLM с контекстом
   */
  async editTextWithLLM(
    text: string,
    instruction: string,
    context: ChatContext
  ): Promise<string> {
    const { systemPrompt } = await this.promptService.getPromptTemplate('scene');
    
    // Формируем контекст для редактирования
    let contextInfo = '';
    
    if (context.worldBible?.rules) {
      const optimizedRules = await this.contextOptimizer.optimizeWorldBibleRules(
        context.worldBible.rules,
        1000
      );
      contextInfo += `Правила мира: ${optimizedRules}\n\n`;
    }
    
    if (context.characters && context.characters.length > 0) {
      const optimizedChars = await this.contextOptimizer.optimizeCharacterList(
        context.characters,
        1000
      );
      contextInfo += `Персонажи: ${optimizedChars}\n\n`;
    }
    
    if (context.scene) {
      contextInfo += `Цель сцены: ${context.scene.goal}\n`;
      contextInfo += `Конфликт: ${context.scene.conflict}\n`;
      contextInfo += `Исход: ${context.scene.outcome}\n\n`;
    }

    const editPrompt = `${systemPrompt}

Контекст:
${contextInfo}

Текущий текст:
${text}

Инструкция по редактированию: ${instruction}

Отредактируй текст согласно инструкции, сохраняя стиль и контекст. Верни только отредактированный текст без дополнительных комментариев.`;

    const response = await this.client.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'user', content: editPrompt }
      ],
      temperature: 0.7,
      max_tokens: 4000
    });

    return response.choices[0].message.content || text;
  }

  /**
   * Получить ContextOptimizationService для использования в других сервисах
   */
  getContextOptimizer(): ContextOptimizationService {
    return this.contextOptimizer;
  }

  /**
   * Получить LangchainService для использования в других сервисах
   */
  getLangchainService(): LangchainService {
    return this.langchainService;
  }
}
