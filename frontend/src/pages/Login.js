import React, { useState } from "react";
import { ArrowUpRight, CakeSlice } from "lucide-react";
import { api } from "../lib/api";
import "../styles/Login.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await api("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("crumb-token", result.token);
      onLogin(result.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-page">
      <section className="login-card">
        <div className="brand-mark">
          <CakeSlice size={25} />
        </div>
        <p className="eyebrow">YOUR LITTLE BAKERY, BEAUTIFULLY ORGANISED</p>
        <h1>
          Welcome to
          <br />
          <span>Crumb Ledger.</span>
        </h1>
        <p className="muted">
          A calmer way to run your cake & brownie business.
        </p>
        <form onSubmit={submit} className="stack-form">
          <label>
            Email address
            <input
              required
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@yourbakery.com"
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="button primary full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"} <ArrowUpRight size={17} />
          </button>
        </form>
        <p className="tiny muted">
          Your bakery numbers, all in one sweet spot.
        </p>
      </section>
      <div className="login-art">
        <span>BAKED WITH LOVE</span>
        <div className="cake-illustration">🍰</div>
        <h2>
          Make room for
          <br />
          more good things.
        </h2>
        <p>Orders, stock, and all the little details—handled.</p>
      </div>
    </main>
  );
}
