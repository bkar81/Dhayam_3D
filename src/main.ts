import * as THREE from 'three';
import { GameState, PlayerSetup, ThrowValue } from './types';
import {
  applyDiceRoll,
  createInitialGameState,
  executeBringAllSixOut,
  executeFormJodu,
  executeMove,
  executeNextTurn,
  executeRedo,
  executeUndo,
  getValidMovesForSelection,
  rollDhayakattai,
  totalTallyCount,
} from './rules';
import { chooseAIAction } from './ai';
import { DhayamScene3D } from './scene3d';
import { DhayamUI } from './ui';
import { AudioManager } from './audio';
import { loadSetting, saveSetting } from './platform';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const audio = new AudioManager();
const scene3d = new DhayamScene3D(canvas);

let lastSetups: PlayerSetup[] = [];
let state: GameState;
let aiCooldown = 0;
let paused = false;

const ui = new DhayamUI({
  onStartMatch: (setups) => startMatch(setups),
  onRollDice: () => triggerDiceRoll(),
  onToggleThrow: (val) => toggleThrowSelection(val),
  onUndo: () => handleUndo(),
  onRedo: () => handleRedo(),
  onNext: () => handleNext(),
  onBringAllSix: () => handleBringAllSix(),
  onFormJodu: (a, b, step) => handleFormJodu(a, b, step),
  onResetView: () => scene3d.resetCamera(false),
  onToggleAudio: () => {
    audio.unlock();
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    saveSetting('dhayam_muted', nextMuted ? '1' : '0').catch(() => {});
    return nextMuted;
  },
  onRematch: () => startMatch(lastSetups),
  onOpenSetup: () => {
    state.screen = 'title';
    scene3d.setTitleMode(true);
    ui.showTitle();
    syncWindowGameState();
  },
  onUiClick: () => {
    audio.unlock();
    audio.play('ui_click', 0.45);
  },
});

// Unlock audio on first pointer interaction anywhere
window.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
  },
  { once: true }
);

// Keyboard shortcut: Space to roll / Enter to Next
window.addEventListener('keydown', (e) => {
  if (state.screen !== 'playing' || paused) return;
  const active = state.players[state.currentPlayerIndex];
  if (active.isAI) return;
  if (e.code === 'Space' && state.phase === 'rolling' && !scene3d.isDiceAnimating()) {
    e.preventDefault();
    triggerDiceRoll();
  } else if (e.code === 'Enter' && state.phase === 'moving' && totalTallyCount(state.tally) === 0) {
    e.preventDefault();
    handleNext();
  } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    handleUndo();
  }
});

scene3d.onPieceClicked = (pieceId) => {
  audio.unlock();
  if (state.screen !== 'playing' || state.phase !== 'moving') return;
  const active = state.players[state.currentPlayerIndex];
  if (active.isAI) return;

  const validMoves = getValidMovesForSelection(state);
  const move = validMoves.find((m) => m.pieceId === pieceId);
  if (!move) return;

  const fb = executeMove(state, move);
  playFeedbackEffects(fb.event, move.toStep);
  refreshVisuals(false);
};

scene3d.onDiceTrayClicked = () => {
  audio.unlock();
  const active = state.players[state.currentPlayerIndex];
  if (!active.isAI && state.phase === 'rolling' && !scene3d.isDiceAnimating()) {
    triggerDiceRoll();
  }
};

function playFeedbackEffects(event: string, step?: number): void {
  const player = state.players[state.currentPlayerIndex];
  switch (event) {
    case 'move':
      audio.play('pawn_move', 0.72);
      break;
    case 'vettudhal':
      audio.play('vettudhal', 0.85);
      if (step !== undefined) scene3d.spawnBurstAt(player.side, step, 0xff4242, 24);
      navigator.vibrate?.(35);
      break;
    case 'jodu':
      audio.play('jodu_merge', 0.78);
      if (step !== undefined) scene3d.spawnBurstAt(player.side, step, 0xffd766, 18);
      break;
    case 'pazhuthal':
      audio.play('pazhuthal', 0.85);
      if (step !== undefined) scene3d.spawnBurstAt(player.side, step, 0xffe066, 28);
      navigator.vibrate?.(25);
      break;
    case 'all_six':
      audio.play('pazhuthal', 0.8);
      scene3d.spawnBurstAt(player.side, 0, 0xffe066, 28);
      break;
    case 'victory':
      audio.play('victory', 0.9);
      scene3d.spawnBurstAt(player.side, 57, 0xffdc66, 40);
      break;
    default:
      break;
  }
}

function startMatch(setups: PlayerSetup[]): void {
  audio.unlock();
  lastSetups = setups.map((s) => ({ ...s }));
  state = createInitialGameState(lastSetups);
  state.screen = 'playing';
  aiCooldown = 0.65;
  scene3d.setTitleMode(false);
  scene3d.syncNewMatch(state);
  ui.showPlaying();
  refreshVisuals(true);
}

function triggerDiceRoll(): void {
  if (state.screen !== 'playing' || state.phase !== 'rolling' || scene3d.isDiceAnimating()) return;
  audio.play('dice_roll', 0.78);
  const result = rollDhayakattai();
  ui.renderState(state, true);
  scene3d.animateDiceRoll(result, () => {
    applyDiceRoll(state, result);
    aiCooldown = 0.55;
    refreshVisuals(false);
  });
}

