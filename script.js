const player = document.getElementById("player");
const ground = document.querySelector(".ground");
const startScreen = document.getElementById("start-screen");
const startBtn = document.getElementById("start-btn");

let isRunning = false;
let isJumping = false;
let isDucking = false;

function startGame() {
  if (isRunning) return;
  isRunning = true;
  startScreen.classList.add("hidden");
  player.classList.add("running");
  ground.classList.add("running");
}

function jump() {
  if (!isRunning || isJumping) return;

  // Cancel ducking if the player jumps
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
  if (!isRunning || isJumping || isDucking) return;
  isDucking = true;
  player.classList.add("ducking");
}

function stopDuck() {
  isDucking = false;
  player.classList.remove("ducking");
}

// Button & Keyboard Events
startBtn.addEventListener("click", startGame);

document.addEventListener("keydown", (event) => {
  if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === "Space" || event.code === "ArrowUp" || event.code === "KeyW") {
    if (!isRunning) {
      startGame();
    } else {
      jump();
    }
  }

  if (event.code === "ArrowDown" || event.code === "KeyS") {
    startDuck();
  }
});

document.addEventListener("keyup", (event) => {
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    stopDuck();
  }
});