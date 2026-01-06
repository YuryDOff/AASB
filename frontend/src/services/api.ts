import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface WorldBible {
  id: string;
  projectId: string;
  history: string | null;
  rules: string | null;
  limitations: string | null;
  themes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PromptTemplate {
  id: string;
  name: string;
  entityType: 'scene' | 'character' | 'world-bible';
  systemPrompt: string;
  userPromptTemplate: string;
  variables: string[];
  version: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// World Bible API
export const worldBibleApi = {
  get: async (projectId: string): Promise<WorldBible> => {
    const response = await api.get(`/world-bible/project/${projectId}`);
    return response.data;
  },

  save: async (projectId: string, data: Partial<WorldBible>): Promise<WorldBible> => {
    const response = await api.post(`/world-bible/project/${projectId}`, data);
    return response.data;
  },
};

// Prompt API
export const promptApi = {
  getTemplates: async (): Promise<PromptTemplate[]> => {
    const response = await api.get('/prompts/templates');
    return response.data;
  },

  getTemplate: async (id: string): Promise<PromptTemplate> => {
    const response = await api.get(`/prompts/templates/${id}`);
    return response.data;
  },

  updateTemplate: async (
    id: string,
    systemPrompt: string,
    userPromptTemplate: string
  ): Promise<PromptTemplate> => {
    const response = await api.put(`/prompts/templates/${id}`, {
      systemPrompt,
      userPromptTemplate
    });
    return response.data;
  },
};

// LLM API
export const llmApi = {
  generateWorldBible: async (projectDescription: string) => {
    const response = await api.post('/llm/generate/world-bible', {
      projectDescription
    });
    return response.data;
  },
};

// Chat API
export interface Conversation {
  id: string;
  entityType: string;
  entityId: string;
  title: string | null;
  messages: ConversationMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ConversationMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  context: any;
  metadata: any;
  createdAt: string;
}

export interface ChatContext {
  entityType: 'scene' | 'character' | 'world-bible' | 'structure' | 'act' | 'chapter';
  entityId: string;
  currentText?: string;
  worldBible?: { rules: string | null } | null;
  characters?: any[];
  scene?: { goal: string; conflict: string; outcome: string };
}

// Project API
export interface ProjectStats {
  projectId: string;
  title: string;
  totalWords: number;
  totalPages: number;
  charactersCount: number;
  scenesCount: number;
}

export const projectApi = {
  getStats: async (projectId: string): Promise<ProjectStats> => {
    const response = await api.get(`/project/${projectId}/stats`);
    return response.data;
  },
};

// Character API
export interface Character {
  id: string;
  projectId: string;
  name: string;
  role: 'main' | 'secondary';
  externalGoal: string | null;
  internalDesire: string | null;
  fear: string | null;
  falseBelief: string | null;
  createdAt: string;
  updatedAt: string;
  arc?: CharacterArc | null;
}

export interface CharacterArc {
  id: string;
  characterId: string;
  type: string;
  startState: string;
  endState: string;
  turningPoints: any; // JSON
  createdAt: string;
  updatedAt: string;
}

export const characterApi = {
  getByProject: async (projectId: string): Promise<Character[]> => {
    const response = await api.get(`/character/project/${projectId}`);
    return response.data;
  },

  get: async (id: string): Promise<Character> => {
    const response = await api.get(`/character/${id}`);
    return response.data;
  },

  create: async (projectId: string, data: { name: string; role: 'main' | 'secondary' }): Promise<Character> => {
    const response = await api.post(`/character/project/${projectId}`, data);
    return response.data;
  },

  update: async (id: string, data: Partial<Character>): Promise<Character> => {
    const response = await api.put(`/character/${id}`, data);
    return response.data;
  },

  getArc: async (id: string): Promise<CharacterArc> => {
    const response = await api.get(`/character/${id}/arc`);
    return response.data;
  },

  updateArc: async (id: string, data: Partial<CharacterArc>): Promise<CharacterArc> => {
    const response = await api.put(`/character/${id}/arc`, data);
    return response.data;
  },
};

// Structure API
export interface Structure {
  id: string;
  projectId: string;
  acts: Act[];
  createdAt: string;
  updatedAt: string;
}

export interface Act {
  id: string;
  structureId: string;
  title: string;
  dramaticFunction: string;
  chapters: Chapter[];
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  id: string;
  actId: string;
  title: string;
  scenes: Scene[];
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  id: string;
  chapterId: string;
  goal: string;
  conflict: string;
  outcome: string;
  createdAt: string;
  updatedAt: string;
}

export const structureApi = {
  getByProject: async (projectId: string): Promise<Structure> => {
    const response = await api.get(`/structure/project/${projectId}`);
    return response.data;
  },

  createAct: async (projectId: string, data: { title: string; dramaticFunction: string }): Promise<Act> => {
    const response = await api.post(`/structure/project/${projectId}/act`, data);
    return response.data;
  },

  updateAct: async (id: string, data: Partial<Act>): Promise<Act> => {
    const response = await api.put(`/structure/act/${id}`, data);
    return response.data;
  },

  deleteAct: async (id: string): Promise<void> => {
    await api.delete(`/structure/act/${id}`);
  },

  createChapter: async (actId: string, data: { title: string }): Promise<Chapter> => {
    const response = await api.post(`/structure/act/${actId}/chapter`, data);
    return response.data;
  },

  updateChapter: async (id: string, data: Partial<Chapter>): Promise<Chapter> => {
    const response = await api.put(`/structure/chapter/${id}`, data);
    return response.data;
  },

  deleteChapter: async (id: string): Promise<void> => {
    await api.delete(`/structure/chapter/${id}`);
  },

  createScene: async (chapterId: string, data: { goal: string; conflict: string; outcome: string }): Promise<Scene> => {
    const response = await api.post(`/structure/chapter/${chapterId}/scene`, data);
    return response.data;
  },

  updateScene: async (id: string, data: Partial<Scene>): Promise<Scene> => {
    const response = await api.put(`/structure/scene/${id}`, data);
    return response.data;
  },

  deleteScene: async (id: string): Promise<void> => {
    await api.delete(`/structure/scene/${id}`);
  },
};

export const chatApi = {
  createConversation: async (
    entityType: string,
    entityId: string,
    title?: string
  ): Promise<Conversation> => {
    const response = await api.post('/chat/conversation', {
      entityType,
      entityId,
      title,
    });
    return response.data;
  },

  getConversation: async (conversationId: string): Promise<Conversation> => {
    const response = await api.get(`/chat/conversation/${conversationId}`);
    return response.data;
  },

  getEntityConversations: async (
    entityType: string,
    entityId: string
  ): Promise<Conversation[]> => {
    const response = await api.get(`/chat/entity/${entityType}/${entityId}`);
    return response.data;
  },

  sendMessage: async (
    conversationId: string,
    userMessage: string,
    context: ChatContext
  ): Promise<{ message: ConversationMessage; assistantResponse: string }> => {
    const response = await api.post('/chat/message', {
      conversationId,
      userMessage,
      context,
    });
    return response.data;
  },

  deleteConversation: async (conversationId: string): Promise<void> => {
    await api.delete(`/chat/conversation/${conversationId}`);
  },

  editText: async (
    text: string,
    instruction: string,
    context: ChatContext
  ): Promise<{ editedText: string }> => {
    const response = await api.post('/chat/edit-text', {
      text,
      instruction,
      context,
    });
    return response.data;
  },
};

export default api;
