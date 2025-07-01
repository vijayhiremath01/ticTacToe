// ------------ Variables --------------
let boxes = document.querySelectorAll(".box");
let resetBtn = document.querySelector("#reset-btn");
let msgContainer = document.querySelector(".msg-container");
let newGamebtn = document.querySelector("#new-btn");
let msg = document.querySelector("#msg");

let authSection = document.getElementById("auth-section");
let gameSection = document.getElementById("game-section");
let authMsg = document.getElementById("auth-msg");
let signupBtn = document.getElementById("signup-btn");
let loginBtn = document.getElementById("login-btn");
let logoutBtn = document.getElementById("logout-btn");
let historyDiv = document.getElementById("user-history");
let historyList = document.getElementById("history-list");

let currentUser = null;
let userHistory = { wins: 0, losses: 0, draws: 0 };

let turnO = true; // true = O's turn, false = X's turn

const winPatterns = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 4, 8],
    [2, 4, 6],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8]
];

gameSection.style.display = "none";
msgContainer.classList.add("hide");

// ------------ Utility Functions --------------
const disableBoxes = () => {
    boxes.forEach((box) => box.disabled = true);
};

const enableBoxes = () => {
    boxes.forEach((box) => {
        box.disabled = false;
        box.innerText = "";
    });
    turnO = true;
};

const saveUserHistory = () => {
    if (currentUser) {
        localStorage.setItem(currentUser + "_history", JSON.stringify(userHistory));
    }
};

const updateHistoryDisplay = () => {
    historyDiv.innerHTML = `
        <h3>${currentUser}'s Stats:</h3>
        <p>Wins: ${userHistory.wins}</p>
        <p>Losses: ${userHistory.losses}</p>
        <p>Draws: ${userHistory.draws}</p>
    `;
};

const loadUserHistoryList = () => {
    historyList.innerHTML = "";
    const savedList = JSON.parse(localStorage.getItem(currentUser + "_historyList")) || [];
    savedList.forEach(entry => {
        const li = document.createElement("li");
        li.innerText = entry;
        historyList.appendChild(li);
    });
};

const saveHistoryEntry = (result) => {
    let historyArray = JSON.parse(localStorage.getItem(currentUser + "_historyList")) || [];
    historyArray.push(result);
    localStorage.setItem(currentUser + "_historyList", JSON.stringify(historyArray));
    loadUserHistoryList();
};

// ------------ Game Logic --------------
const showWinner = (winner) => {
    msg.innerText = `🎉 Congratulations ${winner}! You Win 🏆`;
    msgContainer.classList.remove("hide");
    msgContainer.classList.add("show");
    disableBoxes();

    if (currentUser) {
        if ((winner === "O" && !turnO) || (winner === "X" && turnO)) {
            userHistory.wins++;
            saveHistoryEntry(`✅ ${winner} won at ${new Date().toLocaleTimeString()}`);
        } else {
            userHistory.losses++;
            saveHistoryEntry(`❌ ${winner} won against you at ${new Date().toLocaleTimeString()}`);
        }
        saveUserHistory();
        updateHistoryDisplay();
    }
};

const showDraw = () => {
    msg.innerText = `🤝 It's a Draw! Well Played Both!`;
    msgContainer.classList.remove("hide");
    msgContainer.classList.add("show");
    disableBoxes();

    if (currentUser) {
        userHistory.draws++;
        saveHistoryEntry(`🤝 Draw at ${new Date().toLocaleTimeString()}`);
        saveUserHistory();
        updateHistoryDisplay();
    }
};

const checkWinner = () => {
    let winnerFound = false;
    for (let pattern of winPatterns) {
        let pos1Val = boxes[pattern[0]].innerText;
        let pos2Val = boxes[pattern[1]].innerText;
        let pos3Val = boxes[pattern[2]].innerText;

        if (pos1Val !== "" && pos1Val === pos2Val && pos2Val === pos3Val) {
            showWinner(pos1Val);
            winnerFound = true;
            break;
        }
    }

    if (!winnerFound) {
        let filled = 0;
        boxes.forEach((box) => {
            if (box.innerText !== "") filled++;
        });
        if (filled === 9) showDraw();
    }
};

boxes.forEach((box) => {
    box.addEventListener("click", () => {
        if (turnO) {
            box.innerText = "O";
            box.style.color = "#800e13";
            turnO = false;
        } else {
            box.innerText = "X";
            box.style.color = "#003566";
            turnO = true;
        }
        box.disabled = true;
        checkWinner();
    });
});

newGamebtn.addEventListener("click", () => {
    enableBoxes();
    msgContainer.classList.add("hide");
});

resetBtn.addEventListener("click", () => {
    enableBoxes();
    msgContainer.classList.add("hide");
});

// ------------ Theme Toggle --------------
const toggleThemeBtn = document.querySelector("#toggle-theme");

toggleThemeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        toggleThemeBtn.innerText = "Switch to Dark Mode";
    } else {
        toggleThemeBtn.innerText = "Switch to Light Mode";
    }
});

// ------------ Login / Signup Logic --------------
signupBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username && password) {
        localStorage.setItem(username, password);
        authMsg.innerText = `✅ Signup successful for ${username}! You can now login.`;
        authMsg.style.color = "#00f5d4";
    } else {
        authMsg.innerText = "❌ Please enter both username and password.";
        authMsg.style.color = "red";
    }
});

loginBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const storedPassword = localStorage.getItem(username);

    if (storedPassword && storedPassword === password) {
        currentUser = username;

        const historyData = localStorage.getItem(username + "_history");
        if (historyData) {
            userHistory = JSON.parse(historyData);
        } else {
            userHistory = { wins: 0, losses: 0, draws: 0 };
        }

        authMsg.innerText = `✅ Welcome ${username}! Enjoy your game!`;
        authMsg.style.color = "#00f5d4";

        authSection.style.display = "none";
        gameSection.style.display = "block";
        updateHistoryDisplay();
        loadUserHistoryList();
    } else {
        authMsg.innerText = "❌ Invalid username or password.";
        authMsg.style.color = "red";
    }
});

// ------------ Logout Logic --------------
logoutBtn.addEventListener("click", () => {
    currentUser = null;
    userHistory = { wins: 0, losses: 0, draws: 0 };
    historyList.innerHTML = "";
    historyDiv.innerHTML = "";
    gameSection.style.display = "none";
    authSection.style.display = "block";
    authMsg.innerText = "🔒 You have logged out.";
    authMsg.style.color = "#ffaa00";
});
