"use client";

import { useState } from "react";
import { MoreVertical, Trash2, Edit2, XCircle, ExternalLink, Calendar, Link2 } from "lucide-react";
import { Subscription, CATEGORIES } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { cn, formatCurrency, getDaysUntilPayment, getCountdownText, getCountdownColor, isDueSoon } from "@/lib/utils";
import { format } from "date-fns";

interface SubscriptionCardProps {
  subscription: Subscription;
  onEdit: (subscription: Subscription) => void;
  onDelete: (id: string) => void;
  onAddReminder: (subscription: Subscription) => void;
}

export function SubscriptionCard({
  subscription,
  onEdit,
  onDelete,
  onAddReminder,
}: SubscriptionCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const daysUntil = getDaysUntilPayment(subscription.nextPaymentDate);
  const category = CATEGORIES.find((c) => c.value === subscription.category);
  const dueSoon = isDueSoon(daysUntil);

  // Use cancelLink if available, otherwise show as unavailable
  const hasCancelLink = !!subscription.cancelLink;

  const handleCancel = () => {
    setShowCancelModal(false);
    if (subscription.cancelLink) {
      window.open(subscription.cancelLink, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      <Card
        hover
        className={cn(
          "relative group overflow-hidden transition-all",
          dueSoon && "ring-2 ring-amber-400 dark:ring-amber-600"
        )}
      >
        {dueSoon && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 to-orange-400" />
        )}

        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-2xl">
                {category?.icon || "📦"}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{subscription.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{category?.label}</p>
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                  <div className="absolute right-0 top-full mt-1 z-20 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1 animate-scale-in overflow-hidden">
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onEdit(subscription);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setShowMenu(false);
                        onDelete(subscription.id);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {formatCurrency(subscription.price)}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">
                {subscription.billingCycle === "monthly" ? "/month" : subscription.billingCycle === "yearly" ? "/year" : "/week"}
              </p>
            </div>

            <div className="text-right">
              <p className={cn("text-sm font-semibold", getCountdownColor(daysUntil))}>
                {getCountdownText(daysUntil)}
              </p>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {format(new Date(subscription.nextPaymentDate), "MMM d, yyyy")}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-700 space-y-2">
            {/* Cancel Subscription - Always Red */}
            <button
              onClick={() => setShowCancelModal(true)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              Cancel Subscription
            </button>

            {/* Edit Subscription */}
            <button
              onClick={() => onEdit(subscription)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit Subscription
            </button>

            {/* Add to Calendar */}
            <button
              onClick={() => onAddReminder(subscription)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              Add to Calendar
            </button>
          </div>
        </div>
      </Card>

      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title={`Cancel ${subscription.name}?`}
        size="sm"
      >
        <div className="space-y-4">
          {hasCancelLink ? (
            <>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="p-2 rounded-lg bg-red-100 dark:bg-red-900/50">
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    We will take you to {subscription.name}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    You will be redirected to the official billing page where you can complete the cancellation.
                  </p>
                  {subscription.cancelLink && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
                      <Link2 className="w-3 h-3" />
                      {subscription.cancelLink}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Continue to Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
                <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900/50">
                  <Link2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    No Cancel Link Available
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    This subscription does not have a pre-configured cancel link. You can edit it to add a cancel link, or cancel directly through the service website or app.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowCancelModal(false);
                    onEdit(subscription);
                  }}
                  className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Edit to Add Link
                </button>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 px-4 py-2.5 text-sm font-medium rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                >
                  Close
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}