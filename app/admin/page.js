"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ProductManager from "../components/ProductManager";
import OrdersManager from "../components/OrdersManager";
export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // When the page opens, check whether the admin is already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");
    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("Wrong email or password. Please try again.");
    }
    setBusy(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setPassword("");
  }

  if (checking) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-vault-ink text-bone">
        <p className="font-mono text-sm text-silver-veil">Loading...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-vault-ink px-6 text-bone">
        <form onSubmit={handleLogin} className="w-full max-w-[400px]">
          <p className="mb-4 font-mono text-sm uppercase tracking-wide text-silver-veil">
            Iceland Bookshop
          </p>
          <h1 className="mb-10 font-display text-5xl leading-[0.95] tracking-[-0.04em]">
            Admin login
          </h1>

          <label className="mb-1 block font-mono text-xs uppercase text-silver-veil">
            Email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-6 w-full border-b border-bone bg-transparent py-2 text-bone outline-none"
          />

          <label className="mb-1 block font-mono text-xs uppercase text-silver-veil">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mb-8 w-full border-b border-bone bg-transparent py-2 text-bone outline-none"
          />

          {message && (
            <p className="mb-4 font-mono text-sm text-bone">{message}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-3 rounded-lg bg-charcoal/60 px-4 py-3 text-sm uppercase tracking-wide text-bone"
          >
            {busy ? "Logging in..." : "Log in"}
            <span className="blue-mark" />
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-ash-mist text-vault-ink">
      <div className="mx-auto max-w-[1280px] px-6 py-12">
        <div className="flex items-center justify-between">
          <h1 className="font-display text-4xl tracking-[-0.03em]">
            Admin panel
          </h1>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-vault-ink px-4 py-2 font-mono text-sm uppercase"
          >
            Log out
          </button>
        </div>

        <p className="mt-6 font-mono text-sm text-silver-veil">
          Logged in as {session.user.email}
        </p>

        <div className="mt-10">
          <ProductManager />
        </div>
                <div className="mt-16">
          <OrdersManager />
        </div>
      </div>
    </main>
  );
}