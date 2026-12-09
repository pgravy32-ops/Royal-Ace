
import React, { useState } from "react";
import "./Poker.css";

const suits = ["♠", "♥", "♦", "♣"];
const values = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

function createDeck() {
  return suits.flatMap(suit =>
    values.map((value, index) => ({
      suit,
      value,
      rank: index + 2,
      red: suit === "♥" || suit === "♦"
    }))
  ).sort(() => Math.random() - 0.5);
}

function evaluateHand(cards) {
  const counts = {};
  cards.forEach(card => {
    counts[card.rank] = (counts[card.rank] || 0) + 1;
  });

  const groups = Object.entries(counts)
    .map(([rank, count]) => ({ rank: Number(rank), count }))
    .sort((a, b) => b.count - a.count || b.rank - a.rank);

  const flush = suits.some(suit =>
    cards.filter(card => card.suit === suit).length >= 5
  );

  const uniqueRanks = [...new Set(cards.map(card => card.rank))].sort((a, b) => b - a);
  if (uniqueRanks.includes(14)) uniqueRanks.push(1);

  let straightHigh = 0;
  for (let i = 0; i <= uniqueRanks.length - 5; i++) {
    if (uniqueRanks[i] - uniqueRanks[i + 4] === 4) {
      straightHigh = uniqueRanks[i];
      break;
    }
  }

  if (flush && straightHigh >= 10) return "Royal Flush";
  if (flush && straightHigh) return "Straight Flush";
  if (groups[0].count === 4) return "Four of a Kind";
  if (groups[0].count === 3 && groups[1]?.count >= 2) return "Full House";
  if (flush) return "Flush";
  if (straightHigh) return "Straight";
  if (groups[0].count === 3) return "Three of a Kind";
  if (groups[0].count === 2 && groups[1]?.count === 2) return "Two Pair";
  if (groups[0].count === 2) return "One Pair";
  return "High Card";
}

const payouts = {
  "Royal Flush": 100,
  "Straight Flush": 50,
  "Four of a Kind": 25,
  "Full House": 9,
  "Flush": 6,
  "Straight": 4,
  "Three of a Kind": 3,
  "Two Pair": 2,
  "One Pair": 1,
  "High Card": 0
};

export default function Poker({ balance, setBalance, onExit }) {
  const [bet, setBet] = useState(100);
  const [cards, setCards] = useState([]);
  const [dealerCards, setDealerCards] = useState([]);
const [showdown, setShowdown] = useState(false);
  const [community, setCommunity] = useState([]);
  const [stage, setStage] = useState("ready");
  const [message, setMessage] = useState("Welcome to Royal Ace Poker!");
  const [pot, setPot] = useState(0);

  const startHand = () => {
    if (!Number.isFinite(bet) || bet < 10 || bet > balance) {
      setMessage("Choose a valid bet you can afford!");
      return;
    }

    const newDeck = createDeck();
    setBalance(current => current - bet);
    setPot(bet * 2);
    setCards(newDeck.slice(0, 2));
    setCommunity(newDeck.slice(2, 7));
    setStage("preflop");
    setMessage("Cards dealt! Reveal the flop.");
  };

  const fold = () => {
    setStage("ready");
    setMessage("You folded. Your bet is lost.");
    setPot(0);
    setCards([]);
    setCommunity([]);
  };

  const nextRound = () => {
    if (stage === "preflop") {
      setStage("flop");
      setMessage("The flop is revealed!");
    } else if (stage === "flop") {
      setStage("turn");
      setMessage("The turn is revealed!");
    } else if (stage === "turn") {
      setStage("river");
      setMessage("The river is revealed!");
    } else if (stage === "river") {
      const hand = evaluateHand([...cards, ...community]);
      const multiplier = payouts[hand];

      const winnings = bet * multiplier;

      if (winnings > 0) {
        setBalance(current => current + winnings);
        setMessage(`${hand.toUpperCase()}! You won ${winnings.toLocaleString()} chips!`);
      } else {
        setMessage(`${hand}! No payout this round. Try again!`);
      }

      setStage("ready");
      setPot(0);
    }
  };

  const raise = () => {
    const amount = Math.min(100, balance);
    if (amount <= 0) {
      setMessage("Not enough chips to raise!");
      return;
    }

    setBalance(current => current - amount);
    setPot(current => current + amount * 2);
    setMessage(`You raised ${amount} chips!`);
  };

  return (
    <div className="poker-screen">
      <div className="poker-top">
        <button onClick={onExit}>← BACK TO CASINO</button>
        <h1>♠ ROYAL ACE POKER ♥</h1>
        <div className="poker-balance">🪙 {balance.toLocaleString()} CHIPS</div>
      </div>

      <div className="poker-table">
        <div className="dealer-label">ROYAL ACE DEALER</div>

        <div className="community-cards">
          {community.map((card, i) => (
            <div key={i} className={`poker-card ${card.red ? "red-card" : ""}`}>
              {["flop", "turn", "river", "ready"].includes(stage)
                ? <><span>{card.value}</span><span>{card.suit}</span></>
                : "?"
              }
            </div>
          ))}
        </div>

        <p className="poker-pot">POT: {pot.toLocaleString()} CHIPS</p>

        <div className="player-label">YOUR HAND</div>

        <div className="player-cards">
          {cards.map((card, i) => (
            <div key={i} className={`poker-card ${card.red ? "red-card" : ""}`}>
              <span>{card.value}</span>
              <span>{card.suit}</span>
            </div>
          ))}
        </div>

        <p className="poker-message">{message}</p>

        <div className="poker-actions">
          {stage === "ready" ? (
            <>
              <label>STARTING BET</label>
              <input
                type="number"
                min="10"
                step="10"
                value={bet}
                onChange={e => setBet(Number(e.target.value))}
              />
              <button onClick={startHand}>DEAL HAND</button>
            </>
          ) : (
            <>
              <button onClick={fold}>FOLD</button>
              <button onClick={nextRound}>CHECK / CONTINUE</button>
              <button onClick={raise}>RAISE 100</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
