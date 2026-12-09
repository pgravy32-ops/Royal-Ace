
import React, { useEffect, useRef, useState } from "react";
import "./FlyAce.css";

export default function FlyAce({ balance, setBalance, onExit }) {
  const [bet, setBet] = useState(100);
  const [multiplier, setMultiplier] = useState(1);
  const [phase, setPhase] = useState("ready");
  const [message, setMessage] = useState("READY FOR TAKEOFF?");
  const [lastWin, setLastWin] = useState(0);

  const multiplierRef = useRef(1);
  const crashPointRef = useRef(2);

  useEffect(() => {
    if (phase !== "flying") return;

    const timer = setInterval(() => {
      const next = Number((multiplierRef.current + 0.02).toFixed(2));
      multiplierRef.current = next;

      if (next >= crashPointRef.current) {
        setMultiplier(crashPointRef.current);
        multiplierRef.current = crashPointRef.current;
        setPhase("crashed");
        setMessage("✕ FLIGHT CRASHED!");
        return;
      }

      setMultiplier(next);
    }, 100);

    return () => clearInterval(timer);
  }, [phase]);

  function startFlight() {
    const amount = Math.floor(Number(bet));

    if (!amount || amount < 1) {
      setMessage("ENTER A VALID BET");
      return;
    }

    if (amount > balance) {
      setMessage("NOT ENOUGH CHIPS!");
      return;
    }

    setBalance((current) => current - amount);

    const crash = Number((1.15 + Math.random() * 7).toFixed(2));
    crashPointRef.current = crash;
    multiplierRef.current = 1;

    setMultiplier(1);
    setLastWin(0);
    setMessage("✈ FLIGHT IN PROGRESS...");
    setPhase("flying");
  }

  function cashOut() {
    if (phase !== "flying") return;

    const winnings = Math.floor(Number(bet) * multiplierRef.current);

    setBalance((current) => current + winnings);
    setLastWin(winnings);
    setMessage("✓ CASHED OUT SUCCESSFULLY!");
    setPhase("cashed");
  }

  function newRound() {
    setMultiplier(1);
    multiplierRef.current = 1;
    setLastWin(0);
    setMessage("READY FOR TAKEOFF?");
    setPhase("ready");
  }

  const isFlying = phase === "flying";
  const isFinished = phase === "crashed" || phase === "cashed";

  return (
    <div className="fly-screen">
      <header className="fly-header">
        <button className="fly-back" onClick={onExit}>← BACK</button>
        <div className="fly-logo">✦ FLY <span>ACE</span></div>
        <div className="fly-wallet">🪙 {balance.toLocaleString()}</div>
      </header>

      <main className="fly-content">
        <div className="fly-label">ROYAL ACE PRESENTS</div>
        <h1>FLY <span>ACE</span></h1>
        <p className="fly-subtitle">HOW HIGH WILL YOU FLY?</p>

        <section className={`flight-board ${phase}`}>
          <div className="flight-stars">✦　·　✧　　·　✦　　✧</div>
          <div className="flight-status">{message}</div>

          <div className="multiplier">
            {multiplier.toFixed(2)}<span>x</span>
          </div>

          <div className="flight-path">
            <div className="flight-line" />
            <div className="plane">✈</div>
            <div className="flight-glow" />
          </div>

          {phase === "crashed" && (
            <div className="crash-message">FLIGHT OVER</div>
          )}

          {phase === "cashed" && (
            <div className="win-message">
              YOU WON {lastWin.toLocaleString()} CHIPS!
            </div>
          )}
        </section>

        <section className="fly-controls">
          <div className="bet-area">
            <label>YOUR BET</label>
            <div className="bet-input-row">
              <button
                onClick={() => setBet((value) => Math.max(1, Number(value) - 50))}
                disabled={isFlying}
              >−</button>

              <input
                type="number"
                min="1"
                value={bet}
                disabled={isFlying}
                onChange={(event) => setBet(event.target.value)}
              />

              <button
                onClick={() => setBet((value) => Number(value) + 50)}
                disabled={isFlying}
              >+</button>
            </div>
          </div>

          {isFlying ? (
            <button className="cashout-button" onClick={cashOut}>
              CASH OUT
              <small>{Math.floor(Number(bet) * multiplier)} CHIPS</small>
            </button>
          ) : isFinished ? (
            <button className="launch-button" onClick={newRound}>
              NEW ROUND
            </button>
          ) : (
            <button className="launch-button" onClick={startFlight}>
              ✈ START FLIGHT
            </button>
          )}
        </section>

        <div className="fly-note">
          VIRTUAL CHIPS ONLY · NO REAL-MONEY GAMBLING
        </div>
      </main>
    </div>
  );
}

