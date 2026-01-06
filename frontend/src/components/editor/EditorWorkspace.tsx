'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { RichTextEditor, RichTextEditorRef } from '@/components/ui/rich-text-editor';
import { FormattingToolbar } from '@/components/ui/formatting-toolbar';
import { StatisticsPanel } from '@/components/ui/statistics-panel';
import { ChatPanel } from '@/components/chat/ChatPanel';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { EditorWorkspaceProps, EditorStatistics } from './types';
import { chatApi, ChatContext } from '@/services/api';
import { clsx } from 'clsx';

export function EditorWorkspace({
  entityType,
  entityId,
  entityTitle,
  tabsConfig,
  initialData,
  onSave,
  onLoad,
  getStatistics,
}: EditorWorkspaceProps) {
  const [data, setData] = useState<Record<string, string>>(initialData || {});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showChat, setShowChat] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [chatContext, setChatContext] = useState<ChatContext | null>(null);
  const [activeTab, setActiveTab] = useState<string>(tabsConfig?.[0]?.value || 'content');
  const [statistics, setStatistics] = useState<EditorStatistics>({ totalWords: 0, fragmentWords: 0 });

  const editorRefs = useRef<Record<string, RichTextEditorRef>>({});
  const formattingToolbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadData();
  }, [entityId]);

  useEffect(() => {
    if (data) {
      const currentText = tabsConfig
        ? data[tabsConfig.find(t => t.value === activeTab)?.field || ''] || ''
        : data.content || '';
      updateStatistics(currentText);
      updateChatContext(currentText);
    }
  }, [data, activeTab, tabsConfig]);

  // Обновляем ref для FormattingToolbar при изменении активной вкладки
  useEffect(() => {
    const currentField = tabsConfig
      ? tabsConfig.find(t => t.value === activeTab)?.field || 'content'
      : 'content';
    const editor = editorRefs.current[currentField]?.getEditor();
    if (editor) {
      formattingToolbarRef.current = editor;
    }
  }, [activeTab, tabsConfig]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isFullscreen]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const loadedData = await onLoad();
      setData(loadedData);

      // Создаем ChatContext
      const firstField = tabsConfig?.[0]?.field || 'content';
      const context: ChatContext = {
        entityType: entityType as 'world-bible' | 'character' | 'scene',
        entityId,
        currentText: loadedData[firstField] || '',
      };
      setChatContext(context);

      // Загружаем последнюю беседу
      try {
        const conversations = await chatApi.getEntityConversations(entityType, entityId);
        if (conversations.length > 0) {
          setConversationId(conversations[0].id);
        }
      } catch (error) {
        // Если бесед нет, это нормально
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(data);
    } catch (error) {
      console.error('Error saving:', error);
      alert('Ошибка при сохранении');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTextChange = (field: string, value: string) => {
    setData(prev => ({ ...prev, [field]: value }));
  };

  const updateStatistics = (currentText: string) => {
    const stats = getStatistics(currentText, data);
    setStatistics(stats);
  };

  const updateChatContext = (currentText: string) => {
    if (chatContext) {
      setChatContext({
        ...chatContext,
        currentText,
      });
    }
  };

  const handleTextEdit = (editedText: string) => {
    const currentField = tabsConfig
      ? tabsConfig.find(t => t.value === activeTab)?.field || 'content'
      : 'content';
    handleTextChange(currentField, editedText);
  };

  const handleConversationCreate = (newConversationId: string) => {
    setConversationId(newConversationId);
  };

  const getCurrentText = (): string => {
    const currentField = tabsConfig
      ? tabsConfig.find(t => t.value === activeTab)?.field || 'content'
      : 'content';
    return data[currentField] || '';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">Загрузка...</div>
      </div>
    );
  }

  const currentText = getCurrentText();
  const currentField = tabsConfig
    ? tabsConfig.find(t => t.value === activeTab)?.field || 'content'
    : 'content';

  return (
    <div className={clsx('min-h-screen bg-gray-50 flex', isFullscreen && 'fixed inset-0 z-50')}>
      {/* Main Content */}
      <div className={clsx('flex-1 flex flex-col transition-all', !isFullscreen && 'mr-96')}>
        {/* Header */}
        {!isFullscreen && (
          <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Editor Workspace</h1>
              <p className="text-gray-600">Editing: {entityTitle}</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsFullscreen(true)}
                title="Полноэкранный режим"
              >
                ⛶
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        )}

        {/* Fullscreen Header */}
        {isFullscreen && (
          <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-semibold">{entityTitle}</h2>
              {tabsConfig && (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="border-0">
                    {tabsConfig.map(tab => (
                      <TabsTrigger key={tab.value} value={tab.value}>
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsFullscreen(false)}
                title="Выйти из полноэкранного режима (Esc)"
              >
                ✕
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? 'Сохранение...' : 'Сохранить'}
              </Button>
            </div>
          </div>
        )}

        {/* Editor Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Statistics Panel */}
          {!isFullscreen && (
            <StatisticsPanel
              totalWords={statistics.totalWords}
              fragmentWords={statistics.fragmentWords}
            />
          )}

          {/* Editor */}
          <div className="flex-1 flex flex-col overflow-hidden bg-white">
            {/* Formatting Toolbar */}
            <FormattingToolbar editorRef={formattingToolbarRef} />

            {/* Tabs and Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {tabsConfig ? (
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                  <TabsList className="mb-4">
                    {tabsConfig.map(tab => (
                      <TabsTrigger key={tab.value} value={tab.value}>
                        {tab.label}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  {tabsConfig.map(tab => (
                    <TabsContent key={tab.value} value={tab.value}>
                      <RichTextEditor
                        ref={(ref) => {
                          if (ref) {
                            editorRefs.current[tab.field] = ref;
                          }
                        }}
                        value={data[tab.field] || ''}
                        onChange={(value) => handleTextChange(tab.field, value)}
                        placeholder={`Введите ${tab.label.toLowerCase()}...`}
                      />
                    </TabsContent>
                  ))}
                </Tabs>
              ) : (
                <RichTextEditor
                  ref={(ref) => {
                    if (ref) {
                      editorRefs.current.content = ref;
                    }
                  }}
                  value={data.content || ''}
                  onChange={(value) => handleTextChange('content', value)}
                  placeholder="Начните вводить текст..."
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Chat Panel */}
      {!isFullscreen && chatContext && (
        <div className="fixed right-0 top-16 h-[calc(100vh-4rem)] w-96 z-10 bg-white border-l border-gray-200 shadow-lg">
          <ChatPanel
            conversationId={conversationId}
            context={chatContext}
            onTextEdit={handleTextEdit}
            onConversationCreate={handleConversationCreate}
          />
        </div>
      )}
    </div>
  );
}
