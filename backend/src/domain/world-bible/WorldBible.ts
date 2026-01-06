import { randomUUID } from 'crypto';

export class WorldBible {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly history: string | null,
    public readonly rules: string | null,
    public readonly limitations: string | null,
    public readonly themes: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(projectId: string): WorldBible {
    const now = new Date();
    return new WorldBible(
      randomUUID(),
      projectId,
      null,
      null,
      null,
      null,
      now,
      now
    );
  }

  updateHistory(history: string): WorldBible {
    return new WorldBible(
      this.id,
      this.projectId,
      history,
      this.rules,
      this.limitations,
      this.themes,
      this.createdAt,
      new Date()
    );
  }

  updateRules(rules: string): WorldBible {
    return new WorldBible(
      this.id,
      this.projectId,
      this.history,
      rules,
      this.limitations,
      this.themes,
      this.createdAt,
      new Date()
    );
  }

  updateLimitations(limitations: string): WorldBible {
    return new WorldBible(
      this.id,
      this.projectId,
      this.history,
      this.rules,
      limitations,
      this.themes,
      this.createdAt,
      new Date()
    );
  }

  updateThemes(themes: string): WorldBible {
    return new WorldBible(
      this.id,
      this.projectId,
      this.history,
      this.rules,
      this.limitations,
      themes,
      this.createdAt,
      new Date()
    );
  }

  updateAll(data: {
    history?: string | null;
    rules?: string | null;
    limitations?: string | null;
    themes?: string | null;
  }): WorldBible {
    return new WorldBible(
      this.id,
      this.projectId,
      data.history !== undefined ? data.history : this.history,
      data.rules !== undefined ? data.rules : this.rules,
      data.limitations !== undefined ? data.limitations : this.limitations,
      data.themes !== undefined ? data.themes : this.themes,
      this.createdAt,
      new Date()
    );
  }
}
