"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faMinus,
  faWifi,
  faPen,
  faCreditCard,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import { Card } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

type Props = {
  card: Card | null;
  onAddCard: () => void;
  onEditCard: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
};

export default function ATMCard({
  card,
  onAddCard,
  onEditCard,
  onDeposit,
  onWithdraw,
}: Props) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-ink-500 dark:text-dark-textMuted tracking-wide">
          BANK CARD
        </span>
        {card ? (
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onEditCard}
            className="flex items-center gap-1 text-xs font-semibold text-gold-600"
          >
            <FontAwesomeIcon icon={faPen} className="text-[10px]" />
            Edit
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={onAddCard}
            className="flex items-center gap-1 text-xs font-semibold text-gold-600"
          >
            <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
            Add Card
          </motion.button>
        )}
      </div>

      {!card ? (
        <button
          onClick={onAddCard}
          className="w-full rounded-xl3 h-40 border-2 border-dashed border-cream-200 dark:border-dark-border flex flex-col items-center justify-center gap-2 text-ink-300 dark:text-dark-textFaint hover:text-gold-600 hover:border-gold-400 transition-colors"
        >
          <FontAwesomeIcon icon={faCreditCard} className="text-2xl" />
          <span className="text-xs font-semibold">
            No bank card yet — Add one
          </span>
        </button>
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 16, rotateX: -8 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
            viewport={{ once: true }}
            whileHover={{ y: -4, rotateZ: -0.5 }}
            transition={{ duration: 0.5 }}
            style={{
              background: `linear-gradient(135deg, ${card.gradient_from} 0%, ${card.gradient_to} 100%)`,
            }}
            className="relative rounded-xl3 p-5 h-40 text-white shadow-card overflow-hidden"
          >
            <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10" />
            <div className="absolute -right-2 top-10 w-20 h-20 rounded-full bg-white/10" />

            <div className="relative flex items-center justify-between">
              <span className="text-sm font-semibold truncate max-w-[70%]">
                {card.label}
              </span>
              <FontAwesomeIcon
                icon={faWifi}
                className="rotate-90 text-white/80 shrink-0"
              />
            </div>

            <p className="relative font-display text-2xl font-bold mt-6">
              {formatCurrency(card.balance)}
            </p>

            <div className="relative flex items-center justify-between mt-6 text-xs">
              <span className="tracking-wide opacity-90 truncate max-w-[70%]">
                {card.holder_name}
              </span>
              {card.last4 && (
                <span className="tracking-widest opacity-90 shrink-0">
                  •••• {card.last4}
                </span>
              )}
            </div>
          </motion.div>

          <div className="flex gap-2 mt-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onDeposit}
              className="flex-1 flex items-center justify-center gap-1.5 bg-mint-500/10 text-mint-500 text-xs font-semibold py-2.5 rounded-xl hover:bg-mint-500/20 transition-colors"
            >
              <FontAwesomeIcon icon={faPlus} className="text-[10px]" />
              Deposit
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onWithdraw}
              className="flex-1 flex items-center justify-center gap-1.5 bg-coral-500/10 text-coral-500 text-xs font-semibold py-2.5 rounded-xl hover:bg-coral-500/20 transition-colors"
            >
              <FontAwesomeIcon icon={faMinus} className="text-[10px]" />
              Withdraw
            </motion.button>
          </div>
        </>
      )}
    </div>
  );
}
