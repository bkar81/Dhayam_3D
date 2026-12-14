/* Types for src/engine.js (the 2D Dhayam rules engine, copied unchanged). */
export type Throw = 1 | 2 | 3 | 4 | 5 | 6 | 12;
export type EngineTally = Record<Throw, number>;
export interface EnginePlayer {
  seat: 0 | 1 | 2 | 3; color: string; name: string; auto: boolean;
  coins: number[]; pair: number[]; opened: boolean; struck: boolean; rank: number | null;
}
export interface EngineGame {
  players: EnginePlayer[]; turn: number; phase: 'roll' | 'rolling' | 'move' | 'done';
  tally: EngineTally; round: number[]; bonus: number; forbidden: string[]; strikes: unknown[];
  history: unknown[]; redo: unknown[]; ranks: number[]; over: boolean; msg: string;
  lastRoll: { a: number; b: number; v: number } | null; isBonusRound?: boolean;
}
export interface SingleMove { kind: 'move'; from: number; to: number; t: Throw }
export interface JoduMove { kind: 'jodu'; from: number; to: number; combo: Throw[]; form: boolean }
export interface MoveEvent {
  type: 'move' | 'all6'; seat: number; from?: number; to?: number; t?: Throw; combo?: Throw[];
  struck?: { seat: number; from: number }[]; strikePlayers?: number; jodu?: boolean; formed?: boolean; finished?: boolean; won?: boolean;
}
export interface Roll { a: number; b: number; v: Throw }
declare const Engine: {
  COLORS: string[]; ALL_COLORS: string[]; THROWS: Throw[];
  BASE: number; LAST_LOOP: number; POINT9: number; DONE: number; HOME_COL_END: number;
  CELL: number[][][]; SAFE: Set<string>;
  cellKey(k: number, step: number): string; isSafeStep(k: number, step: number): boolean;
  newGame(seats: { seat: number; name: string; color?: string; auto?: boolean }[]): EngineGame;
  cur(g: EngineGame): EnginePlayer;
  legalMovesFor(p: EnginePlayer, t: Throw, forbidden?: string[]): SingleMove[];
  legalJoduMoves(p: EnginePlayer, tally: EngineTally, forbidden?: string[], onlyFrom?: number): JoduMove[];
  joduSources(p: EnginePlayer): Map<number, 'jodu' | 'form'>;
  comboKey(c: number[]): string;
  canAll6(p: EnginePlayer, tally: EngineTally): boolean;
  feasible(g: EngineGame): boolean; anyMoveNow(g: EngineGame): boolean;
  rollValue(rand?: () => number): Roll; canRoll(g: EngineGame): boolean;
  applyRoll(g: EngineGame, r: Roll): string[];
  doMove(g: EngineGame, from: number, t: Throw): MoveEvent | null;
  doJodu(g: EngineGame, from: number, combo: Throw[]): MoveEvent | null;
  doAll6(g: EngineGame): MoveEvent | null;
  undo(g: EngineGame): boolean; redo(g: EngineGame): boolean;
  canNext(g: EngineGame): boolean; next(g: EngineGame): boolean;
  tallyTotal(t: EngineTally): number; isSingle(p: EnginePlayer, i: number): boolean;
  strikeVictims(g: EngineGame, p: EnginePlayer, to: number, jodu: boolean): unknown[];
  clone<T>(o: T): T; migrate(g: EngineGame): EngineGame;
};
export default Engine;
