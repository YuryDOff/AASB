'use client';

import { useParams } from 'next/navigation';
import { EditorWorkspace } from '@/components/editor/EditorWorkspace';
import { EditorStatistics } from '@/components/editor/types';

export default function SceneTextEditorPage() {
  const params = useParams();
  const sceneId = params.id as string;

  const countWords = (text: string): number => {
    if (!text) return 0;
    const textWithoutHtml = text.replace(/<[^>]*>/g, ' ');
    const words = textWithoutHtml.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  };

  const getStatistics = (currentText: string, allData?: Record<string, string>): EditorStatistics => {
    const fragmentWords = countWords(currentText);
    // TODO: Подсчитать общее количество слов во всех сценах проекта
    const totalWords = fragmentWords; // Временная заглушка

    return {
      totalWords,
      fragmentWords,
    };
  };

  const handleLoad = async (): Promise<Record<string, string>> => {
    // TODO: Загрузить текст сцены через API
    // Пока используем заглушку
    return {
      content: '',
    };
  };

  const handleSave = async (data: Record<string, string>): Promise<void> => {
    // TODO: Сохранить текст сцены через API
    console.log('Saving scene text:', data);
  };

  return (
    <EditorWorkspace
      entityType="scene"
      entityId={sceneId}
      entityTitle={`Сцена ${sceneId}`}
      tabsConfig={null}
      onLoad={handleLoad}
      onSave={handleSave}
      getStatistics={getStatistics}
    />
  );
}
