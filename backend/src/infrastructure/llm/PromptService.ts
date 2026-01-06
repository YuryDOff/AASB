import { PrismaClient } from '@prisma/client';

export interface PromptVariables {
  [key: string]: string | number | boolean | null;
}

export class PromptService {
  constructor(private prisma: PrismaClient) {}

  async getPromptTemplate(
    entityType: 'scene' | 'character' | 'world-bible'
  ): Promise<{ systemPrompt: string; userPromptTemplate: string }> {
    const template = await this.prisma.promptTemplate.findFirst({
      where: {
        entityType,
        isActive: true
      },
      orderBy: {
        version: 'desc'
      }
    });

    if (!template) {
      return this.getDefaultPrompts(entityType);
    }

    return {
      systemPrompt: template.systemPrompt,
      userPromptTemplate: template.userPromptTemplate
    };
  }

  async getAllTemplates() {
    return await this.prisma.promptTemplate.findMany({
      where: { isActive: true },
      orderBy: [
        { entityType: 'asc' },
        { version: 'desc' }
      ]
    });
  }

  async getTemplateById(id: string) {
    return await this.prisma.promptTemplate.findUnique({
      where: { id }
    });
  }

  async getTemplatesByType(entityType: string) {
    return await this.prisma.promptTemplate.findMany({
      where: {
        entityType,
        isActive: true
      },
      orderBy: { version: 'desc' }
    });
  }

  async createPromptTemplate(
    name: string,
    entityType: 'scene' | 'character' | 'world-bible',
    systemPrompt: string,
    userPromptTemplate: string,
    variables: string[] = []
  ) {
    // Деактивируем старые версии
    await this.prisma.promptTemplate.updateMany({
      where: {
        name,
        isActive: true
      },
      data: {
        isActive: false
      }
    });

    return await this.prisma.promptTemplate.create({
      data: {
        name,
        entityType,
        systemPrompt,
        userPromptTemplate,
        variables: variables,
        isActive: true,
        version: 1
      }
    });
  }

  async updatePromptTemplate(
    id: string,
    systemPrompt?: string,
    userPromptTemplate?: string
  ) {
    const current = await this.prisma.promptTemplate.findUnique({
      where: { id }
    });

    if (!current) throw new Error('Template not found');

    // Деактивируем текущую версию
    await this.prisma.promptTemplate.update({
      where: { id },
      data: { isActive: false }
    });

    // Создаём новую версию (immutable)
    return await this.prisma.promptTemplate.create({
      data: {
        name: current.name,
        entityType: current.entityType,
        systemPrompt: systemPrompt || current.systemPrompt,
        userPromptTemplate: userPromptTemplate || current.userPromptTemplate,
        variables: current.variables as any,
        version: current.version + 1,
        isActive: true
      }
    });
  }

  async renderPrompt(
    template: string,
    variables: PromptVariables
  ): Promise<string> {
    let rendered = template;
    
    // Замена переменных вида {{variableName}}
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      rendered = rendered.replace(regex, String(value || ''));
    }

    return rendered;
  }

  private getDefaultPrompts(
    entityType: 'scene' | 'character' | 'world-bible'
  ): { systemPrompt: string; userPromptTemplate: string } {
    const defaults = {
      'world-bible': {
        systemPrompt: `Ты профессиональный писатель-ассистент. 
Твоя задача - создавать детальные библии мира для романов.
Всегда создавай структурированный контент, который можно редактировать автором.
Пиши на русском языке.`,
        userPromptTemplate: `Создай библию мира для романа на основе следующего описания:

{{projectDescription}}

Создай библию мира, включающую:
1. История (history) - краткая история мира
2. Правила (rules) - основные правила и законы мира
3. Ограничения (limitations) - что невозможно в этом мире
4. Темы (themes) - основные темы произведения

Ответ предоставь в формате JSON:
{
  "history": "...",
  "rules": "...",
  "limitations": "...",
  "themes": "..."
}`
      },
      'character': {
        systemPrompt: `Ты профессиональный писатель-ассистент. Создавай детальные профили персонажей для романа.`,
        userPromptTemplate: `Создай детальный профиль персонажа для романа:

Имя: {{characterName}}
Роль: {{characterRole}}

{{worldBibleContext}}

Создай профиль, включающий:
1. Внешняя цель (external goal) - что персонаж хочет достичь
2. Внутреннее желание (internal desire) - что персонаж действительно хочет
3. Страх (fear) - чего персонаж боится
4. Ложное убеждение (false belief) - неправильное представление о мире

Ответ предоставь в формате JSON:
{
  "externalGoal": "...",
  "internalDesire": "...",
  "fear": "...",
  "falseBelief": "..."
}`
      },
      'scene': {
        systemPrompt: `Ты профессиональный писатель-ассистент. 
Твоя задача - создавать черновые версии сцен для романа, 
следуя методологии Snowflake Method и Three-Act Structure.
Всегда создавай текст, который можно редактировать автором.
Пиши на русском языке, если не указано иное.`,
        userPromptTemplate: `Создай черновой текст сцены для романа на основе следующего контекста:

Правила мира: {{worldBibleRules}}

Персонажи в сцене:
{{characters}}

Предыдущие сцены:
{{previousScenes}}

Цель сцены: {{sceneGoal}}
Конфликт: {{sceneConflict}}
Ожидаемый исход: {{sceneOutcome}}

Создай черновой текст сцены (500-1000 слов), следуя методологии:
- Показывай, не рассказывай (show, don't tell)
- Фокус на цели персонажа
- Конфликт должен быть ясным и напряжённым
- Исход должен продвигать сюжет
- Используй диалоги для раскрытия характеров
- Следуй правилам мира, если они указаны`
      }
    };

    return defaults[entityType];
  }
}
