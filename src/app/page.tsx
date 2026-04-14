"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { TabNav, TabId } from "@/components/layout/TabNav";
import { SubscriptionGrid } from "@/components/subscriptions/SubscriptionGrid";
import { AddSubscriptionModal } from "@/components/subscriptions/AddSubscriptionModal";
import { PaymentCalendar } from "@/components/calendar/PaymentCalendar";
import { SavingsTracker } from "@/components/savings/SavingsTracker";
import { Settings } from "@/components/savings/Settings";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { StatCard } from "@/components/ui/StatCard";
import { TrendingUp, Calendar, PiggyBank, Bell } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { showToast } from "@/components/ui/Toast";
import { Subscription } from "@/lib/types";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const { state, addSubscription, updateSubscription, deleteSubscription, addReminder, activeSubscriptions, totalMonthlySpend, upcomingReminders, notificationPermission, requestNotifications } = useSubscriptions();

  const handleAddSubscription = (data: Omit<Subscription, "id" | "createdAt">) => {
    addSubscription(data);
    showToast(`${data.name} added successfully!`, "success");
  };

  const handleUpdateSubscription = (subscription: Subscription) => {
    updateSubscription(subscription);
    showToast(`${subscription.name} updated!`, "success");
    setEditingSubscription(null);
  };

  const handleDeleteSubscription = (id: string) => {
    deleteSubscription(id);
    showToast("Subscription deleted", "info");
    setEditingSubscription(null);
  };

  const handleEdit = (subscription: Subscription) => {
    setEditingSubscription(subscription);
    setIsModalOpen(true);
  };

  const handleAddReminder = async (subscription: Subscription) => {
    // Request notification permission if not granted
    if (notificationPermission !== "granted") {
      try {
        await requestNotifications();
      } catch (e) {
        console.log("Notification permission error:", e);
      }
    }

    const nextPayment = new Date(subscription.nextPaymentDate);
    const reminderDate = nextPayment.toISOString().split("T")[0];

    addReminder({
      subscriptionId: subscription.id,
      subscriptionName: subscription.name,
      price: subscription.price,
      date: reminderDate,
    });

    showToast(`Reminder set for ${subscription.name} on ${reminderDate}`, "success");
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSubscription(null);
  };

  const nextPayment = activeSubscriptions.length > 0
    ? [...activeSubscriptions].sort(
        (a, b) => new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime()
      )[0]
    : null;

  return (
    <div className="min-h-screen flex flex-col">
      <Header onAddClick={() => setIsModalOpen(true)} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "dashboard" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatCard
                icon={TrendingUp}
                label="Total Monthly"
                value={formatCurrency(totalMonthlySpend)}
                subvalue={`${formatCurrency(totalMonthlySpend * 12)}/year`}
              />
              <StatCard
                icon={PiggyBank}
                label="Yearly Cost"
                value={formatCurrency(totalMonthlySpend * 12)}
                subvalue="total annual"
              />
              <StatCard
                icon={Calendar}
                label="Next Payment"
                value={nextPayment?.name || "None"}
                subvalue={nextPayment ? formatCurrency(nextPayment.price) : "No subscriptions"}
              />
              <StatCard
                icon={Bell}
                label="Reminders"
                value={upcomingReminders.length}
                subvalue="upcoming"
              />
            </div>

            <SubscriptionGrid
              subscriptions={activeSubscriptions}
              onEdit={handleEdit}
              onAddReminder={handleAddReminder}
            />
          </>
        )}

        {activeTab === "calendar" && <PaymentCalendar />}

        {activeTab === "savings" && <SavingsTracker />}

        {activeTab === "settings" && <Settings />}
      </main>

      <AddSubscriptionModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onAdd={handleAddSubscription}
        editingSubscription={editingSubscription}
        onUpdate={handleUpdateSubscription}
        onDelete={handleDeleteSubscription}
      />

      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}