"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faLock,
  faSackDollar,
  faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<Mode>(
    searchParams.get("mode") === "signup" ? "signup" : "signin",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (mode === "signin") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/dashboard");
        router.refresh();
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          // Email confirmation is off — signUp already returned a session,
          // so skip the extra "now log in" step and go straight in.
          router.push("/dashboard");
          router.refresh();
        } else {
          setNotice(
            "Account created. Check your inbox to confirm your email, then sign in below.",
          );
          setMode("signin");
        }
      }
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-100 dark:bg-dark-bg px-4">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 22 }}
        className="w-full max-w-sm bg-white dark:bg-dark-surface rounded-xl3 p-7 shadow-card"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-ink-900 flex items-center justify-center text-gold-500 shadow-soft mb-3">
            <FontAwesomeIcon icon={faSackDollar} className="text-lg" />
          </div>
          <h1 className="font-display text-lg font-bold text-ink-900 dark:text-cream-100">
            Keesa
          </h1>
          <p className="text-xs text-ink-300 dark:text-dark-textFaint">
            Expense Manager
          </p>
        </div>

        <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-5">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError(null);
                setNotice(null);
              }}
              className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                mode === m
                  ? "bg-white dark:bg-dark-surface shadow-soft text-ink-900 dark:text-cream-100"
                  : "text-ink-300 dark:text-dark-textFaint"
              }`}
            >
              {m === "signin" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="relative">
            <FontAwesomeIcon
              icon={faEnvelope}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl pl-11 pr-4 py-3 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
            />
          </div>

          <div className="relative">
            <FontAwesomeIcon
              icon={faLock}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl pl-11 pr-4 py-3 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
            />
          </div>

          {error && <p className="text-xs text-coral-500">{error}</p>}
          {notice && <p className="text-xs text-mint-500">{notice}</p>}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl shadow-glow transition-colors"
          >
            <FontAwesomeIcon icon={faCheck} className="text-xs" />
            {loading
              ? "Please wait..."
              : mode === "signin"
                ? "Sign In"
                : "Create Account"}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
