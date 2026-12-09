import Blackjack from "./Blackjack";
import FlyAce from "./FlyAce";
import Roulette from "./Roulette";
import Slots from "./Slots";
import Poker from "./Poker";
import { supabase } from "./supabaseClient";
import Auth from "./Auth";
import React, { useState } from "react";
import "./App.css";

const games = [
  { name: "Blackjack 21", icon: "🃏", category: "CARD GAMES", description: "Beat the dealer to 21." },
  { name: "Fly Ace", icon: "✈️", category: "CRASH GAMES", description: "Watch the multiplier rise and cash out." },
  { name: "Roulette", icon: "🎡", category: "TABLE GAMES", description: "Place your bets on the wheel." },
  { name: "Slots", icon: "🎰", category: "SLOT GAMES", description: "Spin for virtual prizes." },
  { name: "Poker", icon: "♠️", category: "CARD GAMES", description: "Play your best poker hand." },
  { name: "Baccarat", icon: "♦️", category: "CARD GAMES", description: "Choose Player, Banker or Tie." },
  { name: "Craps", icon: "🎲", category: "DICE GAMES", description: "Roll the dice." },
  { name: "Sic Bo", icon: "🎲", category: "DICE GAMES", description: "Predict the dice results." },
  { name: "Keno", icon: "🔢", category: "NUMBER GAMES", description: "Pick your lucky numbers." },
  { name: "Video Poker", icon: "🂡", category: "CARD GAMES", description: "Build the best five-card hand." },
  { name: "Prize Wheel", icon: "🎯", category: "SPECIAL GAMES", description: "Spin the wheel for prizes." },
  { name: "Mines", icon: "💎", category: "SPECIAL GAMES", description: "Find gems and avoid mines." },
  { name: "Plinko", icon: "🟡", category: "SPECIAL GAMES", description: "Drop a ball and see where it lands." },
  { name: "Crash", icon: "🚀", category: "CRASH GAMES", description: "Cash out before the crash." },
  { name: "Daily Bonus", icon: "🎁", category: "SPECIAL GAMES", description: "Collect your daily virtual chips." },
];

