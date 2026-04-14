export type BillingCycle = "weekly" | "monthly" | "yearly";

export type Category =
"entertainment" |
"productivity" |
"fitness" |
"news" |
"utilities" |
"other";

export interface Subscription {
  id: string;
  name: string;
  price: number;
  billingCycle: BillingCycle;
  nextPaymentDate: string;
  category: Category;
  paymentMethod?: string;
  notes?: string;
  createdAt: string;
  cancelLink: string;
}

export interface Reminder {
  id: string;
  subscriptionId: string;
  subscriptionName: string;
  price: number;
  date: string;
  notified: boolean;
  createdAt: string;
}

export interface AppState {
  subscriptions: Subscription[];
  reminders: Reminder[];
  theme: "light" | "dark";
}

export interface CategoryOption {
  value: Category;
  label: string;
  icon: string;
}

export const CATEGORIES: CategoryOption[] = [
  { value: "entertainment", label: "Entertainment", icon: "🎬" },
  { value: "productivity", label: "Productivity", icon: "💼" },
  { value: "fitness", label: "Fitness", icon: "💪" },
  { value: "news", label: "News & Education", icon: "📰" },
  { value: "utilities", label: "Utilities", icon: "🔧" },
  { value: "other", label: "Other", icon: "📦" },
];