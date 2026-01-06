import { ChatOpenAI } from '@langchain/openai';
import { ChatPromptTemplate, MessagesPlaceholder } from '@langchain/core/prompts';
import { BaseMessage, HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export class LangchainService {
  private chatModel: ChatOpenAI;
  private defaultMaxTokenLimit: number = 2000;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY не установлен');
    }

    this.chatModel = new ChatOpenAI({
      modelName: 'gpt-4-turbo-preview',
      temperature: 0.7,
      openAIApiKey: apiKey,
    });
  }

  /**
   * Создает пустую историю сообщений для диалога
   */
  createMemory(): BaseMessage[] {
    return [];
  }

  /**
   * Загружает историю диалога из массива сообщений
   */
  loadHistoryIntoMemory(
    memory: BaseMessage[],
    messages: ConversationMessage[]
  ): void {
    memory.length = 0; // Очищаем память
    for (const msg of messages) {
      if (msg.role === 'user') {
        memory.push(new HumanMessage(msg.content));
      } else if (msg.role === 'assistant') {
        memory.push(new AIMessage(msg.content));
      } else if (msg.role === 'system') {
        // System messages обычно не добавляются в историю, а используются в промпте
      }
    }
  }

  /**
   * Преобразует сообщения из БД в формат Langchain BaseMessage
   */
  convertToLangchainMessages(messages: ConversationMessage[]): BaseMessage[] {
    return messages.map(msg => {
      if (msg.role === 'user') {
        return new HumanMessage(msg.content);
      } else if (msg.role === 'assistant') {
        return new AIMessage(msg.content);
      } else {
        return new SystemMessage(msg.content);
      }
    });
  }

  /**
   * Преобразует BaseMessage в формат для сохранения в БД
   */
  convertFromLangchainMessages(messages: BaseMessage[]): ConversationMessage[] {
    return messages.map(msg => {
      if (msg instanceof HumanMessage) {
        return { role: 'user', content: msg.content as string };
      } else if (msg instanceof AIMessage) {
        return { role: 'assistant', content: msg.content as string };
      } else if (msg instanceof SystemMessage) {
        return { role: 'system', content: msg.content as string };
      }
      // Fallback
      return { role: 'user', content: String(msg.content) };
    });
  }

  /**
   * Создает ChatPromptTemplate с системным промптом и поддержкой истории
   */
  createChatPromptTemplate(systemPrompt: string): ChatPromptTemplate {
    return ChatPromptTemplate.fromMessages([
      ['system', systemPrompt],
      new MessagesPlaceholder('history'),
      ['human', '{input}'],
    ]);
  }

  /**
   * Отправляет сообщение через Langchain с использованием памяти
   */
  async chatWithMemory(
    memory: BaseMessage[],
    userMessage: string,
    systemPrompt: string
  ): Promise<string> {
    const prompt = this.createChatPromptTemplate(systemPrompt);
    const chain = prompt.pipe(this.chatModel);
    
    const response = await chain.invoke({
      input: userMessage,
      history: memory,
    });

    // Сохраняем сообщения в память
    memory.push(new HumanMessage(userMessage));
    memory.push(new AIMessage(response.content as string));

    return response.content as string;
  }

  /**
   * Получает модель для использования в других сервисах
   */
  getChatModel(): ChatOpenAI {
    return this.chatModel;
  }
}
