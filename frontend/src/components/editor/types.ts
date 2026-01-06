export type EntityType = 'world-bible' | 'character' | 'scene' | 'chapter' | 'structure' | 'act';

export type FieldType = 'rich-text' | 'text' | 'select' | 'custom';

export interface EditorTabConfig {
  label: string;
  value: string;
  field: string; // поле для сохранения/загрузки
  fieldType?: FieldType; // по умолчанию 'rich-text'
  options?: string[]; // для типа 'select'
  customComponent?: React.ComponentType<any>; // для типа 'custom'
}

export interface EditorStatistics {
  totalWords: number;
  fragmentWords: number;
}

export interface EditorWorkspaceProps {
  entityType: EntityType;
  entityId: string;
  entityTitle: string;
  tabsConfig?: EditorTabConfig[] | null;
  initialData?: Record<string, string>;
  onSave: (data: Record<string, string>) => Promise<void>;
  onLoad: () => Promise<Record<string, string>>;
  getStatistics: (currentText: string, allData?: Record<string, string>) => EditorStatistics;
}
