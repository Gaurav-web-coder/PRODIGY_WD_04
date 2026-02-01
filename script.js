// Elements
const cells = document.querySelectorAll('.cell');
const message = document.getElementById('message');
const resetButton = document.getElementById('reset');
const playerChoiceDiv = document.getElementById('player-choice');
const chooseX = document.getElementById('choose-x');
const chooseO = document.getElementById('choose-o');
const boardDiv = document.getElementById('board');
const modeChoiceDiv = document.getElementById('mode-choice');
const modeAI = document.getElementById('mode-ai');
const modeFriend = document.getElementById('mode-friend');

// Game state
let board = ["", "", "", "", "", "", "", "", ""];
let player = "X";
let computer = "O";
let gameActive = false;
let gameMode = "ai"; // default

const winningConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

// ------------------ MODE SELECTION ------------------
modeAI.addEventListener('click', () => selectMode("ai"));
modeFriend.addEventListener('click', () => selectMode("friend"));

function selectMode(mode) {
    gameMode = mode;
    modeChoiceDiv.classList.add('hidden');
    playerChoiceDiv.classList.remove('hidden');

    if (gameMode === "friend") {
        // Friendly mode starts with Player X
        player = "X";
        computer = null;
        message.textContent = "Friendly Mode: Player X starts.";
    }
}

// ------------------ PLAYER SYMBOL SELECTION ------------------
chooseX.addEventListener('click', () => startGame("X"));
chooseO.addEventListener('click', () => startGame("O"));

function startGame(choice) {
    if(gameMode === "ai") {
        player = choice;
        computer = player === "X" ? "O" : "X";
        message.textContent = `You are ${player}. Your turn.`;
    }
    gameActive = true;
    boardDiv.classList.remove('hidden');
    resetButton.classList.remove('hidden');
    playerChoiceDiv.classList.add('hidden');
}

// ------------------ CELL CLICK HANDLER ------------------
cells.forEach(cell => cell.addEventListener('click', (e) => {
    if (!gameActive) return;
    const index = e.target.dataset.index;
    if (board[index] !== "") return;

    if (gameMode === "ai") {
        makeMove(index, player);
        if (checkResult(player)) return;
        message.textContent = "Computer's turn...";
        setTimeout(() => {
            const aiMove = computeBestMove();
            makeMove(aiMove, computer);
            checkResult(computer);
            if (gameActive) message.textContent = "Your turn.";
        }, 500);
    } else if (gameMode === "friend") {
        makeMove(index, player);
        if (checkResult(player)) return;
        // Switch player
        player = player === "X" ? "O" : "X";
        message.textContent = `Player ${player}'s turn`;
    }
}));

// ------------------ MAKE MOVE ------------------
function makeMove(index, currentPlayer) {
    board[index] = currentPlayer;
    const cell = cells[index];
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
}

// ------------------ CHECK RESULT ------------------
function checkResult(currentPlayer) {
    let roundWon = false;
    for (let condition of winningConditions) {
        const [a,b,c] = condition;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            roundWon = true;
            highlightWinningCells(a,b,c);
            break;
        }
    }

    if (roundWon) {
        message.textContent = (gameMode === "ai" && currentPlayer === computer) 
            ? "Computer wins! 🤖" 
            : (gameMode === "ai" ? "You win! 🎉" : `Player ${currentPlayer} wins! 🎉`);
        gameActive = false;
        return true;
    }

    if (!board.includes("")) {
        message.textContent = "It's a tie! 🤝";
        gameActive = false;
        return true;
    }

    return false;
}

// ------------------ HIGHLIGHT WINNING CELLS ------------------
function highlightWinningCells(a,b,c){
    [a,b,c].forEach(i => cells[i].style.background = '#ffeb3b');
}

// ------------------ AI MOVE ------------------
function computeBestMove() {
    // AI win
    for (let i=0;i<board.length;i++){
        if (board[i]===""){
            board[i] = computer;
            if (checkWinCondition(computer)){
                board[i]="";
                return i;
            }
            board[i]="";
        }
    }
    // Block player
    for (let i=0;i<board.length;i++){
        if (board[i]===""){
            board[i] = player;
            if (checkWinCondition(player)){
                board[i]="";
                return i;
            }
            board[i]="";
        }
    }
    // Pick random
    const empty = board.map((v,i)=>v===""?i:null).filter(v=>v!==null);
    return empty[Math.floor(Math.random()*empty.length)];
}

function checkWinCondition(curr){
    return winningConditions.some(cond=>{
        const [a,b,c] = cond;
        return board[a]===curr && board[b]===curr && board[c]===curr;
    });
}

// ------------------ RESET GAME ------------------
resetButton.addEventListener('click', resetGame);

function resetGame(){
    board = ["", "", "", "", "", "", "", "", ""];
    gameActive = false;
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('x','o');
        cell.style.background = "#fff";
    });
    message.textContent = "";
    // Reset UI
    if(gameMode === "ai"){
        playerChoiceDiv.classList.remove('hidden');
    } else {
        message.textContent = "Friendly Mode: Player X starts.";
        player = "X";
    }
    boardDiv.classList.add('hidden');
    resetButton.classList.add('hidden');
    modeChoiceDiv.classList.remove('hidden');
}
