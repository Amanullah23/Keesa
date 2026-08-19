"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import { getIcon } from "@/lib/icons";
import { Category } from "@/lib/types";

type Props = {
  actions: Category[];
  loading?: boolean;
  onSelect?: (categoryId: string) => void;
  onAddNew?: () => void;
};

export default function QuickActions({
  actions,
  loading,
  onSelect,
  onAddNew,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="bg-white dark:bg-dark-surface rounded-xl3 p-5 shadow-soft"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-ink-900 dark:text-cream-100">
          Quick Actions
        </h3>
        <motion.button
          type="button"
          onClick={onAddNew}
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="w-7 h-7 rounded-full bg-gold-500 text-white flex items-center justify-center"
          aria-label="Add expense"
        >
          <FontAwesomeIcon icon={faPlus} className="text-xs" />
        </motion.button>
      </div>

      {loading ? (
        <p className="text-xs text-ink-300 dark:text-dark-textFaint text-center py-4">
          Loading...
        </p>
      ) : actions.length === 0 ? (
        <p className="text-xs text-ink-300 dark:text-dark-textFaint text-center py-4">
          Add categories in Settings to see shortcuts here.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {actions.slice(0, 9).map((a, i) => (
            <motion.button
              key={a.id}
              type="button"
              onClick={() => onSelect?.(a.id)}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{
                delay: i * 0.04,
                type: "spring",
                stiffness: 260,
                damping: 18,
              }}
              whileHover={{ y: -3, scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center gap-2 bg-cream-100 dark:bg-dark-surfaceAlt rounded-2xl py-3"
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center text-white"
                style={{ backgroundColor: a.color }}
              >
                <FontAwesomeIcon icon={getIcon(a.icon)} className="text-xs" />
              </span>
              <span className="text-[11px] font-medium text-ink-700 dark:text-cream-200 truncate max-w-full px-1">
                {a.name}
              </span>
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  );
}
