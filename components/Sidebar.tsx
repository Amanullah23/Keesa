"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSackDollar,
  faGaugeHigh,
  faClockRotateLeft,
  faHandshake,
  faNoteSticky,
  faGear,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  {
    href: "/dashboard",
    key: "dashboard",
    icon: faGaugeHigh,
    label: "Dashboard",
  },
  {
    href: "/transactions",
    key: "transactions",
    icon: faClockRotateLeft,
    label: "Transactions",
  },
  { href: "/loans", key: "loans", icon: faHandshake, label: "Loans" },
  { href: "/notes", key: "notes", icon: faNoteSticky, label: "Notes" },
  { href: "/settings", key: "settings", icon: faGear, label: "Settings" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden md:flex flex-col items-center justify-between w-20 py-6 shrink-0">
      <div className="flex flex-col items-center gap-8">
        <Link href="/dashboard">
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="w-11 h-11 rounded-2xl bg-ink-900 flex items-center justify-center text-gold-500 shadow-soft"
          >
            <FontAwesomeIcon icon={faSackDollar} className="text-lg" />
          </motion.div>
        </Link>

        <nav className="flex flex-col gap-3">
          {NAV.map((item, i) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-label={item.label}
                title={item.label}
              >
                <motion.div
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i, duration: 0.35 }}
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.94 }}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors duration-200 ${
                    isActive
                      ? "bg-gold-500 text-white shadow-glow"
                      : "bg-white dark:bg-dark-surface text-ink-300 dark:text-dark-textFaint hover:text-ink-700 dark:hover:text-cream-100 shadow-soft"
                  }`}
                >
                  <FontAwesomeIcon icon={item.icon} />
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>

      <motion.button
        onClick={handleSignOut}
        whileHover={{ scale: 1.08, rotate: -8 }}
        whileTap={{ scale: 0.92 }}
        className="w-11 h-11 rounded-2xl bg-ink-900 text-gold-400 flex items-center justify-center shadow-soft"
        aria-label="Log out"
        title="Log out"
      >
        <FontAwesomeIcon icon={faRightFromBracket} />
      </motion.button>
    </aside>
  );
}
