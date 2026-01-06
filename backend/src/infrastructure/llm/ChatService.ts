import { PrismaClient } from '@prisma/client';
import { BaseMessage } from '@langchain/core/messages';
import { LangchainService, ConversationMessage as LangchainConversationMessage } from './LangchainService';
import { ContextOptimizationService } from './ContextOptimizationService';
import { OpenAIService, ChatContext } from './OpenAIService';
import { Character } from '../../domain/character/Character';

export interface CreateConversationInput {
  entityType: 'scene' | 'character' | 'world-bible';
  entityId: string;
  title?: string;
}

export interface SendMessageInput {
  conversationId: string;
  userMessage: string;
  context: ChatContext;
}

export class ChatService {
  constructor(
    private prisma: PrismaClient,
    private langchainService: LangchainService,
    private contextOptimizer: ContextOptimizationService,
    private openAIService: OpenAIService
  ) {}

  /**
   * Создает новую беседу
   */
  async createConversation(input: CreateConversationInput) {
    return await this.prisma.conversation.create({
      data: {
        entityType: input.entityType,
        entityId: input.entityId,
        title: input.title || null,
      },
    });
  }

  /**
   * Получает беседу с сообщениями
   */
  async getConversation(conversationId: string) {
    return await this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  /**
   * Получает все беседы для сущности
   */
  async getEntityConversations(entityType: string, entityId: string) {
    return await this.prisma.conversation.findMany({
      where: {
        entityType,
        entityId,
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
          take: 1, // Только первое сообщение для предпросмотра
        },
      },
    });
  }

  /**
   * Отправляет сообщение в беседу
   */
  async sendMessage(input: SendMessageInput): Promise<{
    message: any;
    assistantResponse: string;
  }> {
    const conversation = await this.getConversation(input.conversationId);
    if (!conversation) {
      throw new Error('Беседа не найдена');
    }

    // Загружаем историю сообщений
    const historyMessages = conversation.messages.map(msg => ({
      role: msg.role as 'user' | 'assistant' | 'system',
      content: msg.content,
    }));

    // Создаем память Langchain и загружаем историю
    const memory = this.langchainService.createMemory();
    this.langchainService.loadHistoryIntoMemory(memory, historyMessages);

    // Формируем системный промпт с контекстом
    const systemPrompt = await this.buildSystemPrompt(input.context);

    // Отправляем сообщение через Langchain
    const assistantResponse = await this.langchainService.chatWithMemory(
      memory,
      input.userMessage,
      systemPrompt
    );

    // Сохраняем сообщение пользователя
    const userMessage = await this.prisma.conversationMessage.create({
      data: {
        conversationId: input.conversationId,
        role: 'user',
        content: input.userMessage,
        context: input.context as any,
        metadata: {
          tokens: this.contextOptimizer.countTokens(input.userMessage),
        } as any,
      },
    });

    // Сохраняем ответ ассистента
    const assistantMessage = await this.prisma.conversationMessage.create({
      data: {
        conversationId: input.conversationId,
        role: 'assistant',
        content: assistantResponse,
        context: input.context as any,
        metadata: {
          tokens: this.contextOptimizer.countTokens(assistantResponse),
        } as any,
      },
    });

    // Обновляем время обновления беседы
    await this.prisma.conversation.update({
      where: { id: input.conversationId },
      data: { updatedAt: new Date() },
    });

    return {
      message: assistantMessage,
      assistantResponse,
    };
  }

  /**
   * Формирует системный промпт с контекстом
   */
  private async buildSystemPrompt(context: ChatContext): Promise<string> {
    let prompt = 'Ты профессиональный писатель-ассистент. Помогай автору редактировать и улучшать текст романа.\n\n';

    // Добавляем контекст
    if (context.worldBible?.rules) {
      const optimizedRules = await this.contextOptimizer.optimizeWorldBibleRules(
        context.worldBible.rules,
        1500
      );
      prompt += `Правила мира: ${optimizedRules}\n\n`;
    }

    if (context.characters && context.characters.length > 0) {
      const optimizedChars = await this.contextOptimizer.optimizeCharacterList(
        context.characters,
        1500
      );
      prompt += `Персонажи в сцене:\n${optimizedChars}\n\n`;
    }

    if (context.scene) {
      prompt += `Цель сцены: ${context.scene.goal}\n`;
      prompt += `Конфликт: ${context.scene.conflict}\n`;
      prompt += `Ожидаемый исход: ${context.scene.outcome}\n\n`;
    }

    if (context.currentText) {
      const optimizedText = await this.contextOptimizer.summarizeText(
        context.currentText,
        2000
      );
      prompt += `Текущий текст сцены (суммаризированный):\n${optimizedText}\n\n`;
    }

    prompt += 'Отвечай на вопросы автора и помогай редактировать текст. Будь конкретным и полезным.';

    return prompt;
  }

  /**
   * Удаляет беседу
   */
  async deleteConversation(conversationId: string) {
    return await this.prisma.conversation.delete({
      where: { id: conversationId },
    });
  }

  /**
   * Получает историю беседы
   */
  async getConversationHistory(conversationId: string) {
    const conversation = await this.getConversation(conversationId);
    return conversation?.messages || [];
  }
}
