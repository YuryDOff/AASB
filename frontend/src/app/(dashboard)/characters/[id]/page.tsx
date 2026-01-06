'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { EditorWorkspace } from '@/components/editor/EditorWorkspace';
import { EditorTabConfig, EditorStatistics } from '@/components/editor/types';
import { characterApi, Character } from '@/services/api';
import { CharacterArcEditor } from '@/components/character/CharacterArcEditor';
import { Button } from '@/components/ui/button';

export default function CharacterPage() {
  const params = useParams();
  const characterId = params.id as string;
  const [character, setCharacter] = useState<Character | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'main' | 'secondary'>('main');
  const [activeTab, setActiveTab] = useState<string>('externalGoal');

  useEffect(() => {
    loadCharacter();
  }, [characterId]);

  const loadCharacter = async () => {
    try {
      setIsLoading(true);
      const data = await characterApi.get(characterId);
      setCharacter(data);
      setName(data.name);
      setRole(data.role);
    } catch (error) {
      console.error('Error loading character:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveNameAndRole = async () => {
    if (!character) return;
    try {
      await characterApi.update(characterId, { name, role });
      await loadCharacter();
      alert('Имя и роль сохранены');
    } catch (error: any) {
      console.error('Error saving character:', error);
      alert(error.response?.data?.message || 'Ошибка при сохранении');
    }
  };

  const tabsConfig: EditorTabConfig[] = [
    { label: 'Внешняя цель', value: 'externalGoal', field: 'externalGoal' },
    { label: 'Внутреннее желание', value: 'internalDesire', field: 'internalDesire' },
    { label: 'Страх', value: 'fear', field: 'fear' },
    { label: 'Ложное убеждение', value: 'falseBelief', field: 'falseBelief' },
    { label: 'Арка', value: 'arc', field: 'arc', fieldType: 'custom' },
  ];

  const countWords = (text: string): number => {
    if (!text) return 0;
    const textWithoutHtml = text.replace(/<[^>]*>/g, ' ');
    const words = textWithoutHtml.trim().split(/\s+/).filter(word => word.length > 0);
    return words.length;
  };

  const getStatistics = (currentText: string, allData?: Record<string, string>): EditorStatistics => {
    const fragmentWords = countWords(currentText);
    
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
    if (!character) {
      await loadCharacter();
    }
    return {
      externalGoal: character?.externalGoal || '',
      internalDesire: character?.internalDesire || '',
      fear: character?.fear || '',
      falseBelief: character?.falseBelief || '',
      arc: '', // Арка редактируется отдельно
    };
  };

  const handleSave = async (data: Record<string, string>): Promise<void> => {
    if (!character) return;
    await characterApi.update(characterId, {
      externalGoal: data.externalGoal || null,
      internalDesire: data.internalDesire || null,
      fear: data.fear || null,
      falseBelief: data.falseBelief || null,
    });
  };

  if (isLoading || !character) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Загрузка...</div>
        </div>
      </div>
    );
  }

  // Для вкладки "Арка" показываем отдельный компонент
  if (activeTab === 'arc') {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto p-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold mb-4">Арка персонажа: {character.name}</h1>
            <CharacterArcEditor characterId={characterId} onSave={loadCharacter} />
            <div className="mt-4">
              <Button onClick={() => setActiveTab('externalGoal')}>
                Вернуться к редактированию
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold">Редактирование персонажа</h1>
          </div>
          
          {/* Поля Имя и Роль вне EditorWorkspace */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Имя персонажа
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Роль
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'main' | 'secondary')}
                className="w-full p-2 border rounded-md"
              >
                <option value="main">Главный персонаж</option>
                <option value="secondary">Второстепенный персонаж</option>
              </select>
            </div>
          </div>
          <Button onClick={handleSaveNameAndRole} size="sm">
            Сохранить имя и роль
          </Button>
        </div>
      </div>

      <EditorWorkspace
        entityType="character"
        entityId={characterId}
        entityTitle={character.name}
        tabsConfig={tabsConfig.filter(t => t.value !== 'arc')} // Исключаем арку из обычных вкладок
        onLoad={handleLoad}
        onSave={handleSave}
        getStatistics={getStatistics}
      />
    </div>
  );
}
