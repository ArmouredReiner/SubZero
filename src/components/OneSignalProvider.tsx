"use client";

import { useEffect } from "react";

const ONESIGNAL_APP_ID = "ae11dba2-4735-405d-b96d-61f120359e5a";

declare global {
  interface Window {
    OneSignalDeferred: any[];
    OneSignal: any;
  }
}

export function OneSignalProvider() {
  useEffect(() => {
    console.log("OneSignalProvider: Starting initialization");

    // Don't reinitialize
    if (window.OneSignal) {
      console.log("OneSignal already exists");
      return;
    }

    // Set up the deferred array
    window.OneSignalDeferred = [];

    // Push the init function
    window.OneSignalDeferred.push(async function (OneSignal: any) {
      console.log("OneSignal: Init callback called");
      try {
        await OneSignal.init({
          appId: ONESIGNAL_APP_ID,
        });
        console.log("OneSignal: Initialized successfully!");
      } catch (error) {
        console.error("OneSignal: Init error", error);
      }
    });

    // Load the SDK script
    const existingScript = document.querySelector('script[src*="onesignal"]');
    if (!existingScript) {
      console.log("OneSignal: Loading SDK script");
      const script = document.createElement("script");
      script.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
      script.defer = true;
      script.async = true;
      document.head.appendChild(script);
    } else {
      console.log("OneSignal: SDK script already exists");
    }
  }, []);

  return null;
}

export async function requestOneSignalPermission(): Promise<boolean> {
  console.log("requestOneSignalPermission called");

  // Wait for OneSignal to load (up to 10 seconds)
  for (let i = 0; i < 20; i++) {
    if (window.OneSignal) {
      break;
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  if (!window.OneSignal) {
    console.error("OneSignal: SDK did not load");
    return false;
  }

  console.log("OneSignal: Requesting permission");
  const permission = await window.OneSignal.Notification.permission;
  console.log("OneSignal: Current permission:", permission);

  if (permission === "granted") {
    console.log("OneSignal: Already granted");
    return true;
  }

  if (permission === "denied") {
    console.log("OneSignal: Permission denied");
    return false;
  }

  try {
    const result = await window.OneSignal.requestPermission();
    console.log("OneSignal: Permission result:", result);
    return result === "granted";
  } catch (error) {
    console.error("OneSignal: Permission error", error);
    return false;
  }
}

export async function isOneSignalSubscribed(): Promise<boolean> {
  if (!window.OneSignal) {
    return false;
  }
  try {
    return await window.OneSignal.isPushSubscribed();
  } catch {
    return false;
  }
}

export async function sendOneSignalNotification(
  title: string,
  message: string
): Promise<void> {
  if (!window.OneSignal) {
    console.log("OneSignal not available");
    return;
  }

  try {
    const subscribed = await window.OneSignal.isPushSubscribed();
    if (!subscribed) {
      console.log("User not subscribed");
      return;
    }

    await window.OneSignal.sendNotification(title, message);
    console.log("Notification sent:", title);
  } catch (error) {
    console.error("Send notification error:", error);
  }
}