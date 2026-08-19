const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreElement = document.getElementById("score");
const currentLevelDisplay = document.getElementById("currentLevelDisplay");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const levelSelect = document.getElementById("levelSelect");
const highScoresList = document.getElementById("highScoresList");
const gameMusic = document.getElementById("gameMusic");

const gridSize = 20;
let snake, dx, dy, food, score, gameInterval;
let gameRunning = false;
let isPaused = false;
let currentSpeed = 200; // Vitès pa defo

// Chache Top 3 High Scores nan memwa a
let highScores = JSON.parse(localStorage.getItem("snakeTop3")) || [0, 0, 0];
updateHighScoreUI();

// Lè moun klike sou Kòmanse
startBtn.addEventListener("click", () => {
    if (!gameRunning) {
        initGame();
        playMusic();
    }
});

// Lè moun klike sou Pòz sou ekran an
pauseBtn.addEventListener("click", togglePause);

// Fonksyon pou jwe mizik la
function playMusic() {
    gameMusic.play().catch(error => {
        console.log("Navigatè a bloke mizik la otomatikman. L ap jwe depi jwè a klike sou ekran an.");
    });
}

function initGame() {
    snake = [
        { x: 160, y: 200 },
        { x: 140, y: 200 },
        { x: 120, y: 200 }
    ];
    dx = gridSize;
    dy = 0;
    score = 0;
    scoreElement.innerText = score;
    gameRunning = true;
    isPaused = false;
    startBtn.style.display = "none";
    levelSelect.disabled = true; // Bloke chanjman nivo pandan y ap jwe

    // Kalkile vitès la selon Nivo a (Level 1 pi lan = 150ms, Level 10 pi rapid = 35ms)
    let selectedLevel = parseInt(levelSelect.value);
    currentLevelDisplay.innerText = selectedLevel;
    currentSpeed = 200 - (selectedLevel * 15); 

    createFood();
    clearInterval(gameInterval);
    gameInterval = setInterval(mainGameLoop, currentSpeed);
}

function mainGameLoop() {
    if (isPaused) return; // Si l nan pòz, pa fè anyen

    if (hasGameEnded()) {
        gameMusic.pause();
        gameMusic.currentTime = 0; // Rekòmanse mizik la pou pwochen fwa
        
        alert(`Jwèt la fini! Ou fè ${score} pwen.`);
        saveHighScore(score);

        gameRunning = false;
        startBtn.innerText = "Rejwe";
        startBtn.style.display = "inline-block";
        levelSelect.disabled = false; // Pèmèt chanje nivo ankò
        clearInterval(gameInterval);
        return;
    }

    clearCanvas();
    drawFood();
    moveSnake();
    drawSnake();
}

// Fonksyon pou aktive oswa retire Pòz
function togglePause() {
    if (!gameRunning) return;
    
    if (!isPaused) {
        isPaused = true;
        pauseBtn.innerText = "▶️";
        gameMusic.pause(); // Mete mizik la an pòz tou
    } else {
        isPaused = false;
        pauseBtn.innerText = "⏸️";
        gameMusic.play();
    }
}

function clearCanvas() {
    ctx.fillStyle = "#111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawSnake() {
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "#2f855a" : "#48bb78";
        ctx.fillRect(part.x, part.y, gridSize, gridSize);
        ctx.strokeStyle = "#111";
        ctx.strokeRect(part.x, part.y, gridSize, gridSize);
    });
}

function moveSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    snake.unshift(head);

    if (snake[0].x === food.x && snake[0].y === food.y) {
        score += 10;
        scoreElement.innerText = score;
        createFood();
    } else {
        snake.pop();
    }
}

function createFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
        y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
    };
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) createFood();
    });
}

function drawFood() {
    ctx.fillStyle = "#f00f07";
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
}

function hasGameEnded() {
    if (snake[0].x < 0 || snake[0].x >= canvas.width || snake[0].y < 0 || snake[0].y >= canvas.height) return true;
    for (let i = 1; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }
    return false;
}

