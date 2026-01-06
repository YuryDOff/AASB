'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { clsx } from 'clsx';

interface EntityClass {
  id: string;
  label: string;
  description: string;
  icon?: string;
  route?: string;
  onClick?: () => void;
  disabled?: boolean;
}

interface EntityClassesListProps {
  onClassClick?: (classId: string) => void;
}

export function EntityClassesList({ onClassClick }: EntityClassesListProps) {
  const router = useRouter();

  const entityClasses: EntityClass[] = [
    {
      id: 'world-bible',
      label: 'Библия Мира',
      description: 'Создание и редактирование правил мира',
      icon: '📖',
      route: '/world-bible',
    },
    {
      id: 'characters',
      label: 'Герои',
      description: 'Управление персонажами романа',
      icon: '👥',
      route: '/characters',
    },
    {
      id: 'plot',
      label: 'Сюжет',
      description: 'Структура романа: акты, главы, сцены',
      icon: '📚',
      route: '/structure',
    },
    {
      id: 'research',
      label: 'Изыскания',
      description: 'Исследовательские материалы',
      icon: '🔍',
      disabled: true,
    },
    {
      id: 'text-view',
      label: 'Просмотр текста',
      description: 'Просмотр и редактирование текста романа',
      icon: '📄',
      disabled: true,
    },
  ];

  const handleClick = (entityClass: EntityClass) => {
    if (entityClass.disabled) {
      return;
    }

    if (onClassClick) {
      onClassClick(entityClass.id);
    }

    if (entityClass.route) {
      router.push(entityClass.route);
    } else if (entityClass.onClick) {
      entityClass.onClick();
    }
  };

  return (
    <div className="flex-1 p-8">
      <h1 className="text-3xl font-bold mb-8">Project Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {entityClasses.map((entityClass) => (
          <button
            key={entityClass.id}
            onClick={() => handleClick(entityClass)}
            disabled={entityClass.disabled}
            className={clsx(
              'p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow text-left w-full',
              'border-2 border-transparent hover:border-purple-300',
              entityClass.disabled
                ? 'opacity-50 cursor-not-allowed'
                : 'cursor-pointer hover:bg-purple-50'
            )}
          >
            <div className="flex items-start gap-4">
              {entityClass.icon && (
                <div className="text-3xl flex-shrink-0">{entityClass.icon}</div>
              )}
              <div className="flex-1">
                <h2 className="text-xl font-semibold mb-2 text-gray-900">
                  {entityClass.label}
                </h2>
                <p className="text-gray-600 text-sm">
                  {entityClass.description}
                </p>
                {entityClass.disabled && (
                  <p className="text-xs text-gray-400 mt-2 italic">
                    В разработке
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
