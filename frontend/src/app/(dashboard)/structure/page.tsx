'use client';

import { useState, useEffect } from 'react';
import { StructureEditor } from '@/components/structure/StructureEditor';
import { EditorWorkspace } from '@/components/editor/EditorWorkspace';
import { EditorTabConfig, EditorStatistics } from '@/components/editor/types';
import { structureApi, Structure, Act, Chapter, Scene } from '@/services/api';
import { Button } from '@/components/ui/button';

type SelectedEntity = 
  | { type: 'act'; data: Act }
  | { type: 'chapter'; data: Chapter }
  | { type: 'scene'; data: Scene }
  | null;

export default function StructurePage() {
  const projectId = '00000000-0000-0000-0000-000000000000';
  const [structure, setStructure] = useState<Structure | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEntity, setSelectedEntity] = useState<SelectedEntity>(null);

  useEffect(() => {
    loadStructure();
  }, [projectId]);

  const loadStructure = async () => {
    try {
      setIsLoading(true);
      const data = await structureApi.getByProject(projectId);
      setStructure(data);
    } catch (error) {
      console.error('Error loading structure:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateAct = async () => {
    const title = prompt('Введите название акта:');
    if (!title) return;

    const dramaticFunction = prompt('Введите драматическую функцию акта:');
    if (!dramaticFunction) return;

    try {
      await structureApi.createAct(projectId, { title, dramaticFunction });
      await loadStructure();
    } catch (error: any) {
      console.error('Error creating act:', error);
      alert(error.response?.data?.message || 'Ошибка при создании акта');
    }
  };

  const handleCreateChapter = async (actId: string) => {
    const title = prompt('Введите название главы:');
    if (!title) return;

    try {
      await structureApi.createChapter(actId, { title });
      await loadStructure();
    } catch (error: any) {
      console.error('Error creating chapter:', error);
      alert(error.response?.data?.message || 'Ошибка при создании главы');
    }
  };

  const handleCreateScene = async (chapterId: string) => {
    const goal = prompt('Введите цель сцены:');
    if (!goal) return;

    const conflict = prompt('Введите конфликт сцены:');
    if (!conflict) return;

    const outcome = prompt('Введите исход сцены:');
    if (!outcome) return;

    try {
      await structureApi.createScene(chapterId, { goal, conflict, outcome });
      await loadStructure();
    } catch (error: any) {
      console.error('Error creating scene:', error);
      alert(error.response?.data?.message || 'Ошибка при создании сцены');
    }
  };

  const handleSelectAct = (act: Act) => {
    setSelectedEntity({ type: 'act', data: act });
  };

  const handleSelectChapter = (chapter: Chapter) => {
    setSelectedEntity({ type: 'chapter', data: chapter });
  };

  const handleSelectScene = (scene: Scene) => {
    setSelectedEntity({ type: 'scene', data: scene });
  };

  const handleBack = () => {
    setSelectedEntity(null);
  };

  if (isLoading || !structure) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Загрузка структуры...</div>
        </div>
      </div>
    );
  }

  // Если выбран элемент для редактирования, показываем EditorWorkspace
  if (selectedEntity) {
    if (selectedEntity.type === 'act') {
      const act = selectedEntity.data;
      const tabsConfig: EditorTabConfig[] = [
        { label: 'Название', value: 'title', field: 'title', fieldType: 'text' },
        { label: 'Драматическая функция', value: 'dramaticFunction', field: 'dramaticFunction' },
      ];

      return (
        <div className="min-h-screen bg-gray-50">
          <div className="bg-white border-b p-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div>
                <Button variant="ghost" onClick={handleBack}>
                  ← Назад к структуре
                </Button>
                <h1 className="text-2xl font-bold mt-2">Редактирование акта: {act.title}</h1>
              </div>
            </div>
          </div>
          <EditorWorkspace
            entityType="act"
            entityId={act.id}
            entityTitle={act.title}
            tabsConfig={tabsConfig}
            onLoad={async () => ({
              title: act.title,
              dramaticFunction: act.dramaticFunction,
            })}
            onSave={async (data) => {
              await structureApi.updateAct(act.id, {
                title: data.title,
                dramaticFunction: data.dramaticFunction,
              });
              await loadStructure();
            }}
            getStatistics={(currentText) => ({
              totalWords: 0,
              fragmentWords: currentText.split(/\s+/).filter(Boolean).length,
            })}
          />
        </div>
      );
    }

    if (selectedEntity.type === 'chapter') {
      const chapter = selectedEntity.data;
      const tabsConfig: EditorTabConfig[] = [
        { label: 'Название', value: 'title', field: 'title', fieldType: 'text' },
      ];

      return (
        <div className="min-h-screen bg-gray-50">
          <div className="bg-white border-b p-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div>
                <Button variant="ghost" onClick={handleBack}>
                  ← Назад к структуре
                </Button>
                <h1 className="text-2xl font-bold mt-2">Редактирование главы: {chapter.title}</h1>
              </div>
            </div>
          </div>
          <EditorWorkspace
            entityType="chapter"
            entityId={chapter.id}
            entityTitle={chapter.title}
            tabsConfig={tabsConfig}
            onLoad={async () => ({
              title: chapter.title,
            })}
            onSave={async (data) => {
              await structureApi.updateChapter(chapter.id, {
                title: data.title,
              });
              await loadStructure();
            }}
            getStatistics={(currentText) => ({
              totalWords: 0,
              fragmentWords: currentText.split(/\s+/).filter(Boolean).length,
            })}
          />
        </div>
      );
    }

    if (selectedEntity.type === 'scene') {
      const scene = selectedEntity.data;
      const tabsConfig: EditorTabConfig[] = [
        { label: 'Цель', value: 'goal', field: 'goal' },
        { label: 'Конфликт', value: 'conflict', field: 'conflict' },
        { label: 'Исход', value: 'outcome', field: 'outcome' },
      ];

      return (
        <div className="min-h-screen bg-gray-50">
          <div className="bg-white border-b p-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <div>
                <Button variant="ghost" onClick={handleBack}>
                  ← Назад к структуре
                </Button>
                <h1 className="text-2xl font-bold mt-2">Редактирование сцены</h1>
              </div>
            </div>
          </div>
          <EditorWorkspace
            entityType="scene"
            entityId={scene.id}
            entityTitle="Сцена"
            tabsConfig={tabsConfig}
            onLoad={async () => ({
              goal: scene.goal,
              conflict: scene.conflict,
              outcome: scene.outcome,
            })}
            onSave={async (data) => {
              await structureApi.updateScene(scene.id, {
                goal: data.goal,
                conflict: data.conflict,
                outcome: data.outcome,
              });
              await loadStructure();
            }}
            getStatistics={(currentText, allData) => {
              const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;
              const fragmentWords = countWords(currentText);
              let totalWords = 0;
              if (allData) {
                Object.values(allData).forEach(text => {
                  totalWords += countWords(text || '');
                });
              }
              return { totalWords, fragmentWords };
            }}
          />
        </div>
      );
    }
  }

  // Показываем StructureEditor
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <StructureEditor
          structure={structure}
          onSelectAct={handleSelectAct}
          onSelectChapter={handleSelectChapter}
          onSelectScene={handleSelectScene}
          onCreateAct={handleCreateAct}
          onCreateChapter={handleCreateChapter}
          onCreateScene={handleCreateScene}
        />
      </div>
    </div>
  );
}
