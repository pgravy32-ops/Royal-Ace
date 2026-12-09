
import React, { useState } from "react";
import "./Slots.css";

const symbols = ["👑", "💎", "7️⃣", "🍀", "🔔", "⭐"];

export default function Slots({ balance, setBalance, onExit }) {
  const [bet, setBet] = useState(100);
  const [reels, setReels] = useState(["👑", "💎", "7️⃣"]);
  const [spinning, setSpinning] = useState(false);
  const [message, setMessage] = useState("TRY YOUR LUCK!");
  const [win, setWin] = useState(0);

  function spin() {
    const amount = Math.floor(Number(bet));

    if (spinning) return;

    if (!amount || amount < 1 || amount > balance) {
      setMessage("INVALID BET AMOUNT");
      return;
    }

    setBalance(current => current - amount);
    setSpinning(true);
    setWin(0);
    setMessage("SPINNING...");

    const result = Array.from(
      { length: 3 },
      () => symbols[Math.floor(Math.random() * symbols.length)]
    );

    setTimeout(() => {
      setReels(result);

      let multiplier = 0;

      if (result.every(symbol => symbol === "7️⃣")) {
        multiplier = 50;
      } else if (result.every(symbol => symbol === "👑")) {
        multiplier = 25;
      } else if (result.every(symbol => symbol === "💎")) {
        multiplier = 20;
      } else if (result.every(symbol => symbol === "🍀")) {
        multiplier = 15;
      } else if (result.every(symbol => symbol === "🔔")) {
        multiplier = 10;
      } else if (result.every(symbol => symbol === "⭐")) {
        multiplier = 8;
      } else if (
        result[0] === result[1] ||
        result[1] === result[2] ||
        result[0] === result[2]
      ) {
        multiplier = 2;
      }

      const winnings = amount * multiplier;

      if (winnings > 0) {
        setBalance(current => current + winnings);
        setWin(winnings);
        setMessage("♛ WINNER! ♛");
      } else {
        setMessage("NO WIN — TRY AGAIN!");
      }

      setSpinning(false);
    }, 1500);
  }

  return (
    <div className="slots-screen">
      <header className="slots-header">
        <button onClick={onExit}>← BACK</button>
        <div className="slots-logo">♛ ROYAL <span>SLOTS</span></div>
        <div className="slots-wallet">
          🪙 {balance.toLocaleString()}
        </div>
      </header>

      <main className="slots-main">
        <div className="slots-eyebrow">THE ROYAL ACE COLLECTION</div>
        <h1>ROYAL <span>SLOTS</span></h1>
        <p className="slots-subtitle">SPIN FOR YOUR FORTUNE</p>

        <section className={`slots-machine ${win > 0 ? "winning" : ""}`}>
          <div className="slots-machine-top">♛ ROYAL JACKPOT ♛</div>

          <div className="slots-reels">
            {reels.map((symbol, index) => (
              <div
                key={index}
                className={`slot-reel ${spinning ? "spinning" : ""}`}
              >
                {spinning ? "✨" : symbol}
              </div>
            ))}
          </div>

          <div className="slots-message">{message}</div>

          {win > 0 && (
            <div className="slots-win">
              YOU WON {win.toLocaleString()} CHIPS!
            </div>
          )}

          <div className="slots-payline">━━━━━━ ★ ━━━━━━</div>
        </section>

        <section className="slots-controls">
          <label>BET YOUR CHIPS</label>

          <div className="slots-bet-row">
            <button
              disabled={spinning}
              onClick={() => setBet(value => Math.max(1, Number(value) - 50))}
            >−</button>

            <input
              type="number"
              min="1"
              value={bet}
              disabled={spinning}
              onChange={event => setBet(event.target.value)}
            />

            <button
              disabled={spinning}
              onClick={() => setBet(value => Number(value) + 50)}
            >+</button>
          </div>

          <button
            className="slots-spin-button"
            onClick={spin}
            disabled={spinning}
          >
            {spinning ? "SPINNING..." : "🎰 SPIN THE REELS"}
          </button>
        </section>

        <section className="slots-paytable">
          <h3>ROYAL PAYOUTS</h3>
          <div>7️⃣ 7️⃣ 7️⃣ <strong>50x</strong></div>
          <div>👑 👑 👑 <strong>25x</strong></div>
          <div>💎 💎 💎 <strong>20x</strong></div>
          <div>🍀 🍀 🍀 <strong>15x</strong></div>
          <div>🔔 🔔 🔔 <strong>10x</strong></div>
          <div>⭐ ⭐ ⭐ <strong>8x</strong></div>
          <div>ANY TWO MATCH <strong>2x</strong></div>
        </section>

        <p className="slots-disclaimer">
          VIRTUAL CHIPS ONLY · NO REAL-MONEY GAMBLING
        </p>
      </main>
    </div>
  );
}
