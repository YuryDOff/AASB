'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ChatMessage } from './ChatMessage';
import { chatApi, ConversationMessage, ChatContext } from '@/services/api';

interface ChatPanelProps {
  conversationId: string | null;
  context: ChatContext;
  onTextEdit?: (editedText: string) => void;
  onConversationCreate?: (conversationId: string) => void;
}

export function ChatPanel({
  conversationId,
  context,
  onTextEdit,
  onConversationCreate,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conversationId) {
      loadConversation();
    }
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversation = async () => {
    if (!conversationId) return;

    try {
      const conversation = await chatApi.getConversation(conversationId);
      setMessages(conversation.messages);
    } catch (error) {
      console.error('Error loading conversation:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessageText = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    try {
      let currentConversationId = conversationId;

      // Создаем беседу, если её нет
      if (!currentConversationId) {
        const newConversation = await chatApi.createConversation(
          context.entityType,
          context.entityId
        );
        currentConversationId = newConversation.id;
        if (onConversationCreate) {
          onConversationCreate(currentConversationId);
        }
      }

      // Отправляем сообщение
      const result = await chatApi.sendMessage(
        currentConversationId,
        userMessageText,
        context
      );

      // Обновляем список сообщений
      setMessages(prev => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          conversationId: currentConversationId!,
          role: 'user',
          content: userMessageText,
          context: context as any,
          metadata: {},
          createdAt: new Date().toISOString(),
        },
        result.message,
      ]);
    } catch (error: any) {
      console.error('Error sending message:', error);
      alert(error.response?.data?.message || 'Ошибка при отправке сообщения');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickCommand = async (command: string) => {
    if (!context.currentText) {
      alert('Нет текста для редактирования');
      return;
    }

    setIsLoading(true);
    try {
      const result = await chatApi.editText(
        context.currentText,
        command,
        context
      );

      if (onTextEdit) {
        onTextEdit(result.editedText);
      }
    } catch (error: any) {
      console.error('Error editing text:', error);
      alert(error.response?.data?.message || 'Ошибка при редактировании текста');
    } finally {
      setIsLoading(false);
    }
  };

  const quickCommands = [
    { label: 'Улучшить стиль', command: 'Улучши стиль текста, сделай его более выразительным и литературным' },
    { label: 'Исправить грамматику', command: 'Исправь грамматические и орфографические ошибки' },
    { label: 'Сделать более драматичным', command: 'Сделай текст более драматичным и напряженным' },
    { label: 'Сократить текст', command: 'Сократи текст, сохранив ключевые моменты' },
    { label: 'Расширить описание', command: 'Расширь описания, добавь больше деталей' },
  ];

  if (isCollapsed) {
    return (
      <div className="fixed bottom-4 right-4">
        <Button
          onClick={() => setIsCollapsed(false)}
          className="rounded-full w-14 h-14 shadow-lg"
        >
          💬
        </Button>
      </div>
    );
  }

  const contextButtons = [
    { label: 'Chapter', value: 'chapter' },
    { label: 'Scene', value: 'scene' },
    { label: 'Character', value: 'character' },
    { label: 'WorldBible', value: 'world-bible' },
  ];

  const activeContext = context.entityType;

  return (
    <div className="flex flex-col h-full bg-white border-l border-gray-200">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="font-semibold text-lg">AI Assistant Chat</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsCollapsed(true)}
        >
          ✕
        </Button>
      </div>

      {/* Context Buttons */}
      <div className="p-3 border-b border-gray-200 bg-gray-50">
        <div className="flex gap-2">
          {contextButtons.map((btn) => (
            <Button
              key={btn.value}
              variant={activeContext === btn.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                // Переключение контекста будет реализовано позже
              }}
              className={activeContext === btn.value ? 'bg-purple-600 hover:bg-purple-700' : ''}
            >
              {btn.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>Начните диалог с LLM-ассистентом</p>
            <p className="text-sm mt-2">Задайте вопрос или используйте быстрые команды</p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              role={message.role}
              content={message.content}
              timestamp={message.createdAt}
            />
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg p-3">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Commands */}
      {context.currentText && (
        <div className="p-4 border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-2">Быстрые команды:</p>
          <div className="flex flex-wrap gap-2">
            {quickCommands.map((cmd, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleQuickCommand(cmd.command)}
                disabled={isLoading}
                className="text-xs"
              >
                {cmd.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex gap-2 items-end">
          <div className="flex-1 relative">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask your assistant anything..."
              className="w-full p-3 pr-10 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              rows={2}
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="absolute right-2 bottom-2 p-1 text-gray-400 hover:text-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Отправить (Enter)"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