// Jere bouton klavye yo (Flèch + Spacebar pou Pòz + Enter pou Kòmanse/Rejwe)
document.addEventListener("keydown", (event) => {
    const keyPressed = event.key;

    // 1. Bouton Enter pou Kòmanse oswa Rejwe jwèt la
    if (keyPressed === "Enter") {
        event.preventDefault(); // Anpeche navigatè a refè dènye aksyon an
        
        // Si bouton Kòmanse/Rejwe a vizib (sa vle di jwèt la poko lanse oswa li fini)
        if (startBtn.style.display !== "none") {
            if (!gameRunning) {
                initGame();
                playMusic();
            }
        }
        return; // Nou soti nan fonksyon an pou l pa al deklanche lòt bouton
    }

    // 2. Bouton Spacebar (" ") pou Pòz
    if (keyPressed === " " || event.code === "Space") {
        event.preventDefault(); 
        togglePause();
        return;
    }

    if (isPaused) return; // Si jwèt la nan pòz, flèch yo pa dwe mache

    // 3. Kontwòl Direksyon Koulèv la (Flèch yo)
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if ((keyPressed === "ArrowLeft" || keyPressed === "Left") && !goingRight) { dx = -gridSize; dy = 0; }
    if ((keyPressed === "ArrowUp" || keyPressed === "Up") && !goingDown) { dx = 0; dy = -gridSize; }
    if ((keyPressed === "ArrowRight" || keyPressed === "Right") && !goingLeft) { dx = gridSize; dy = 0; }
    if ((keyPressed === "ArrowDown" || keyPressed === "Down") && !goingUp) { dx = 0; dy = gridSize; }
});
// Jere bouton telefòn yo
document.getElementById("btnLeft").addEventListener("click", () => { if (dx === 0 && !isPaused) { dx = -gridSize; dy = 0; } });
document.getElementById("btnUp").addEventListener("click", () => { if (dy === 0 && !isPaused) { dx = 0; dy = -gridSize; } });
document.getElementById("btnRight").addEventListener("click", () => { if (dx === 0 && !isPaused) { dx = gridSize; dy = 0; } });
document.getElementById("btnDown").addEventListener("click", () => { if (dy === 0 && !isPaused) { dx = 0; dy = gridSize; } });

// Fonksyon pou sove ak triye Top 3 pwen yo
function saveHighScore(currentScore) {
    highScores.push(currentScore); // Ajoute nouvo pwen an
    highScores.sort((a, b) => b - a); // Triye yo soti nan pi gwo rive nan pi piti
    highScores = highScores.slice(0, 3); // Kenbe sèlman 3 premye yo
    localStorage.setItem("snakeTop3", JSON.stringify(highScores)); // Sove l nan memwa a
    updateHighScoreUI();
}

// Mete Meni HighScore la ajou sou ekran an
function updateHighScoreUI() {
    highScoresList.innerHTML = `
        <li>🥇 ${highScores[0] || 0}</li>
        <li>🥈 ${highScores[1] || 0}</li>
        <li>🥉 ${highScores[2] || 0}</li>
    `;
 }
 // Seleksyon nouvo bouton yo pou Meni an
const menuToggleBtn = document.getElementById("menuToggleBtn");
const gameMenu = document.getElementById("gameMenu");
const closeMenuBtn = document.getElementById("closeMenuBtn");

// Louvri Meni an lè w klike sou bouton "☰ Meni" a
menuToggleBtn.addEventListener("click", () => {
    gameMenu.classList.add("open");
    
    // Si jwèt la t ap mache, nou mete l an pòz otomatikman pou kòlèv la pa mouri
    if (gameRunning && !isPaused) {
        togglePause();
    }
});

// Fèmen Meni an lè w klike sou "❌"
closeMenuBtn.addEventListener("click", () => {
    gameMenu.classList.remove("open");
});