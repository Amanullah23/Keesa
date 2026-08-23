import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSackDollar,
  faDownload,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";

const SECTIONS = [
  { id: "welcome", label: "Welcome to Keesa" },
  { id: "account", label: "Account & Signing In" },
  { id: "dashboard", label: "The Dashboard" },
  { id: "adding", label: "Adding Expenses & Income" },
  { id: "categories", label: "Categories" },
  { id: "transactions", label: "Transactions" },
  { id: "bank-card", label: "Your Bank Card" },
  { id: "loans", label: "Loans — Money & Items" },
  { id: "notes", label: "Notes" },
  { id: "notifications", label: "Notifications" },
  { id: "settings", label: "Settings & Profile" },
  { id: "dark-mode", label: "Light & Dark Mode" },
  { id: "web-vs-mobile", label: "Web vs. Mobile App" },
  { id: "faq", label: "Tips & FAQ" },
  { id: "get-app", label: "Getting the Android App" },
];

function SectionHeading({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  return (
    <h2
      id={id}
      className="font-display text-xl font-bold text-ink-900 dark:text-cream-100 pt-2 mb-3 scroll-mt-24"
    >
      {children}
    </h2>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm text-ink-700 dark:text-cream-200 leading-relaxed mb-3">
      {children}
    </p>
  );
}

function Ul({ children }: { children: React.ReactNode }) {
  return <ul className="space-y-1.5 mb-3 pl-1">{children}</ul>;
}

function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2 text-sm text-ink-700 dark:text-cream-200 leading-relaxed">
      <span className="text-gold-500 shrink-0">•</span>
      <span>{children}</span>
    </li>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-gold-500/10 border-l-4 border-gold-400 rounded-r-xl px-4 py-3 mb-4">
      <p className="text-xs text-ink-700 dark:text-cream-200 italic leading-relaxed">
        {children}
      </p>
    </div>
  );
}

function H3({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-bold text-ink-900 dark:text-cream-100 mt-4 mb-1.5">
      {children}
    </h3>
  );
}

