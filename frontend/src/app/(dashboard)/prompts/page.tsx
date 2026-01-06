'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { promptApi, PromptTemplate } from '@/services/api';

export default function PromptsPage() {
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [editedSystemPrompt, setEditedSystemPrompt] = useState('');
  const [editedUserPrompt, setEditedUserPrompt] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setIsLoading(true);
      const data = await promptApi.getTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
      setMessage({ type: 'error', text: 'Ошибка при загрузке шаблонов' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTemplate = (template: PromptTemplate) => {
    setSelectedTemplate(template);
    setEditedSystemPrompt(template.systemPrompt);
    setEditedUserPrompt(template.userPromptTemplate);
    setMessage(null);
  };

  const handleSave = async () => {
    if (!selectedTemplate) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const newVersion = await promptApi.updateTemplate(
        selectedTemplate.id,
        editedSystemPrompt,
        editedUserPrompt
      );
      
      setMessage({ 
        type: 'success', 
        text: `Промпт обновлён! Новая версия: ${newVersion.version}` 
      });
      await fetchTemplates();
      setSelectedTemplate(newVersion);
    } catch (error: any) {
      console.error('Error saving template:', error);
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.error || 'Ошибка при сохранении промпта' 
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getTemplatesByType = (type: string) => {
    return templates.filter(t => t.entityType === type);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Загрузка...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto p-6">
        <h1 className="text-3xl font-bold mb-6">Writing assistants</h1>

        <div className="grid grid-cols-3 gap-6">
          {/* Список шаблонов */}
          <div className="col-span-1">
            <h2 className="text-xl font-semibold mb-4">Шаблоны промптов</h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-sm text-gray-600 mb-2">Сцены</h3>
                <div className="space-y-2">
                  {getTemplatesByType('scene').map(template => (
                    <button
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className={`w-full p-3 text-left border rounded hover:bg-gray-50 ${
                        selectedTemplate?.id === template.id ? 'border-blue-500 bg-blue-50' : ''
                      }`}
                    >
                      <div className="font-semibold">{template.name}</div>
                      <div className="text-xs text-gray-500">v{template.version}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-gray-600 mb-2">Персонажи</h3>
                <div className="space-y-2">
                  {getTemplatesByType('character').map(template => (
                    <button
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className={`w-full p-3 text-left border rounded hover:bg-gray-50 ${
                        selectedTemplate?.id === template.id ? 'border-blue-500 bg-blue-50' : ''
                      }`}
                    >
                      <div className="font-semibold">{template.name}</div>
                      <div className="text-xs text-gray-500">v{template.version}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-sm text-gray-600 mb-2">Библия мира</h3>
                <div className="space-y-2">
                  {getTemplatesByType('world-bible').map(template => (
                    <button
                      key={template.id}
                      onClick={() => handleSelectTemplate(template)}
                      className={`w-full p-3 text-left border rounded hover:bg-gray-50 ${
                        selectedTemplate?.id === template.id ? 'border-blue-500 bg-blue-50' : ''
                      }`}
                    >
                      <div className="font-semibold">{template.name}</div>
                      <div className="text-xs text-gray-500">v{template.version}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Редактор */}
          <div className="col-span-2">
            {selectedTemplate ? (
              <>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">
                    Редактирование: {selectedTemplate.name}
                  </h2>
                  <div className="text-sm text-gray-500">
                    Версия {selectedTemplate.version} • {selectedTemplate.entityType}
                  </div>
                </div>

                {message && (
                  <div className={`mb-4 p-3 rounded ${
                    message.type === 'success' 
                      ? 'bg-green-50 text-green-800 border border-green-200' 
                      : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {message.text}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      System Prompt
                    </label>
                    <textarea
                      className="w-full p-3 border rounded min-h-[150px] font-mono text-sm"
                      value={editedSystemPrompt}
                      onChange={(e) => setEditedSystemPrompt(e.target.value)}
                      placeholder="Системный промпт для LLM..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Инструкции для LLM о том, какую роль он играет
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      User Prompt Template
                    </label>
                    <textarea
                      className="w-full p-3 border rounded min-h-[300px] font-mono text-sm"
                      value={editedUserPrompt}
                      onChange={(e) => setEditedUserPrompt(e.target.value)}
                      placeholder="Шаблон пользовательского промпта..."
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Используйте переменные вида {'{{variableName}}'} для подстановки значений
                    </p>
                    {selectedTemplate.variables && selectedTemplate.variables.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs font-semibold text-gray-600">Доступные переменные:</p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {selectedTemplate.variables.map(variable => (
                            <span key={variable} className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {'{{'}{variable}{'}}'}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <Button 
                    onClick={handleSave}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Сохранение...' : 'Сохранить новую версию'}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-gray-500">
                Выберите шаблон для редактирования
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
