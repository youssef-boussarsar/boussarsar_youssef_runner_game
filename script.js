const gameArea = document.getElementById("game-area");
const player = document.getElementById("player");
const ground = document.querySelector(".ground");
const obstaclesContainer = document.getElementById("obstacles-container");
const startScreen = document.getElementById("start-screen");
const gameOverScreen = document.getElementById("game-over-screen");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const finalScoreEl = document.getElementById("final-score");
const scoreBox = scoreEl.closest(".score-box");

const STORAGE_KEY = "neon_runner_high_score";

let isRunning = false;
let isGameOver = false;
let isJumping = false;
let isDucking = false;
let score = 0;
let highScore = Number(localStorage.getItem(STORAGE_KEY)) || 0;
let lastMilestone = 0;
let gameOverTime = 0;

let scoreInterval = null;
let spawnTimeout = null;
let collisionLoopId = null;

// Display saved high score on initial load
highScoreEl.textContent = formatScore(highScore);

function formatScore(value) {
  return String(value).padStart(4, "0");
}

function updateScoreDisplay() {
  scoreEl.textContent = formatScore(score);

  if (score > highScore) {
    highScore = score;
    highScoreEl.textContent = formatScore(highScore);
  }

  // Visual flash every 100 points
  const currentMilestone = Math.floor(score / 100);
  if (currentMilestone > lastMilestone) {
    lastMilestone = currentMilestone;
    scoreBox.classList.add("milestone");
    setTimeout(() => scoreBox.classList.remove("milestone"), 400);
  }
}

function getObstacleDuration() {
  // Starts at 1.8s and speeds up by 0.1s every 100 points (minimum 0.95s)
  const level = Math.floor(score / 100);
  return Math.max(0.95, 1.8 - level * 0.1);
}

function startGame() {
  if (isRunning) return;

  isRunning = true;
  isGameOver = false;
  score = 0;
  lastMilestone = 0;
  updateScoreDisplay();

  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  gameArea.classList.remove("paused");
  player.classList.remove("hit");
  player.classList.add("running");
  ground.classList.add("running");

  // Distance-based score tick
  scoreInterval = setInterval(() => {
    if (!isRunning || isGameOver) return;
    score += 1;
    updateScoreDisplay();
  }, 100);

  scheduleNextObstacle();
  collisionLoopId = requestAnimationFrame(checkCollisions);
}

function resetGame() {
  clearInterval(scoreInterval);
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
  const duration = getObstacleDuration();

  obstacle.classList.add("obstacle", isAerial ? "obstacle-air" : "obstacle-ground");
  obstacle.style.animationDuration = `${duration.toFixed(2)}s`;
  obstaclesContainer.appendChild(obstacle);

  obstacle.addEventListener(
    "animationend",
    () => {
      if (isRunning && !isGameOver) {
        score += 10; // Bonus for successfully dodging an obstacle
        updateScoreDisplay();
      }
      obstacle.remove();
    },
    { once: true }
  );

  scheduleNextObstacle();
}

function scheduleNextObstacle() {
  const speedRatio = getObstacleDuration() / 1.8;
  const minDelay = Math.max(850, Math.floor(1200 * speedRatio));
  const randomRange = Math.floor(850 * speedRatio);
  const delay = Math.floor(Math.random() * randomRange) + minDelay;

  spawnTimeout = setTimeout(spawnObstacle, delay);
}

function checkCollisions() {
  if (!isRunning || isGameOver) return;

  const playerRect = player.getBoundingClientRect();
  const pad = 5;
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
  gameOverTime = Date.now();

  clearInterval(scoreInterval);
  clearTimeout(spawnTimeout);
  cancelAnimationFrame(collisionLoopId);

  localStorage.setItem(STORAGE_KEY, String(highScore));
  finalScoreEl.textContent = score;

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
    } else if (isGameOver && event.code === "Space" && Date.now() - gameOverTime > 350) {
      resetGame();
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