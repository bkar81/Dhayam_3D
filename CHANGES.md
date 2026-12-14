# Dhayam 3D: changes to match the 2D game

## How to upload
Unzip and copy everything over the repository root (the zip has no wrapper folder).

## Files to delete from the repo
None. No file was removed or renamed.

## New files
- `src/dhayam2d/engine.js`, `src/dhayam2d/ai.js`, `src/dhayam2d/test.js`: copies of the 2D game's `src/engine.js`, `src/ai.js` and `src/test.js` (one header comment added). The 3D game now uses the exact same rules engine and computer player as the 2D game.
- `src/dhayam2d/engine.d.ts`, `src/dhayam2d/ai.d.ts`: TypeScript types for those files.
- `tests/*.json`: the 2D game's test positions. They load in the 3D game with Menu > Load.
- `CHANGES.md`: this file.

## Changed files
`index.html`, `src/main.ts`, `src/ui.ts`, `src/rules.ts`, `src/ai.ts`, `src/types.ts`, `src/board.ts`, `src/scene3d.ts`, and the rebuilt `dist/bundle.js`. `src/audio.ts`, `src/platform.ts` and all assets are unchanged.

## Rules now the same as 2D
- Malai is five squares (steps 52 to 56), Dokku is step 57, home (pazham) is 58. The 3D board draws a fifth Malai spot at the corner and moves Dokku beside it.
- Shelter (safe square) rule, cutting, and strike revert one by one, with the forbidden cases, as in 2D.
- A Jodu forms only by moving onto your own coin; cutting a Jodu needs a matching pair; wrong-partner cuts are blocked.
- Roll bonuses (6, 12, extra rolls) are added before throws are used, as in 2D.
- Full check of which throws can still be used, so Next, Undo, Redo and "All 6" behave like 2D.
- Finishing places go on to 2nd, 3rd and 4th instead of stopping at the winner.
- The computer player is the 2D computer player.

## Features added from 2D
- ☰ menu: full screen, auto-move, history, rules, save, load, record, play recording, reset view, new game.
- New game and back button with "Leave the game?" confirm.
- Setup: 2, 3 or 4 players, names, 🤖 computer checkbox per seat, 10 pawn colours with a picker, Random game, record from start, continue saved game.
- Save and Load use the 2D file format, so 2D save files and test files load in 3D, and 3D saves load in 2D.
- Record and Play: recordings use the 2D format, with a replay bar (pause, stop) and a REC dot.
- Which coin? and Jodu dialogs, toasts and messages as in 2D, Undo, Redo, Next, All 6.
- Finishing places screen (🥇🥈🥉) with rematch and new setup.
- Keyboard: Space or Enter to roll, Ctrl+Z undo, Ctrl+Shift+Z or Ctrl+Y redo.
- Full screen is on by default, like the 2D game; turn it off in the menu.
- The 3D board, camera, dice, sounds and effects are kept.

Browser storage keys used: `dhayam3d_save`, `dhayam3d_setup`, `dhayam3d_auto`, `dhayam3d_full`, `dhayam3d_rec`.

## Testing
- `node src/dhayam2d/test.js` runs the 2D rule tests: 58 passed.
- A scripted run of the whole page (setup, full computer games, human turns, undo/redo, save, load of every test file, record and replay, back button, dialogs): 76 checks passed.
- Not checked in a real browser, so please give the 3D board a quick look, especially the fifth Malai spot and Dokku near the corner.

## Rebuilding dist/bundle.js
```
npx esbuild src/main.ts --bundle --format=esm --external:three --external:three/addons/* --external:@dimforge/rapier3d-compat --sourcemap=inline --outfile=dist/bundle.js
```
