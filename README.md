# Classic Snake Game

This folder is a fully standalone Snake game.

It does not depend on any files from:
- `H:\AIAgentDir\snake-game`

## Files

- `index.html`: page entry
- `styles.css`: minimal styling
- `snake-core.js`: browser-safe game logic for direct file open
- `game.js`: browser controller and rendering
- `snake-core.mjs`: deterministic game logic
- `snake-core.test.mjs`: core logic tests

## Run

1. Open a terminal in this folder:
   ```powershell
   cd H:\AIAgentDir\GitHub\Classic_Snake_Game
   ```
2. Open `index.html` in a browser.

This works when the file is opened directly from disk, without requiring a local server.

Optional local server:

```powershell
python -m http.server 8000
```

Then visit:

- `http://localhost:8000/`

## Test

```powershell
cd H:\AIAgentDir\GitHub\Classic_Snake_Game
node --test .\snake-core.test.mjs
```

## Manual Check

- Start with Arrow keys, `WASD`, or the Start button.
- Confirm the snake moves one grid cell per tick.
- Confirm food increases score and snake length.
- Confirm food never spawns on the snake.
- Confirm wall collision ends the game.
- Confirm self-collision ends the game.
- Confirm pause and resume work with Space and the button.
- Confirm restart resets the board and score.
