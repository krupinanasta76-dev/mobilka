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
let solution = [];
let given = [];
let selected = null;
let activeNum = null;
let mistakes = 0;
let score = 0;
let seconds = 0;
let timer = null;
let gameOver = false;

function formatTime(s) {
  const min = String(Math.floor(s / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return min + ":" + sec;
}

function canPlace(boardArr, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (boardArr[row * 9 + i] === num) return false;
    if (boardArr[i * 9 + col] === num) return false;
  }

  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (boardArr[(startRow + r) * 9 + startCol + c] === num) return false;
    }
  }
  return true;
}

function solveSudoku(boardArr) {
  const arr = boardArr.slice();
  function backtrack() {
    const empty = arr.indexOf(0);
    if (empty === -1) return true;
    const row = Math.floor(empty / 9);
    const col = empty % 9;
    for (let num = 1; num <= 9; num++) {
      if (canPlace(arr, row, col, num)) {
        arr[empty] = num;
        if (backtrack()) return true;
        arr[empty] = 0;
      }
    }
    return false;
  }
  return backtrack() ? arr : null;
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
  solution = solveSudoku(grid);

  // Fallback: попробовать другую головоломку, если у первой нет решения
  if (!solution) {
    const other = puzzles.find((p) => p !== puzzle) || puzzle;
    grid = other.split("").map(Number);
    solution = solveSudoku(grid);
  }

  // Последний fallback на заведомо решаемую головоломку
  if (!solution) {
    const fallback = "000260701680070090190004500820100040004602900050003028009300074040050036703018000";
    grid = fallback.split("").map(Number);
    solution = solveSudoku(grid);
  }

  given = grid.map((value) => value !== 0);
  selected = null;
  activeNum = null;
  mistakes = 0;
  score = 0;
  seconds = 0;
  gameOver = false;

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
  gameOver = true;
  clearInterval(timer);
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.hidden = false;
}

function place(num) {
  activeNum = num;
  draw();

  if (gameOver) return;
  if (selected === null || given[selected] || grid[selected] === num) return;
  if (!solution) return;

  // Проверяем ход по решению: цифры ставятся только правильные.
  if (solution[selected] !== num) {
    mistakes++;
    score = Math.max(0, score - 5);
    mistakesEl.textContent = mistakes + " / 3";
    scoreEl.textContent = score;
    cells[selected].classList.add("wrong");
    setTimeout(draw, 400);

    if (mistakes >= 3) {
      endGame("Игра окончена", "Вы сделали 3 ошибки. Попробуйте ещё раз!");
    }
    return;
  }

  grid[selected] = num;
  score += 10;
  scoreEl.textContent = score;
  draw();

  if (!grid.includes(0)) {
    score += 100;
    scoreEl.textContent = score;
    endGame("Победа! 🎉", "Время: " + formatTime(seconds) + " • Очки: " + score);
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
