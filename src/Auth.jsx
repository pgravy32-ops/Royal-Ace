
import React, { useState } from "react";
import { supabase } from "./supabaseClient";
import "./Auth.css";

export default function Auth({ onLogin }) {
  const [isSignup, setIsSignup] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { username }
          }
        });

        if (error) throw error;

        if (data.session) {
          await supabase
            .from("profiles")
            .update({ username })
            .eq("id", data.user.id);

          onLogin(data.user);
        } else {
          setMessage("Account created! Check your email to confirm your account, then log in.");
        }
      } else {
        const { data, error } =
          await supabase.auth.signInWithPassword({
            email,
            password
          });

        if (error) throw error;

        const savedUsername = data.user.user_metadata?.username;

        if (savedUsername) {
          const { error: profileError } = await supabase
            .from("profiles")
            .update({ username: savedUsername })
            .eq("id", data.user.id);

          if (profileError) throw profileError;
        }

        onLogin(data.user);
      }
    } catch (error) {
      setMessage(error.message);
    }

    setLoading(false);
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-crown">♛</div>
        <h1>ROYAL <span>ACE</span></h1>
        <p className="auth-subtitle">YOUR CASINO. YOUR KINGDOM.</p>

        <h2>{isSignup ? "CREATE ACCOUNT" : "WELCOME BACK"}</h2>

        <form onSubmit={handleSubmit}>
          {isSignup && (
            <input
              placeholder="Choose a username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={20}
            />
          )}

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password (at least 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />

          <button type="submit" disabled={loading}>
            {loading
              ? "PLEASE WAIT..."
              : isSignup
              ? "CREATE MY ACCOUNT"
              : "LOG IN"}
          </button>
        </form>

        {message && <p className="auth-message">{message}</p>}

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to Royal Ace?"}
          <button onClick={() => {
            setIsSignup(!isSignup);
            setMessage("");
          }}>
            {isSignup ? " LOG IN" : " SIGN UP"}
          </button>
        </p>

        <small>VIRTUAL CHIPS ONLY · NO REAL-MONEY GAMBLING</small>
      </div>
    </div>
  );
}
