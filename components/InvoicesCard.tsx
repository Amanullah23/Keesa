"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload } from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/format";

function firstDayOfMonth() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().slice(0, 10);
}
function today() {
  return new Date().toISOString().slice(0, 10);
}

function csvEscape(value: string) {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default function InvoicesCard() {
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(today());
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleDownload() {
    setError(null);
    if (from > to) {
      setError("Start date must be before end date.");
      return;
    }

    setDownloading(true);
    try {
      const supabase = createClient();
      const { data, error: fetchError } = await supabase
        .from("expenses")
        .select(
          "title, amount, status, occurred_at, type, category:categories(name)",
        )
        .gte("occurred_at", from)
        .lte("occurred_at", to)
        .order("occurred_at", { ascending: true });

      if (fetchError) throw fetchError;

      const rows = (data ?? []) as unknown as {
        title: string;
        amount: number;
        status: string;
        occurred_at: string;
        type: "expense" | "income";
        category: { name: string } | null;
      }[];

      if (rows.length === 0) {
        setError("No transactions found in that date range.");
        setDownloading(false);
        return;
      }

      const header = ["Date", "Title", "Type", "Category", "Status", "Amount"];
      const lines = [
        header.join(","),
        ...rows.map((r) =>
          [
            r.occurred_at,
            csvEscape(r.title),
            r.type,
            csvEscape(r.category?.name ?? "Uncategorized"),
            r.status,
            Math.abs(r.amount).toString(),
          ].join(","),
        ),
      ];

      const totalIncome = rows
        .filter((r) => r.type === "income")
        .reduce((s, r) => s + Math.abs(r.amount), 0);
      const totalExpense = rows
        .filter((r) => r.type === "expense")
        .reduce((s, r) => s + Math.abs(r.amount), 0);
      lines.push(
        ["", "", "", "", "TOTAL INCOME", totalIncome.toString()].join(","),
      );
      lines.push(
        ["", "", "", "", "TOTAL EXPENSE", totalExpense.toString()].join(","),
      );
      lines.push(
        ["", "", "", "", "NET", (totalIncome - totalExpense).toString()].join(
          ",",
        ),
      );

      const blob = new Blob([lines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `expenses_${from}_to_${to}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(err.message ?? "Failed to generate export.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.05 }}
      className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft flex flex-col"
    >
      <h3 className="text-sm font-bold text-magenta-500 mb-4">INVOICES</h3>

      <div className="space-y-2 flex-1">
        <input
          type="date"
          value={from}
          max={to}
          onChange={(e) => setFrom(e.target.value)}
          className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl py-2 px-2 text-center text-xs font-semibold text-ink-700 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
        />
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-normal text-center">
          TO
        </p>
        <input
          type="date"
          value={to}
          min={from}
          max={today()}
          onChange={(e) => setTo(e.target.value)}
          className="w-full bg-cream-100 dark:bg-dark-surfaceAlt rounded-xl py-2 px-2 text-center text-xs font-semibold text-ink-700 dark:text-cream-100 outline-none focus:ring-2 focus:ring-gold-400"
        />
      </div>

      {error && (
        <p className="text-[11px] text-coral-500 mt-2 text-center">{error}</p>
      )}

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={handleDownload}
        disabled={downloading}
        className="mt-4 flex items-center justify-center gap-2 bg-gold-500 hover:bg-gold-600 disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-xl shadow-glow transition-colors"
      >
        <FontAwesomeIcon icon={faDownload} className="text-xs" />
        {downloading ? "Preparing..." : "Download"}
      </motion.button>
    </motion.div>
  );
}
