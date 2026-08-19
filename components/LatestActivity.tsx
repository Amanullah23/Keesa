"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { motion } from "framer-motion";
import { faInbox } from "@fortawesome/free-solid-svg-icons";
import { Expense } from "@/lib/types";
import { getIcon } from "@/lib/icons";
import { formatCurrency } from "@/lib/format";

function groupByDay(items: Expense[]) {
  const today = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  const groups: Record<string, Expense[]> = {};
  for (const item of items) {
    const d = new Date(item.occurred_at).toDateString();
    const label =
      d === today ? "Today" : d === yesterday ? "Yesterday" : item.occurred_at;
    groups[label] = groups[label] || [];
    groups[label].push(item);
  }
  return groups;
}

export default function LatestActivity({ items }: { items: Expense[] }) {
  const groups = groupByDay(items);

  return (
    <div>
      <h3 className="text-sm font-bold text-magenta-500 tracking-wide mb-3">
        LATEST ACTIVITY
      </h3>

      <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
        {items.length === 0 ? (
          <div className="flex flex-col items-center py-8 text-center">
            <FontAwesomeIcon
              icon={faInbox}
              className="text-xl text-ink-300 dark:text-dark-textFaint mb-2"
            />
            <p className="text-xs text-ink-300 dark:text-dark-textFaint">
              No activity yet
            </p>
          </div>
        ) : (
          Object.entries(groups).map(([label, entries]) => (
            <div key={label}>
              <p className="text-[11px] text-ink-300 dark:text-dark-textFaint text-center mb-2">
                {label}
              </p>
              <div className="space-y-2">
                {entries.map((e, i) => (
                  <motion.div
                    key={e.id}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05, duration: 0.35 }}
                    whileHover={{ x: 3 }}
                    className="flex items-center gap-3 bg-white dark:bg-dark-surface rounded-2xl p-2.5 shadow-soft"
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white shrink-0"
                      style={{
                        backgroundColor: e.category?.color ?? "#F6A623",
                      }}
                    >
                      <FontAwesomeIcon
                        icon={getIcon(e.category?.icon ?? "faTag")}
                        className="text-xs"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-900 dark:text-cream-100 truncate">
                        {e.title}
                      </p>
                      <p className="text-[11px] text-mint-500 font-medium">
                        Transaction Successful
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold shrink-0 ${
                        e.type === "income" ? "text-mint-500" : "text-coral-500"
                      }`}
                    >
                      {formatCurrency(e.amount, { showSign: true })}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
