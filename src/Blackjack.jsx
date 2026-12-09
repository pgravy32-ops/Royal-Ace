
import React, { useState } from "react";
import "./Blackjack.css";

const suits = ["♠", "♥", "♦", "♣"];

function drawCard() {
  const rank = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"][
    Math.floor(Math.random() * 13)
  ];
  const suit = suits[Math.floor(Math.random() * 4)];
  return { rank, suit, id: Math.random() };
}

function score(cards) {
  let total = 0;
  let aces = 0;

  cards.forEach(card => {
    if (card.rank === "A") {
      total += 11;
      aces++;
    } else if (["K", "Q", "J"].includes(card.rank)) {
      total += 10;
    } else {
      total += Number(card.rank);
    }
  });

  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }

  return total;
}

function cardValue(card) {
  if (card.rank === "A") return 11;
  if (["K", "Q", "J"].includes(card.rank)) return 10;
  return Number(card.rank);
}

function Card({ card, hidden = false, animated = true }) {
  if (hidden) return <div className="playing-card card-back">♛</div>;

  return (
    <div className={`playing-card ${["♥", "♦"].includes(card.suit) ? "red-card" : ""} ${animated ? "deal-card" : ""}`}>
      <span>{card.rank}</span>
      <strong>{card.suit}</strong>
      <small>{card.rank}{card.suit}</small>
    </div>
  );
}

