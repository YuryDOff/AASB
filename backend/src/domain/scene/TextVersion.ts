import { randomUUID } from 'crypto';

export type AuthorType = 'human' | 'llm';

export class TextVersion {
  constructor(
    public readonly id: string,
    public readonly sceneId: string,
    public readonly content: string,
    public readonly author: AuthorType,
    public readonly version: number,
    public readonly parentVersionId: string | null,
    public readonly createdAt: Date
  ) {}

  static create(
    sceneId: string,
    content: string,
    author: AuthorType,
    parentVersionId: string | null,
    currentVersion: number
  ): TextVersion {
    return new TextVersion(
      randomUUID(),
      sceneId,
      content,
      author,
      currentVersion + 1,
      parentVersionId,
      new Date()
    );
  }
}
