"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark, faCheck } from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { useCategories } from "@/lib/hooks/useCategories";
import { TransactionType } from "@/lib/types";

type Props = {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  initialCategoryId?: string;
};

export default function AddExpenseModal({
  open,
  onClose,
  onSaved,
  initialCategoryId,
}: Props) {
  const {
    expenseCategories,
    incomeCategories,
    loading: categoriesLoading,
  } = useCategories();

  const [type, setType] = useState<TransactionType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const categoryOptions =
    type === "expense" ? expenseCategories : incomeCategories;

  // Whenever the modal opens, reset to expense mode and sync the category
  // to whatever Quick Actions (or another caller) asked for.
  useEffect(() => {
    if (!open) return;
    setType("expense");
    setCategoryId(initialCategoryId || "");
  }, [open, initialCategoryId]);

  // Once categories finish loading, make sure something valid is selected
  // (covers both first load and switching Expense <-> Income).
  useEffect(() => {
    if (categoriesLoading) return;
    if (!categoryOptions.some((c) => c.id === categoryId)) {
      setCategoryId(categoryOptions[0]?.id ?? "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoriesLoading, type, expenseCategories, incomeCategories]);

  function handleTypeChange(next: TransactionType) {
    setType(next);
    const options = next === "expense" ? expenseCategories : incomeCategories;
    if (!options.some((c) => c.id === categoryId)) {
      setCategoryId(options[0]?.id ?? "");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !amount) {
      setError("Title and amount are required.");
      return;
    }
    if (!categoryId) {
      setError(
        type === "expense"
          ? "Please select a category."
          : "Please select a source.",
      );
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

      const signedAmount =
        type === "income"
          ? Math.abs(Number(amount))
          : -Math.abs(Number(amount));

      const { error: insertError } = await supabase.from("expenses").insert({
        user_id: userData.user.id,
        title: title.trim(),
        amount: signedAmount,
        status: "successful",
        type,
        category_id: categoryId,
        occurred_at: date,
      });

      if (insertError) throw insertError;

      setTitle("");
      setAmount("");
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
      {open && (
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
                Add {type === "expense" ? "Expense" : "Income"}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream-100 dark:bg-dark-surfaceAlt flex items-center justify-center text-ink-500 dark:text-dark-textMuted"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* Expense / Income toggle */}
            <div className="flex bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl p-1 mb-4">
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  type === "expense"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-coral-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                className={`flex-1 text-sm font-semibold py-2 rounded-lg transition-colors ${
                  type === "income"
                    ? "bg-white dark:bg-dark-surface shadow-soft text-mint-500"
                    : "text-ink-300 dark:text-dark-textFaint"
                }`}
              >
                Income
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  Title
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    type === "expense"
                      ? "e.g. Home Electricity Bill"
                      : "e.g. Monthly Salary"
                  }
                  className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                />
              </div>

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
              </div>

              <div>
                <label className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted">
                  {type === "expense" ? "Category" : "Source"}
                </label>
                {categoryOptions.length === 0 && !categoriesLoading ? (
                  <p className="mt-1 text-xs text-ink-500 dark:text-dark-textMuted bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5">
                    No {type === "expense" ? "categories" : "sources"} yet — add
                    one in Settings.
                  </p>
                ) : (
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full mt-1 bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl px-4 py-2.5 text-sm text-ink-900 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
                  >
                    <option value="" disabled>
                      Select...
                    </option>
                    {categoryOptions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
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
            </div>

            {error && <p className="text-xs text-coral-500 mt-3">{error}</p>}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={saving}
              className={`w-full mt-5 flex items-center justify-center gap-2 disabled:opacity-60 text-white text-sm font-semibold py-3 rounded-xl transition-colors ${
                type === "expense"
                  ? "bg-gold-500 hover:bg-gold-600 shadow-glow"
                  : "bg-mint-500 hover:bg-mint-500/90 shadow-glow"
              }`}
            >
              <FontAwesomeIcon icon={faCheck} className="text-xs" />
              {saving
                ? "Saving..."
                : type === "expense"
                  ? "Save Expense"
                  : "Save Income"}
            </motion.button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
