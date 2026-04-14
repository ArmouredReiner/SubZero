"use client";

import { Reminder } from "./types";
import { formatCurrency } from "./utils";

export async function requestNotificationPermission(): Promise<boolean> {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return false;
  }

  if (Notification.permission === "granted") {
    return true;
  }

  if (Notification.permission !== "denied") {
    const permission = await Notification.requestPermission();
    return permission === "granted";
  }

  return false;
}

export function sendNotification(title: string, options?: NotificationOptions): void {
  if (!("Notification" in window)) {
    console.warn("This browser does not support notifications");
    return;
  }

  if (Notification.permission === "granted") {
    new Notification(title, {
      icon: "/favicon.ico",
      badge: "/favicon.ico",
      ...options,
    });
  }
}

export function sendPaymentReminder(reminder: Reminder): void {
  sendNotification(`Payment Due: ${reminder.subscriptionName}`, {
    body: `Your ${reminder.subscriptionName} subscription of ${formatCurrency(reminder.price)} is due soon!`,
    tag: `reminder-${reminder.id}`,
    requireInteraction: true,
  });
}

export function checkAndSendReminders(reminders: Reminder[]): void {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  reminders.forEach((reminder) => {
    if (reminder.notified) return;

    const reminderDate = new Date(reminder.date);
    reminderDate.setHours(0, 0, 0, 0);

    // Check if reminder is due today
    if (reminderDate.getTime() === today.getTime()) {
      sendPaymentReminder(reminder);
    }

    // Check if reminder is due tomorrow
    if (reminderDate.getTime() === tomorrow.getTime()) {
      sendPaymentReminder({
        ...reminder,
        subscriptionName: `${reminder.subscriptionName} (Tomorrow)`,
      });
    }
  });
}

export function isNotificationSupported(): boolean {
  return "Notification" in window;
}

export function getNotificationPermission(): NotificationPermission | "unsupported" {
  if (!("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}