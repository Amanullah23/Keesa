"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faReceipt,
  faArrowUp,
  faArrowDown,
  faCheck,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import Sidebar from "@/components/Sidebar";
import MobileNav from "@/components/MobileNav";
import AddExpenseModal from "@/components/AddExpenseModal";
import { getIcon } from "@/lib/icons";
import { formatCurrency } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";
import { Expense, Loan } from "@/lib/types";

type TypeFilter = "all" | "expense" | "income" | "loan";

// A single shape both expenses/income and loans get normalized into, so
// the list, search, and sort can all treat them uniformly.
type UnifiedRow = {
  id: string;
  kind: "expense" | "income" | "loan";
  title: string;
  subtitle: string;
  amount: number;
  amountColor: string;
  iconColor: string;
  icon: any;
  occurred_at: string;
  searchText: string;
};

function TransactionsInner() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  async function load() {
    setLoading(true);
    const supabase = createClient();
    const [expensesRes, loansRes] = await Promise.all([
      supabase
        .from("expenses")
        .select(
          "id, title, amount, status, occurred_at, type, note, category:categories(id, name, icon, color)",
        )
        .order("occurred_at", { ascending: false })
        .limit(500),
      supabase
        .from("loans")
        .select(
          "id, person_name, direction, amount, note, occurred_at, is_settled, settled_at",
        )
        .order("occurred_at", { ascending: false })
        .limit(500),
    ]);
    setExpenses((expensesRes.data ?? []) as unknown as Expense[]);
    setLoans((loansRes.data ?? []) as Loan[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const rows: UnifiedRow[] = useMemo(() => {
    const expenseRows: UnifiedRow[] = expenses.map((e) => ({
      id: `expense-${e.id}`,
      kind: e.type,
      title: e.title,
      subtitle: `${new Date(e.occurred_at).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}${e.category?.name ? ` · ${e.category.name}` : ""}`,
      amount: e.amount,
      amountColor:
        e.type === "income"
          ? "text-mint-500"
          : "text-ink-900 dark:text-cream-100",
      iconColor: e.category?.color ?? "#F6A623",
      icon: getIcon(e.category?.icon ?? "faTag"),
      occurred_at: e.occurred_at,
      searchText: `${e.title} ${e.category?.name ?? ""}`.toLowerCase(),
    }));

    const loanRows: UnifiedRow[] = loans.map((l) => ({
      id: `loan-${l.id}`,
      kind: "loan",
      title: l.person_name,
      subtitle: `${l.direction === "payable" ? "You borrowed" : "You lent"} · ${new Date(
        l.occurred_at,
      ).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}${l.is_settled ? " · Settled" : ""}${l.note ? ` · ${l.note}` : ""}`,
      amount: l.direction === "payable" ? -l.amount : l.amount,
      amountColor: l.is_settled
        ? "text-ink-500 dark:text-dark-textMuted"
        : l.direction === "payable"
          ? "text-coral-500"
          : "text-mint-500",
      iconColor: l.direction === "payable" ? "#F65C5C" : "#17C989",
      icon: l.direction === "payable" ? faArrowUp : faArrowDown,
      occurred_at: l.occurred_at,
      searchText: `${l.person_name} ${l.note ?? ""} loan`.toLowerCase(),
    }));

    return [...expenseRows, ...loanRows].sort((a, b) =>
      a.occurred_at < b.occurred_at ? 1 : -1,
    );
  }, [expenses, loans]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (typeFilter !== "all" && r.kind !== typeFilter) return false;
      if (q && !r.searchText.includes(q)) return false;
      return true;
    });
  }, [rows, typeFilter, query]);

  // Loans aren't spending/earning, so keep them out of the net total to
  // avoid a misleading combined figure — show their own summary instead.
  const netTotal = filtered
    .filter((r) => r.kind !== "loan")
    .reduce((sum, r) => sum + r.amount, 0);
  const loanCount = filtered.filter((r) => r.kind === "loan").length;

  const TYPE_TABS: { key: TypeFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "expense", label: "Expenses" },
    { key: "income", label: "Income" },
    { key: "loan", label: "Loans" },
  ];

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
              Expenses, income, and loan records in one place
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
            placeholder="Search by title, category, or person..."
            className="w-full bg-white dark:bg-dark-surface rounded-2xl py-3 pl-11 pr-4 text-sm text-ink-900 dark:text-cream-100 shadow-soft outline-none focus:ring-2 focus:ring-gold-400"
          />
        </div>

        {/* type filter tabs */}
        <div className="flex bg-white dark:bg-dark-surface rounded-2xl p-1 mb-4 shadow-soft">
          {TYPE_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setTypeFilter(tab.key)}
              className={`flex-1 text-xs sm:text-sm font-semibold py-2 rounded-xl transition-colors ${
                typeFilter === tab.key
                  ? "bg-gold-500 text-white shadow-glow"
                  : "text-ink-500 dark:text-dark-textMuted hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm font-semibold text-ink-500 dark:text-dark-textMuted">
              {filtered.length} result{filtered.length === 1 ? "" : "s"}
              {typeFilter === "all" && loanCount > 0
                ? ` (${loanCount} loan${loanCount === 1 ? "" : "s"})`
                : ""}
            </p>
            {typeFilter !== "loan" && (
              <p className="text-sm font-bold text-ink-900 dark:text-cream-100">
                {formatCurrency(netTotal)}
              </p>
            )}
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
                No results found
              </p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint mt-1">
                {query ? "Try a different search." : "Nothing here yet."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-cream-200 dark:divide-dark-border">
              {filtered.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.02, 0.3), duration: 0.3 }}
                  className={`flex items-center gap-3 py-3 ${r.kind === "loan" && r.amountColor.includes("textMuted") ? "opacity-60" : ""}`}
                >
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: r.iconColor }}
                  >
                    <FontAwesomeIcon icon={r.icon} className="text-xs" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                      {r.title}
                    </p>
                    <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                      {r.subtitle}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold shrink-0 ${r.amountColor}`}
                  >
                    {formatCurrency(r.amount, { showSign: true })}
                  </span>
                  {r.kind === "loan" && (
                    <Link
                      href="/loans"
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-ink-300 dark:text-dark-textFaint hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt hover:text-ink-700 dark:hover:text-cream-100 shrink-0 transition-colors"
                      title="Manage in Loans"
                    >
                      <FontAwesomeIcon
                        icon={faArrowUpRightFromSquare}
                        className="text-[10px]"
                      />
                    </Link>
                  )}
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