export default function GuidePage() {
  return (
    <div className="min-h-screen bg-cream-100 dark:bg-dark-bg text-ink-900 dark:text-cream-100">
      <header className="max-w-4xl mx-auto flex items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-ink-900 flex items-center justify-center text-gold-500 shrink-0">
            <FontAwesomeIcon icon={faSackDollar} className="text-sm" />
          </div>
          <span className="font-display text-lg font-bold">Keesa</span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-1.5 text-sm font-semibold text-ink-700 dark:text-cream-200 hover:text-gold-600 transition-colors"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-xs" />
          Home
        </Link>
      </header>

      <div className="max-w-4xl mx-auto px-6 pb-8">
        <h1 className="font-display text-3xl font-bold mb-2">User Guide</h1>
        <p className="text-sm text-ink-500 dark:text-dark-textMuted mb-5">
          How to use Keesa on the web and on Android. Currency: AFN.
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-6 pb-24 flex flex-col lg:flex-row gap-10">
        <nav className="lg:w-56 shrink-0">
          <div className="lg:sticky lg:top-8 bg-white dark:bg-dark-surface rounded-2xl p-4 shadow-soft">
            <p className="text-[11px] font-bold text-ink-300 dark:text-dark-textFaint mb-2 tracking-wide">
              ON THIS PAGE
            </p>
            <ul className="space-y-1.5">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-xs text-ink-500 dark:text-dark-textMuted hover:text-gold-600 dark:hover:text-gold-400 transition-colors"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="flex-1 min-w-0">
          <SectionHeading id="welcome">Welcome to Keesa</SectionHeading>
          <P>
            Keesa is your personal money manager — built to track daily expenses
            and income, keep your real bank balance up to date, remember who
            owes you money (or who you owe), and even keep a diary or quick
            notes, all in one place.
          </P>
          <P>
            Keesa is available in two ways, and they always show the same data:
          </P>
          <Ul>
            <Li>
              On the web, at keesa-navy.vercel.app — works in any browser, on
              your phone or computer.
            </Li>
            <Li>As an Android app, installed directly on your phone.</Li>
          </Ul>
          <Note>
            Everything you add on one — the web or the app — appears instantly
            on the other, since they share the same account.
          </Note>

          <SectionHeading id="account">Account & Signing In</SectionHeading>
          <H3>Signing up</H3>
          <P>
            On the web, tap &ldquo;Get Started Free&rdquo; from the homepage, or
            &ldquo;Sign Up&rdquo; on the login screen. In the app, open it and
            choose the &ldquo;Sign Up&rdquo; tab. Enter your email and a
            password (at least 6 characters), then tap Create Account. If your
            account needs email confirmation, you&rsquo;ll be asked to check
            your inbox before signing in — otherwise you&rsquo;ll be taken
            straight into Keesa.
          </P>
          <H3>Signing in</H3>
          <P>
            Open the Sign In tab, enter your email and password, and tap Sign
            In. Your session stays active until you sign out.
          </P>
          <H3>Signing out</H3>
          <P>
            On the web, tap your profile picture (top right) and choose Sign
            Out. In the app, open Settings and tap Sign Out at the bottom.
          </P>

          <SectionHeading id="dashboard">The Dashboard</SectionHeading>
          <P>
            The Dashboard is the first thing you see — a snapshot of your money
            right now.
          </P>
          <H3>Current Balance</H3>
          <P>
            Shows your net balance (everything you&rsquo;ve earned minus
            everything you&rsquo;ve spent), with a quick breakdown of total
            income and total expenses underneath.
          </P>
          <H3>Bank Card</H3>
          <P>
            A card showing your real bank balance, separate from the Current
            Balance above. If you haven&rsquo;t set one up yet, you&rsquo;ll see
            an &ldquo;Add Card&rdquo; prompt instead.
          </P>
          <Ul>
            <Li>
              Add Card: enter your bank&rsquo;s name, your name, and your
              current balance to get started.
            </Li>
            <Li>
              Deposit / Withdraw: record money going into or out of the account.
              Each one is also automatically logged as income or an expense, so
              your Current Balance updates too — you never have to enter the
              same thing twice.
            </Li>
            <Li>
              Edit: change the bank name or account holder name (doesn&rsquo;t
              affect the balance).
            </Li>
          </Ul>
          <H3>This Week Spend</H3>
          <P>
            A bar chart of your spending for each day this week, plus a running
            total. Underneath it, three small stats: your average daily spend,
            how this week compares to last week, and a short trend line over the
            last several weeks.
          </P>
          <H3>Quick Actions</H3>
          <P>
            A grid of your expense categories — tap one to jump straight into
            adding an expense in that category, without typing anything extra.
          </P>
          <H3>Latest / Recent Activity</H3>
          <P>
            Your most recent transactions, so you can see at a glance what
            you&rsquo;ve entered lately.
          </P>

          <SectionHeading id="adding">Adding Expenses & Income</SectionHeading>
          <P>
            Tap the gold + button (on the web, in the top bar or the
            bottom-right corner on mobile view; in the app, the round button at
            the bottom of the screen).
          </P>
          <Ul>
            <Li>Choose Expense or Income using the toggle at the top.</Li>
            <Li>
              Enter a title (e.g. &ldquo;Home Electricity Bill&rdquo; or
              &ldquo;Monthly Salary&rdquo;).
            </Li>
            <Li>Enter the amount in AFN.</Li>
            <Li>Pick a category (for expenses) or a source (for income).</Li>
            <Li>Pick the date — it doesn&rsquo;t have to be today.</Li>
            <Li>Save.</Li>
          </Ul>
          <Note>
            Every expense/income entry needs a category. If none show up, you
            probably need to add one first — see Categories below.
          </Note>

          <SectionHeading id="categories">Categories</SectionHeading>
          <P>
            Categories organize your expenses and income, each with its own icon
            and color. When your account was created, a starter set was added
            automatically — things like Home, Gas, Shopping, Salary, and
            Freelance — but they&rsquo;re entirely yours to change. Manage them
            from Settings → Categories on either platform.
          </P>
          <Ul>
            <Li>
              Switch between the Expense and Income tabs to see each list.
            </Li>
            <Li>
              Tap + Add to create a new one — give it a name, pick a color, and
              pick an icon.
            </Li>
            <Li>Tap any existing category to edit its name, color, or icon.</Li>
            <Li>
              Deleting a category is safe — past transactions that used it keep
              their title and amount, they just won&rsquo;t show the colored
              icon anymore.
            </Li>
          </Ul>

          <SectionHeading id="transactions">Transactions</SectionHeading>
          <P>A full, searchable history of everything you&rsquo;ve entered.</P>
          <Ul>
            <Li>Use the search box to find something by title or category.</Li>
            <Li>
              Use the filter tabs to narrow the list down to just Expenses or
              just Income.
            </Li>
          </Ul>
          <P>
            On the web, this list also includes your Loans, with an extra filter
            tab for them — see &ldquo;Web vs. Mobile App&rdquo; below.
          </P>

          <SectionHeading id="bank-card">Your Bank Card</SectionHeading>
          <P>
            Covered in the Dashboard section above — this is the one place your
            actual bank balance lives in Keesa, kept accurate through Deposit
            and Withdraw actions rather than manual edits.
          </P>

          <SectionHeading id="loans">Loans — Money & Items</SectionHeading>
          <P>
            Keep track of money and things you&rsquo;ve borrowed or lent,
            organized by person.
          </P>
          <H3>People</H3>
          <Ul>
            <Li>
              Add a person with their name, and optionally a phone number and a
              note.
            </Li>
            <Li>
              Tap a person to see only their records — useful when someone owes
              you multiple things.
            </Li>
            <Li>
              Edit or remove a person any time. Removing them keeps their loan
              history, it just unlinks it from a profile.
            </Li>
          </Ul>
          <H3>Money Loans</H3>
          <Ul>
            <Li>&ldquo;I Borrowed&rdquo; — money you owe someone.</Li>
            <Li>&ldquo;I Lent&rdquo; — money someone owes you.</Li>
            <Li>
              Outstanding until marked Settled; settled ones move to their own
              section and can be reopened.
            </Li>
            <Li>
              Three summary numbers at the top: You Owe, Owed to You, and the
              Net of the two.
            </Li>
          </Ul>
          <H3>Item Loans</H3>
          <P>
            For physical things — a book, a tool, a bag of sugar — not just
            money.
          </P>
          <Ul>
            <Li>
              &ldquo;Borrowed&rdquo; — something of theirs you&rsquo;re holding.
            </Li>
            <Li>
              &ldquo;Lent&rdquo; — something of yours they&rsquo;re holding.
            </Li>
            <Li>
              Add a quantity if it&rsquo;s useful (e.g. &ldquo;1 kg&rdquo;,
              &ldquo;2 pcs&rdquo;).
            </Li>
            <Li>
              Mark an item Returned once it&rsquo;s back, or Reopen it if that
              was a mistake.
            </Li>
          </Ul>

          <SectionHeading id="notes">Notes</SectionHeading>
          <P>
            A flexible space for anything that isn&rsquo;t money — a diary
            entry, a short story, a quick note, or a reminder.
          </P>
          <Ul>
            <Li>
              Pick a type when creating a note: Diary, Story, Note, or Reminder
              — each has its own icon and color.
            </Li>
            <Li>Pin a note to keep it at the top of the list.</Li>
            <Li>Search by title or content, or filter by type.</Li>
            <Li>Tap any note to open it for editing.</Li>
          </Ul>

          <SectionHeading id="notifications">Notifications</SectionHeading>
          <P>
            The bell icon checks your last 7 days of expenses and flags anything
            unusually large (currently, 3,000 AFN or more), so nothing big slips
            by unnoticed. Tap it to see the list.
          </P>

          <SectionHeading id="settings">Settings & Profile</SectionHeading>
          <Ul>
            <Li>
              Profile: change your display name, upload a profile photo via the
              camera icon on your avatar.
            </Li>
            <Li>Password: enter a new one (6+ characters) and save.</Li>
            <Li>Categories: see above.</Li>
            <Li>Sign Out: ends your session on this device.</Li>
          </Ul>

          <SectionHeading id="dark-mode">Light & Dark Mode</SectionHeading>
          <P>
            On the web: tap the moon/sun icon in the top bar (or find it in your
            profile menu on smaller screens). In the Android app: Settings →
            Appearance, where you can choose Light, Dark, or System (follows
            your phone&rsquo;s own setting automatically).
          </P>

          <SectionHeading id="web-vs-mobile">
            Web vs. Mobile App — What&rsquo;s Different
          </SectionHeading>
          <P>
            Almost everything works identically on both, since they share the
            same account and data. A few small differences:
          </P>
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-ink-900 text-white">
                  <th className="text-left font-semibold px-3 py-2 rounded-l-lg">
                    Feature
                  </th>
                  <th className="text-left font-semibold px-3 py-2">Web</th>
                  <th className="text-left font-semibold px-3 py-2 rounded-r-lg">
                    Android App
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200 dark:divide-dark-border">
                <tr>
                  <td className="px-3 py-2.5 font-semibold">
                    Transactions list
                  </td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Includes Expenses, Income, and Loans together
                  </td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Includes Expenses and Income only
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">
                    Invoices / CSV export
                  </td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Available (pick a date range, download a spreadsheet)
                  </td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Not currently available
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">Layout</td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Sidebar navigation on larger screens
                  </td>
                  <td className="px-3 py-2.5 text-ink-500 dark:text-dark-textMuted">
                    Bottom navigation bar with a center + button
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <P>
            Everything else — expenses, income, the bank card, loans, people,
            notes, categories, and settings — works the same way on both.
          </P>

          <SectionHeading id="faq">
            Tips & Frequently Asked Questions
          </SectionHeading>
          <H3>What currency does Keesa use?</H3>
          <P>Afghani (AFN) only, throughout the app.</P>
          <H3>
            If I add something on my phone, will it show up on the website?
          </H3>
          <P>
            Yes, immediately — as long as you&rsquo;re signed into the same
            account on both.
          </P>
          <H3>Does depositing to my bank card count as income?</H3>
          <P>
            Yes — a deposit is automatically logged as income, and a withdrawal
            as an expense, so your Current Balance always reflects your bank
            card too, without double entry.
          </P>
          <H3>What happens if I delete a category or a person?</H3>
          <P>
            Their past transactions or loan records aren&rsquo;t deleted — they
            just lose the link to that category&rsquo;s icon/color, or that
            person&rsquo;s profile. Nothing in your history disappears.
          </P>
          <H3>Can I use more than one bank card?</H3>
          <P>Not currently — Keesa supports one bank card per account.</P>

          <SectionHeading id="get-app">Getting the Android App</SectionHeading>
          <P>
            Download the Keesa Android app from the link on the Keesa website.
            Since it isn&rsquo;t distributed through the Google Play Store yet,
            your phone may show an &ldquo;Install unknown apps&rdquo; warning
            the first time — this is expected; allow it to proceed with the
            install.
          </P>
          <Note>
            Keesa works great on mobile web too, if you&rsquo;d rather not
            install anything — just open the website in your phone&rsquo;s
            browser.
          </Note>
        </div>
      </div>

      <footer className="max-w-4xl mx-auto px-6 py-8 text-center text-xs text-ink-300 dark:text-dark-textFaint border-t border-cream-200 dark:border-dark-border">
        Keesa Expense Manager
      </footer>
    </div>
  );
}
