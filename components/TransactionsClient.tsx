"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faReceipt,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import AddExpenseModal from "@/components/AddExpenseModal";
import { getIcon } from "@/lib/icons";
import { formatCurrency } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { Expense } from "@/lib/types";

function TransactionsInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  async function load() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("expenses")
      .select(
        "id, title, amount, status, occurred_at, type, note, category:categories(id, name, icon, color)",
      )
      .order("occurred_at", { ascending: false })
      .limit(200);
    setExpenses((data ?? []) as unknown as Expense[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return expenses;
    return expenses.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.category?.name ?? "").toLowerCase().includes(q),
    );
  }, [expenses, query]);

  const total = filtered.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <main className="flex-1 px-4 sm:px-6 py-6 pb-24 md:pb-6 min-w-0 max-w-4xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-6"
        >
          <div>
            <h1 className="font-display text-xl font-bold text-ink-900 dark:text-cream-100">
              Transactions
            </h1>
            <p className="text-xs text-ink-300 dark:text-dark-textFaint">
              All your recorded expenses
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setModalOpen(true)}
            className="bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-glow transition-colors"
          >
            + Add Expense
          </motion.button>
        </motion.div>

        <div className="relative mb-4">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            type="text"
            placeholder="Search by title or category..."
            className="w-full bg-white dark:bg-dark-surface rounded-2xl py-3 pl-11 pr-4 text-sm text-ink-900 dark:text-cream-100 shadow-soft outline-none focus:ring-2 focus:ring-gold-400"
          />
        </div>

        <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-ink-500 dark:text-dark-textMuted">
              {filtered.length} transaction{filtered.length === 1 ? "" : "s"}
            </p>
            <p className="text-sm font-bold text-ink-900 dark:text-cream-100">
              {formatCurrency(total)}
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-ink-300 dark:text-dark-textFaint text-center py-10">
              Loading...
            </p>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <FontAwesomeIcon
                icon={faReceipt}
                className="text-3xl text-ink-300 dark:text-dark-textFaint mb-3"
              />
              <p className="text-sm font-semibold text-ink-500 dark:text-dark-textMuted">
                No transactions found
              </p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint mt-1">
                {query
                  ? "Try a different search."
                  : "Add your first expense to see it here."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-cream-200 dark:divide-dark-border">
              {filtered.map((e, i) => (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.3 }}
                  className="flex items-center gap-3 py-3"
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: e.category?.color ?? "#F6A623" }}
                  >
                    <FontAwesomeIcon
                      icon={getIcon(e.category?.icon ?? "faTag")}
                      className="text-xs"
                    />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                      {e.title}
                    </p>
                    <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                      {new Date(e.occurred_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}
                      {e.category?.name ? ` · ${e.category.name}` : ""}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${
                      e.type === "income"
                        ? "text-mint-500"
                        : "text-ink-900 dark:text-cream-100"
                    }`}
                  >
                    {formatCurrency(e.amount, { showSign: true })}
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>

      <MobileNav onAddExpense={() => setModalOpen(true)} />

      <AddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={load}
      />
    </div>
  );
}

export default function TransactionsClient() {
  return (
    <Suspense fallback={null}>
      <TransactionsInner />
    </Suspense>
  );
}
