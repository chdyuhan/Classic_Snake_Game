const {
  GRID_SIZE,
  TILE_SIZE,
  TICK_MS,
  advanceState,
  createInitialState,
  getDirectionForInput,
  queueDirection
} = window.SnakeCore;

const LABELS = {
  ready: "Ready",
  running: "Running",
  paused: "Paused",
  gameOver: "Game Over",
  pause: "Pause",
  resume: "Resume",
  readyTitle: "Ready",
  readySubtitle: "Press Arrow Keys, WASD, or Start",
  pausedTitle: "Paused",
  pausedSubtitle: "Press Space or Resume to continue",
  gameOverTitle: "Game Over",
  gameOverSubtitle: "Press Start to play again"
};

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const controlButtons = document.querySelectorAll("[data-input]");

let state = createInitialState();
let gameTimer = null;
let isRunning = false;
let isPaused = false;
let highScore = Number(localStorage.getItem("snakeHighScore") || 0);

highScoreEl.textContent = highScore;

function updateScoreboard() {
  scoreEl.textContent = state.score;
  highScoreEl.textContent = highScore;
}

function updateStatus() {
  if (state.isGameOver) {
    statusEl.textContent = LABELS.gameOver;
    return;
  }

  if (isPaused) {
    statusEl.textContent = LABELS.paused;
    return;
  }

  if (isRunning) {
    statusEl.textContent = LABELS.running;
    return;
  }

  statusEl.textContent = LABELS.ready;
}

function updatePauseButton() {
  pauseBtn.textContent = isPaused ? LABELS.resume : LABELS.pause;
  pauseBtn.disabled = state.isGameOver || !isRunning;
}

function stopLoop() {
  if (gameTimer) {
    clearInterval(gameTimer);
    gameTimer = null;
  }
}

function startLoop() {
  stopLoop();
  gameTimer = setInterval(tick, TICK_MS);
}

function syncHighScore() {
  if (state.score > highScore) {
    highScore = state.score;
    localStorage.setItem("snakeHighScore", String(highScore));
  }
}

function resetGame() {
  stopLoop();
  state = createInitialState();
  isRunning = false;
  isPaused = false;
  updateScoreboard();
  updateStatus();
  updatePauseButton();
  draw();
}

function startNewGame(initialInput = null) {
  state = createInitialState();

  if (initialInput) {
    const direction = getDirectionForInput(initialInput);
    if (direction) {
      state = {
        ...state,
        direction: { ...direction },
        pendingDirection: { ...direction }
      };
    }
  }

  isRunning = true;
  isPaused = false;
  updateScoreboard();
  updateStatus();
  updatePauseButton();
  draw();
  startLoop();
}

function togglePause() {
  if (state.isGameOver || !isRunning) {
    return;
  }

  isPaused = !isPaused;

  if (isPaused) {
    stopLoop();
  } else {
    startLoop();
  }

  updateStatus();
  updatePauseButton();
  draw();
}

function tick() {
  state = advanceState(state);
  syncHighScore();
  updateScoreboard();

  if (state.isGameOver) {
    isRunning = false;
    isPaused = false;
    stopLoop();
  }

  updateStatus();
  updatePauseButton();
  draw();
}

function drawGrid() {
  ctx.strokeStyle = "#f4e4cb";
  ctx.lineWidth = 1;

  for (let index = 0; index <= GRID_SIZE; index += 1) {
    const position = index * TILE_SIZE;

    ctx.beginPath();
    ctx.moveTo(position, 0);
    ctx.lineTo(position, GRID_SIZE * TILE_SIZE);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, position);
    ctx.lineTo(GRID_SIZE * TILE_SIZE, position);
    ctx.stroke();
  }
}

function drawSnake() {
  state.snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#0b6e31" : "#1a7f37";
    ctx.fillRect(
      segment.x * TILE_SIZE + 1,
      segment.y * TILE_SIZE + 1,
      TILE_SIZE - 2,
      TILE_SIZE - 2
    );
  });
}

function drawFood() {
  if (!state.food) {
    return;
  }

  ctx.fillStyle = "#d81b60";
  ctx.beginPath();
  ctx.arc(
    state.food.x * TILE_SIZE + TILE_SIZE / 2,
    state.food.y * TILE_SIZE + TILE_SIZE / 2,
    TILE_SIZE / 2 - 3,
    0,
    Math.PI * 2
  );
  ctx.fill();
}

function drawOverlay(title, subtitle) {
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 8);
  ctx.font = "16px sans-serif";
  ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 + 24);
}

function drawStateOverlay() {
  if (state.isGameOver) {
    drawOverlay(LABELS.gameOverTitle, LABELS.gameOverSubtitle);
    return;
  }

  if (isPaused) {
    drawOverlay(LABELS.pausedTitle, LABELS.pausedSubtitle);
    return;
  }

  if (!isRunning) {
    drawOverlay(LABELS.readyTitle, LABELS.readySubtitle);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawSnake();
  drawFood();
  drawStateOverlay();
}

function handleDirectionInput(input) {
  const direction = getDirectionForInput(input);

  if (!direction) {
    return;
  }

  if (state.isGameOver || !isRunning) {
    startNewGame(input);
    return;
  }

  if (isPaused) {
    isPaused = false;
    startLoop();
  }

  state = queueDirection(state, direction);
  updateStatus();
  updatePauseButton();
  draw();
}

window.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
  }

  if (event.key === " ") {
    if (state.isGameOver || !isRunning) {
      startNewGame();
      return;
    }

    togglePause();
    return;
  }

  handleDirectionInput(event.key);
});

startBtn.addEventListener("click", () => {
  startNewGame();
});

pauseBtn.addEventListener("click", () => {
  togglePause();
});

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    handleDirectionInput(button.dataset.input);
  });
});

resetGame();
