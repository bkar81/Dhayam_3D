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
  blue:     { id: 'blue',     label: 'Sapphire', hex: '#1236a8', emissive: '#040c3a', roughness: 0.12, metalness: 0.08 },
  amber:    { id: 'amber',    label: 'Amber', hex: '#e07a08', emissive: '#4d2704', roughness: 0.14, metalness: 0.10 },
  red:      { id: 'red',      label: 'Ruby', hex: '#b0101e', emissive: '#3a0408', roughness: 0.12, metalness: 0.08 },
  green:    { id: 'green',    label: 'Emerald', hex: '#0f8a40', emissive: '#032a12', roughness: 0.12, metalness: 0.08 },
  lavender: { id: 'lavender', label: 'Amethyst', hex: '#7a1fa8', emissive: '#260938', roughness: 0.14, metalness: 0.08 },
  diamond:  { id: 'diamond',  label: 'Topaz', hex: '#139fe0', emissive: '#063a54', roughness: 0.06, metalness: 0.18 },
  pearl:    { id: 'pearl',    label: 'Diamond', hex: '#8f98b8', emissive: '#2a2e3c', roughness: 0.22, metalness: 0.12 },
  black:    { id: 'black',    label: 'Black', hex: '#2b2d33', emissive: '#0c0d12', roughness: 0.14, metalness: 0.25 },
  violet:   { id: 'violet',   label: 'Tanzanite', hex: '#4a2ec8', emissive: '#160c44', roughness: 0.14, metalness: 0.10 },
  pink:     { id: 'pink',     label: 'Pink', hex: '#d8609e', emissive: '#4d132d', roughness: 0.14, metalness: 0.08 },
};

export const GEM_COLOR_LIST: GemColorId[] = [
  'diamond', 'amber', 'blue', 'violet', 'lavender', 'pink', 'red', 'green', 'black', 'pearl'
];

export type SeatSide = 0 | 1 | 2 | 3; // 0=South, 1=West, 2=North, 3=East

export interface PlayerSetup {
  side: SeatSide;
  name: string;
  gem: GemColorId;
  isAI: boolean;
}

/**
 * The 3D scene draws a *view* of the 2D rules engine's game (src/engine.js).
 * Each engine coin becomes one Piece; a Jodu is drawn on its lower-numbered coin
 * (isJodu) while its partner is hidden (merged).
 */
export interface PlayerState {
  index: number;
  side: SeatSide;
  name: string;
  gem: GemColorId;
  isAI: boolean;
}

export interface Piece {
  id: string;
  playerIndex: number;
  /**
   * Same numbering as the 2D game:
   * -1 = in Veedu (home)
   * 0..4 = own starting centre column
   * 5..51 = round the board (51 = foot of the Malai)
   * 52..56 = private safe Malai climb
   * 57 = Dokku (shared by everyone)
   * 58 = Pazhuthal (finished)
   */
  step: number;
  isJodu: boolean;
  merged: boolean;
  /** engine coin index (0..5) */
  coin: number;
}

export type TurnPhase = 'rolling' | 'moving' | 'gameover';

export interface DiceRollResult {
  dieA: 0 | 1 | 2 | 3;
  dieB: 0 | 1 | 2 | 3;
  value: ThrowValue;
  extraThrow: boolean;
}

/** A pawn the player may tap. `highlight` shows the gold ring; `toStep` (if known) shows the landing marker. */
export interface MoveOption {
  pieceId: string;
  highlight: boolean;
  toStep: number | null;
  willCut: boolean;
  isFinish: boolean;
}

export interface GameState {
  screen: 'title' | 'playing' | 'gameover';
  players: PlayerState[];
  pieces: Piece[];
  currentPlayerIndex: number;
  phase: TurnPhase;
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
