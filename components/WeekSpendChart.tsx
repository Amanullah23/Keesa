"use client";

import {
  BarChart,
  Bar,
  XAxis,
  ResponsiveContainer,
  Cell,
  Tooltip,
} from "recharts";
import { motion } from "framer-motion";
import { WeeklySpendPoint } from "@/lib/types";
import { formatCurrency } from "@/lib/format";

const BAR_COLORS = [
  "#F65C5C",
  "#1C1B29",
  "#7B4FE0",
  "#F65C5C",
  "#1C1B29",
  "#7B4FE0",
  "#F65C5C",
];

export default function WeekSpendChart({
  data,
  total,
}: {
  data: WeeklySpendPoint[];
  total: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl3 p-5 shadow-soft"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-ink-900">This Week Spend</h3>
          <div className="flex -space-x-1.5 mt-2">
            {["#1C1B29", "#F65C5C", "#7B4FE0"].map((c, i) => (
              <span
                key={i}
                className="w-5 h-5 rounded-full border-2 border-white"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-bold">
            {formatCurrency(total)}
          </p>
          <p className="text-[11px] text-ink-300">Total Spent</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={140}>
        <BarChart data={data} barCategoryGap="28%">
          <XAxis
            dataKey="day"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#A7A5B5", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "rgba(246,166,35,0.08)" }}
            contentStyle={{
              borderRadius: 12,
              border: "none",
              boxShadow: "0 8px 24px -8px rgba(0,0,0,0.15)",
            }}
            formatter={(value: number) => [formatCurrency(value), "Spent"]}
          />
          <Bar
            dataKey="total"
            radius={[8, 8, 8, 8]}
            maxBarSize={18}
            isAnimationActive
            animationDuration={900}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
