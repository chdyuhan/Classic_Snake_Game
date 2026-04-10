(function () {
  const GRID_SIZE = 20;
  const TILE_SIZE = 20;
  const TICK_MS = 130;

  const DIRECTIONS = Object.freeze({
    up: Object.freeze({ x: 0, y: -1 }),
    down: Object.freeze({ x: 0, y: 1 }),
    left: Object.freeze({ x: -1, y: 0 }),
    right: Object.freeze({ x: 1, y: 0 })
  });

  const INITIAL_SNAKE = Object.freeze([
    Object.freeze({ x: 8, y: 10 }),
    Object.freeze({ x: 7, y: 10 }),
    Object.freeze({ x: 6, y: 10 })
  ]);

  function clonePosition(position) {
    return { x: position.x, y: position.y };
  }

  function positionsEqual(a, b) {
    return Boolean(a) && Boolean(b) && a.x === b.x && a.y === b.y;
  }

  function getDirectionForInput(input) {
    const key = typeof input === "string" && input.length === 1 ? input.toLowerCase() : input;

    switch (key) {
      case "ArrowUp":
      case "w":
        return DIRECTIONS.up;
      case "ArrowDown":
      case "s":
        return DIRECTIONS.down;
      case "ArrowLeft":
      case "a":
        return DIRECTIONS.left;
      case "ArrowRight":
      case "d":
        return DIRECTIONS.right;
      default:
        return null;
    }
  }

  function isWallCollision(position, gridSize = GRID_SIZE) {
    return (
      position.x < 0 ||
      position.x >= gridSize ||
      position.y < 0 ||
      position.y >= gridSize
    );
  }

  function isSelfCollision(position, snake, willGrow = false) {
    const collisionLength = willGrow ? snake.length : snake.length - 1;

    for (let index = 0; index < collisionLength; index += 1) {
      if (positionsEqual(position, snake[index])) {
        return true;
      }
    }

    return false;
  }

  function placeFood(snake, gridSize = GRID_SIZE, randomFn = Math.random) {
    const occupied = new Set(snake.map(({ x, y }) => `${x},${y}`));
    const openCells = [];

    for (let y = 0; y < gridSize; y += 1) {
      for (let x = 0; x < gridSize; x += 1) {
        const key = `${x},${y}`;
        if (!occupied.has(key)) {
          openCells.push({ x, y });
        }
      }
    }

    if (openCells.length === 0) {
      return null;
    }

    const index = Math.min(
      openCells.length - 1,
      Math.floor(randomFn() * openCells.length)
    );

    return clonePosition(openCells[index]);
  }

  function createInitialState(randomFn = Math.random) {
    const snake = INITIAL_SNAKE.map(clonePosition);

    return {
      gridSize: GRID_SIZE,
      snake,
      direction: clonePosition(DIRECTIONS.right),
      pendingDirection: clonePosition(DIRECTIONS.right),
      food: placeFood(snake, GRID_SIZE, randomFn),
      score: 0,
      isGameOver: false
    };
  }

  function queueDirection(state, nextDirection) {
    if (!nextDirection || state.isGameOver) {
      return state;
    }

    const isReverse =
      nextDirection.x === -state.direction.x &&
      nextDirection.y === -state.direction.y;

    if (isReverse) {
      return state;
    }

    return {
      ...state,
      pendingDirection: clonePosition(nextDirection)
    };
  }

  function advanceState(state, randomFn = Math.random) {
    if (state.isGameOver) {
      return state;
    }

    const direction = clonePosition(state.pendingDirection);
    const currentHead = state.snake[0];
    const nextHead = {
      x: currentHead.x + direction.x,
      y: currentHead.y + direction.y
    };
    const willEat = positionsEqual(nextHead, state.food);

    if (
      isWallCollision(nextHead, state.gridSize) ||
      isSelfCollision(nextHead, state.snake, willEat)
    ) {
      return {
        ...state,
        direction,
        pendingDirection: direction,
        isGameOver: true
      };
    }

    const snake = [nextHead, ...state.snake.map(clonePosition)];
    let score = state.score;
    let food = state.food ? clonePosition(state.food) : null;

    if (willEat) {
      score += 1;
      food = placeFood(snake, state.gridSize, randomFn);
    } else {
      snake.pop();
    }

    return {
      ...state,
      snake,
      direction,
      pendingDirection: direction,
      food,
      score,
      isGameOver: false
    };
  }

  window.SnakeCore = {
    GRID_SIZE,
    TILE_SIZE,
    TICK_MS,
    advanceState,
    createInitialState,
    getDirectionForInput,
    queueDirection
  };
})();
