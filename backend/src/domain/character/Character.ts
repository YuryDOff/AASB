import { randomUUID } from 'crypto';

export type CharacterRole = 'main' | 'secondary';

export class Character {
  constructor(
    public readonly id: string,
    public readonly projectId: string,
    public readonly name: string,
    public readonly role: CharacterRole,
    public readonly externalGoal: string | null,
    public readonly internalDesire: string | null,
    public readonly fear: string | null,
    public readonly falseBelief: string | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(
    projectId: string,
    name: string,
    role: CharacterRole
  ): Character {
    const now = new Date();
    return new Character(
      randomUUID(),
      projectId,
      name,
      role,
      null,
      null,
      null,
      null,
      now,
      now
    );
  }

  updateName(name: string): Character {
    return new Character(
      this.id,
      this.projectId,
      name,
      this.role,
      this.externalGoal,
      this.internalDesire,
      this.fear,
      this.falseBelief,
      this.createdAt,
      new Date()
    );
  }

  updateGoals(
    externalGoal: string | null,
    internalDesire: string | null
  ): Character {
    return new Character(
      this.id,
      this.projectId,
      this.name,
      this.role,
      externalGoal,
      internalDesire,
      this.fear,
      this.falseBelief,
      this.createdAt,
      new Date()
    );
  }

  updatePsychology(
    fear: string | null,
    falseBelief: string | null
  ): Character {
    return new Character(
      this.id,
      this.projectId,
      this.name,
      this.role,
      this.externalGoal,
      this.internalDesire,
      fear,
      falseBelief,
      this.createdAt,
      new Date()
    );
  }
}
