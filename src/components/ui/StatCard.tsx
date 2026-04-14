"use client";

import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "./Card";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  subvalue?: string;
  trend?: "up" | "down" | "neutral";
  highlighted?: boolean;
}

export function StatCard({ icon: Icon, label, value, subvalue, trend, highlighted }: StatCardProps) {
  return (
    <Card
      className={cn(
        "p-5 flex items-start gap-4",
        highlighted && "bg-gradient-to-br from-indigo-500/10 to-violet-500/10 dark:from-indigo-500/20 dark:to-violet-500/20 border border-indigo-200 dark:border-indigo-800"
      )}
    >
      <div className="p-2.5 rounded-xl bg-indigo-100 dark:bg-indigo-900/50">
        <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono mt-0.5">
          {value}
        </p>
        {subvalue && (
          <p className={cn(
            "text-sm mt-0.5",
            trend === "up" && "text-emerald-600 dark:text-emerald-400",
            trend === "down" && "text-red-600 dark:text-red-400",
            trend === "neutral" && "text-slate-500 dark:text-slate-400"
          )}>
            {subvalue}
          </p>
        )}
      </div>
    </Card>
  );
}