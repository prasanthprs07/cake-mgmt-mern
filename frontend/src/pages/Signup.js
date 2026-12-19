import React, { useState } from "react";
import { ArrowUpRight, CakeSlice } from "lucide-react";
import { api } from "../lib/api";
import "../styles/Login.css";
import "../styles/Signup.css";

export default function Signup({ onSignup }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const result = await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      localStorage.setItem("crumb-token", result.token);
      window.history.replaceState({}, "", "/");
      onSignup(result.user);
    } catch (signupError) {
      setError(signupError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page signup-page">
      <section className="login-card">
        <div className="brand-mark">
          <CakeSlice size={25} />
        </div>
        <p className="eyebrow">YOUR LITTLE BAKERY, BEAUTIFULLY ORGANISED</p>
        <h1>
          Create your
          <br />
          <span>Crumb Ledger.</span>
        </h1>
        <p className="muted">Make an account to start managing your bakery.</p>
        <form onSubmit={submit} className="stack-form">
          <label>
            Your name
            <input
              required
              maxLength={80}
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Your name"
            />
          </label>
          <label>
            Email address
            <input
              required
              type="email"
              maxLength={254}
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@yourbakery.com"
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 12 characters"
            />
          </label>
          <label>
            Confirm password
            <input
              required
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter your password again"
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button className="button primary full" disabled={busy}>
            {busy ? "Creating account…" : "Create account"}
            <ArrowUpRight size={17} />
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
