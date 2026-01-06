'use client';

import { useEffect, useState } from 'react';
import { ProjectStatsPanel } from '@/components/project/ProjectStatsPanel';
import { EntityClassesList } from '@/components/project/EntityClassesList';
import { projectApi, ProjectStats } from '@/services/api';

export default function Home() {
  const projectId = '00000000-0000-0000-0000-000000000000';
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setIsLoading(true);
        const projectStats = await projectApi.getStats(projectId);
        setStats(projectStats);
      } catch (error) {
        console.error('Error loading project stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadStats();
  }, [projectId]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <ProjectStatsPanel stats={stats} isLoading={isLoading} />
      <EntityClassesList />
    </div>
  );
}
