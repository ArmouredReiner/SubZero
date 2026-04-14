"use client";

import { useMemo } from "react";
import { TrendingUp, TrendingDown, PiggyBank, Calendar } from "lucide-react";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { formatCurrency, getMonthlyEquivalent, getYearlyCost } from "@/lib/utils";
import { CATEGORIES } from "@/lib/types";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const CHART_COLORS = ["#6366F1", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#64748B"];

export function SavingsTracker() {
  const { state, totalMonthlySpend } = useSubscriptions();

  const monthlyByCategory = useMemo(() => {
    const totals: Record<string, number> = {};

    state.subscriptions.forEach((sub) => {
      const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle);
      totals[sub.category] = (totals[sub.category] || 0) + monthly;
    });

    return Object.entries(totals)
      .map(([category, amount]) => ({
        name: CATEGORIES.find((c) => c.value === category)?.label || category,
        value: amount,
        icon: CATEGORIES.find((c) => c.value === category)?.icon,
      }))
      .sort((a, b) => b.value - a.value);
  }, [state.subscriptions]);

  const monthlyData = useMemo(() => {
    return monthlyByCategory.map((item) => ({
      name: item.name,
      amount: item.value,
    }));
  }, [monthlyByCategory]);

  const totalYearly = getYearlyCost(totalMonthlySpend, "monthly");

  const yearlyByCategory = useMemo(() => {
    const totals: Record<string, number> = {};

    state.subscriptions.forEach((sub) => {
      const yearly = getYearlyCost(sub.price, sub.billingCycle);
      totals[sub.category] = (totals[sub.category] || 0) + yearly;
    });

    return Object.values(totals).reduce((sum, val) => sum + val, 0);
  }, [state.subscriptions]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          icon={PiggyBank}
          label="Monthly Spending"
          value={formatCurrency(totalMonthlySpend)}
          subvalue={`${formatCurrency(totalYearly)}/year`}
        />
        <StatCard
          icon={TrendingUp}
          label="Yearly Cost"
          value={formatCurrency(yearlyByCategory)}
          subvalue="total annual"
        />
        <StatCard
          icon={Calendar}
          label="Active Subscriptions"
          value={state.subscriptions.length}
          subvalue="subscriptions"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Spending by Category
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={monthlyByCategory}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {monthlyByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {monthlyByCategory.map((item, index) => (
              <div key={item.name} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                />
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {item.icon} {item.name}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Breakdown
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  tickFormatter={(value) => `$${value}`}
                />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="amount" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Subscription Details
        </h3>
        <div className="space-y-3">
          {state.subscriptions
            .sort((a, b) => getMonthlyEquivalent(b.price, b.billingCycle) - getMonthlyEquivalent(a.price, a.billingCycle))
            .map((sub) => {
              const category = CATEGORIES.find((c) => c.value === sub.category);
              const monthly = getMonthlyEquivalent(sub.price, sub.billingCycle);
              return (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{category?.icon || "📦"}</span>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">{sub.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                        {sub.billingCycle} • Next: {sub.nextPaymentDate}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(sub.price)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatCurrency(monthly)}/mo
                    </p>
                  </div>
                </div>
              );
            })}
        </div>
      </Card>
    </div>
  );
}