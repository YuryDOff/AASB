'use client';

import React, { useState, useEffect } from 'react';
import { characterApi, CharacterArc } from '@/services/api';
import { Button } from '@/components/ui/button';

interface CharacterArcEditorProps {
  characterId: string;
  onSave?: () => void;
}

export function CharacterArcEditor({ characterId, onSave }: CharacterArcEditorProps) {
  const [arc, setArc] = useState<CharacterArc | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    startState: '',
    endState: '',
    turningPoints: '',
  });

  useEffect(() => {
    loadArc();
  }, [characterId]);

  const loadArc = async () => {
    try {
      setIsLoading(true);
      const arcData = await characterApi.getArc(characterId);
      setArc(arcData);
      setFormData({
        type: arcData.type || '',
        startState: arcData.startState || '',
        endState: arcData.endState || '',
        turningPoints: JSON.stringify(arcData.turningPoints || {}, null, 2),
      });
    } catch (error: any) {
      // Если арки нет, это нормально - создадим новую
      if (error.response?.status !== 404) {
        console.error('Error loading character arc:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      let turningPoints = {};
      try {
        turningPoints = JSON.parse(formData.turningPoints);
      } catch (e) {
        alert('Ошибка в формате JSON для точек поворота');
        return;
      }

      await characterApi.updateArc(characterId, {
        type: formData.type,
        startState: formData.startState,
        endState: formData.endState,
        turningPoints,
      });

      if (onSave) {
        onSave();
      }
      alert('Арка персонажа сохранена');
    } catch (error: any) {
      console.error('Error saving character arc:', error);
      alert(error.response?.data?.message || 'Ошибка при сохранении арки персонажа');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="p-4">Загрузка арки персонажа...</div>;
  }

  return (
    <div className="p-4 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Тип арки
        </label>
        <input
          type="text"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value })}
          className="w-full p-2 border rounded-md"
          placeholder="Например: Героическое путешествие, Трагедия и т.д."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Начальное состояние
        </label>
        <textarea
          value={formData.startState}
          onChange={(e) => setFormData({ ...formData, startState: e.target.value })}
          className="w-full p-2 border rounded-md"
          rows={4}
          placeholder="Опишите начальное состояние персонажа..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Конечное состояние
        </label>
        <textarea
          value={formData.endState}
          onChange={(e) => setFormData({ ...formData, endState: e.target.value })}
          className="w-full p-2 border rounded-md"
          rows={4}
          placeholder="Опишите конечное состояние персонажа..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Точки поворота (JSON)
        </label>
        <textarea
          value={formData.turningPoints}
          onChange={(e) => setFormData({ ...formData, turningPoints: e.target.value })}
          className="w-full p-2 border rounded-md font-mono text-sm"
          rows={6}
          placeholder='{"point1": "описание", "point2": "описание"}'
        />
        <p className="text-xs text-gray-500 mt-1">
          Введите точки поворота в формате JSON
        </p>
      </div>

      <Button onClick={handleSave} disabled={isSaving}>
        {isSaving ? 'Сохранение...' : 'Сохранить арку'}
      </Button>
    </div>
  );
}