function toggleThrowSelection(val: ThrowValue): void {
  audio.play('ui_click', 0.4);
  if (state.phase !== 'moving' || state.tally[val] <= 0) return;

  const activePlayer = state.players[state.currentPlayerIndex];
  const hasJodu = state.pieces.some(
    (p) => p.playerIndex === activePlayer.index && !p.merged && p.isJodu
  );

  const currentCount = state.selectedThrows.filter((x) => x === val).length;

  if (!hasJodu) {
    // Simple single-throw selection when player has no Jodu
    state.selectedThrows = currentCount > 0 ? [] : [val];
  } else {
    // Allow combining multiple throws for Jodu even-sum movement!
    if (currentCount < state.tally[val] && state.selectedThrows.length < 4) {
      state.selectedThrows = [...state.selectedThrows, val];
    } else {
      // Remove all instances of `val` from selection
      state.selectedThrows = state.selectedThrows.filter((x) => x !== val);
    }
  }

  refreshVisuals(false);
}

function handleUndo(): void {
  audio.play('ui_click', 0.5);
  executeUndo(state);
  refreshVisuals(false);
}

function handleRedo(): void {
  audio.play('ui_click', 0.5);
  executeRedo(state);
  refreshVisuals(false);
}

function handleNext(): void {
  audio.play('ui_click', 0.55);
  executeNextTurn(state);
  aiCooldown = 0.55;
  refreshVisuals(false);
}

function handleBringAllSix(): void {
  const fb = executeBringAllSixOut(state);
  playFeedbackEffects(fb.event, 0);
  refreshVisuals(false);
}

function handleFormJodu(a: string, b: string, step: number): void {
  const fb = executeFormJodu(state, { pieceIdA: a, pieceIdB: b, step });
  playFeedbackEffects(fb.event, step);
  refreshVisuals(false);
}

function refreshVisuals(instant: boolean): void {
  const active = state.players[state.currentPlayerIndex];
  const validMoves =
    state.screen === 'playing' && !active.isAI && state.phase === 'moving'
      ? getValidMovesForSelection(state)
      : [];
  scene3d.syncBoardState(state, validMoves, instant);
  ui.renderState(state, scene3d.isDiceAnimating());
  syncWindowGameState();
}

function stepAI(dt: number): void {
  if (state.screen !== 'playing' || state.phase === 'gameover') return;
  const active = state.players[state.currentPlayerIndex];
  if (!active.isAI || scene3d.isDiceAnimating()) return;

  aiCooldown -= dt;
  if (aiCooldown > 0) return;

  if (state.phase === 'rolling') {
    triggerDiceRoll();
    aiCooldown = 0.85;
    return;
  }

  if (state.phase === 'moving') {
    const decision = chooseAIAction(state);
    if (decision.kind === 'all_six') {
      const fb = executeBringAllSixOut(state);
      playFeedbackEffects(fb.event, 0);
    } else if (decision.kind === 'form_jodu') {
      const fb = executeFormJodu(state, {
        pieceIdA: decision.pieceIdA,
        pieceIdB: decision.pieceIdB,
        step: decision.step,
      });
      playFeedbackEffects(fb.event, decision.step);
    } else if (decision.kind === 'move') {
      const fb = executeMove(state, decision.move);
      playFeedbackEffects(fb.event, decision.move.toStep);
    } else {
      executeNextTurn(state);
    }
    aiCooldown = 0.55;
    refreshVisuals(false);
  }
}

function syncWindowGameState(): void {
  if (!window.game) return;
  const active = state.players[state.currentPlayerIndex];
  window.game.state = {
    screen: state.screen,
    score: state.players[0]?.finishedCount ?? 0,
    lives: 6,
    player: {
      index: active.index,
      name: active.name,
      phase: state.phase,
      finished: active.finishedCount,
      throwsRemaining: totalTallyCount(state.tally),
    },
    turnNumber: state.turnNumber,
    winnerIndex: state.winnerIndex,
  };
}

function stepSimulation(dt: number): void {
  if (paused) return;
  stepAI(dt);
  scene3d.update(dt);
  syncWindowGameState();
}

// Initialize game state & boot 3D models
lastSetups = ui.getCurrentSetups();
state = createInitialGameState(lastSetups);

window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 6,
    player: {
      index: 0,
      name: state.players[0].name,
      phase: 'rolling',
      finished: 0,
      throwsRemaining: 0,
    },
    turnNumber: 1,
    winnerIndex: null,
  },
  sim(seconds: number) {
    const step = 1 / 60;
    let rem = Math.max(0, seconds);
    while (rem > 1e-6) {
      const dt = Math.min(step, rem);
      stepSimulation(dt);
      rem -= dt;
    }
  },
  pause() {
    paused = true;
  },
  resume() {
    paused = false;
  },
  rollDice() {
    triggerDiceRoll();
  },
  startMatch() {
    startMatch(ui.getCurrentSetups());
  },
};

async function boot(): Promise<void> {
  // Hydrate mute preference without blocking boot
  loadSetting('dhayam_muted').then((val) => {
    if (val === '1') {
      audio.setMuted(true);
      const btn = document.getElementById('btn-audio');
      if (btn) btn.textContent = 'Sound: Off';
    }
  });

  await scene3d.loadModels();
  scene3d.syncNewMatch(state);
  ui.showTitle();
  syncWindowGameState();

  const timer = new THREE.Timer();
  function animate(time: number) {
    requestAnimationFrame(animate);
    timer.update(time);
    const dt = Math.min(timer.getDelta(), 0.05);
    stepSimulation(dt);
    scene3d.render();
  }
  requestAnimationFrame(animate);
}

boot().catch((err) => {
  console.error('Failed to boot Dhayam 3D:', err);
});
