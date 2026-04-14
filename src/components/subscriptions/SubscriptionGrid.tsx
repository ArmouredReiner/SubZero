"use client";

import { useState } from "react";
import { Subscription } from "@/lib/types";
import { SubscriptionCard } from "./SubscriptionCard";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Category } from "@/lib/types";

interface SubscriptionGridProps {
  subscriptions: Subscription[];
  onEdit: (subscription: Subscription) => void;
  onAddReminder: (subscription: Subscription) => void;
}

const categoryFilters: { value: Category | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "entertainment", label: "Entertainment" },
  { value: "productivity", label: "Productivity" },
  { value: "fitness", label: "Fitness" },
  { value: "news", label: "News & Education" },
  { value: "utilities", label: "Utilities" },
  { value: "other", label: "Other" },
];

export function SubscriptionGrid({ subscriptions, onEdit, onAddReminder }: SubscriptionGridProps) {
  const [filter, setFilter] = useState<Category | "all">("all");
  const { deleteSubscription } = useSubscriptions();

  const filteredSubscriptions = subscriptions.filter((sub) => {
    if (filter === "all") return true;
    return sub.category === filter;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
        {categoryFilters.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setFilter(cat.value)}
            className={cn(
              "px-3 py-1.5 text-sm font-medium rounded-full whitespace-nowrap transition-colors",
              filter === cat.value
                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {filteredSubscriptions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            No subscriptions found
          </h3>
          <p className="text-slate-500 dark:text-slate-400">
            {filter === "all"
              ? "Add your first subscription to get started"
              : `No subscriptions in ${filter} category`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSubscriptions.map((subscription) => (
            <SubscriptionCard
              key={subscription.id}
              subscription={subscription}
              onEdit={onEdit}
              onDelete={deleteSubscription}
              onAddReminder={onAddReminder}
            />
          ))}
        </div>
      )}
    </div>
  );
}