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
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";

// Settings isn't repeated here — it's already one tap away via the avatar
// menu in Topbar (visible on mobile too), so the bottom bar can stay a
// clean, symmetric 2-left / Add / 2-right layout instead of feeling
// lopsided with a 5th icon crammed onto one side.
const LEFT_ITEMS = [
  { href: "/dashboard", key: "dashboard", icon: faGaugeHigh },
  { href: "/transactions", key: "transactions", icon: faClockRotateLeft },
];

const RIGHT_ITEMS = [
  { href: "/loans", key: "loans", icon: faHandshake },
  { href: "/notes", key: "notes", icon: faNoteSticky },
];

export default function MobileNav({
  onAddExpense,
}: {
  onAddExpense?: () => void;
}) {
  const pathname = usePathname();

  function NavIcon({ href, icon }: { href: string; icon: typeof faGaugeHigh }) {
    return (
      <Link href={href} aria-label={href}>
        <motion.div
          whileTap={{ scale: 0.9 }}
          className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
            pathname === href
              ? "text-gold-500"
              : "text-ink-300 dark:text-dark-textFaint"
          }`}
        >
          <FontAwesomeIcon icon={icon} />
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.nav
      initial={{ y: 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className="md:hidden fixed bottom-3 left-3 right-3 bg-white dark:bg-dark-surface rounded-2xl shadow-card px-3 py-2.5 flex items-center justify-between z-30"
    >
      <div className="flex items-center gap-1">
        {LEFT_ITEMS.map((item) => (
          <NavIcon key={item.key} href={item.href} icon={item.icon} />
        ))}
      </div>

      <motion.button
        onClick={onAddExpense}
        whileTap={{ scale: 0.9 }}
        whileHover={{ scale: 1.06 }}
        className="w-12 h-12 -mt-8 rounded-full bg-gold-500 text-white flex items-center justify-center shadow-glow shrink-0"
        aria-label="Add expense"
      >
        <FontAwesomeIcon icon={faPlus} />
      </motion.button>

      <div className="flex items-center gap-1">
        {RIGHT_ITEMS.map((item) => (
          <NavIcon key={item.key} href={item.href} icon={item.icon} />
        ))}
      </div>
    </motion.nav>
  );
}
