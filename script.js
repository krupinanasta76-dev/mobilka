const board = document.getElementById("board");
const cells = [...board.children];
const numpad = document.getElementById("numpad");
const timerEl = document.getElementById("timer");
const mistakesEl = document.getElementById("mistakes");
const scoreEl = document.getElementById("score");
const diffLabel = document.getElementById("diffLabel");
const difficulty = document.getElementById("difficulty");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");

let grid = [];
let given = [];
let selected = null;
let activeNum = null;
let mistakes = 0;
let score = 0;
let seconds = 0;
let timer = null;

function formatTime(s) {
  const min = String(Math.floor(s / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return min + ":" + sec;
}

function canPlace(row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (grid[row * 9 + i] === num) return false;
    if (grid[i * 9 + col] === num) return false;
  }

  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (grid[(startRow + r) * 9 + startCol + c] === num) return false;
    }
  }
  return true;
}

function draw() {
  cells.forEach((cell, i) => {
    cell.className = "cell";
    cell.textContent = grid[i] || "";

    if (given[i]) cell.classList.add("given");
    if (!given[i] && grid[i]) cell.classList.add("user");
    if (activeNum !== null && grid[i] === activeNum && i !== selected) {
      cell.classList.add("same");
    }
    if (i === selected) cell.classList.add("selected");
  });
}

function newGame() {
  const level = difficulty.selectedOptions[0];
  const puzzles = [level.dataset.p1, level.dataset.p2];
  const puzzle = puzzles[Math.floor(Math.random() * puzzles.length)];

  grid = puzzle.split("").map(Number);
  given = grid.map((value) => value !== 0);
  selected = null;
  activeNum = null;
  mistakes = 0;
  score = 0;
  seconds = 0;

  mistakesEl.textContent = "0 / 3";
  scoreEl.textContent = "0";
  diffLabel.textContent = level.dataset.name;
  timerEl.textContent = "00:00";
  overlay.hidden = true;

  clearInterval(timer);
  timer = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);

  draw();
}

function endGame(title, text) {
  clearInterval(timer);
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.hidden = false;
}

function place(num) {
  activeNum = num;
  draw();

  if (selected === null || given[selected] || grid[selected] === num) return;

  const row = Math.floor(selected / 9);
  const col = selected % 9;

  if (!canPlace(row, col, num)) {
    mistakes++;
    score = Math.max(0, score - 5);
    mistakesEl.textContent = mistakes + " / 3";
    scoreEl.textContent = score;
    cells[selected].classList.add("wrong");
    setTimeout(draw, 400);

    if (mistakes >= 3) endGame("Игра окончена 🥀", "Слишком много ошибок");
    return;
  }

  grid[selected] = num;
  score += 10;
  scoreEl.textContent = score;
  draw();

  if (!grid.includes(0)) {
    score += 100;
    scoreEl.textContent = score;
    endGame("Победа! 🌸", "Время " + formatTime(seconds) + " · Очки " + score);
  }
}

board.addEventListener("click", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell) return;
  selected = cells.indexOf(cell);
  activeNum = grid[selected] || null;
  draw();
});

numpad.addEventListener("click", (event) => {
  const button = event.target.closest(".num-btn");
  if (button) place(Number(button.dataset.num));
});

document.getElementById("newGameBtn").addEventListener("click", newGame);
document.getElementById("overlayBtn").addEventListener("click", newGame);
difficulty.addEventListener("change", newGame);

newGame();
