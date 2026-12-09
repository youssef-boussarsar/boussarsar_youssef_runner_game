const gameArea = document.getElementById("game-area");
const player = document.getElementById("player");
const ground = document.querySelector(".ground");
const obstaclesContainer = document.getElementById("obstacles-container");
const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("game-over-screen");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

let isRunning = false;
let isGameOver = false;
let isJumping = false;
let isDucking = false;
let spawnTimeout = null;
let collisionLoopId = null;

function startGame() {
  if (isRunning) return;

  isRunning = true;
  isGameOver = false;
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  gameArea.classList.remove("paused");
  player.classList.remove("hit");
  player.classList.add("running");
  ground.classList.add("running");

  scheduleNextObstacle();
  collisionLoopId = requestAnimationFrame(checkCollisions);
}

function resetGame() {
  clearTimeout(spawnTimeout);
  cancelAnimationFrame(collisionLoopId);

  obstaclesContainer.innerHTML = "";
  player.classList.remove("jump", "ducking", "running", "hit");
  ground.classList.remove("running");

  isRunning = false;
  isGameOver = false;
  isJumping = false;
  isDucking = false;

  startGame();
}

function jump() {
  if (!isRunning || isGameOver || isJumping) return;

  if (isDucking) {
    stopDuck();
  }

  isJumping = true;
  player.classList.add("jump");

  player.addEventListener(
    "animationend",
    () => {
      player.classList.remove("jump");
      isJumping = false;
    },
    { once: true }
  );
}

function startDuck() {
  if (!isRunning || isGameOver || isJumping || isDucking) return;
  isDucking = true;
  player.classList.add("ducking");
}

function stopDuck() {
  isDucking = false;
  player.classList.remove("ducking");
}

function spawnObstacle() {
  if (!isRunning || isGameOver) return;

  const obstacle = document.createElement("div");
  const isAerial = Math.random() < 0.42;

  obstacle.classList.add("obstacle", isAerial ? "obstacle-air" : "obstacle-ground");
  obstaclesContainer.appendChild(obstacle);

  obstacle.addEventListener(
    "animationend",
    () => {
      obstacle.remove();
    },
    { once: true }
  );

  scheduleNextObstacle();
}

function scheduleNextObstacle() {
  const delay = Math.floor(Math.random() * 900) + 1200; // 1.2s to 2.1s
  spawnTimeout = setTimeout(spawnObstacle, delay);
}

function checkCollisions() {
  if (!isRunning || isGameOver) return;

  const playerRect = player.getBoundingClientRect();
  const pad = 5; // Forgiving hitbox margin in pixels
  const obstacles = obstaclesContainer.querySelectorAll(".obstacle");

  for (const obstacle of obstacles) {
    const obsRect = obstacle.getBoundingClientRect();

    const isColliding =
      playerRect.right - pad > obsRect.left + pad &&
      playerRect.left + pad < obsRect.right - pad &&
      playerRect.bottom - pad > obsRect.top + pad &&
      playerRect.top + pad < obsRect.bottom - pad;

    if (isColliding) {
      handleGameOver();
      return;
    }
  }

  collisionLoopId = requestAnimationFrame(checkCollisions);
}

function handleGameOver() {
  isGameOver = true;
  isRunning = false;

  clearTimeout(spawnTimeout);
  cancelAnimationFrame(collisionLoopId);

  gameArea.classList.add("paused");
  player.classList.add("hit");
  gameOverScreen.classList.remove("hidden");
}

// Button & Keyboard Events
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", resetGame);

document.addEventListener("keydown", (event) => {
  if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
    if (!isRunning && !isGameOver) {
      startGame();
    } else if (isRunning) {
      jump();
    }
  }

  if (event.code === "ArrowDown" || event.code === "KeyS") {
    startDuck();
  }

  if (event.code === "Enter" && isGameOver) {
    resetGame();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    stopDuck();
  }
});