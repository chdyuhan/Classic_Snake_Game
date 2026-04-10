import test from "node:test";
import assert from "node:assert/strict";

import {
  DIRECTIONS,
  advanceState,
  createInitialState,
  placeFood,
  queueDirection
} from "./snake-core.mjs";

test("advanceState moves the snake one tile in the current direction", () => {
  const state = createInitialState(() => 0);
  const nextState = advanceState(state, () => 0);

  assert.deepEqual(nextState.snake, [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 }
  ]);
  assert.equal(nextState.score, 0);
  assert.equal(nextState.isGameOver, false);
});

test("queueDirection ignores a direct reverse turn", () => {
  const state = createInitialState(() => 0);
  const nextState = queueDirection(state, DIRECTIONS.left);

  assert.deepEqual(nextState.pendingDirection, DIRECTIONS.right);
});

test("advanceState grows the snake and increments score after eating food", () => {
  const state = {
    gridSize: 20,
    snake: [
      { x: 8, y: 10 },
      { x: 7, y: 10 },
      { x: 6, y: 10 }
    ],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 },
    food: { x: 9, y: 10 },
    score: 0,
    isGameOver: false
  };

  const nextState = advanceState(state, () => 0);

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 9, y: 10 });
  assert.ok(
    nextState.food &&
      nextState.snake.every(
        (segment) =>
          segment.x !== nextState.food.x || segment.y !== nextState.food.y
      )
  );
});

test("advanceState marks game over when the snake hits a wall", () => {
  const state = {
    gridSize: 20,
    snake: [
      { x: 19, y: 5 },
      { x: 18, y: 5 },
      { x: 17, y: 5 }
    ],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 },
    food: { x: 0, y: 0 },
    score: 0,
    isGameOver: false
  };

  const nextState = advanceState(state, () => 0);

  assert.equal(nextState.isGameOver, true);
});

test("advanceState marks game over when the snake hits its body", () => {
  const state = {
    gridSize: 20,
    snake: [
      { x: 4, y: 4 },
      { x: 4, y: 5 },
      { x: 5, y: 5 },
      { x: 5, y: 4 },
      { x: 5, y: 3 }
    ],
    direction: { x: 1, y: 0 },
    pendingDirection: { x: 1, y: 0 },
    food: { x: 0, y: 0 },
    score: 0,
    isGameOver: false
  };

  const nextState = advanceState(state, () => 0);

  assert.equal(nextState.isGameOver, true);
});

test("placeFood chooses only from unoccupied cells", () => {
  const food = placeFood(
    [
      { x: 0, y: 0 },
      { x: 1, y: 0 }
    ],
    2,
    () => 0
  );

  assert.deepEqual(food, { x: 0, y: 1 });
});
