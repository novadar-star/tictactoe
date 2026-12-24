// The board: holds the nine squares and nothing else.
const Gameboard = (() => {
    let board = Array(9).fill("");

    const setMark = (index, mark) => {
        if (board[index] !== "") return false; // square already taken
        board[index] = mark;
        return true;
    };

    const reset = () => {
        board = Array(9).fill("");
    };

    const getBoard = () => [...board];

    return { setMark, reset, getBoard };
})();

// The game: whose turn it is, and when it ends.
const Game = (() => {
    const WINNING_LINES = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
        [0, 4, 8], [2, 4, 6],            // diagonals
    ];

    let players = [];
    let current = 0;
    let playing = false;

    const start = (name1, name2) => {
        players = [
            { name: name1.trim() || "Player 1", mark: "X" },
            { name: name2.trim() || "Player 2", mark: "O" },
        ];
        current = 0;
        playing = true;
        Gameboard.reset();
    };

    const winningLine = () => {
        const board = Gameboard.getBoard();
        return WINNING_LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]);
    };

    // Plays one square and says what happened: { state, player, line }
    const play = (index) => {
        const player = players[current];
        if (!playing || !Gameboard.setMark(index, player.mark)) return null;

        const line = winningLine();
        if (line) {
            playing = false;
            return { state: "win", player, line };
        }
        if (Gameboard.getBoard().every((square) => square !== "")) {
            playing = false;
            return { state: "draw" };
        }
        current = 1 - current;
        return { state: "next", player: players[current] };
    };

    return { start, play, isPlaying: () => playing, currentPlayer: () => players[current] };
})();

// The screen: draws the board and passes clicks to the game.
const Display = (() => {
    const boardEl = document.querySelector(".gameboard");
    const message = document.querySelector("#message");
    const startButton = document.querySelector("#start");

    const boxes = Array.from({ length: 9 }, (_, index) => {
        const box = document.createElement("button");
        box.type = "button";
        box.className = "box";
        box.addEventListener("click", () => handleClick(index));
        boardEl.append(box);
        return box;
    });

    const render = (line = []) => {
        const board = Gameboard.getBoard();
        boxes.forEach((box, index) => {
            const mark = board[index];
            box.textContent = mark;
            box.dataset.mark = mark;
            box.disabled = mark !== "" || !Game.isPlaying();
            box.classList.toggle("win", line.includes(index));
            box.setAttribute("aria-label", `Square ${index + 1}, ${mark || "empty"}`);
        });
    };

    const showTurn = (player) => {
        message.textContent = `${player.name}'s turn (${player.mark})`;
    };

    const handleClick = (index) => {
        const result = Game.play(index);
        if (!result) return;

        render(result.line);
        if (result.state === "win") message.textContent = `${result.player.name} wins!`;
        else if (result.state === "draw") message.textContent = "It's a draw!";
        else showTurn(result.player);

        if (result.state !== "next") startButton.textContent = "Play again";
    };

    document.querySelector(".control").addEventListener("submit", (event) => {
        event.preventDefault();
        Game.start(document.querySelector("#player1").value, document.querySelector("#player2").value);
        startButton.textContent = "Restart";
        render();
        showTurn(Game.currentPlayer());
    });

    render();
})();
