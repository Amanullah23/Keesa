"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGaugeHigh,
  faClockRotateLeft,
  faHandshake,
  faNoteSticky,
  faPlus,
  faGear,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

export default function MobileNav({
  onAddExpense,
}: {
  onAddExpense?: () => void;
}) {
  const pathname = usePathname();

  const ITEMS = [
    { href: "/dashboard", key: "dashboard", icon: faGaugeHigh },
    { href: "/transactions", key: "transactions", icon: faClockRotateLeft },
    { href: "/loans", key: "loans", icon: faHandshake },
    { href: "/notes", key: "notes", icon: faNoteSticky },
  ];

  return (
    <motion.nav
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className="md:hidden fixed bottom-3 left-3 right-3 bg-white dark:bg-dark-surface rounded-2xl shadow-card px-4 py-2.5 flex items-center justify-between z-30"
    >
      {ITEMS.map((item) => (
        <Link key={item.key} href={item.href} aria-label={item.key}>
          <motion.div
            whileTap={{ scale: 0.9 }}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
              pathname === item.href
                ? "text-gold-500"
                : "text-ink-300 dark:text-dark-textFaint"
            }`}
          >
            <FontAwesomeIcon icon={item.icon} />
          </motion.div>
        </Link>
      ))}

      <motion.button
        onClick={onAddExpense}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.06 }}
        className="w-12 h-12 -mt-8 rounded-full bg-gold-500 text-white flex items-center justify-center shadow-glow"
        aria-label="Add expense"
      >
        <FontAwesomeIcon icon={faPlus} />
      </motion.button>

      <Link href="/settings" aria-label="settings">
        <motion.div
          whileTap={{ scale: 0.9 }}
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
            pathname === "/settings"
              ? "text-gold-500"
              : "text-ink-300 dark:text-dark-textFaint"
          }`}
        >
          <FontAwesomeIcon icon={faGear} />
        </motion.div>
      </Link>
    </motion.nav>
  );
}
