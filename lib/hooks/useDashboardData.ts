"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, Expense, WeeklySpendPoint } from "@/lib/types";
import {
  mockBalance,
  mockCard,
  mockWeeklySpend,
  mockLatestActivity,
  mockLastMonth,
} from "@/lib/mock-data";

const isSupabaseConfigured =
  !!process.env.NEXT_PUBLIC_SUPABASE_URL &&
  !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const DAY_LABELS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const EMPTY_WEEKLY_SPEND: WeeklySpendPoint[] = DAY_LABELS.map((day) => ({
  day,
  total: 0,
}));
const EMPTY_WEEKLY_TREND = [0, 0, 0, 0, 0];

// Buckets EXPENSE-only rows into the current Mon–Sun week and sums each day.
// Income is excluded — "This Week Spend" should reflect spending, not earnings.
function buildWeeklySpend(
  rows: { amount: number; occurred_at: string; type: string }[],
): WeeklySpendPoint[] {
  const now = new Date();
  const dayIndex = (now.getDay() + 6) % 7; // JS: Sun=0 → convert so Mon=0
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - dayIndex,
  );

  const totals = new Array(7).fill(0);
  for (const r of rows) {
    if (r.type !== "expense") continue;
    const d = new Date(r.occurred_at + "T00:00:00");
    const diffDays = Math.round((d.getTime() - monday.getTime()) / 86400000);
    if (diffDays >= 0 && diffDays < 7) {
      totals[diffDays] += Math.abs(r.amount);
    }
  }
  return DAY_LABELS.map((day, i) => ({ day, total: Math.round(totals[i]) }));
}

// Returns the Monday of the week that is `weeksAgo` weeks before `date`'s week.
function mondayOfWeek(date: Date, weeksAgo: number) {
  const dayIndex = (date.getDay() + 6) % 7; // JS: Sun=0 → convert so Mon=0
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - dayIndex - weeksAgo * 7,
  );
}

// EXPENSE-only weekly totals for the last `weeksBack` Mon–Sun weeks,
// oldest first, ending with the current (possibly partial) week.
// Powers both the week-over-week comparison and the 4-week trend line.
function buildWeeklyTrend(
  rows: { amount: number; occurred_at: string; type: string }[],
  weeksBack = 5,
): number[] {
  const now = new Date();
  const buckets = Array.from({ length: weeksBack }, (_, i) => {
    const start = mondayOfWeek(now, weeksBack - 1 - i);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { start, end, total: 0 };
  });

  for (const r of rows) {
    if (r.type !== "expense") continue;
    const d = new Date(r.occurred_at + "T00:00:00");
    const bucket = buckets.find((b) => d >= b.start && d < b.end);
    if (bucket) bucket.total += Math.abs(r.amount);
  }

  return buckets.map((b) => Math.round(b.total));
}

export function useDashboardData() {
  const [loading, setLoading] = useState(true);

  // Preview mode = Supabase isn't configured at all (local dev before you've
  // set up .env.local). This is the ONLY case that shows fabricated mock
  // numbers — a real signed-in user with an empty account sees honest zeros.
  const [previewMode] = useState(!isSupabaseConfigured);
  // New user = signed in, Supabase reachable, but genuinely no data yet.
  const [isNewUser, setIsNewUser] = useState(false);

  const [totalExpense, setTotalExpense] = useState(
    previewMode ? mockBalance.total_expense : 0,
  );
  const [totalIncome, setTotalIncome] = useState(0);
  const [netBalance, setNetBalance] = useState(
    previewMode ? mockBalance.total_expense : 0,
  );
  const [card, setCard] = useState<Card | null>(previewMode ? mockCard : null);
  const [weeklySpend, setWeeklySpend] = useState<WeeklySpendPoint[]>(
    previewMode ? mockWeeklySpend : EMPTY_WEEKLY_SPEND,
  );
  const [weeklyTrend, setWeeklyTrend] = useState<number[]>(
    previewMode ? [420, 380, 510, 460, 182] : EMPTY_WEEKLY_TREND,
  );
  const [latestActivity, setLatestActivity] = useState<Expense[]>(
    previewMode ? mockLatestActivity : [],
  );
  const [lastMonth, setLastMonth] = useState<Expense[]>(
    previewMode ? mockLastMonth : [],
  );

  const load = useCallback(async () => {
    if (previewMode) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) {
        // Shouldn't normally happen — /dashboard is server-guarded — but
        // handle gracefully if this hook ever runs before that redirect.
        setLoading(false);
        return;
      }

      // Full list (used for weekly chart bucketing + all-time totals).
      // 1000 is a generous ceiling — swap for a real aggregate query later
      // if a single user's transaction count grows past that.
      const { data: allRows } = await supabase
        .from("expenses")
        .select("amount, occurred_at, type")
        .order("occurred_at", { ascending: false })
        .limit(1000);

      // Recent rows for the activity feed / last-month table (joined with category).
      const { data: recentRows } = await supabase
        .from("expenses")
        .select(
          "id, title, amount, status, occurred_at, type, note, category:categories(id, name, icon, color)",
        )
        .order("occurred_at", { ascending: false })
        .limit(10);

      const { data: cardRow } = await supabase
        .from("cards")
        .select("*")
        .limit(1)
        .maybeSingle();

      const hasExpenses = !!allRows && allRows.length > 0;

      if (hasExpenses) {
        const income = allRows!
          .filter((r: any) => r.type === "income")
          .reduce((sum: number, r: any) => sum + Math.abs(r.amount), 0);
        const expense = allRows!
          .filter((r: any) => r.type === "expense")
          .reduce((sum: number, r: any) => sum + Math.abs(r.amount), 0);

        setTotalIncome(Math.round(income));
        setTotalExpense(Math.round(expense));
        setNetBalance(Math.round(income - expense));
        setWeeklySpend(buildWeeklySpend(allRows!));
        setWeeklyTrend(buildWeeklyTrend(allRows!));
      } else {
        setTotalIncome(0);
        setTotalExpense(0);
        setNetBalance(0);
        setWeeklySpend(EMPTY_WEEKLY_SPEND);
        setWeeklyTrend(EMPTY_WEEKLY_TREND);
      }

      setLatestActivity((recentRows ?? []).slice(0, 6) as unknown as Expense[]);
      setLastMonth((recentRows ?? []).slice(0, 3) as unknown as Expense[]);

      if (cardRow) {
        setCard({
          id: cardRow.id,
          label: cardRow.label,
          holder_name: cardRow.holder_name,
          last4: cardRow.last4,
          balance: cardRow.balance,
          gradient_from: cardRow.gradient_from,
          gradient_to: cardRow.gradient_to,
        });
      } else {
        // Signed in, Supabase reachable, and genuinely no card row for this
        // user — that's a real "no bank card yet" state, not demo data.
        setCard(null);
      }

      setIsNewUser(!hasExpenses && !cardRow);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [previewMode]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    loading,
    usingDemoData: previewMode,
    isNewUser,
    totalExpense,
    totalIncome,
    netBalance,
    card,
    weeklySpend,
    weeklyTrend,
    latestActivity,
    lastMonth,
    refresh: load,
  };
}
