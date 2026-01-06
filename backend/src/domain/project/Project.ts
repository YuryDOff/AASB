import { randomUUID } from 'crypto';

export class Project {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(title: string, description?: string): Project {
    const now = new Date();
    return new Project(
      randomUUID(),
      title,
      description || null,
      now,
      now
    );
  }

  updateTitle(title: string): Project {
    return new Project(
      this.id,
      title,
      this.description,
      this.createdAt,
      new Date()
    );
  }

  updateDescription(description: string): Project {
    return new Project(
      this.id,
      this.title,
      description,
      this.createdAt,
      new Date()
    );
  }
}
