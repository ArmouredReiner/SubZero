"use client";

import { useState, useEffect } from "react";
import { Download, Trash2, Moon, Sun, Info, Bell, BellOff, HelpCircle, Smartphone } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useSubscriptions } from "@/context/SubscriptionContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { showToast } from "@/components/ui/Toast";
import { isNotificationSupported } from "@/lib/notifications";
import { requestOneSignalPermission } from "@/components/OneSignalProvider";

export function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { state, notificationPermission, requestNotifications, oneSignalEnabled, requestOneSignal } = useSubscriptions();
  const [isExporting, setIsExporting] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(isIOSDevice);
  }, []);

  const handleExportCSV = async () => {
    setIsExporting(true);

    try {
      const headers = ["Name", "Price", "Billing Cycle", "Category", "Next Payment", "Cancel Link"];
      const rows = state.subscriptions.map((sub) => [
        sub.name,
        sub.price.toString(),
        sub.billingCycle,
        sub.category,
        sub.nextPaymentDate,
        sub.cancelLink || "",
      ]);

      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "subzero-subscriptions.csv";
      a.click();
      URL.revokeObjectURL(url);

      showToast("Subscriptions exported successfully!", "success");
    } catch {
      showToast("Failed to export subscriptions", "error");
    }

    setIsExporting(false);
  };

  const handleClearData = async () => {
    if (!confirm("Are you sure you want to delete all subscriptions? This cannot be undone.")) {
      return;
    }

    setIsClearing(true);

    try {
      localStorage.removeItem("subzero_data");
      localStorage.removeItem("subzero_theme");
      showToast("All data cleared. Refreshing...", "info");
      setTimeout(() => window.location.reload(), 1000);
    } catch {
      showToast("Failed to clear data", "error");
    }

    setIsClearing(false);
  };

  const handleBrowserNotifications = async () => {
    if (!isNotificationSupported()) {
      showToast("Your browser does not support notifications", "error");
      return;
    }

    if (isIOS) {
      showToast("On iPhone, use OneSignal push notifications below", "info");
      return;
    }

    if (notificationPermission === "granted") {
      showToast("Browser notifications are enabled!", "success");
    } else if (notificationPermission === "denied") {
      showToast("Browser notifications blocked. Enable in browser settings.", "error");
    } else {
      const granted = await requestNotifications();
      if (granted) {
        showToast("Browser notifications enabled!", "success");
      } else {
        showToast("Could not enable browser notifications", "error");
      }
    }
  };

  const handleOneSignal = async () => {
    const granted = await requestOneSignal();
    if (granted) {
      showToast("OneSignal notifications enabled! You will receive payment reminders.", "success");
    } else {
      showToast("Could not enable OneSignal notifications", "error");
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Notifications
        </h2>

        {/* Browser Notifications */}
        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            {notificationPermission === "granted" ? (
              <Bell className="w-5 h-5 text-green-500" />
            ) : (
              <BellOff className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Browser Notifications</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {notificationPermission === "granted"
                  ? "Enabled on this browser"
                  : "Works on MacBook/PC"}
              </p>
            </div>
          </div>
          <Button
            variant={notificationPermission === "granted" ? "secondary" : "primary"}
            size="sm"
            onClick={handleBrowserNotifications}
          >
            {notificationPermission === "granted" ? "Enabled" : "Enable"}
          </Button>
        </div>

        {/* OneSignal Push Notifications */}
        <div className="flex items-center justify-between py-3">
          <div className="flex items-center gap-3">
            {oneSignalEnabled ? (
              <Bell className="w-5 h-5 text-green-500" />
            ) : (
              <Smartphone className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">OneSignal Push</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {oneSignalEnabled
                  ? "Enabled - Works on all devices including iPhone"
                  : "Recommended - Works on iPhone and all devices"}
              </p>
            </div>
          </div>
          <Button
            variant={oneSignalEnabled ? "secondary" : "primary"}
            size="sm"
            onClick={handleOneSignal}
          >
            {oneSignalEnabled ? "Enabled" : "Enable"}
          </Button>
        </div>

        {isIOS && !oneSignalEnabled && (
          <div className="mt-4 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white mb-2">
                  Recommended: Enable OneSignal
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Browser notifications do not work on iPhone. Enable OneSignal push notifications to receive payment reminders on your iPhone, even when the app is closed.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Appearance
        </h2>

        <div className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-3">
            {theme === "dark" ? (
              <Moon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500" />
            )}
            <div>
              <p className="font-medium text-slate-900 dark:text-white">Dark Mode</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Switch between light and dark themes
              </p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative w-14 h-8 rounded-full transition-colors ${
              theme === "dark" ? "bg-indigo-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                theme === "dark" ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Data Management
        </h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-slate-600 dark:text-slate-300" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">Export Data</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Download your subscriptions as CSV
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleExportCSV}
              isLoading={isExporting}
            >
              Export CSV
            </Button>
          </div>

          <div className="flex items-center justify-between py-3 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-3">
              <Trash2 className="w-5 h-5 text-red-500" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">Clear All Data</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Delete all subscriptions and settings
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={handleClearData}
              isLoading={isClearing}
            >
              Clear Data
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-500 mt-0.5" />
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              About SubZero
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
              SubZero helps you track and manage all your subscriptions in one place.
              Identify unused services, monitor spending, and save money.
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Version 2.0.0 • Data stored locally on your device
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}