export default function App() {
  const [balance, setBalance] = React.useState(10000);
  const [walletLoading, setWalletLoading] = React.useState(true);
  const [connectionStatus, setConnectionStatus] = React.useState("Checking...");
const [selectedGame, setSelectedGame] = React.useState(null);
const [user, setUser] = React.useState(null);  
React.useEffect(() => {
  async function loadWallet() {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("chips")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error("Wallet loading error:", error.message);
    } else {
      setBalance(data.chips);
    }

    setWalletLoading(false);
  }

  loadWallet();
}, [user]);  
React.useEffect(() => {
  async function saveWallet() {
    if (!user || walletLoading) return;

    const { error } = await supabase
      .from("profiles")
      .update({ chips: balance })
      .eq("id", user.id);

    if (error) {
      console.error("Wallet saving error:", error.message);
    }
  }

  saveWallet();
}, [balance, user, walletLoading]);
React.useEffect(() => {
    supabase
      .from("profiles")
      .select("id")
      .limit(1)
      .then(({ error }) => {
        if (error) {
          console.error("SUPABASE ERROR:", error);
          setConnectionStatus("Connection error");
        } else {
          setConnectionStatus("Online");
        }
      });
  }, []);
      
      
  const [bonusClaimed, setBonusClaimed] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filteredGames = games.filter(game =>
    game.name.toLowerCase().includes(search.toLowerCase())
  );

  function claimBonus() {
    if (bonusClaimed) return;
    setBalance(balance + 500);
    setBonusClaimed(true);
  }
  if (!user) {
    return <Auth onLogin={setUser} />;
  }
  if (user && walletLoading) {
    return <h2>Loading your Royal Ace wallet... 💰</h2>;
  }
  return (
    <div className="casino">
      <header className="topbar">
        <div className="brand">
          <span className="brand-icon">♛</span>
          <div>ROYAL <span>ACE</span><small>VIRTUAL CASINO</small></div>
        </div>
        <nav>
          <a href="#home">Home</a>
          <a href="#games">All Games</a>
          <a href="#bonus">Bonuses</a>
        </nav>
        <div className="wallet">
        <div className="connection-status">
  🌐 {connectionStatus}
</div>
          <span>🪙</span>
          <div><small>YOUR BALANCE</small><strong>{balance.toLocaleString()} chips</strong></div>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow">✦ THE ULTIMATE VIRTUAL CASINO ✦</div>
            <h1>WELCOME TO<br /><span>ROYAL ACE</span></h1>
            <p>Experience the thrill. Play your favorites.<br />Enjoy the luxury. All with virtual chips.</p>
            <a href="#games" className="gold-button">EXPLORE GAMES →</a>
          </div>
          <div className="hero-art">
            <div className="hero-crown">♛</div>
            <div className="hero-circle">ROYAL ACE<br /><small>EST. 2026</small></div>
            <div className="floating-card">A♠</div>
          </div>
        </section>

        <section className="stats">
          <div><strong>15</strong><span>CASINO GAMES</span></div>
          <div><strong>10,000</strong><span>STARTING CHIPS</span></div>
          <div><strong>100%</strong><span>VIRTUAL PLAY</span></div>
        </section>

        <section className="games-section" id="games">
          <div className="section-heading">
            <div><div className="eyebrow">FIND YOUR NEXT FAVORITE</div><h2>THE CASINO <span>LOBBY</span></h2></div>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search games..." />
          </div>

          <div className="game-grid">
            {filteredGames.map(game => (
              <button className="game-card" key={game.name} onClick={() => game.name === "Daily Bonus" ? claimBonus() : setSelectedGame(game)}>
                <span className="game-icon">{game.icon}</span>
                <span className="game-category">{game.category}</span>
                <strong>{game.name}</strong>
                <span className="game-description">{game.description}</span>
                <span className="play-link">{game.name === "Daily Bonus" ? (bonusClaimed ? "CLAIMED ✓" : "CLAIM BONUS →") : "PLAY NOW →"}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bonus-banner" id="bonus">
          <div><span className="eyebrow">A LITTLE SOMETHING EXTRA</span><h2>DAILY <span>REWARDS</span></h2><p>Collect 500 free virtual chips!</p></div>
          <button className="gold-button" onClick={claimBonus} disabled={bonusClaimed}>{bonusClaimed ? "BONUS CLAIMED ✓" : "CLAIM 500 CHIPS"}</button>
        </section>

        <footer>♛ ROYAL ACE CASINO <span>VIRTUAL CHIPS ONLY · NO REAL-MONEY GAMBLING</span></footer>
      </main>

      
      
      {selectedGame && (
        selectedGame.name === "Blackjack 21" ? (
          <Blackjack
            balance={balance}
            setBalance={setBalance}
            onExit={() => setSelectedGame(null)}
          />
        ) : selectedGame.name === "Fly Ace" ? (
          <FlyAce
            balance={balance}
            setBalance={setBalance}
            onExit={() => setSelectedGame(null)}
          />
        ) : selectedGame.name === "Roulette" ? (
          <Roulette
            balance={balance}
            setBalance={setBalance}
            onExit={() => setSelectedGame(null)}
          />
        ) : selectedGame.name === "Slots" ? (
          <Slots
            balance={balance}
            setBalance={setBalance}
            onExit={() => setSelectedGame(null)}
          />
        ) : selectedGame.name === "Poker" ? (
          <Poker
            balance={balance}
            setBalance={setBalance}
            onExit={() => setSelectedGame(null)}
          />
        ) : (
          <div className="modal-backdrop" onClick={() => setSelectedGame(null)}>
            <div className="game-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-button" onClick={() => setSelectedGame(null)}>✕</button>
              <div className="modal-icon">{selectedGame.icon}</div>
              <h2>{selectedGame.name}</h2>
              <p>{selectedGame.description}</p>
              <p className="coming-soon">GAME ROOM COMING SOON</p>
              <button className="gold-button" onClick={() => setSelectedGame(null)}>
                BACK TO CASINO
              </button>
            </div>
          </div>
        )
      )}
     </div>
  );
}

      
