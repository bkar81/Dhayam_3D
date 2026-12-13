import {
  GameState,
  GEM_COLOR_LIST,
  GEM_PALETTES,
  GemColorId,
  PlayerSetup,
  THROW_VALUES,
  ThrowValue,
} from './types';
import { getSidesForPlayerCount } from './board';
import {
  canBringAllSixOut,
  getJoduOptions,
  totalTallyCount,
} from './rules';

export interface UICallbacks {
  onStartMatch: (setups: PlayerSetup[]) => void;
  onRollDice: () => void;
  onToggleThrow: (val: ThrowValue) => void;
  onUndo: () => void;
  onRedo: () => void;
  onNext: () => void;
  onBringAllSix: () => void;
  onFormJodu: (pieceIdA: string, pieceIdB: string, step: number) => void;
  onResetView: () => void;
  onToggleAudio: () => boolean;
  onRematch: () => void;
  onOpenSetup: () => void;
  onUiClick: () => void;
}

const DEFAULT_GEMS: GemColorId[] = ['blue', 'amber', 'red', 'lavender'];
const SIDE_NAMES = ['South', 'West', 'North', 'East'];

export class DhayamUI {
  private playerCount: 2 | 3 | 4 = 3;
  private seatConfigs: Array<{ isAI: boolean; gem: GemColorId }> = [
    { isAI: false, gem: DEFAULT_GEMS[0] },
    { isAI: true,  gem: DEFAULT_GEMS[1] },
    { isAI: true,  gem: DEFAULT_GEMS[2] },
    { isAI: true,  gem: DEFAULT_GEMS[3] },
  ];

  // DOM refs
  private hudRoot = document.getElementById('hud-root')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private rulesOverlay = document.getElementById('rules-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private inGameDock = document.getElementById('in-game-dock')!;
  private playerCountRow = document.getElementById('player-count-row')!;
  private seatList = document.getElementById('seat-list')!;
  private playerScoresEl = document.getElementById('player-scores')!;
  private statusBannerEl = document.getElementById('status-banner')!;
  private rollTrayEl = document.getElementById('roll-tray')!;
  private rollTrayTitleEl = document.getElementById('roll-tray-title')!;
  private rollResultRowEl = document.getElementById('roll-result-row')!;
  private tallyGridEl = document.getElementById('tally-grid')!;
  private specialActionsEl = document.getElementById('special-actions')!;
  private btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
  private btnRedo = document.getElementById('btn-redo') as HTMLButtonElement;
  private btnNext = document.getElementById('btn-next') as HTMLButtonElement;
  private btnAudio = document.getElementById('btn-audio') as HTMLButtonElement;
  private victoryTitleEl = document.getElementById('victory-title')!;
  private victorySubtitleEl = document.getElementById('victory-subtitle')!;
  private bottomHintEl = document.getElementById('bottom-hint')!;

  constructor(private cb: UICallbacks) {
    this.bindEvents();
    this.renderSetupSeats();
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.bottomHintEl.textContent = 'Drag to orbit · Pinch to zoom · Tap pawns to move';
    }
  }

