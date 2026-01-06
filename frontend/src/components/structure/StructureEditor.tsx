'use client';

import React, { useState } from 'react';
import { Structure, Act, Chapter, Scene } from '@/services/api';
import { Button } from '@/components/ui/button';
import { clsx } from 'clsx';

interface StructureEditorProps {
  structure: Structure;
  onSelectAct?: (act: Act) => void;
  onSelectChapter?: (chapter: Chapter) => void;
  onSelectScene?: (scene: Scene) => void;
  onCreateAct?: () => void;
  onCreateChapter?: (actId: string) => void;
  onCreateScene?: (chapterId: string) => void;
}

export function StructureEditor({
  structure,
  onSelectAct,
  onSelectChapter,
  onSelectScene,
  onCreateAct,
  onCreateChapter,
  onCreateScene,
}: StructureEditorProps) {
  const [expandedActs, setExpandedActs] = useState<Set<string>>(new Set());
  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());

  const toggleAct = (actId: string) => {
    const newExpanded = new Set(expandedActs);
    if (newExpanded.has(actId)) {
      newExpanded.delete(actId);
    } else {
      newExpanded.add(actId);
    }
    setExpandedActs(newExpanded);
  };

  const toggleChapter = (chapterId: string) => {
    const newExpanded = new Set(expandedChapters);
    if (newExpanded.has(chapterId)) {
      newExpanded.delete(chapterId);
    } else {
      newExpanded.add(chapterId);
    }
    setExpandedChapters(newExpanded);
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">Структура романа</h2>
        {onCreateAct && (
          <Button onClick={onCreateAct} size="sm">
            + Добавить акт
          </Button>
        )}
      </div>

      {structure.acts.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>Нет актов. Создайте первый акт для начала работы.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {structure.acts.map((act) => (
            <div key={act.id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAct(act.id)}
                    className="text-lg font-semibold hover:text-purple-600"
                  >
                    {expandedActs.has(act.id) ? '▼' : '▶'} {act.title}
                  </button>
                </div>
                <div className="flex gap-2">
                  {onSelectAct && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSelectAct(act)}
                    >
                      Редактировать
                    </Button>
                  )}
                  {onCreateChapter && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onCreateChapter(act.id)}
                    >
                      + Глава
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">{act.dramaticFunction}</p>

              {expandedActs.has(act.id) && (
                <div className="ml-6 mt-4 space-y-3">
                  {act.chapters.length === 0 ? (
                    <p className="text-sm text-gray-400 italic">Нет глав</p>
                  ) : (
                    act.chapters.map((chapter) => (
                      <div key={chapter.id} className="border-l-2 border-purple-200 pl-4">
                        <div className="flex items-center justify-between mb-2">
                          <button
                            onClick={() => toggleChapter(chapter.id)}
                            className="text-base font-medium hover:text-purple-600"
                          >
                            {expandedChapters.has(chapter.id) ? '▼' : '▶'} {chapter.title}
                          </button>
                          <div className="flex gap-2">
                            {onSelectChapter && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onSelectChapter(chapter)}
                              >
                                Редактировать
                              </Button>
                            )}
                            {onCreateScene && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onCreateScene(chapter.id)}
                              >
                                + Сцена
                              </Button>
                            )}
                          </div>
                        </div>

                        {expandedChapters.has(chapter.id) && (
                          <div className="ml-4 mt-2 space-y-2">
                            {chapter.scenes.length === 0 ? (
                              <p className="text-xs text-gray-400 italic">Нет сцен</p>
                            ) : (
                              chapter.scenes.map((scene) => (
                                <div
                                  key={scene.id}
                                  className="p-2 bg-gray-50 rounded border border-gray-200"
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                      <p className="text-sm font-medium">Сцена</p>
                                      <p className="text-xs text-gray-600">
                                        Цель: {scene.goal.substring(0, 50)}...
                                      </p>
                                    </div>
                                    {onSelectScene && (
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => onSelectScene(scene)}
                                      >
                                        Редактировать
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
