'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { characterApi, Character } from '@/services/api';
import { Button } from '@/components/ui/button';
import { clsx } from 'clsx';

interface CharactersListProps {
  projectId: string;
}

export function CharactersList({ projectId }: CharactersListProps) {
  const router = useRouter();
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCharacters();
  }, [projectId]);

  const loadCharacters = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await characterApi.getByProject(projectId);
      setCharacters(data);
    } catch (err: any) {
      console.error('Error loading characters:', err);
      setError(err.response?.data?.message || 'Ошибка при загрузке персонажей');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCharacter = async () => {
    try {
      const name = prompt('Введите имя персонажа:');
      if (!name) return;

      const role = confirm('Главный персонаж? (OK - главный, Отмена - второстепенный)')
        ? 'main'
        : 'secondary';

      const newCharacter = await characterApi.create(projectId, { name, role });
      router.push(`/characters/${newCharacter.id}`);
    } catch (err: any) {
      console.error('Error creating character:', err);
      alert(err.response?.data?.message || 'Ошибка при создании персонажа');
    }
  };

  const handleCharacterClick = (characterId: string) => {
    router.push(`/characters/${characterId}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center">Загрузка персонажей...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center text-red-600">Ошибка: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Герои</h1>
          <Button onClick={handleCreateCharacter}>
            Создать персонажа
          </Button>
        </div>

        {characters.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">Нет персонажей</p>
            <Button onClick={handleCreateCharacter}>
              Создать первого персонажа
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {characters.map((character) => (
              <button
                key={character.id}
                onClick={() => handleCharacterClick(character.id)}
                className={clsx(
                  'p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow text-left w-full',
                  'border-2 border-transparent hover:border-purple-300 cursor-pointer hover:bg-purple-50'
                )}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold mb-2 text-gray-900">
                      {character.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      {character.role === 'main' ? 'Главный персонаж' : 'Второстепенный персонаж'}
                    </p>
                  </div>
                  <div className="text-2xl">👤</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
