"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

type Direction = "deposit" | "withdraw";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  card: Card | null;
  initialDirection?: Direction;
};

export default function CardTransactionModal({
  open,
  onClose,
  onSaved,
  card,
  initialDirection,
}: Props) {
  const [direction, setDirection] = useState<Direction>("deposit");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setDirection(initialDirection ?? "deposit");
    setAmount("");
    setDate(new Date().toISOString().slice(0, 10));
    setNote("");
  }, [open, initialDirection]);

  const overdrawing =
    direction === "withdraw" &&
    card &&
    Number(amount) > card.balance &&
    amount !== "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!card) return;
    const amt = Math.abs(Number(amount));
    if (!amount || amt <= 0) {
      setError("Enter an amount.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        setError("You must be signed in to save this.");
        setSaving(false);
        return;
      }

      const newBalance =
        direction === "deposit" ? card.balance + amt : card.balance - amt;

      const { error: cardError } = await supabase
        .from("cards")
        .update({ balance: newBalance })
        .eq("id", card.id);
      if (cardError) throw cardError;

      // Also log it as a normal income/expense entry — this is what keeps
      // the dashboard's total balance moving together with the card,
      // instead of the two numbers living separately.
      const { error: txnError } = await supabase.from("expenses").insert({
        user_id: userData.user.id,
        title:
          note.trim() ||
          (direction === "deposit" ? "Bank Deposit" : "Bank Withdrawal"),
        amount: direction === "deposit" ? amt : -amt,
        status: "successful",
        type: direction === "deposit" ? "income" : "expense",
        occurred_at: date,
      });
      if (txnError) throw txnError;

      onSaved?.();
      onClose();
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AnimatePresence>
      {open && card && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="w-full max-w-sm bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-card"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-display text-lg font-bold text-ink-900 dark:text-cream-100">
                {direction === "deposit" ? "Deposit to" : "Withdraw from"}{" "}
                {card.label}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <p className="text-xs text-ink-500 dark:text-dark-textMuted mb-4">
              Current balance:{" "}
              <span className="font-semibold">
                {formatCurrency(card.balance)}
              </span>
            </p>

            {/* direction toggle */}
            <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-4">
              <button
                type="button"
                onClick={() => setDirection("deposit")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  direction === "deposit"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-mint-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Deposit
              </button>
              <button
                type="button"
                onClick={() => setDirection("withdraw")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  direction === "withdraw"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-coral-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Withdraw
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Amount (AFN)
                </label>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
                {overdrawing && (
                  <p className="text-[11px] text-gold-600 mt-1">
                    This is more than the current balance — the account will go
                    negative.
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Date
                </label>
                <input
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  type="date"
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Description (optional)
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    direction === "deposit"
                      ? "e.g. Salary deposit"
                      : "e.g. Cash withdrawal"
                  }
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>
            </div>

            {error && <p className="text-xs text-coral-500 mt-3">{error}</p>}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving}
              className={`w-full mt-5 flex items-center justify-center gap-2 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition-colors ${
                direction === "deposit"
                  ? "bg-mint-500 hover:bg-mint-500/90 shadow-glow"
                  : "bg-coral-500 hover:bg-coral-500/90 shadow-glow"
              }`}
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
              {saving
                ? "Saving..."
                : direction === "deposit"
                  ? "Confirm Deposit"
                  : "Confirm Withdrawal"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
