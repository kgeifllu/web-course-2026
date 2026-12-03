'use strict';

const CELL_SIZE = 20;
const GRID_SIZE = 20;
const MOVE_INTERVAL = 150;
const START_LIVES = 3;

const DIRECTIONS = {
  ArrowUp:    { x: 0,  y: -1 },
  ArrowDown:  { x: 0,  y: 1 },
  ArrowLeft:  { x: -1, y: 0 },
  ArrowRight: { x: 1,  y: 0 },
};

// Model: данные и правила игры
class Model {
  reset() {
    this.snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    this.direction = DIRECTIONS.ArrowRight;
    this.nextDirection = DIRECTIONS.ArrowRight;
    this.score = 0;
    this.lives = START_LIVES;
    this.gameOver = false;
    this.spawnApple();
  }

  setDirection(newDirection) {
    const isOpposite =
      newDirection.x + this.direction.x === 0 &&
      newDirection.y + this.direction.y === 0;

    if (!isOpposite) {
      this.nextDirection = newDirection;
    }
  }

  isSnake(cell, parts = this.snake) {
    return parts.some((part) => part.x === cell.x && part.y === cell.y);
  }

  spawnApple() {
    const freeCells = [];
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (!this.isSnake({ x, y })) {
          freeCells.push({ x, y });
        }
      }
    }

    if (freeCells.length === 0) {
      this.apple = null;
      this.gameOver = true;
      return;
    }

    this.apple = freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  update() {
    this.direction = this.nextDirection;

    const head = {
      x: this.snake[0].x + this.direction.x,
      y: this.snake[0].y + this.direction.y,
    };

    const hitWall = head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE;

    if (hitWall) {
      if (this.lives === 0) {
        this.gameOver = true;
        return;
      }
      this.lives -= 1;
      // выход с противоположной стороны
      head.x = (head.x + GRID_SIZE) % GRID_SIZE;
      head.y = (head.y + GRID_SIZE) % GRID_SIZE;
    }

    this.snake.unshift(head);

    if (this.apple && head.x === this.apple.x && head.y === this.apple.y) {
      this.score += 1;
      this.spawnApple();
    } else {
      this.snake.pop();
    }

    if (this.isSnake(head, this.snake.slice(1))) {
      this.gameOver = true;
    }
  }
}

// View: отображение на странице
class View {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.scoreEl = document.getElementById('score');
    this.livesEl = document.getElementById('lives');
    this.gameOverEl = document.getElementById('game-over');
    this.finalScoreEl = document.getElementById('final-score');
    this.restartBtn = document.getElementById('restart-btn');
  }

  drawCell(cell, color) {
    this.ctx.fillStyle = color;
    this.ctx.fillRect(cell.x * CELL_SIZE, cell.y * CELL_SIZE, CELL_SIZE - 1, CELL_SIZE - 1);
  }

  draw(model) {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    if (model.apple) {
      const centerX = model.apple.x * CELL_SIZE + CELL_SIZE / 2;
      const centerY = model.apple.y * CELL_SIZE + CELL_SIZE / 2;
      this.ctx.fillStyle = '#ff5252';
      this.ctx.beginPath();
      this.ctx.arc(centerX, centerY, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    model.snake.forEach((part, index) => {
      this.drawCell(part, index === 0 ? '#8be38b' : '#4caf50');
    });

    this.scoreEl.textContent = model.score;
    this.livesEl.textContent = model.lives;
  }

  showGameOver(score) {
    this.finalScoreEl.textContent = score;
    this.gameOverEl.hidden = false;
    this.restartBtn.focus();
  }

  hideGameOver() {
    this.gameOverEl.hidden = true;
  }

  bindRestart(handler) {
    this.restartBtn.addEventListener('click', handler);
  }

  bindDirection(handler) {
    document.addEventListener('keydown', (event) => {
      const direction = DIRECTIONS[event.key];
      if (!direction) return;
      event.preventDefault();
      handler(direction);
    });
  }
}

// Controller: связывает Model и View, управляет игровым циклом
class Controller {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.animationId = null;
    this.lastMoveTime = 0;

    this.view.bindRestart(() => this.start());
    this.view.bindDirection((direction) => {
      if (!this.model.gameOver) {
        this.model.setDirection(direction);
      }
    });
  }

  start() {
    cancelAnimationFrame(this.animationId);
    this.model.reset();
    this.view.hideGameOver();
    this.view.draw(this.model);
    this.lastMoveTime = performance.now();
    this.animationId = requestAnimationFrame((time) => this.loop(time));
  }

  loop(timestamp) {
    if (timestamp - this.lastMoveTime >= MOVE_INTERVAL) {
      this.lastMoveTime = timestamp;
      this.model.update();
      this.view.draw(this.model);
    }

    if (this.model.gameOver) {
      this.view.showGameOver(this.model.score);
      return;
    }

    this.animationId = requestAnimationFrame((time) => this.loop(time));
  }
}

const game = new Controller(new Model(), new View());
game.start();