export default function Blackjack({ balance, setBalance, onExit }) {
  const [bet, setBet] = useState(100);
  const [hands, setHands] = useState([]);
  const [activeHand, setActiveHand] = useState(0);
  const [dealer, setDealer] = useState([]);
  const [phase, setPhase] = useState("ready");
  const [animations, setAnimations] = useState(true);
  const [message, setMessage] = useState("Place your bet and deal!");
  const [lastWin, setLastWin] = useState(0);

  const currentHand = hands[activeHand];

  function settleRound(finalHands, dealerCards) {
    let finalDealer = [...dealerCards];

    if (finalHands.some(hand => hand.status !== "busted")) {
      while (score(finalDealer) < 17) {
        finalDealer.push(drawCard());
      }
    }

    const dealerScore = score(finalDealer);
    const dealerNatural =
      dealerCards.length === 2 && dealerScore === 21;

    let totalReturn = 0;
    const results = [];

    finalHands.forEach((hand, index) => {
      const playerScore = score(hand.cards);
      const playerNatural =
        hand.natural && hand.cards.length === 2 && playerScore === 21;

      let returned = 0;
      let result = "";

      if (hand.status === "busted" || playerScore > 21) {
        result = "BUST";
      } else if (dealerNatural) {
        if (playerNatural) {
          returned = hand.bet;
          result = "PUSH";
        } else {
          result = "DEALER BLACKJACK";
        }
      } else if (playerNatural) {
        returned = hand.bet * 2.5;
        result = "BLACKJACK!";
      } else if (dealerScore > 21 || playerScore > dealerScore) {
        returned = hand.bet * 2;
        result = "WIN!";
      } else if (playerScore === dealerScore) {
        returned = hand.bet;
        result = "PUSH";
      } else {
        result = "DEALER WINS";
      }

      totalReturn += returned;
      results.push(`Hand ${index + 1}: ${result}`);
    });

    setBalance(current => current + totalReturn);
    setDealer(finalDealer);
    setHands(finalHands.map(hand => ({ ...hand, status: "done" })));
    setLastWin(totalReturn);
    setPhase("finished");
    setMessage(results.join(" • "));
  }

  function deal() {
    if (!Number.isFinite(bet) || bet < 10 || bet > balance) {
      setMessage("Choose a valid bet within your chip balance.");
      return;
    }

    const playerCards = [drawCard(), drawCard()];
    const dealerCards = [drawCard(), drawCard()];

    const firstHand = {
      cards: playerCards,
      bet,
      status: "playing",
      natural: score(playerCards) === 21
    };

    setBalance(current => current - bet);
    setHands([firstHand]);
    setActiveHand(0);
    setDealer(dealerCards);
    setLastWin(0);
    setPhase("playing");
    setMessage("Your move!");

    if (firstHand.natural) {
      settleRound([firstHand], dealerCards);
    }
  }

  function completeHand(updatedHands, index) {
    setHands(updatedHands);

    const nextIndex = updatedHands.findIndex(
      (hand, i) => i > index && hand.status === "playing"
    );

    if (nextIndex !== -1) {
      setActiveHand(nextIndex);
      setMessage(`Now playing Hand ${nextIndex + 1}!`);
      return;
    }

    settleRound(updatedHands, dealer);
  }

  function hit() {
    if (!currentHand || currentHand.status !== "playing") return;

    const updatedHands = [...hands];
    const nextCards = [...currentHand.cards, drawCard()];
    const nextScore = score(nextCards);

    updatedHands[activeHand] = {
      ...currentHand,
      cards: nextCards,
      status: nextScore >= 21 ? (nextScore > 21 ? "busted" : "stood") : "playing"
    };

    if (nextScore > 21) {
      setMessage(`Hand ${activeHand + 1} BUST!`);
      completeHand(updatedHands, activeHand);
    } else if (nextScore === 21) {
      setMessage(`Hand ${activeHand + 1} has 21!`);
      completeHand(updatedHands, activeHand);
    } else {
      setHands(updatedHands);
    }
  }

  function stand() {
    if (!currentHand) return;

    const updatedHands = [...hands];
    updatedHands[activeHand] = {
      ...currentHand,
      status: "stood"
    };

    completeHand(updatedHands, activeHand);
  }

  function doubleDown() {
    if (!currentHand || currentHand.cards.length !== 2) return;

    if (balance < currentHand.bet) {
      setMessage("Not enough chips to double down.");
      return;
    }

    setBalance(current => current - currentHand.bet);

    const updatedHands = [...hands];
    const nextCards = [...currentHand.cards, drawCard()];
    const nextScore = score(nextCards);

    updatedHands[activeHand] = {
      ...currentHand,
      cards: nextCards,
      bet: currentHand.bet * 2,
      status: nextScore > 21 ? "busted" : "stood"
    };

    setMessage(nextScore > 21 ? "DOUBLE DOWN BUST!" : "DOUBLE DOWN!");
    completeHand(updatedHands, activeHand);
  }

  function split() {
    if (
      !currentHand ||
      currentHand.cards.length !== 2 ||
      cardValue(currentHand.cards[0]) !== cardValue(currentHand.cards[1])
    ) {
      return;
    }

    if (balance < currentHand.bet) {
      setMessage("Not enough chips to split!");
      return;
    }

    const firstCard = currentHand.cards[0];
    const secondCard = currentHand.cards[1];

    const firstHand = {
      cards: [firstCard, drawCard()],
      bet: currentHand.bet,
      status: "playing",
      natural: false
    };

    const secondHand = {
      cards: [secondCard, drawCard()],
      bet: currentHand.bet,
      status: "playing",
      natural: false
    };

    const updatedHands = [...hands];
    updatedHands.splice(activeHand, 1, firstHand, secondHand);

    setBalance(current => current - currentHand.bet);
    setHands(updatedHands);
    setMessage("SPLIT! Play your first hand.");
  }

  const canSplit =
    currentHand &&
    currentHand.cards.length === 2 &&
    cardValue(currentHand.cards[0]) === cardValue(currentHand.cards[1]);

  return (
    <div className="blackjack-page">
      <header className="bj-header">
        <button className="bj-back" onClick={onExit}>← CASINO LOBBY</button>
        <div className="bj-logo">♛ ROYAL ACE</div>
        <div className="bj-wallet">🪙 {balance.toLocaleString()} CHIPS</div>
      </header>

      <div className="bj-title">
        <span>ROYAL ACE EXCLUSIVE</span>
        <h1>BLACKJACK <em>21</em></h1>
        <p>Beat the dealer. Get as close to 21 as you can.</p>
      </div>

      <div className="bj-table">
        <div className="bj-settings">
          <label>
            <input
              type="checkbox"
              checked={animations}
              onChange={e => setAnimations(e.target.checked)}
            />
            Dealer animations
          </label>
        </div>

        <div className="bj-hand">
          <div className="bj-hand-label">
            ♛ DEALER <span>{phase === "finished" ? score(dealer) : "?"}</span>
          </div>

          <div className="bj-cards">
            {dealer.map((card, i) => (
              <Card
                key={card.id}
                card={card}
                hidden={phase === "playing" && i === 1}
                animated={animations}
              />
            ))}
          </div>
        </div>

        <div className="bj-message">{message}</div>

        {hands.map((hand, index) => (
          <div
            key={index}
            className={`bj-hand player-hand ${phase === "playing" && index === activeHand ? "active-bj-hand" : ""}`}
          >
            <div className="bj-hand-label">
              YOUR HAND {hands.length > 1 ? index + 1 : ""}
              <span>{score(hand.cards)}</span>
            </div>

            <div className="bj-cards">
              {hand.cards.map(card => (
                <Card key={card.id} card={card} animated={animations} />
              ))}
            </div>

            <small>BET: {hand.bet.toLocaleString()} CHIPS · {hand.status.toUpperCase()}</small>
          </div>
        ))}
      </div>

      <div className="bj-controls">
        <div className="bj-bet">
          <span>YOUR BET</span>
          <div className="bet-adjust">
            <button
              disabled={phase === "playing"}
              onClick={() => setBet(Math.max(10, bet - 50))}
            >−</button>

            <strong>{bet.toLocaleString()} <small>CHIPS</small></strong>

            <button
              disabled={phase === "playing"}
              onClick={() => setBet(Math.min(balance, bet + 50))}
            >+</button>
          </div>
        </div>

        {phase === "ready" || phase === "finished" ? (
          <button className="bj-action" onClick={deal}>DEAL CARDS</button>
        ) : (
          <>
            <button className="bj-action" onClick={hit}>HIT</button>
            <button className="bj-action secondary" onClick={stand}>STAND</button>

            <button
              className="bj-action secondary"
              disabled={currentHand?.cards.length !== 2 || balance < (currentHand?.bet || 0)}
              onClick={doubleDown}
            >
              DOUBLE
            </button>

            {canSplit && (
              <button
                className="bj-action secondary"
                disabled={balance < currentHand.bet}
                onClick={split}
              >
                SPLIT
              </button>
            )}
          </>
        )}
      </div>

      {phase === "finished" && (
        <div className="bj-result">
          ROUND COMPLETE · {lastWin.toLocaleString()} CHIPS RETURNED
        </div>
      )}

      <p className="bj-disclaimer">
        VIRTUAL CHIPS ONLY · NO REAL MONEY · FOR ENTERTAINMENT
      </p>
    </div>
  );
}
