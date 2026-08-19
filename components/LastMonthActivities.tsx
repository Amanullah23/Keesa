"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion } from "framer-motion";
import { faReceipt } from "@fortawesome/free-solid-svg-icons";
import { Expense } from "@/lib/types";
import { getIcon } from "@/lib/icons";
import { formatCurrency } from "@/lib/format";

export default function LastMonthActivities({ items }: { items: Expense[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-base font-bold text-ink-900 dark:text-cream-100">
          Last Month Activities
        </h3>
        <button className="text-xs font-semibold text-gold-600 hover:text-gold-700 transition-colors">
          View All
        </button>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center">
          <FontAwesomeIcon
            icon={faReceipt}
            className="text-2xl text-ink-300 dark:text-dark-textFaint mb-2"
          />
          <p className="text-sm text-ink-300 dark:text-dark-textFaint">
            No transactions yet
          </p>
        </div>
      ) : (
        <>
          {/* header row — desktop only */}
          <div className="hidden sm:grid grid-cols-4 text-[11px] font-semibold text-ink-300 dark:text-dark-textFaint pb-3 border-b border-cream-200 dark:border-dark-border">
            <span>Categories Names</span>
            <span>Transactions</span>
            <span>Date</span>
            <span className="text-right">Amount</span>
          </div>

          <div className="divide-y divide-cream-200 dark:divide-dark-border">
            {items.map((e, i) => (
              <motion.div
                key={e.id}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.35 }}
                // hover tint kept subtle in both themes via a semi-transparent surface tone
                whileHover={{ backgroundColor: "rgba(130,120,90,0.08)" }}
                className="grid grid-cols-2 sm:grid-cols-4 items-center gap-2 py-3 rounded-xl px-2 -mx-2"
              >
                <div className="flex items-center gap-3 col-span-2 sm:col-span-1">
                  <span
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: e.category?.color ?? "#F6A623" }}
                  >
                    <FontAwesomeIcon
                      icon={getIcon(e.category?.icon ?? "faTag")}
                      className="text-xs"
                    />
                  </span>
                  <span className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                    {e.title}
                  </span>
                </div>

                <span className="hidden sm:inline text-sm font-medium text-mint-500">
                  Successful
                </span>

                <span className="hidden sm:inline text-sm text-ink-500 dark:text-dark-textMuted">
                  {new Date(e.occurred_at).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })}
                </span>

                <span
                  className={`text-sm font-bold text-right ${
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
        </>
      )}
    </motion.div>
  );
}
