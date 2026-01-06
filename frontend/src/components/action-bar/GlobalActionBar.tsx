'use client';

import { Button } from '@/components/ui/button';

export type ActionType = 
  | 'create-with-llm' 
  | 'edit-manually' 
  | 'commit' 
  | 'generate-image';

interface GlobalActionBarProps {
  entityType: 'scene' | 'character' | 'world-bible';
  entityId?: string;
  onAction: (action: ActionType) => void;
  disabled?: {
    create?: boolean;
    edit?: boolean;
    commit?: boolean;
    image?: boolean;
  };
}

export function GlobalActionBar({
  entityType,
  entityId,
  onAction,
  disabled = {}
}: GlobalActionBarProps) {
  return (
    <div className="flex gap-2 p-4 bg-white border-b shadow-sm">
      <Button
        onClick={() => onAction('create-with-llm')}
        disabled={disabled.create}
        variant="default"
      >
        Create with LLM
      </Button>
      <Button
        onClick={() => onAction('edit-manually')}
        disabled={disabled.edit || !entityId}
        variant="outline"
      >
        Edit Manually
      </Button>
      <Button
        onClick={() => onAction('commit')}
        disabled={disabled.commit || !entityId}
        variant="default"
      >
        Commit Changes
      </Button>
      <Button
        onClick={() => onAction('generate-image')}
        disabled={disabled.image || !entityId}
        variant="outline"
      >
        Generate Image
      </Button>
    </div>
  );
}
