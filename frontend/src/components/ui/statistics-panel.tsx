'use client';

interface StatisticsPanelProps {
  totalWords: number;
  fragmentWords: number;
}

export function StatisticsPanel({ totalWords, fragmentWords }: StatisticsPanelProps) {
  return (
    <div className="w-64 bg-gray-100 border-r border-gray-200 p-4">
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Статистика</h3>
          <div className="space-y-2">
            <div>
              <div className="text-xs text-gray-600">Всего слов в романе</div>
              <div className="text-lg font-bold text-gray-900">{totalWords.toLocaleString()}</div>
            </div>
            <div>
              <div className="text-xs text-gray-600">Слов в фрагменте</div>
              <div className="text-lg font-bold text-gray-900">{fragmentWords.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
