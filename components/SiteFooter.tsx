import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSackDollar } from "@fortawesome/free-solid-svg-icons";

export default function SiteFooter() {
  return (
    <footer className="border-t border-cream-200 dark:border-dark-border">
      <div className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          {/* brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-ink-900 flex items-center justify-center text-gold-500 shrink-0">
                <FontAwesomeIcon icon={faSackDollar} className="text-xs" />
              </div>
              <span className="font-display text-base font-bold">Keesa</span>
            </Link>
            <p className="text-xs text-ink-500 dark:text-dark-textMuted leading-relaxed max-w-[220px]">
              Your money, your loans, your notes — one place, built for daily
              life in Afghanistan.
            </p>
          </div>

          {/* product */}
          <div>
            <p className="text-[11px] font-bold text-ink-300 dark:text-dark-textFaint tracking-wide mb-3">
              PRODUCT
            </p>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/login"
                  className="text-xs text-ink-500 dark:text-dark-textMuted hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  Log In
                </Link>
              </li>
              <li>
                <Link
                  href="/login?mode=signup"
                  className="text-xs text-ink-500 dark:text-dark-textMuted hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  Get Started Free
                </Link>
              </li>
              <li>
                <Link
                  href="/guide"
                  className="text-xs text-ink-500 dark:text-dark-textMuted hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  User Guide
                </Link>
              </li>
            </ul>
          </div>

          {/* get the app */}
          <div>
            <p className="text-[11px] font-bold text-ink-300 dark:text-dark-textFaint tracking-wide mb-3">
              GET THE APP
            </p>
            <ul className="space-y-2">
              <li>
                <a
                  href="/downloads/keesa.apk"
                  download
                  className="text-xs text-ink-500 dark:text-dark-textMuted hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                >
                  Android (APK)
                </a>
              </li>
              <li>
                <span className="text-xs text-ink-300 dark:text-dark-textFaint">
                  iOS — coming soon
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-cream-200 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-ink-300 dark:text-dark-textFaint">
            © {new Date().getFullYear()} Keesa. All amounts in AFN.
          </p>
          <p className="text-xs text-ink-300 dark:text-dark-textFaint">
            Built by Amanullah Yawari
          </p>
        </div>
      </div>
    </footer>
  );
}
