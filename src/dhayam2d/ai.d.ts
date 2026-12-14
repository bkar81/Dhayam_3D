/* Types for src/ai.js (the 2D Dhayam computer player, copied unchanged). */
import type { EngineGame, Throw } from './engine.js';
export type AIAction =
  | { k: 'roll' } | { k: 'next' } | { k: 'undo' } | { k: 'all6' }
  | { k: 'move'; from: number; t: Throw; to: number }
  | { k: 'jodu'; from: number; combo: Throw[]; to: number; form: boolean };
declare const AI: {
  randomGame(seats: { seat: number; name: string; color?: string; auto?: boolean }[], rand?: () => number): EngineGame;
  decide(g: EngineGame): AIAction | null;
};
export default AI;
