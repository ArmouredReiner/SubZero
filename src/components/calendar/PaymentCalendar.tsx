"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Bell, X, Plus, AlertCircle } from "lucide-react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
} from "date-fns";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/utils";
import { CATEGORIES, Subscription } from "@/lib/types";

export function PaymentCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showAddReminder, setShowAddReminder] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null);
  const [reminderDays, setReminderDays] = useState("1");
  const { state, addReminder, deleteReminder, upcomingReminders, notificationPermission, requestNotifications } = useSubscriptions();

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  }, [currentMonth]);

  // Get charges for each date
  const chargesByDate = useMemo(() => {
    const charges: Record<string, typeof state.subscriptions> = {};

    state.subscriptions.forEach((sub) => {
      let chargeDate = new Date(sub.nextPaymentDate);

      while (chargeDate <= endOfMonth(currentMonth)) {
        if (isSameMonth(chargeDate, currentMonth)) {
          const dateKey = format(chargeDate, "yyyy-MM-dd");
          if (!charges[dateKey]) {
            charges[dateKey] = [];
          }
          charges[dateKey].push(sub);
        }

        if (sub.billingCycle === "weekly") {
          chargeDate = new Date(chargeDate.getTime() + 7 * 24 * 60 * 60 * 1000);
        } else if (sub.billingCycle === "monthly") {
          chargeDate = new Date(chargeDate.getFullYear(), chargeDate.getMonth() + 1, chargeDate.getDate());
        } else {
          chargeDate = new Date(chargeDate.getFullYear() + 1, chargeDate.getMonth(), chargeDate.getDate());
        }
      }
    });

    return charges;
  }, [state, currentMonth]);

  // Get reminders for each date
  const remindersByDate = useMemo(() => {
    const byDate: Record<string, typeof state.reminders> = {};
    (state.reminders || []).forEach((reminder) => {
      const dateKey = format(new Date(reminder.date), "yyyy-MM-dd");
      if (!byDate[dateKey]) {
        byDate[dateKey] = [];
      }
      byDate[dateKey].push(reminder);
    });
    return byDate;
  }, [state]);

  const selectedDateCharges = selectedDate
    ? chargesByDate[format(selectedDate, "yyyy-MM-dd")] || []
    : [];

  const selectedDateReminders = selectedDate
    ? remindersByDate[format(selectedDate, "yyyy-MM-dd")] || []
    : [];

  const getChargeAmount = (dateKey: string): number => {
    return (chargesByDate[dateKey] || []).reduce((sum, sub) => sum + sub.price, 0);
  };

  const getChargeColor = (amount: number): string => {
    if (amount > 50) return "bg-red-500";
    if (amount > 20) return "bg-amber-500";
    return "bg-emerald-500";
  };

  const handleAddReminder = async () => {
    if (!selectedSubscription || !selectedDate) return;

    // Try to request notification permission (will silently fail on iOS)
    if (notificationPermission !== "granted") {
      try {
        await requestNotifications();
      } catch (e) {
        // Silently fail on iOS - reminder will still be saved
        console.log("Notification permission error (expected on iOS):", e);
      }
    }

    const reminderDate = new Date(selectedDate);
    reminderDate.setDate(reminderDate.getDate() - parseInt(reminderDays));

    addReminder({
      subscriptionId: selectedSubscription.id,
      subscriptionName: selectedSubscription.name,
      price: selectedSubscription.price,
      date: format(reminderDate, "yyyy-MM-dd"),
    });

    setShowAddReminder(false);
    setSelectedSubscription(null);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                {format(currentMonth, "MMMM yyyy")}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCurrentMonth(new Date());
                    setSelectedDate(null);
                  }}
                >
                  Today
                </Button>
                <button
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-slate-500 dark:text-slate-400 py-2"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const dateKey = format(day, "yyyy-MM-dd");
                const charges = chargesByDate[dateKey] || [];
                const reminders = remindersByDate[dateKey] || [];
                const totalAmount = getChargeAmount(dateKey);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isDayToday = isToday(day);
                const hasReminders = reminders.length > 0;

                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedDate(day)}
                    className={`
                      relative p-2 aspect-square rounded-lg transition-all
                      ${isCurrentMonth ? "text-slate-900 dark:text-white" : "text-slate-300 dark:text-slate-600"}
                      ${isSelected ? "bg-indigo-100 dark:bg-indigo-900/50 ring-2 ring-indigo-500" : "hover:bg-slate-100 dark:hover:bg-slate-800"}
                      ${isDayToday ? "ring-2 ring-indigo-400" : ""}
                    `}
                  >
                    <span className="text-sm font-medium">{format(day, "d")}</span>
                    {charges.length > 0 && (
                      <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${getChargeColor(totalAmount)}`} />
                        {charges.length > 1 && <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />}
                      </div>
                    )}
                    {hasReminders && (
                      <div className="absolute top-1 right-1">
                        <Bell className="w-3 h-3 text-indigo-500" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-slate-600 dark:text-slate-400">&lt;$20</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-slate-600 dark:text-slate-400">$20-50</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-slate-600 dark:text-slate-400">&gt;$50</span>
              </div>
              <div className="flex items-center gap-2">
                <Bell className="w-3 h-3 text-indigo-500" />
                <span className="text-slate-600 dark:text-slate-400">Reminder</span>
              </div>
            </div>
          </Card>
        </div>

        <div>
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              {selectedDate
                ? format(selectedDate, "MMMM d, yyyy")
                : "Select a date"}
            </h3>

            {selectedDate ? (
              <>
                {/* Scheduled Payments */}
                {selectedDateCharges.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                      <CalendarIcon className="w-4 h-4" />
                      Scheduled Payments
                    </p>
                    <div className="space-y-2">
                      {selectedDateCharges.map((sub) => {
                        const category = CATEGORIES.find((c) => c.value === sub.category);
                        return (
                          <div
                            key={sub.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-lg">{category?.icon}</span>
                              <div>
                                <p className="font-medium text-slate-900 dark:text-white">
                                  {sub.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                                  Payment due
                                </p>
                              </div>
                            </div>
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {formatCurrency(sub.price)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Reminders for this date */}
                {selectedDateReminders.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
                      <Bell className="w-4 h-4" />
                      Reminders
                    </p>
                    <div className="space-y-2">
                      {selectedDateReminders.map((reminder) => (
                        <div
                          key={reminder.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50">
                              <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                              <p className="font-medium text-slate-900 dark:text-white">
                                {reminder.subscriptionName}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {formatCurrency(reminder.price)} due
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteReminder(reminder.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {selectedDateCharges.length === 0 && selectedDateReminders.length === 0 && (
                  <div className="text-center py-6">
                    <AlertCircle className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                      No payments or reminders on this date
                    </p>
                  </div>
                )}

                {/* Add Reminder Button */}
                <Button
                  onClick={() => setShowAddReminder(true)}
                  variant="secondary"
                  size="sm"
                  className="w-full gap-2 mt-4"
                >
                  <Plus className="w-4 h-4" />
                  Add Reminder for Payment
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <CalendarIcon className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-slate-500 dark:text-slate-400">
                  Click on a date to view or add reminders
                </p>
              </div>
            )}
          </Card>

          {/* Upcoming Reminders */}
          <Card className="p-6 mt-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Upcoming Reminders
            </h3>
            {upcomingReminders.length > 0 ? (
              <div className="space-y-3">
                {upcomingReminders.slice(0, 5).map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/50">
                        <Bell className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {reminder.subscriptionName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {format(new Date(reminder.date), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteReminder(reminder.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No upcoming reminders. Click a date to add one.
              </p>
            )}
          </Card>
        </div>
      </div>

      {/* Add Reminder Modal */}
      <Modal
        isOpen={showAddReminder}
        onClose={() => {
          setShowAddReminder(false);
          setSelectedSubscription(null);
        }}
        title="Add Payment Reminder"
        size="sm"
      >
        <div className="space-y-4">
          <Select
            label="Subscription"
            options={state.subscriptions.map((sub) => ({
              value: sub.id,
              label: `${sub.name} - ${formatCurrency(sub.price)}`,
            }))}
            value={selectedSubscription?.id || ""}
            onChange={(e) => {
              const sub = state.subscriptions.find((s) => s.id === e.target.value);
              setSelectedSubscription(sub || null);
            }}
          />

          <Select
            label="Remind me"
            options={[
              { value: "1", label: "1 day before" },
              { value: "2", label: "2 days before" },
              { value: "3", label: "3 days before" },
              { value: "7", label: "1 week before" },
            ]}
            value={reminderDays}
            onChange={(e) => setReminderDays(e.target.value)}
          />

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Reminder will be set for{" "}
            {selectedDate && selectedSubscription
              ? format(
                  new Date(
                    new Date(selectedDate).getTime() -
                      parseInt(reminderDays) * 24 * 60 * 60 * 1000
                  ),
                  "MMMM d, yyyy"
                )
              : "selected date"}
          </p>

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => {
                setShowAddReminder(false);
                setSelectedSubscription(null);
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddReminder}
              disabled={!selectedSubscription}
              className="flex-1"
            >
              Add Reminder
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}