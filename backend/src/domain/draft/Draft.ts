import { randomUUID } from 'crypto';

export type DraftEntityType = 'scene' | 'character' | 'world-bible';
export type AuthorType = 'human' | 'llm';

export class Draft<T = any> {
  constructor(
    public readonly id: string,
    public readonly entityType: DraftEntityType,
    public readonly entityId: string,
    public readonly data: Partial<T>,
    public readonly author: AuthorType,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly committed: boolean,
    public readonly committedAt: Date | null
  ) {}

  static create<T>(
    entityType: DraftEntityType,
    entityId: string,
    data: Partial<T>,
    author: AuthorType
  ): Draft<T> {
    const now = new Date();
    return new Draft(
      randomUUID(),
      entityType,
      entityId,
      data,
      author,
      now,
      now,
      false,
      null
    );
  }

  update(data: Partial<T>): Draft<T> {
    return new Draft(
      this.id,
      this.entityType,
      this.entityId,
      { ...this.data, ...data },
      this.author,
      this.createdAt,
      new Date(),
      this.committed,
      this.committedAt
    );
  }

  commit(): Draft<T> {
    return new Draft(
      this.id,
      this.entityType,
      this.entityId,
      this.data,
      this.author,
      this.createdAt,
      new Date(),
      true,
      new Date()
    );
  }
}
