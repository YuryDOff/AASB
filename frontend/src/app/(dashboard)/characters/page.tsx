'use client';

import { CharactersList } from '@/components/character/CharactersList';

export default function CharactersPage() {
  const projectId = '00000000-0000-0000-0000-000000000000';

  return <CharactersList projectId={projectId} />;
}
