
import React, { useState } from "react";
import "./Roulette.css";

const numbers = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11,
  30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18,
  29, 7, 28, 12, 35, 3, 26
];

const reds = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];

function getColor(number) {
  if (number === 0) return "green";
  return reds.includes(number) ? "red" : "black";
}

export default function Roulette({ balance, setBalance, onExit }) {
  const [bet, setBet] = useState(100);
  const [selection, setSelection] = useState(null);
  const [phase, setPhase] = useState("ready");
  const [winningNumber, setWinningNumber] = useState(null);
  const [message, setMessage] = useState("PLACE YOUR BETS");
  const [result, setResult] = useState(0);
  const [rotation, setRotation] = useState(0);

  function placeBet(choice) {
    if (phase !== "ready") return;
    setSelection(choice);
    setMessage(`BET PLACED: ${choice.toUpperCase()}`);
  }

  function spin() {
    const amount = Math.floor(Number(bet));

    if (!selection) {
      setMessage("PLEASE SELECT A BET");
      return;
    }

    if (!amount || amount < 1 || amount > balance) {
      setMessage("INVALID BET AMOUNT");
      return;
    }

    const winning = Math.floor(Math.random() * 37);
    const color = getColor(winning);

    let payout = 0;

    if (selection === color) payout = amount * 2;
    else if (selection === "even" && winning !== 0 && winning % 2 === 0) payout = amount * 2;
    else if (selection === "odd" && winning % 2 === 1) payout = amount * 2;
    else if (selection === "low" && winning >= 1 && winning <= 18) payout = amount * 2;
    else if (selection === "high" && winning >= 19 && winning <= 36) payout = amount * 2;
    else if (selection === String(winning)) payout = amount * 36;

    setBalance(current => current - amount + payout);
    setWinningNumber(winning);
    setResult(payout);
    setPhase("spinning");
    setMessage("THE WHEEL IS SPINNING...");

    const index = numbers.indexOf(winning);
    const segment = 360 / 37;
    setRotation(current => current + 1440 + (360 - index * segment));

    setTimeout(() => {
      setPhase("finished");
      setMessage(payout > 0 ? "♛ WINNER! CONGRATULATIONS!" : "THE HOUSE WINS THIS ROUND");
    }, 4000);
  }

  function reset() {
    setPhase("ready");
    setSelection(null);
    setWinningNumber(null);
    setResult(0);
    setMessage("PLACE YOUR BETS");
  }

  return (
    <div className="roulette-screen">
      <header className="roulette-header">
        <button onClick={onExit}>← BACK</button>
        <div className="roulette-logo">♛ ROYAL <span>ROULETTE</span></div>
        <div className="roulette-wallet">🪙 {balance.toLocaleString()}</div>
      </header>

      <main className="roulette-main">
        <div className="roulette-eyebrow">THE ROYAL ACE COLLECTION</div>
        <h1>ROYAL <span>ROULETTE</span></h1>
        <p className="roulette-subtitle">FORTUNE FAVORS THE BOLD</p>

        <div className="roulette-table">
          <div className={`wheel ${phase === "spinning" ? "is-spinning" : ""}`}
            style={{ "--rotation": `${rotation}deg` }}>
            <div className="wheel-numbers">
              {numbers.map((number, index) => (
                <div
                  key={number}
                  className={`wheel-number ${getColor(number)}`}
                  style={{ transform: `rotate(${index * (360 / 37)}deg)` }}
                >
                  {number}
                </div>
              ))}
            </div>
            <div className="wheel-center">♛<small>ROYAL ACE</small></div>
          </div>
          <div className="wheel-pointer">▼</div>
          <div className="roulette-message">{message}</div>

          {winningNumber !== null && (
            <div className={`winning-number ${getColor(winningNumber)}`}>
              {winningNumber}
            </div>
          )}

          {phase === "finished" && (
            <div className="roulette-result">
              {result > 0
                ? `YOU WON ${result.toLocaleString()} CHIPS!`
                : "BETTER LUCK NEXT TIME"}
            </div>
          )}
        </div>

        <section className="roulette-betting">
          <div className="roulette-bet-amount">
            <label>BET AMOUNT</label>
            <input
              type="number"
              min="1"
              value={bet}
              disabled={phase !== "ready"}
              onChange={event => setBet(event.target.value)}
            />
          </div>

          <div className="roulette-options">
            {["red", "black", "green", "even", "odd", "low", "high"].map(option => (
              <button
                key={option}
                disabled={phase !== "ready"}
                className={`bet-option ${option} ${selection === option ? "selected" : ""}`}
                onClick={() => placeBet(option)}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="number-bets">
            {numbers.slice().sort((a,b) => a-b).map(number => (
              <button
                key={number}
                disabled={phase !== "ready"}
                className={`number-option ${getColor(number)} ${selection === String(number) ? "selected" : ""}`}
                onClick={() => placeBet(String(number))}
              >
                {number}
              </button>
            ))}
          </div>

          {phase === "ready" ? (
            <button className="roulette-spin" onClick={spin}>SPIN THE WHEEL</button>
          ) : phase === "spinning" ? (
            <button className="roulette-spin" disabled>SPINNING...</button>
          ) : (
            <button className="roulette-spin" onClick={reset}>PLAY AGAIN</button>
          )}
        </section>

        <p className="roulette-disclaimer">
          VIRTUAL CHIPS ONLY · NO REAL-MONEY GAMBLING
        </p>
      </main>
    </div>
  );
}
