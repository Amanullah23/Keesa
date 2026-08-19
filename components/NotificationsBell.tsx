"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBell,
  faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/format";

// Threshold above which a single expense is flagged as a "large expense" alert.
// Adjust to whatever makes sense for your spending patterns.
const LARGE_EXPENSE_THRESHOLD = 3000;

type Alert = { id: string; title: string; amount: number; occurred_at: string };

export default function NotificationsBell() {
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const sevenDaysAgo = new Date(Date.now() - 7 * 86400000)
        .toISOString()
        .slice(0, 10);
      const { data } = await supabase
        .from("expenses")
        .select("id, title, amount, occurred_at, type")
        .gte("occurred_at", sevenDaysAgo)
        .order("occurred_at", { ascending: false });

      const large = (data ?? []).filter(
        (e: any) =>
          e.type === "expense" && Math.abs(e.amount) >= LARGE_EXPENSE_THRESHOLD,
      );
      setAlerts(large as Alert[]);
      setLoaded(true);
    }
    load();
  }, []);

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.1, rotate: -6 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((v) => !v)}
        className="relative w-11 h-11 rounded-full bg-white dark:bg-dark-surface text-ink-500 dark:text-cream-200 flex items-center justify-center shadow-soft"
        aria-label="Notifications"
      >
        <FontAwesomeIcon icon={faBell} />
        {alerts.length > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-coral-500 border-2 border-white" />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-surface rounded-2xl shadow-card p-3 z-40"
          >
            <p className="text-xs font-bold text-ink-500 dark:text-dark-textMuted px-2 mb-2">
              Large expenses (last 7 days)
            </p>

            {!loaded ? (
              <p className="text-xs text-ink-300 dark:text-dark-textFaint px-2 py-3">
                Loading...
              </p>
            ) : alerts.length === 0 ? (
              <p className="text-xs text-ink-300 dark:text-dark-textFaint px-2 py-3">
                Nothing over {formatCurrency(LARGE_EXPENSE_THRESHOLD)} this
                week.
              </p>
            ) : (
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start gap-2 px-2 py-2 rounded-xl hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt"
                  >
                    <FontAwesomeIcon
                      icon={faTriangleExclamation}
                      className="text-gold-500 text-xs mt-0.5"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-ink-900 dark:text-cream-100 truncate">
                        {a.title}
                      </p>
                      <p className="text-[11px] text-ink-300 dark:text-dark-textFaint">
                        {formatCurrency(a.amount)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
