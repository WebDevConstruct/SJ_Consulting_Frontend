"use client";

import Link from "next/link";
import { useState } from "react";

import { createClient } from "@/lib/supabase/client";

const inputClass =
  "w-full rounded-xl border border-paper-line bg-paper px-3.5 py-3 " +
  "text-base text-ink outline-none transition " +
  "focus:border-gold-500 focus:ring-2 focus:ring-gold-400/20 " +
  "dark:border-ink-line dark:bg-ink-surface dark:text-paper";

const primaryClass =
  "inline-flex w-full items-center justify-center rounded-xl " +
  "border border-gold-500/30 bg-gold-metal-soft px-5 py-3 " +
  "text-sm font-semibold text-ink transition hover:brightness-105 " +
  "disabled:cursor-not-allowed disabled:opacity-50";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/forgot-password", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ email: email.trim() }),
  credentials: "same-origin",
});

const payload = await response.json();

if (!response.ok) {
  throw new Error(payload.error || "Unable to send the reset email.");
}


      setSubmitted(true);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to send the password reset email.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-paper-line bg-paper p-6 dark:border-ink-line dark:bg-ink-soft">
        <h1 className="font-display text-3xl font-bold">
          Forgot password
        </h1>

        <p className="mt-3 text-sm leading-6 text-ink/65 dark:text-paper/65">
          Enter the email address linked to your account. We’ll send you a
          secure link to create a new password.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-700 dark:text-green-300">
            If an account exists for{" "}
            <span className="font-semibold">{email}</span>, a password reset
            link has been sent. Check your inbox and spam folder.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4"
            noValidate
          >
            <label className="block space-y-2 text-sm font-medium">
              <span>Email address</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className={primaryClass}
              disabled={loading || !email.trim()}
            >
              {loading ? "Sending reset link…" : "Send reset link"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-ink/60 dark:text-paper/60">
          Remembered your password?{" "}
          <Link
            href="/signin"
            className="font-semibold text-gold-700 underline-offset-4 hover:underline dark:text-gold-200"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}