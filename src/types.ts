export type ThrowValue = 1 | 2 | 3 | 4 | 5 | 6 | 12;

export const THROW_VALUES: readonly ThrowValue[] = [1, 2, 3, 4, 5, 6, 12];

export type Tally = Record<ThrowValue, number>;

export type GemColorId =
  | 'amber'
  | 'blue'
  | 'red'
  | 'green'
  | 'diamond'
  | 'pearl'
  | 'black'
  | 'violet'
  | 'pink'
  | 'lavender';

export interface GemPalette {
  id: GemColorId;
  label: string;
  hex: string;
  emissive: string;
  roughness: number;
  metalness: number;
}

export const GEM_PALETTES: Record<GemColorId, GemPalette> = {
  blue:     { id: 'blue',     label: 'Blue',     hex: '#1c56d8', emissive: '#071b52', roughness: 0.12, metalness: 0.08 },
  amber:    { id: 'amber',    label: 'Amber',    hex: '#d98218', emissive: '#4d2704', roughness: 0.14, metalness: 0.10 },
  red:      { id: 'red',      label: 'Red',      hex: '#cc1b2c', emissive: '#4a060e', roughness: 0.12, metalness: 0.08 },
  green:    { id: 'green',    label: 'Green',    hex: '#1c9e44', emissive: '#063814', roughness: 0.12, metalness: 0.08 },
  lavender: { id: 'lavender', label: 'Lavender', hex: '#8c42d6', emissive: '#2c0d52', roughness: 0.14, metalness: 0.08 },
  diamond:  { id: 'diamond',  label: 'Diamond',  hex: '#dce7f5', emissive: '#34475c', roughness: 0.06, metalness: 0.18 },
  pearl:    { id: 'pearl',    label: 'Pearl',    hex: '#f3efe6', emissive: '#3d372b', roughness: 0.22, metalness: 0.12 },
  black:    { id: 'black',    label: 'Black',    hex: '#2b2d36', emissive: '#0c0d12', roughness: 0.14, metalness: 0.25 },
  violet:   { id: 'violet',   label: 'Violet',   hex: '#57128a', emissive: '#1e0436', roughness: 0.14, metalness: 0.10 },
  pink:     { id: 'pink',     label: 'Pink',     hex: '#e85d99', emissive: '#4d132d', roughness: 0.14, metalness: 0.08 },
};

export const GEM_COLOR_LIST: GemColorId[] = [
  'blue', 'amber', 'red', 'green', 'lavender', 'diamond', 'pearl', 'black', 'violet', 'pink'
];

export type SeatSide = 0 | 1 | 2 | 3; // 0=South, 1=West, 2=North, 3=East

export interface PlayerSetup {
  side: SeatSide;
  name: string;
  gem: GemColorId;
  isAI: boolean;
}

export interface Piece {
  id: string;
  playerIndex: number;
  /**
   * -1 = in Veedu (home)
   * 0..4 = own starting center column
   * 5..51 = outer perimeter around the board (51 = foot of Malai)
   * 52..55 = private safe Malai climb
   * 56 = shared Dokku corner
   * 57 = Pazhuthal (finished)
   */
  step: number;
  isJodu: boolean; // represents 2 joined coins
  /** When merged into a Jodu, the partner piece is marked inactive/merged */
  merged: boolean;
}

export interface PlayerState {
  index: number;
  side: SeatSide;
  name: string;
  gem: GemColorId;
  isAI: boolean;
  hasOpened: boolean;   // rolled first Dhayam (1)
  hasCut: boolean;      // performed at least one Vettudhal (unlocks Malai)
  finishedCount: number; // 0..6
}

export type TurnPhase = 'rolling' | 'moving' | 'gameover';

export interface DiceRollResult {
  dieA: 0 | 1 | 2 | 3;
  dieB: 0 | 1 | 2 | 3;
  value: ThrowValue;
  extraThrow: boolean;
}

export interface MoveOption {
  pieceId: string;
  throwsUsed: ThrowValue[];
  fromStep: number;
  toStep: number;
  willCut: boolean;
  cutOpponentsCount: number;
  isFinish: boolean;
}

export interface JoduOption {
  pieceIdA: string;
  pieceIdB: string;
  step: number;
}

export interface TurnSnapshot {
  players: PlayerState[];
  pieces: Piece[];
  tally: Tally;
  pendingExtraRounds: number;
  inExtraVettudhalRound: boolean;
  vettudhalMadeThisRound: boolean;
}

export interface GameState {
  screen: 'title' | 'playing' | 'gameover';
  players: PlayerState[];
  pieces: Piece[];
  currentPlayerIndex: number;
  phase: TurnPhase;
  tally: Tally;
  selectedThrows: ThrowValue[];
  lastRoll: DiceRollResult | null;
  pendingExtraRounds: number;
  inExtraVettudhalRound: boolean;
  vettudhalMadeThisRound: boolean;
  undoStack: TurnSnapshot[];
  redoStack: TurnSnapshot[];
  preVettudhalSnapshot: TurnSnapshot | null;
  winnerIndex: number | null;
  statusMessage: string;
  turnNumber: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'gameover';
    score: number;
    lives: number;
    player: {
      index: number;
      name: string;
      phase: TurnPhase;
      finished: number;
      throwsRemaining: number;
    };
    turnNumber: number;
    winnerIndex: number | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  rollDice(): void;
  startMatch(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem(key: string): Promise<string | null>;
        setItem(key: string, value: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
