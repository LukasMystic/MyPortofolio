// Four in a row: tic-tac-toe on a 6 x 6 board, with three blocked squares each game.
// The computer plays O with minimax search (alpha-beta, a transposition table and move ordering).
import React, { useState, useEffect, useRef } from "react";

// An X or an O, drawn as a line icon so it scales with the square.
const Mark = ({ m, className = "" }) => (
  <svg viewBox="0 0 24 24" className={`h-[52%] w-[52%] ${className}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
    {m === "X" ? <path d="M5 5l14 14M19 5L5 19" /> : <circle cx="12" cy="12" r="7.5" />}
  </svg>
);

export default function Game() {
  const size = 6; // 6x6 grid
  const winLength = 4; // need 4 in a row to win

  // Extremely hard but still beatable configuration:
  const DEPTH = 4; // deeper search = stronger AI
  const THINK_DELAY = 250; // ms (short delay for feel)

  const [board, setBoard] = useState(Array(size * size).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [gameMode, setGameMode] = useState("pve"); // default 1 player vs AI
  const [isThinking, setIsThinking] = useState(false);
  const [blocked, setBlocked] = useState([]);
  const [audio, setAudio] = useState({});
  const [lastMove, setLastMove] = useState(null);
  const [winLine, setWinLine] = useState(null);
  const [score, setScore] = useState({ X: 0, O: 0, Draw: 0 });
  const [sound, setSound] = useState(true);

  // transposition table cached across a single game to speed minimax
  const tt = useRef(new Map());

  // Preload sounds
  useEffect(() => {
    setAudio({
      click: new Audio(
        "https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"
      ),
      win: new Audio(
        "https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"
      ),
      draw: new Audio("https://actions.google.com/sounds/v1/cartoon/pop.ogg"),
    });
  }, []);

  // Generate winning lines dynamically (all consecutive sequences of length winLength)
  const lines = [];
  // rows
  for (let r = 0; r < size; r++) {
    for (let c = 0; c <= size - winLength; c++) {
      let line = [];
      for (let k = 0; k < winLength; k++) line.push(r * size + c + k);
      lines.push(line);
    }
  }
  // columns
  for (let c = 0; c < size; c++) {
    for (let r = 0; r <= size - winLength; r++) {
      let line = [];
      for (let k = 0; k < winLength; k++) line.push((r + k) * size + c);
      lines.push(line);
    }
  }
  // diagonals down-right
  for (let r = 0; r <= size - winLength; r++) {
    for (let c = 0; c <= size - winLength; c++) {
      let line = [];
      for (let k = 0; k < winLength; k++) line.push(r + k ? (r + k) * size + (c + k) : (r + k) * size + (c + k));
      lines.push(line);
    }
  }
  // diagonals down-left
  for (let r = 0; r <= size - winLength; r++) {
    for (let c = winLength - 1; c < size; c++) {
      let line = [];
      for (let k = 0; k < winLength; k++) line.push((r + k) * size + (c - k));
      lines.push(line);
    }
  }

  const play = (name) => {
    const a = audio[name];
    if (!sound || !a) return;
    a.currentTime = 0;
    a.play().catch(() => {}); // browsers may refuse until the page has been clicked
  };

  // Ends the game: records the result, the winning line and the running score.
  function finish(result, b) {
    setWinner(result);
    setWinLine(result === "Draw" ? null : lines.find((l) => l.every((i) => b[i] === result)) || null);
    setScore((s) => ({ ...s, [result]: s[result] + 1 }));
    play(result === "Draw" ? "draw" : "win");
  }

  function checkWinner(newBoard) {
    for (let line of lines) {
      const [a, ...rest] = line;
      if (newBoard[a] && rest.every((i) => newBoard[i] === newBoard[a])) {
        return newBoard[a];
      }
    }
    if (
      newBoard.every((cell, i) => cell || blocked.includes(i))
    )
      return "Draw";
    return null;
  }

  function resetGame(mode = gameMode) {
    if (mode !== gameMode) setScore({ X: 0, O: 0, Draw: 0 }); // a new mode starts a new tally
    setWinLine(null);
    setBoard(Array(size * size).fill(null));
    setIsXNext(true);
    setWinner(null);
    setGameMode(mode);
    setIsThinking(false);
    setLastMove(null);
    tt.current = new Map(); // clear cache each game

    // Add blocked cells mechanic
    const blockedCount = 3;
    const allCells = Array.from({ length: size * size }, (_, i) => i);
    const randomBlocked = [];
    while (randomBlocked.length < blockedCount) {
      const pick = allCells[Math.floor(Math.random() * allCells.length)];
      if (!randomBlocked.includes(pick)) randomBlocked.push(pick);
    }
    setBlocked(randomBlocked);
  }

  useEffect(() => {
    resetGame(gameMode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCellClick(index) {
    if (board[index] || winner || isThinking || blocked.includes(index)) return;
    play("click");

    if (gameMode === "pvp") {
      const newBoard = [...board];
      newBoard[index] = isXNext ? "X" : "O";
      setBoard(newBoard);
      setLastMove(index);
      const result = checkWinner(newBoard);
      if (result) {
        finish(result, newBoard);
      } else setIsXNext(!isXNext);
    } else {
      // Player always X; AI is O
      const newBoard = [...board];
      newBoard[index] = "X";
      setBoard(newBoard);
      setLastMove(index);
      let result = checkWinner(newBoard);
      if (result) {
        finish(result, newBoard);
        return;
      }
      // AI turn
      setIsThinking(true);
      setTimeout(() => {
        const aiMove = aiMoveBest(newBoard);
        if (aiMove !== -1 && aiMove !== undefined) newBoard[aiMove] = "O";
        setBoard([...newBoard]);
        setLastMove(aiMove);
        result = checkWinner(newBoard);
        if (result) {
          finish(result, newBoard);
        }
        setIsThinking(false);
      }, THINK_DELAY);
    }
  }

  // Stronger evaluation function with open-line detection and multi-threats
  function evaluateBoard(b) {
  let score = 0;

  for (let line of lines) {
    const vals = line.map((i) => b[i]);
    const o = vals.filter((v) => v === "O").length;
    const x = vals.filter((v) => v === "X").length;
    const empty = vals.filter((v) => !v).length;

    if (o > 0 && x > 0) continue; // blocked line

    // Offensive (AI)
    if (o > 0 && x === 0) {
      if (o === 3 && empty === 1) score += 3000; // almost win
      else if (o === 2 && empty === 2) score += 600;
      else if (o === 1 && empty === 3) score += 100;
    }

    // Defensive (Player threats)
    if (x > 0 && o === 0) {
      if (x === 3 && empty === 1) score -= 2900;
      else if (x === 2 && empty === 2) score -= 500;
      else if (x === 1 && empty === 3) score -= 90;
    }
  }

  // Center control (priority)
  const mid = Math.floor(size / 2);
  const centerIndices = [
    mid * size + mid,
    mid * size + mid - 1,
    (mid - 1) * size + mid,
    (mid - 1) * size + mid - 1,
  ];
  for (const ci of centerIndices) {
    if (b[ci] === "O") score += 50;
    if (b[ci] === "X") score -= 40;
  }

  return score;
}

  // Helper: get all legal moves (non-blocked, empty)
  function legalMoves(b) {
    return b
      .map((v, i) => (v || blocked.includes(i) ? null : i))
      .filter((v) => v !== null);
  }

  // Helper: board -> key string for transposition table
  function boardKey(b) {
    return b.map((c) => (c ? c : ".")).join("");
  }

  // Minimax with alpha-beta and transposition table
  function minimax(b, depth, alpha, beta, maximizingPlayer) {
    const key = boardKey(b) + `|d${depth}|m${maximizingPlayer ? "1" : "0"}`;
    const cached = tt.current.get(key);
    if (cached) return cached;

    const winnerNow = checkWinner(b);
    if (winnerNow === "O") {
      const res = { score: 100000 - (DEPTH - depth), move: undefined };
      tt.current.set(key, res);
      return res;
    }
    if (winnerNow === "X") {
      const res = { score: -100000 + (DEPTH - depth), move: undefined };
      tt.current.set(key, res);
      return res;
    }
    if (winnerNow === "Draw") {
      const res = { score: 0, move: undefined };
      tt.current.set(key, res);
      return res;
    }
    if (depth === 0) {
      const res = { score: evaluateBoard(b), move: undefined };
      tt.current.set(key, res);
      return res;
    }

    const moves = legalMoves(b);
    if (moves.length === 0) {
      const res = { score: 0, move: undefined };
      tt.current.set(key, res);
      return res;
    }

    // Move ordering: evaluate heuristics quickly to sort moves
    const scoredMoves = moves.map((m) => {
      // immediate win/block check
      const copyForO = [...b];
      copyForO[m] = "O";
      const winsForO = checkWinner(copyForO) === "O";
      const copyForX = [...b];
      copyForX[m] = "X";
      const winsForX = checkWinner(copyForX) === "X";

      if (winsForO) return { move: m, score: 999999 };
      if (winsForX) return { move: m, score: 999990 }; // blocking high priority

      // heuristic quick score: evaluateBoard after placing O (aggressive) and placing X (defensive)
      const afterO = [...b];
      afterO[m] = "O";
      const afterX = [...b];
      afterX[m] = "X";

      // small eval to sort
      const h = evaluateBoard(afterO) * 1.05 - evaluateBoard(afterX) * 0.95;

      // center proximity bonus
      const r = Math.floor(m / size);
      const c = m % size;
      const centerR = (size - 1) / 2;
      const centerC = (size - 1) / 2;
      const dist = Math.abs(r - centerR) + Math.abs(c - centerC);
      return { move: m, score: h - dist * 8 };
    });

    scoredMoves.sort((a, b) => b.score - a.score);
    const ordered = scoredMoves.map((s) => s.move);

    if (maximizingPlayer) {
      let value = -Infinity;
      let bestMove = ordered[0];
      for (const m of ordered) {
        const copy = [...b];
        copy[m] = "O";
        const result = minimax(copy, depth - 1, alpha, beta, false);
        if (result.score > value) {
          value = result.score;
          bestMove = m;
        }
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break; // beta cutoff
      }
      const res = { score: value, move: bestMove };
      tt.current.set(key, res);
      return res;
    } else {
      let value = Infinity;
      let bestMove = ordered[0];
      for (const m of ordered) {
        const copy = [...b];
        copy[m] = "X";
        const result = minimax(copy, depth - 1, alpha, beta, true);
        if (result.score < value) {
          value = result.score;
          bestMove = m;
        }
        beta = Math.min(beta, value);
        if (alpha >= beta) break; // alpha cutoff
      }
      const res = { score: value, move: bestMove };
      tt.current.set(key, res);
      return res;
    }
  }

  // AI move selection — no randomness; prefers winning/blocking and best minimax move
  function aiMoveBest(currentBoard) {
    const empties = legalMoves(currentBoard);

    // 1. Immediate win
    for (const i of empties) {
      const copy = [...currentBoard];
      copy[i] = "O";
      if (checkWinner(copy) === "O") return i;
    }

    // 2. Immediate block of player's win
    for (const i of empties) {
      const copy = [...currentBoard];
      copy[i] = "X";
      if (checkWinner(copy) === "X") return i;
    }

    // 3. Use minimax to choose the best move
    // Clear or reuse transposition table (we keep across a game)
    const { move } = minimax(currentBoard, DEPTH, -Infinity, Infinity, true);
    if (move !== undefined) return move;

    // 4. Heuristic fallback (center-pref + highest eval)
    const centerIdx = Math.floor((size * size) / 2);
    if (empties.includes(centerIdx)) return centerIdx;

    let best = empties[0];
    let bestScore = -Infinity;
    for (const m of empties) {
      const copy = [...currentBoard];
      copy[m] = "O";
      const s = evaluateBoard(copy);
      if (s > bestScore) {
        bestScore = s;
        best = m;
      }
    }
    return best !== undefined ? best : (empties.length ? empties[0] : -1);
  }

  // --- View -------------------------------------------------------------------------------------
  const vsComputer = gameMode === "pve";
  const names = vsComputer ? { X: "You", O: "Computer" } : { X: "X", O: "O" };
  const winSet = new Set(winLine || []);

  let status;
  if (winner === "Draw") status = "A draw";
  else if (winner) status = vsComputer ? (winner === "X" ? "You win" : "The computer wins") : `${winner} wins`;
  else if (isThinking) status = "The computer is thinking";
  else status = vsComputer ? "Your move" : `${isXNext ? "X" : "O"} to move`;

  const turn = isXNext || vsComputer ? "X" : "O";
  const cellLabel = (i) => {
    const where = `Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}`;
    if (blocked.includes(i)) return `${where}, blocked`;
    if (board[i]) return `${where}, ${board[i]}${winSet.has(i) ? ", part of the winning line" : ""}`;
    return `${where}, empty`;
  };

  const segment = (active) =>
    `rounded-full px-4 py-1.5 text-[14px] font-medium transition-colors ${
      active ? "bg-white text-ink shadow-sm dark:bg-black dark:text-ink-dark" : "muted hover:text-ink dark:hover:text-ink-dark"
    }`;

  return (
    <div className="mx-auto w-full max-w-[34rem]">
      <style>{`
        @keyframes mark-in { from { transform: scale(0.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        .mark-in { animation: mark-in 180ms cubic-bezier(0.2, 0.7, 0.2, 1) both; }
        .reduce-motion .mark-in { animation: none; }
        @media (prefers-reduced-motion: reduce) { .mark-in { animation: none; } }
        .cell-blocked { background-image: repeating-linear-gradient(135deg, transparent 0 7px, rgba(0,0,0,0.07) 7px 9px); }
        .dark .cell-blocked { background-image: repeating-linear-gradient(135deg, transparent 0 7px, rgba(255,255,255,0.08) 7px 9px); }
      `}</style>

      {/* Mode and controls */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Opponent" className="inline-flex rounded-full bg-surface p-1 dark:bg-surface-dark">
          <button type="button" aria-pressed={vsComputer} onClick={() => !vsComputer && resetGame("pve")} className={segment(vsComputer)}>Play the computer</button>
          <button type="button" aria-pressed={!vsComputer} onClick={() => vsComputer && resetGame("pvp")} className={segment(!vsComputer)}>Two players</button>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-pressed={sound} onClick={() => setSound((v) => !v)} className="btn-quiet !px-3.5 !py-1.5 text-[14px]">
            {sound ? "Sound on" : "Sound off"}
          </button>
          <button type="button" onClick={() => resetGame(gameMode)} className="btn-quiet !px-3.5 !py-1.5 text-[14px]">New game</button>
        </div>
      </div>

      {/* Status and score */}
      <div className="mb-4 flex items-end justify-between gap-4">
        <p aria-live="polite" className="text-[21px] font-semibold tracking-heading">
          {status}
          {isThinking && <span className="muted">…</span>}
        </p>
        <dl className="flex gap-4 text-right text-[13px] muted">
          {[["X", names.X], ["Draw", "Draws"], ["O", names.O]].map(([k, label]) => (
            <div key={k}>
              <dt>{label}</dt>
              <dd className="text-[17px] font-semibold tabular-nums text-ink dark:text-ink-dark">{score[k]}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Board */}
      <div className="grid grid-cols-6 gap-1.5 rounded-[24px] bg-surface p-2 sm:gap-2 sm:p-3 dark:bg-surface-dark" aria-label="Game board, 6 by 6" role="group">
        {board.map((cell, i) => {
          const isBlocked = blocked.includes(i);
          const isWin = winSet.has(i);
          const playable = !cell && !isBlocked && !winner && !isThinking;
          return (
            <button
              key={i}
              type="button"
              onClick={() => handleCellClick(i)}
              disabled={!playable}
              aria-label={cellLabel(i)}
              className={`group relative flex aspect-square items-center justify-center rounded-xl transition-colors duration-150 sm:rounded-2xl ${
                isBlocked
                  ? "cell-blocked cursor-not-allowed ring-1 ring-inset ring-hairline dark:ring-hairline-dark"
                  : isWin
                  ? "bg-ink text-white dark:bg-ink-dark dark:text-black"
                  : cell
                  ? `bg-white text-ink dark:bg-black dark:text-ink-dark ${winner ? "opacity-50" : ""}`
                  : `bg-white/70 text-ink hover:bg-white dark:bg-black/50 dark:text-ink-dark dark:hover:bg-black ${playable ? "cursor-pointer" : "cursor-default"}`
              } ${lastMove === i && !winner && cell ? "ring-2 ring-inset ring-graphite/50 dark:ring-graphite-dark/60" : ""}`}
            >
              {cell && <Mark m={cell} className="mark-in" />}
              {playable && <Mark m={turn} className="opacity-0 transition-opacity group-hover:opacity-20 group-focus-visible:opacity-20" />}
            </button>
          );
        })}
      </div>

      {/* After the game */}
      {winner && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[20px] bg-white p-4 pl-5 ring-1 ring-hairline dark:bg-surface-dark dark:ring-hairline-dark">
          <p className="text-[15px]">
            {winner === "Draw"
              ? "Nobody got four in a row."
              : vsComputer && winner === "X"
              ? "Nicely done. The computer looks four moves ahead, so that took some planning."
              : vsComputer
              ? "It saw that one coming. Try opening near the middle."
              : `Four in a row for ${winner}.`}
          </p>
          <button type="button" onClick={() => resetGame(gameMode)} className="btn-primary !py-2">Play again</button>
        </div>
      )}

      <p className="mt-6 text-[14px] leading-relaxed muted">
        Line up four marks across, down or diagonally. Three squares are blocked at random each game.
        {vsComputer ? " You play X and move first." : " X moves first."}
      </p>
    </div>
  );
}
