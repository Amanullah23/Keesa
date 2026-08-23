"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWallet,
  faSackDollar,
  faHandshake,
  faNoteSticky,
  faMoon,
  faChartLine,
  faArrowRight,
  faDownload,
} from "@fortawesome/free-solid-svg-icons";
import { faAndroid, faApple } from "@fortawesome/free-brands-svg-icons";
import SiteFooter from "@/components/SiteFooter";

const FEATURES = [
  {
    icon: faWallet,
    title: "Track Every AFN",
    desc: "Log expenses and income, organize by category, and see exactly where your money goes.",
    color: "#F6A623",
  },
  {
    icon: faChartLine,
    title: "Bank Card & Balance",
    desc: "Keep your real bank balance in sync — deposits and withdrawals update your totals automatically.",
    color: "#17C989",
  },
  {
    icon: faHandshake,
    title: "Loans & Borrowed Items",
    desc: "Track who owes you, who you owe, and even that book or bag of sugar you lent a friend.",
    color: "#7B4FE0",
  },
  {
    icon: faNoteSticky,
    title: "Notes & Diary",
    desc: "Jot down reminders, keep a diary, or write down a story — right alongside your finances.",
    color: "#E63A8F",
  },
];

export default function LandingClient() {
  return (
    <div className="min-h-screen bg-cream-100 dark:bg-dark-bg text-ink-900 dark:text-cream-100">
      {/* nav */}
      <header className="max-w-5xl mx-auto flex items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-ink-900 flex items-center justify-center text-gold-500 shrink-0">
            <FontAwesomeIcon icon={faSackDollar} className="text-sm" />
          </div>
          <span className="font-display text-lg font-bold">Keesa</span>
        </div>
        <div className="flex items-center gap-5">
          <Link
            href="/guide"
            className="text-sm font-semibold text-ink-700 dark:text-cream-200 hover:text-gold-600 transition-colors"
          >
            User Guide
          </Link>
          <Link
            href="/login"
            className="text-sm font-semibold text-ink-700 dark:text-cream-200 hover:text-gold-600 transition-colors"
          >
            Log In
          </Link>
        </div>
      </header>

      {/* hero */}
      <section className="max-w-3xl mx-auto text-center px-6 pt-10 pb-16">
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="font-display text-3xl sm:text-4xl font-bold leading-tight"
        >
          Your money, your loans,
          <br />
          your notes — one place.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-ink-500 dark:text-dark-textMuted mt-4 text-base sm:text-lg"
        >
          Keesa is a simple expense manager built for daily life — track
          spending, manage who owes you what, and keep a note or two, all in
          AFN.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex items-center justify-center gap-3 mt-8"
        >
          <Link href="/login?mode=signup">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-white text-sm font-semibold px-6 py-3.5 rounded-2xl shadow-glow transition-colors"
            >
              Get Started Free
              <FontAwesomeIcon icon={faArrowRight} className="text-xs" />
            </motion.span>
          </Link>
          <Link href="/login">
            <motion.span
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2 bg-white dark:bg-dark-surface text-ink-900 dark:text-cream-100 text-sm font-semibold px-6 py-3.5 rounded-2xl shadow-soft transition-colors"
            >
              Log In
            </motion.span>
          </Link>
        </motion.div>
      </section>

      {/* feature grid */}
      <section className="max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="bg-white dark:bg-dark-surface rounded-xl3 p-6 shadow-soft"
            >
              <span
                className="w-11 h-11 rounded-2xl flex items-center justify-center text-white mb-4"
                style={{ backgroundColor: f.color }}
              >
                <FontAwesomeIcon icon={f.icon} />
              </span>
              <h3 className="font-display text-base font-bold mb-1.5">
                {f.title}
              </h3>
              <p className="text-sm text-ink-500 dark:text-dark-textMuted leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* app download */}
      <section className="max-w-3xl mx-auto px-6 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="text-center mb-6"
        >
          <h2 className="font-display text-xl font-bold mb-1.5">Get the App</h2>
          <p className="text-sm text-ink-500 dark:text-dark-textMuted">
            Take Keesa with you — Android is ready now, iOS is on the way.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="bg-white dark:bg-dark-surface rounded-xl3 shadow-soft overflow-hidden grid grid-cols-1 sm:grid-cols-2"
        >
          {/* Android — live */}
          <a
            href="/downloads/keesa.apk"
            download
            className="group flex flex-col items-center text-center gap-3 p-8 hover:bg-cream-100 dark:hover:bg-dark-surfaceAlt transition-colors sm:border-r border-b sm:border-b-0 border-cream-200 dark:border-dark-border"
          >
            <span className="w-14 h-14 rounded-2xl bg-mint-500/10 flex items-center justify-center text-mint-500">
              <FontAwesomeIcon icon={faAndroid} className="text-2xl" />
            </span>
            <div>
              <p className="font-display text-base font-bold">Android</p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint mt-0.5">
                Direct APK download
              </p>
            </div>
            <span className="inline-flex items-center gap-2 bg-gold-500 group-hover:bg-gold-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors mt-1">
              <FontAwesomeIcon icon={faDownload} className="text-xs" />
              Download APK
            </span>
          </a>

          {/* iOS — coming soon */}
          <div className="flex flex-col items-center text-center gap-3 p-8 opacity-60">
            <span className="w-14 h-14 rounded-2xl bg-ink-300/10 flex items-center justify-center text-ink-300 dark:text-dark-textFaint">
              <FontAwesomeIcon icon={faApple} className="text-2xl" />
            </span>
            <div>
              <p className="font-display text-base font-bold">iOS</p>
              <p className="text-xs text-ink-300 dark:text-dark-textFaint mt-0.5">
                For iPhone &amp; iPad
              </p>
            </div>
            <span className="inline-flex items-center gap-2 bg-cream-200 dark:bg-dark-surfaceAlt text-ink-300 dark:text-dark-textFaint text-sm font-semibold px-5 py-2.5 rounded-xl cursor-not-allowed mt-1">
              Coming Soon
            </span>
          </div>
        </motion.div>
      </section>

      {/* dark mode callout */}
      <section className="max-w-3xl mx-auto px-6 pb-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-center gap-2 text-ink-300 dark:text-dark-textFaint text-sm"
        >
          <FontAwesomeIcon icon={faMoon} className="text-xs" />
          Light and dark mode, and it's free to use — no ads, no cards required.
        </motion.div>
      </section>

      <SiteFooter />
    </div>
  );
}
