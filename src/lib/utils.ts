import { clsx, type ClassValue } from "clsx";
import { format, addMonths, addYears, addWeeks, startOfDay, differenceInDays } from "date-fns";
import { BillingCycle } from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), "MMM d, yyyy");
}

export function getDaysUntilPayment(date: string): number {
  const paymentDate = startOfDay(new Date(date));
  const today = startOfDay(new Date());
  return differenceInDays(paymentDate, today);
}

export function calculateNextPaymentDate(currentDate: string, cycle: BillingCycle): string {
  const date = new Date(currentDate);
  switch (cycle) {
    case "weekly":
      return format(addWeeks(date, 1), "yyyy-MM-dd");
    case "monthly":
      return format(addMonths(date, 1), "yyyy-MM-dd");
    case "yearly":
      return format(addYears(date, 1), "yyyy-MM-dd");
    default:
      return currentDate;
  }
}

export function getCountdownText(daysUntil: number): string {
  if (daysUntil < 0) return "Overdue";
  if (daysUntil === 0) return "Due today";
  if (daysUntil === 1) return "Due tomorrow";
  return `${daysUntil} days`;
}

export function getCountdownColor(daysUntil: number): string {
  if (daysUntil <= 3) return "text-red-500";
  if (daysUntil <= 7) return "text-amber-500";
  return "text-emerald-500";
}

export function isDueSoon(daysUntil: number): boolean {
  return daysUntil >= 0 && daysUntil <= 3;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function getMonthlyEquivalent(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case "weekly":
      return price * 4.33;
    case "yearly":
      return price / 12;
    default:
      return price;
  }
}

export function getYearlyCost(price: number, cycle: BillingCycle): number {
  switch (cycle) {
    case "weekly":
      return price * 52;
    case "monthly":
      return price * 12;
    default:
      return price;
  }
}