  private bindEvents(): void {
    // Player count selector
    this.playerCountRow.querySelectorAll<HTMLButtonElement>('.count-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.cb.onUiClick();
        const cnt = Number(btn.dataset.count) as 2 | 3 | 4;
        this.playerCount = cnt;
        this.playerCountRow.querySelectorAll('.count-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        this.renderSetupSeats();
      });
    });

    document.getElementById('btn-start-game')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onStartMatch(this.getCurrentSetups());
    });

    document.getElementById('btn-rules')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.rulesOverlay.classList.remove('hidden');
    });

    document.getElementById('btn-close-rules')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.rulesOverlay.classList.add('hidden');
    });

    document.getElementById('btn-reset-view')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onResetView();
    });

    this.btnAudio.addEventListener('click', () => {
      const muted = this.cb.onToggleAudio();
      this.btnAudio.textContent = muted ? 'Sound: Off' : 'Sound: On';
    });

    this.rollTrayEl.addEventListener('click', () => {
      if (!this.rollTrayEl.classList.contains('disabled')) {
        this.cb.onRollDice();
      }
    });

    this.rollTrayEl.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !this.rollTrayEl.classList.contains('disabled')) {
        e.preventDefault();
        this.cb.onRollDice();
      }
    });

    this.btnUndo.addEventListener('click', () => this.cb.onUndo());
    this.btnRedo.addEventListener('click', () => this.cb.onRedo());
    this.btnNext.addEventListener('click', () => this.cb.onNext());

    document.getElementById('btn-rematch')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onRematch();
    });

    document.getElementById('btn-setup')!.addEventListener('click', () => {
      this.cb.onUiClick();
      this.cb.onOpenSetup();
    });
  }

  public getCurrentSetups(): PlayerSetup[] {
    const sides = getSidesForPlayerCount(this.playerCount);
    return sides.map((side, idx) => {
      const cfg = this.seatConfigs[idx];
      const pal = GEM_PALETTES[cfg.gem];
      return {
        side,
        name: cfg.isAI ? `${pal.label} AI` : `${pal.label}`,
        gem: cfg.gem,
        isAI: cfg.isAI,
      };
    });
  }

  private renderSetupSeats(): void {
    const sides = getSidesForPlayerCount(this.playerCount);
    this.seatList.innerHTML = '';

    sides.forEach((side, idx) => {
      const cfg = this.seatConfigs[idx];
      const pal = GEM_PALETTES[cfg.gem];

      const row = document.createElement('div');
      row.className = 'seat-row';

      const info = document.createElement('div');
      info.className = 'seat-info';
      const dot = document.createElement('span');
      dot.className = 'gem-dot';
      dot.style.background = pal.hex;
      const label = document.createElement('span');
      label.textContent = `Player ${idx + 1} (${SIDE_NAMES[side]})`;
      info.append(dot, label);

      const controls = document.createElement('div');
      controls.className = 'seat-controls';

      const gemBtn = document.createElement('button');
      gemBtn.type = 'button';
      gemBtn.className = 'mini-pill';
      gemBtn.textContent = pal.label;
      gemBtn.addEventListener('click', () => {
        this.cb.onUiClick();
        // Cycle to next unused gem color
        const used = new Set(
          sides.map((_, i) => (i === idx ? null : this.seatConfigs[i].gem)).filter(Boolean)
        );
        let nextIdx = (GEM_COLOR_LIST.indexOf(cfg.gem) + 1) % GEM_COLOR_LIST.length;
        for (let tries = 0; tries < GEM_COLOR_LIST.length; tries++) {
          const candidate = GEM_COLOR_LIST[nextIdx];
          if (!used.has(candidate)) {
            cfg.gem = candidate;
            break;
          }
          nextIdx = (nextIdx + 1) % GEM_COLOR_LIST.length;
        }
        this.renderSetupSeats();
      });

      const typeBtn = document.createElement('button');
      typeBtn.type = 'button';
      typeBtn.className = `mini-pill ${cfg.isAI ? 'is-ai' : ''}`;
      typeBtn.textContent = cfg.isAI ? 'AI Bot' : 'Human';
      typeBtn.addEventListener('click', () => {
        this.cb.onUiClick();
        cfg.isAI = !cfg.isAI;
        this.renderSetupSeats();
      });

      controls.append(gemBtn, typeBtn);
      row.append(info, controls);
      this.seatList.appendChild(row);
    });
  }

  public showTitle(): void {
    this.hudRoot.style.display = 'none';
    this.titleOverlay.classList.remove('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.inGameDock.style.display = 'none';
  }

  public showPlaying(): void {
    this.hudRoot.style.display = 'flex';
    this.titleOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.inGameDock.style.display = 'flex';
  }

  public renderState(state: GameState, diceBusy: boolean): void {
    if (state.screen === 'title') {
      this.showTitle();
      return;
    }

    this.inGameDock.style.display = 'flex';
    this.titleOverlay.classList.add('hidden');

    if (state.screen === 'gameover' && state.winnerIndex !== null) {
      const winner = state.players[state.winnerIndex];
      this.victoryTitleEl.textContent = `${winner.name} Wins!`;
      this.victorySubtitleEl.textContent = `All 6 ${GEM_PALETTES[winner.gem].label} pawns reached Pazhuthal in ${state.turnNumber} turns.`;
      this.victoryOverlay.classList.remove('hidden');
    } else {
      this.victoryOverlay.classList.add('hidden');
    }

    const activePlayer = state.players[state.currentPlayerIndex];
    const isHumanTurn = !activePlayer.isAI && state.screen === 'playing';

    // 1. Player Score Badges
    this.playerScoresEl.innerHTML = '';
    for (const p of state.players) {
      const pal = GEM_PALETTES[p.gem];
      const badge = document.createElement('div');
      badge.className = `player-badge ${p.index === state.currentPlayerIndex ? 'active' : ''}`;

      const header = document.createElement('div');
      header.className = 'badge-header';
      const dot = document.createElement('span');
      dot.className = 'gem-dot';
      dot.style.background = pal.hex;
      const nm = document.createElement('span');
      nm.textContent = p.name;
      header.append(dot, nm);

      const score = document.createElement('div');
      score.className = 'badge-score';
      score.innerHTML = `${p.finishedCount}/6${p.hasCut ? ' <span class="cut-flag" title="Vettudhal achieved — Malai unlocked">⚔</span>' : ''}`;

      badge.append(header, score);
      this.playerScoresEl.appendChild(badge);
    }

    // 2. Status Banner
    this.statusBannerEl.textContent = state.statusMessage;

    // 3. Velvet Roll Tray
    const canRoll = isHumanTurn && state.phase === 'rolling' && !diceBusy;
    this.rollTrayEl.classList.toggle('disabled', !canRoll);
    if (diceBusy) {
      this.rollTrayTitleEl.textContent = 'Rolling brass dhayakattai...';
    } else if (state.phase === 'rolling') {
      this.rollTrayTitleEl.textContent = activePlayer.isAI
        ? `${activePlayer.name} is rolling...`
        : 'Tap here to roll the dhayakattai';
    } else {
      this.rollTrayTitleEl.textContent = 'Use your throws below';
    }

    // Last roll brass rod visual
    this.rollResultRowEl.innerHTML = '';
    if (state.lastRoll) {
      const makeRod = (pips: number) => {
        const rod = document.createElement('div');
        rod.className = 'brass-rod-chip';
        for (let i = 0; i < pips; i++) {
          const pip = document.createElement('span');
          pip.className = 'brass-pip';
          rod.appendChild(pip);
        }
        return rod;
      };
      const sumBadge = document.createElement('span');
      sumBadge.className = 'roll-sum-badge';
      sumBadge.textContent = state.lastRoll.value === 1 ? 'Dhayam (1)' : `= ${state.lastRoll.value}`;
      this.rollResultRowEl.append(makeRod(state.lastRoll.dieA), makeRod(state.lastRoll.dieB), sumBadge);
    }

    // 4. Throw Tally Grid (1, 2, 3, 4, 5, 6, 12)
    this.tallyGridEl.innerHTML = '';
    // Count how many times each throw value is currently selected
    const selectedCounts = new Map<ThrowValue, number>();
    for (const v of state.selectedThrows) {
      selectedCounts.set(v, (selectedCounts.get(v) ?? 0) + 1);
    }

    for (const val of THROW_VALUES) {
      const cnt = state.tally[val];
      const selCnt = selectedCounts.get(val) ?? 0;
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `tally-chip ${cnt > 0 ? 'has-count' : ''} ${selCnt > 0 ? 'selected' : ''}`;
      chip.disabled = !isHumanTurn || state.phase !== 'moving' || cnt <= 0;

      const vEl = document.createElement('span');
      vEl.className = 'tally-val';
      vEl.textContent = String(val);

      const cEl = document.createElement('span');
      cEl.className = 'tally-cnt';
      cEl.textContent = selCnt > 0 ? `×${cnt} (${selCnt})` : `×${cnt}`;

      chip.append(vEl, cEl);
      chip.addEventListener('click', () => this.cb.onToggleThrow(val));
      this.tallyGridEl.appendChild(chip);
    }

    // 5. Contextual Special Actions (All 6 Out / Form Jodu)
    this.specialActionsEl.innerHTML = '';
    if (isHumanTurn && state.phase === 'moving') {
      if (canBringAllSixOut(state)) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'royal-btn special-btn';
        btn.textContent = '★ Bring All 6 Out (1 + 5)';
        btn.addEventListener('click', () => this.cb.onBringAllSix());
        this.specialActionsEl.appendChild(btn);
      }

      const joduOpts = getJoduOptions(state);
      for (const opt of joduOpts) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'royal-btn special-btn';
        btn.textContent = `⚯ Join Jodu on Square ${opt.step + 1}`;
        btn.addEventListener('click', () => this.cb.onFormJodu(opt.pieceIdA, opt.pieceIdB, opt.step));
        this.specialActionsEl.appendChild(btn);
      }
    }

    // 6. Undo / Redo / Next Buttons
    this.btnUndo.disabled = !isHumanTurn || state.phase !== 'moving' || state.undoStack.length === 0;
    this.btnRedo.disabled = !isHumanTurn || state.phase !== 'moving' || state.redoStack.length === 0;
    const rem = totalTallyCount(state.tally);
    this.btnNext.disabled = !isHumanTurn || state.phase !== 'moving' || rem > 0;
    this.btnNext.textContent = state.pendingExtraRounds > 0 && rem === 0 ? 'Bonus Roll →' : 'Next →';
  }
}
