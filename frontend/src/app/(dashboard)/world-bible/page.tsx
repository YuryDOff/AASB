'use client';

import { useState, useEffect } from 'react';
import { EditorWorkspace } from '@/components/editor/EditorWorkspace';
import { EditorTabConfig, EditorStatistics } from '@/components/editor/types';
import { worldBibleApi, WorldBible } from '@/services/api';

export default function WorldBiblePage() {
  const projectId = '00000000-0000-0000-0000-000000000000';
  const [worldBibleId, setWorldBibleId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const tabsConfig: EditorTabConfig[] = [
    { label: 'История Мира', value: 'history', field: 'history' },
    { label: 'Правила Мира', value: 'rules', field: 'rules' },
    { label: 'Ограничения', value: 'limitations', field: 'limitations' },
    { label: 'Темы', value: 'themes', field: 'themes' },
  ];

  const countWords = (text: string): number => {
    if (!text) return 0;
    // Удаляем HTML теги и считаем слова
    const textWithoutHtml = text.replace(/<[^>]*>/g, ' ');
    const words = textWithoutHtml.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  };

  const getStatistics = (currentText: string, allData?: Record<string, string>): EditorStatistics => {
    const fragmentWords = countWords(currentText);
    
    // Подсчитываем общее количество слов во всех разделах WorldBible
    let totalWords = 0;
    if (allData) {
      Object.values(allData).forEach(text => {
        totalWords += countWords(text || '');
      });
    }

    return {
      totalWords,
      fragmentWords,
    };
  };

  const handleLoad = async (): Promise<Record<string, string>> => {
    const data = await worldBibleApi.get(projectId);
    // Сохраняем worldBible.id для использования в entityId
    if (!worldBibleId) {
      setWorldBibleId(data.id);
    }
    setIsLoading(false);
    return {
      history: data.history || '',
      rules: data.rules || '',
      limitations: data.limitations || '',
      themes: data.themes || '',
    };
  };

  const handleSave = async (data: Record<string, string>): Promise<void> => {
    await worldBibleApi.save(projectId, {
      history: data.history || '',
      rules: data.rules || '',
      limitations: data.limitations || '',
      themes: data.themes || '',
    });
  };

  // Загружаем WorldBible при монтировании для получения ID
  useEffect(() => {
    const loadWorldBible = async () => {
      try {
        const data = await worldBibleApi.get(projectId);
        setWorldBibleId(data.id);
        setIsLoading(false);
      } catch (error) {
        console.error('Error loading world bible:', error);
        setIsLoading(false);
      }
    };
    loadWorldBible();
  }, [projectId]);

  if (isLoading || !worldBibleId) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Загрузка...</div>
        </div>
      </div>
    );
  }

  return (
    <EditorWorkspace
      entityType="world-bible"
      entityId={worldBibleId}
      entityTitle="Библия Мира"
      tabsConfig={tabsConfig}
      onLoad={handleLoad}
      onSave={handleSave}
      getStatistics={getStatistics}
    />
  );
}
