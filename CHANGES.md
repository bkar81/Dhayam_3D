# Dhayam 3D: changes to match the 2D game

## How to upload
Unzip and copy everything over the repository root (the zip has no wrapper folder).

## Files to delete from the repo
None. No file was removed or renamed.

## New files
- `src/dhayam2d/engine.js`, `src/dhayam2d/ai.js`, `src/dhayam2d/test.js`: copies of the 2D game's `src/engine.js`, `src/ai.js` and `src/test.js` (one header comment added). The 3D game now uses the exact same rules engine and computer player as the 2D game.
- `src/dhayam2d/engine.d.ts`, `src/dhayam2d/ai.d.ts`: TypeScript types for those files.
- `tests/*.json`: the 2D game's test positions. They load in the 3D game with Menu > Load.
- `src/gemcoin.ts`: builds the 3D gem coins.
- `assets/audio/celebrate_first.mp3`, `assets/audio/celebrate.mp3`: celebration music.
- `assets/textures/gems/*.webp`: gem and gold pictures for the coins.
- `CHANGES.md`: this file.
- Pictures copied from the 2D game:
  - `assets/textures/boards/board_silk.webp`, `assets/textures/boards/board_emperors.webp` (the two 2D boards, selectable in 3D)
  - `assets/textures/mats/mat_*.webp` (10 velvet dice mats, one per coin colour)
  - `assets/images/coins/coin_*.webp` (10 coin pictures)
  - `assets/images/route_amber.webp`, `assets/images/dice_logo.webp`, `assets/images/bot.svg`

## Changed files
`index.html`, `src/main.ts`, `src/ui.ts`, `src/rules.ts`, `src/ai.ts`, `src/types.ts`, `src/board.ts`, `src/scene3d.ts`, and the rebuilt `dist/bundle.js`. `src/audio.ts`, `src/platform.ts` and the existing assets are unchanged.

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

## Second round: the board follows the coin colours, and Malai and Dokku match 2D
- Each player's name ribbon is painted on the board at their arm end, in their coin colour with their coin picture, as in 2D ("Player 1 · Red", or the name). It changes when colours or names change.
- The dice tray in 3D and the roll panel show the current player's velvet mat in their colour, fading on each turn change, as in 2D.
- Coin pictures (not plain dots) in the turn bar, player chips, colour picker, Which coin?, finishing places and rules.
- The roll tray glows and the dice give a small hop every 3 seconds while you can roll, as in 2D.
- 🎨 Board in the menu: the original 3D board, Satin Silk or Wooden 4 Emperors (the 2D boards). The choice is saved (`dhayam3d_board`).
- 🔍 button zooms in on the current player's corner, and tapping it again zooms out.
- Crowded square close-up: tapping a square with 5 or more coins opens a list of them by player, and you can pick your own coin or Jodu from it, as in 2D.
- 🔊 / 🔇 sound button, 🤖 computer icon, and the 2D logo, coin row and route picture in the menu, setup, history and rules.
- Malai 1 to 5, Dokku and finished coins now stand exactly where the 2D game puts them: Malai 1 to 4 run up beside your own arm, Malai 5 turns into the corner, and Dokku sits in the corner next to the crossed square. Finished coins line up in the corner below your Malai.
- Malai and Dokku have no extra marks or numbers on the board; their coins stand at the same spots as in 2D.
- When more than one coin is on a Malai spot or Dokku, the extra coins line up beside it away from the arm, as in 2D, instead of crowding on one spot.

## Third round: coins sharing a square, and Topaz
- The 3D coin itself is unchanged. When coins share a spot they get smaller and spread out inside it, like the 2D layout:
  - 2 coins side by side, 3 in a triangle, 4 in a 2 by 2 group, 5 or 6 in two rows.
  - Over 6 coins on one square: one coin per player with a small red number badge for how many they have there, and each Jodu on its own (as in 2D).
  - Malai and Dokku: a single coin is slightly smaller than on the track; extra coins are smaller still and line up beside the spot.
  - Coins at home in the centre and finished coins are smaller and use the 2D game's places, so they no longer overlap.
- Player name labels stay on the board below the end of each player's arm, in their colour, and turn with the board. Seats with no player have no label.
- Diamond is now called Topaz and is a clear blue (3D pawn, ribbon colour and coin picture), so it no longer looks like Pearl. The colour id inside save files and recordings is still `diamond`, so 2D and older 3D save files load as before. Old player names "Diamond" are treated as a default name.
- Changed picture: `assets/images/coins/coin_diamond.webp` (tinted blue for Topaz).

