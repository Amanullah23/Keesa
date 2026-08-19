"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import BalanceCard from "@/components/BalanceCard";
import ATMCard from "@/components/ATMCard";
import LatestActivity from "@/components/LatestActivity";
import WeekSpendChart from "@/components/WeekSpendChart";
import InvoicesCard from "@/components/InvoicesCard";
import QuickActions from "@/components/QuickActions";
import MiniStats from "@/components/MiniStats";
import LastMonthActivities from "@/components/LastMonthActivities";
import MobileNav from "@/components/MobileNav";
import AddExpenseModal from "@/components/AddExpenseModal";
import CardSetupModal from "@/components/CardSetupModal";
import CardTransactionModal from "@/components/CardTransactionModal";
import { useDashboardData } from "@/lib/hooks/useDashboardData";
import { useCategories } from "@/lib/hooks/useCategories";
import { createClient } from "@/lib/supabase/client";

export default function DashboardClient({
  userEmail,
  avatarUrl,
}: {
  userEmail: string;
  avatarUrl: string;
}) {
  const router = useRouter();
  const {
    usingDemoData,
    isNewUser,
    totalExpense,
    totalIncome,
    netBalance,
    card,
    weeklySpend,
    weeklyTrend,
    latestActivity,
    lastMonth,
    refresh,
  } = useDashboardData();
  const { expenseCategories, loading: categoriesLoading } = useCategories();

  const [modalOpen, setModalOpen] = useState(false);
  const [prefillCategoryId, setPrefillCategoryId] = useState<
    string | undefined
  >(undefined);

  const [cardSetupOpen, setCardSetupOpen] = useState(false);
  const [cardTxnOpen, setCardTxnOpen] = useState(false);
  const [cardTxnDirection, setCardTxnDirection] = useState<
    "deposit" | "withdraw"
  >("deposit");

  function openAddExpense(categoryId?: string) {
    setPrefillCategoryId(categoryId);
    setModalOpen(true);
  }

  function openAddCard() {
    setCardSetupOpen(true);
  }
  function openEditCard() {
    setCardSetupOpen(true);
  }
  function openDeposit() {
    setCardTxnDirection("deposit");
    setCardTxnOpen(true);
  }
  function openWithdraw() {
    setCardTxnDirection("withdraw");
    setCardTxnOpen(true);
  }

  const weekTotal = weeklySpend.reduce((s, d) => s + d.total, 0);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      {/* left info column */}
      <div className="hidden lg:flex flex-col w-72 shrink-0 px-4 py-6 gap-6">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 mb-1"
        >
          <div>
            <p className="font-display text-lg font-bold leading-none">Keesa</p>
            <p className="text-[11px] text-ink-300">Expense Manager</p>
          </div>
        </motion.div>

        <BalanceCard
          total={netBalance}
          income={totalIncome}
          expense={totalExpense}
        />
        <ATMCard
          card={card}
          onAddCard={openAddCard}
          onEditCard={openEditCard}
          onDeposit={openDeposit}
          onWithdraw={openWithdraw}
        />
        <LatestActivity items={latestActivity} />
      </div>

      {/* main content */}
      <main className="flex-1 px-4 sm:px-6 py-6 pb-24 md:pb-6 min-w-0">
        <Topbar
          onAddExpense={() => openAddExpense()}
          userEmail={userEmail}
          avatarUrl={avatarUrl}
          onSignOut={handleSignOut}
        />

        {usingDemoData && (
          <div className="mb-4 text-xs font-medium text-gold-600 bg-gold-500/10 border border-gold-500/20 rounded-xl px-4 py-2">
            Preview mode — connect Supabase to start saving real data.
          </div>
        )}

        {!usingDemoData && isNewUser && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 bg-gradient-to-r from-gold-500/10 to-violet-500/10 border border-gold-500/20 rounded-2xl px-5 py-4"
          >
            <p className="text-sm font-bold text-ink-900 dark:text-cream-100">
              Welcome to Keesa! 👋
            </p>
            <p className="text-xs text-ink-500 dark:text-dark-textMuted mt-1 mb-3">
              Your account is ready — add your first expense, set up your bank
              card, or explore Loans and Notes to get started.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => openAddExpense()}
                className="text-xs font-semibold text-white bg-gold-500 hover:bg-gold-600 px-3 py-1.5 rounded-lg transition-colors"
              >
                + Add Expense
              </button>
              <button
                onClick={openAddCard}
                className="text-xs font-semibold text-ink-700 dark:text-cream-200 bg-white dark:bg-dark-surface px-3 py-1.5 rounded-lg shadow-soft transition-colors"
              >
                + Add Bank Card
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-[1fr_auto_auto] gap-4 mb-4">
          <WeekSpendChart data={weeklySpend} total={weekTotal} />
          <div className="w-full xl:w-56">
            <InvoicesCard />
          </div>
          <div className="w-full xl:w-72">
            <QuickActions
              actions={expenseCategories}
              loading={categoriesLoading}
              onSelect={(id) => openAddExpense(id)}
              onAddNew={() => openAddExpense()}
            />
          </div>
        </div>

        <div className="mb-4">
          <MiniStats weekTotal={weekTotal} weeklyTrend={weeklyTrend} />
        </div>

        <LastMonthActivities items={lastMonth} />

        {/* mobile-only quick view of balance & card */}
        <div className="lg:hidden mt-4 space-y-4">
          <BalanceCard
            total={netBalance}
            income={totalIncome}
            expense={totalExpense}
          />
          <ATMCard
            card={card}
            onAddCard={openAddCard}
            onEditCard={openEditCard}
            onDeposit={openDeposit}
            onWithdraw={openWithdraw}
          />
          <LatestActivity items={latestActivity} />
        </div>
      </main>

      <MobileNav onAddExpense={() => openAddExpense()} />

      <AddExpenseModal
        open={modalOpen}
        initialCategoryId={prefillCategoryId}
        onClose={() => setModalOpen(false)}
        onSaved={refresh}
      />

      <CardSetupModal
        open={cardSetupOpen}
        card={card}
        onClose={() => setCardSetupOpen(false)}
        onSaved={refresh}
        onDeleted={refresh}
      />

      <CardTransactionModal
        open={cardTxnOpen}
        card={card}
        initialDirection={cardTxnDirection}
        onClose={() => setCardTxnOpen(false)}
        onSaved={refresh}
      />
    </div>
  );
}
