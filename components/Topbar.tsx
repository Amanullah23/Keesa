"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faPlus,
  faMoon,
  faSun,
  faChevronDown,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "framer-motion";
import NotificationsBell from "@/components/NotificationsBell";
import LiveClock from "@/components/LiveClock";
import Avatar from "@/components/Avatar";
import { useTheme } from "@/lib/theme";

type Props = {
  onAddExpense?: () => void;
  userEmail?: string;
  avatarUrl?: string;
  onSignOut?: () => void;
};

export default function Topbar({
  onAddExpense,
  userEmail,
  avatarUrl,
  onSignOut,
}: Props) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && query.trim()) {
      router.push(`/transactions?q=${encodeURIComponent(query.trim())}`);
    }
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center gap-3 mb-6"
    >
      <div className="relative flex-1 max-w-sm">
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300 dark:text-dark-textFaint text-sm"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search Expense — press Enter"
          className="w-full bg-white dark:bg-dark-surface rounded-2xl py-3 pl-11 pr-4 text-sm text-ink-700 dark:text-cream-100 placeholder:text-ink-300 dark:placeholder:text-dark-textFaint shadow-soft outline-none focus:ring-2 focus:ring-gold-400 transition-shadow"
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={onAddExpense}
        className="hidden sm:flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-glow transition-colors"
      >
        <FontAwesomeIcon icon={faPlus} />
        Add Expense
      </motion.button>

      <NotificationsBell />
      <LiveClock />

      <motion.button
        onClick={toggleTheme}
        whileHover={{ scale: 1.1, rotate: 12 }}
        whileTap={{ scale: 0.94 }}
        className="hidden sm:flex w-11 h-11 rounded-full bg-white dark:bg-dark-surface text-ink-500 dark:text-cream-200 items-center justify-center shadow-soft"
        aria-label="Toggle theme"
      >
        <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} />
      </motion.button>

      <div className="relative">
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2 pl-1"
        >
          <Avatar src={avatarUrl} size={44} />
          <FontAwesomeIcon
            icon={faChevronDown}
            className="hidden sm:block text-ink-300 dark:text-dark-textFaint text-xs"
          />
        </button>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 mt-2 w-56 bg-white dark:bg-dark-surface rounded-2xl shadow-card p-3 z-40"
            >
              <p className="text-xs text-ink-300 dark:text-dark-textFaint px-2 mb-2 truncate">
                {userEmail}
              </p>
              <a
                href="/settings"
                className="w-full flex items-center gap-2 text-sm font-semibold text-ink-700 dark:text-cream-100 px-2 py-2 rounded-xl hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt transition-colors"
              >
                Settings
              </a>
              <button
                onClick={() => {
                  toggleTheme();
                  setMenuOpen(false);
                }}
                className="w-full sm:hidden flex items-center gap-2 text-sm font-semibold text-ink-700 dark:text-cream-100 px-2 py-2 rounded-xl hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt transition-colors"
              >
                <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} />
                {theme === "dark" ? "Light Mode" : "Dark Mode"}
              </button>
              <button
                onClick={onSignOut}
                className="w-full flex items-center gap-2 text-sm font-semibold text-coral-500 px-2 py-2 rounded-xl hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt transition-colors"
              >
                <FontAwesomeIcon icon={faRightFromBracket} />
                Sign Out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.header>
  );
}
