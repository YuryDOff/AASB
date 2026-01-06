import { randomUUID } from 'crypto';

export type ArcType = 
  | 'positive' 
  | 'negative' 
  | 'flat' 
  | 'corruption' 
  | 'redemption';

export interface TurningPoint {
  sceneId: string;
  description: string;
  state: string;
}

export class CharacterArc {
  constructor(
    public readonly id: string,
    public readonly characterId: string,
    public readonly type: ArcType,
    public readonly startState: string,
    public readonly endState: string,
    public readonly turningPoints: TurningPoint[],
    public readonly createdAt: Date,
    public readonly updatedAt: Date
  ) {}

  static create(
    characterId: string,
    type: ArcType,
    startState: string,
    endState: string
  ): CharacterArc {
    const now = new Date();
    return new CharacterArc(
      randomUUID(),
      characterId,
      type,
      startState,
      endState,
      [],
      now,
      now
    );
  }

  addTurningPoint(turningPoint: TurningPoint): CharacterArc {
    return new CharacterArc(
      this.id,
      this.characterId,
      this.type,
      this.startState,
      this.endState,
      [...this.turningPoints, turningPoint],
      this.createdAt,
      new Date()
    );
  }
}
