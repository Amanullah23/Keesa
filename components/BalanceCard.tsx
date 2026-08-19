"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWallet,
  faChevronRight,
  faChevronLeft,
  faArrowUp,
  faArrowDown,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/format";

type Props = {
  total: number; // net balance = income - expense
  income?: number;
  expense?: number;
};

export default function BalanceCard({ total, income = 0, expense = 0 }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -3 }}
      className="relative overflow-hidden rounded-xl3 bg-balance-gradient p-5 shadow-glow text-ink-900"
    >
      <div className="flex items-center justify-between mb-6">
        <span className="text-xs font-semibold tracking-wide bg-white/40 px-3 py-1 rounded-full">
          CURRENT BALANCE
        </span>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="w-7 h-7 rounded-full bg-white/50 flex items-center justify-center"
        >
          <FontAwesomeIcon icon={faChevronRight} className="text-[10px]" />
        </motion.button>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="font-display text-3xl font-bold leading-none">
            {formatCurrency(total)}
          </p>
          <p className="text-xs mt-1 text-ink-700/80">Net Balance</p>
        </div>
        <motion.div
          initial={{ rotate: -8, scale: 0.9 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 14,
            delay: 0.2,
          }}
          className="w-16 h-11 rounded-xl bg-white/40 flex items-center justify-center"
        >
          <FontAwesomeIcon icon={faWallet} className="text-xl" />
        </motion.div>
      </div>

      <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/30">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-mint-500/90 flex items-center justify-center text-white">
            <FontAwesomeIcon
              icon={faArrowDown}
              className="text-[9px] -rotate-45"
            />
          </span>
          <div>
            <p className="text-[10px] text-ink-700/70 leading-none">Income</p>
            <p className="text-xs font-bold leading-none mt-0.5">
              {formatCurrency(income)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full bg-coral-500/90 flex items-center justify-center text-white">
            <FontAwesomeIcon
              icon={faArrowUp}
              className="text-[9px] rotate-45"
            />
          </span>
          <div>
            <p className="text-[10px] text-ink-700/70 leading-none">Expense</p>
            <p className="text-xs font-bold leading-none mt-0.5">
              {formatCurrency(expense)}
            </p>
          </div>
        </div>
      </div>

      <button className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white/50 flex items-center justify-center rotate-90">
        <FontAwesomeIcon icon={faChevronLeft} className="text-[10px]" />
      </button>
    </motion.div>
  );
}
