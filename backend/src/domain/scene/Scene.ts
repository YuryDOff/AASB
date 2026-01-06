import { randomUUID } from 'crypto';

export class Scene {
  constructor(
    public readonly id: string,
    public readonly chapterId: string,
    public readonly goal: string,
    public readonly conflict: string,
    public readonly outcome: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(
    chapterId: string,
    goal: string,
    conflict: string,
    outcome: string
  ): Scene {
    const now = new Date();
    return new Scene(
      randomUUID(),
      chapterId,
      goal,
      conflict,
      outcome,
      now,
      now
    );
  }

  updateGoal(goal: string): Scene {
    return new Scene(
      this.id,
      this.chapterId,
      goal,
      this.conflict,
      this.outcome,
      this.createdAt,
      new Date()
    );
  }

  updateConflict(conflict: string): Scene {
    return new Scene(
      this.id,
      this.chapterId,
      this.goal,
      conflict,
      this.outcome,
      this.createdAt,
      new Date()
    );
  }

  updateOutcome(outcome: string): Scene {
    return new Scene(
      this.id,
      this.chapterId,
      this.goal,
      this.conflict,
      outcome,
      this.createdAt,
      new Date()
    );
  }
}
