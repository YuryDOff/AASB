import React from 'react';
import { ProjectStats } from '@/services/api';

interface ProjectStatsPanelProps {
  stats: ProjectStats | null;
  isLoading?: boolean;
}

export function ProjectStatsPanel({ stats, isLoading = false }: ProjectStatsPanelProps) {
  if (isLoading) {
    return (
      <div className="w-64 bg-gray-100 border-r border-gray-200 p-4 flex-shrink-0">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Статистика проекта</h3>
            <div className="text-center text-gray-500">Загрузка...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="w-64 bg-gray-100 border-r border-gray-200 p-4 flex-shrink-0">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Статистика проекта</h3>
            <div className="text-center text-gray-500 text-sm">Нет данных</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-gray-100 border-r border-gray-200 p-4 flex-shrink-0">
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Проект</h3>
          <div className="text-base font-bold text-gray-900 mb-4">{stats.title}</div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Статистика</h3>
          <div className="space-y-3">
            <div>
              <div className="text-xs text-gray-600">Всего слов</div>
              <div className="text-lg font-bold text-gray-900">{stats.totalWords.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600">Страниц</div>
              <div className="text-lg font-bold text-gray-900">{stats.totalPages.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600">Героев</div>
              <div className="text-lg font-bold text-gray-900">{stats.charactersCount.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600">Сцен</div>
              <div className="text-lg font-bold text-gray-900">{stats.scenesCount.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
