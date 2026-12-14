/*
 * Computer player and random board: the 2D game's src/ai.js (in src/dhayam2d/),
 * copied unchanged, so the computer plays exactly as it does in 2D.
 */
import AI, { AIAction } from './dhayam2d/ai.js';

export type { AIAction };
export const decideAI = AI.decide;
export const randomGame = AI.randomGame;
