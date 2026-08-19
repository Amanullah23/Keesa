"use client";

import { motion } from "framer-motion";
import { LineChart, Line, ResponsiveContainer } from "recharts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowUp,
  faArrowDown,
  faMinus,
} from "@fortawesome/free-solid-svg-icons";
import { formatCurrency } from "@/lib/format";

type Props = {
  weekTotal: number;
  weeklyTrend: number[]; // last N weeks, oldest → newest, last entry = this week
};

export default function MiniStats({ weekTotal, weeklyTrend }: Props) {
  const now = new Date();
  const daysElapsed = ((now.getDay() + 6) % 7) + 1; // Monday=1 ... Sunday=7
  const avgDaily = weekTotal / daysElapsed;

  const thisWeek = weeklyTrend[weeklyTrend.length - 1] ?? 0;
  const lastWeek = weeklyTrend[weeklyTrend.length - 2] ?? 0;
  const hasLastWeek = weeklyTrend.length >= 2 && lastWeek > 0;
  const wowChangePct = hasLastWeek
    ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
    : null;

  // Spending less than last week is the good direction — color accordingly.
  const wowIsGood = wowChangePct !== null && wowChangePct <= 0;
  const wowIcon =
    wowChangePct === null
      ? faMinus
      : wowChangePct > 0
        ? faArrowUp
        : faArrowDown;

  const trendData = weeklyTrend.map((v) => ({ v }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
        className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
      >
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
          Avg Daily Spend
        </p>
        <p className="font-display text-lg font-bold text-ink-900 dark:text-cream-100 mt-0.5">
          {formatCurrency(avgDaily)}
        </p>
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint mt-1">
          {daysElapsed} day{daysElapsed === 1 ? "" : "s"} into this week
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
      >
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
          Vs Last Week
        </p>
        <p className="font-display text-lg font-bold mt-0.5 flex items-center gap-1.5">
          {wowChangePct === null ? (
            <span className="text-ink-900 dark:text-cream-100">—</span>
          ) : (
            <>
              <span className={wowIsGood ? "text-mint-500" : "text-coral-500"}>
                {wowChangePct > 0 ? "+" : ""}
                {wowChangePct}%
              </span>
              <FontAwesomeIcon
                icon={wowIcon}
                className={`text-xs ${wowIsGood ? "text-mint-500" : "text-coral-500"}`}
              />
            </>
          )}
        </p>
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint mt-1">
          {wowChangePct === null
            ? "No data for last week yet"
            : `Last week: ${formatCurrency(lastWeek)}`}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="bg-white dark:bg-dark-surface rounded-xl3 p-4 shadow-soft"
      >
        <p className="text-[11px] text-ink-300 dark:text-dark-textFaint font-medium">
          {weeklyTrend.length}-Week Trend
        </p>
        <p className="font-display text-lg font-bold text-ink-900 dark:text-cream-100 mt-0.5">
          {formatCurrency(thisWeek)}
        </p>
        <div className="h-8 mt-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData}>
              <Line
                type="monotone"
                dataKey="v"
                stroke="#F6A623"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive
                animationDuration={900}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>
    </div>
  );
}