## Fourth round: dark board fix and a bluer Topaz
- Fixed the board top showing a large black area on some phones and graphics cards, with only the near edge showing the pattern. The smaller copies of the board picture that the graphics card makes for far-away parts of the board (mipmaps) came out black on that hardware. The game now makes those smaller copies itself from the board picture, so the whole board shows its colours at every distance and angle.
- Topaz is about 20% bluer again (3D pawn, ribbon colour and coin picture) so it is clearly different from Pearl.
- Coins that share a square were checked again against the 2D layout: every group of 2 to 6 coins stays inside its square, and 7 or more coins show one coin per player with a count.

Browser storage keys used: `dhayam3d_save`, `dhayam3d_setup`, `dhayam3d_auto`, `dhayam3d_full`, `dhayam3d_rec`.

## Fifth round: gem coins
- Every coin is now a 3D gem coin: a gem head and body, a gold beaded ring at the neck and a gold lotus base. The gems use Karthik's own gem pictures; the gold ring and base use his beaded and lotus strip pictures. New file `src/gemcoin.ts` builds the coin; `src/scene3d.ts` uses it instead of `assets/models/pawn.glb` (that file is no longer loaded and can stay in the repo or be deleted).
- The 10 coins and their names: Topaz, Amber, Sapphire, Tanzanite, Amethyst, Pink, Ruby, Emerald, Black, Diamond. The colour picker and the rules page show them in that order.
- Colour ids inside save files and recordings are unchanged (Topaz = `diamond`, Sapphire = `blue`, Tanzanite = `violet`, Amethyst = `lavender`, Ruby = `red`, Emerald = `green`, Diamond = `pearl`), so 2D and older 3D save files still load. A player still called by an old colour name (Blue, Pearl, Violet and so on) gets the new name when the file loads; names people typed are kept.
- Ribbon colours, board colours and the coin pictures match the new gems. New coin pictures are renders of the 3D coins.
- New mats for Topaz and Tanzanite from Karthik's pictures.
- New folder `assets/textures/gems/`: `gem_<id>.webp` for each colour, `gold_beads.webp`, `gold_lotus.webp`. Only the colours in a game are loaded.

## Sixth round: a celebration for every finish
- When a player finishes (1st, 2nd, 3rd), a celebration card now appears: their coin, their name, their place with a medal, and falling confetti, with gold bursts on the board. Before this, a finish only played a short sound and a line of text, and a computer player moved on in under a second.
- Celebration music made for the game: `assets/audio/celebrate_first.mp3` (about 5.5 seconds, a grander fanfare for 1st place) and `assets/audio/celebrate.mp3` (about 3.7 seconds, for the other places). The background music goes quieter while it plays. No music when the sound is off.
- Play waits on the card, computer players too, until someone taps Continue (or presses Enter, Space, Escape or the phone's back button). Continue also passes the turn, so there's no separate Next tap.
- When the last place is decided, the last finisher's card shows first, then the results screen.
- During a replay the card shows for about 3 seconds and the replay carries on by itself.
- Changed files: `index.html` (card and its styles), `src/main.ts`, `src/audio.ts`.

## Testing
- `node src/dhayam2d/test.js` runs the 2D rule tests: 58 passed.
- A scripted run of the whole page (setup, full computer games, human turns, undo/redo, save, load of every test file, record and replay, back button, dialogs, ribbons, mats, board picker, zoom, crowded-square close-up, Topaz name): 106 checks passed (updated for the new colour names, and now checking that a celebration card shows for each finish, that a computer player waits on it, and that Continue passes the turn and leads to the results). A separate check loads an old save with Blue, Pearl, Violet and Gold players and gets Sapphire, Diamond, Tanzanite (typed name kept) and Amber.
- A position check: every Malai, Dokku and track spot is apart from the others; Dokku is about 0.6 squares from Malai 5, like 2D. Coins sharing a square stay inside it without overlapping.
- Not checked in a real browser, and no screenshots could be made here. Please look at the board in a browser, especially the gem coins up close, coins sharing a square, and the Topaz colour.

## Rebuilding dist/bundle.js
```
npx esbuild src/main.ts --bundle --format=esm --external:three --external:three/addons/* --external:@dimforge/rapier3d-compat --sourcemap=inline --outfile=dist/bundle.js
```
