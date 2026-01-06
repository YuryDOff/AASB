import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function initPrompts() {
  const defaultPrompts = [
    {
      name: 'world-bible-default',
      entityType: 'world-bible',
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
}`,
      variables: ['projectDescription']
    },
    {
      name: 'character-default',
      entityType: 'character',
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
}`,
      variables: ['characterName', 'characterRole', 'worldBibleContext']
    },
    {
      name: 'scene-default',
      entityType: 'scene',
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
- Следуй правилам мира, если они указаны`,
      variables: [
        'worldBibleRules',
        'characters',
        'previousScenes',
        'sceneGoal',
        'sceneConflict',
        'sceneOutcome'
      ]
    }
  ];

  for (const prompt of defaultPrompts) {
    const existing = await prisma.promptTemplate.findUnique({
      where: { name: prompt.name }
    });

    if (!existing) {
      await prisma.promptTemplate.create({
        data: {
          name: prompt.name,
          entityType: prompt.entityType,
          systemPrompt: prompt.systemPrompt,
          userPromptTemplate: prompt.userPromptTemplate,
          variables: prompt.variables,
          isActive: true,
          version: 1
        }
      });
      console.log(`✅ Created prompt template: ${prompt.name}`);
    } else {
      console.log(`ℹ️  Prompt template already exists: ${prompt.name}`);
    }
  }
}

initPrompts()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
