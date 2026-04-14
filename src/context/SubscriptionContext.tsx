"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { Subscription, Reminder, AppState } from "@/lib/types";
import { sampleSubscriptions } from "@/data/mockData";
import { generateId } from "@/lib/utils";
import { checkAndSendReminders, requestNotificationPermission } from "@/lib/notifications";

type Action =
  | { type: "ADD_SUBSCRIPTION"; payload: Omit<Subscription, "id" | "createdAt"> }
  | { type: "UPDATE_SUBSCRIPTION"; payload: Subscription }
  | { type: "DELETE_SUBSCRIPTION"; payload: string }
  | { type: "ADD_REMINDER"; payload: Omit<Reminder, "id" | "createdAt" | "notified"> }
  | { type: "DELETE_REMINDER"; payload: string }
  | { type: "MARK_REMINDER_NOTIFIED"; payload: string }
  | { type: "LOAD_STATE"; payload: AppState }
  | { type: "SET_SUBSCRIPTIONS"; payload: Subscription[] };

const initialState: AppState = {
  subscriptions: [],
  reminders: [],
  theme: "light",
};

function subscriptionReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_SUBSCRIPTION": {
      const newSubscription: Subscription = {
        ...action.payload,
        id: generateId(),
        createdAt: new Date().toISOString().split("T")[0],
      };
      return { ...state, subscriptions: [...state.subscriptions, newSubscription] };
    }
    case "UPDATE_SUBSCRIPTION": {
      const updated = state.subscriptions.map((sub) =>
        sub.id === action.payload.id ? action.payload : sub
      );
      return { ...state, subscriptions: updated };
    }
    case "DELETE_SUBSCRIPTION": {
      const filtered = state.subscriptions.filter((sub) => sub.id !== action.payload);
      const filteredReminders = (state.reminders || []).filter((r) => r.subscriptionId !== action.payload);
      return { ...state, subscriptions: filtered, reminders: filteredReminders };
    }
    case "ADD_REMINDER": {
      const newReminder: Reminder = {
        ...action.payload,
        id: generateId(),
        createdAt: new Date().toISOString().split("T")[0],
        notified: false,
      };
      return { ...state, reminders: [...(state.reminders || []), newReminder] };
    }
    case "DELETE_REMINDER": {
      const filtered = (state.reminders || []).filter((r) => r.id !== action.payload);
      return { ...state, reminders: filtered };
    }
    case "MARK_REMINDER_NOTIFIED": {
      const updated = (state.reminders || []).map((r) =>
        r.id === action.payload ? { ...r, notified: true } : r
      );
      return { ...state, reminders: updated };
    }
    case "LOAD_STATE": {
      return {
        ...action.payload,
        reminders: action.payload.reminders || [],
      };
    }
    case "SET_SUBSCRIPTIONS": {
      return { ...state, subscriptions: action.payload };
    }
    default:
      return state;
  }
}

interface SubscriptionContextType {
  state: AppState;
  addSubscription: (data: Omit<Subscription, "id" | "createdAt">) => void;
  updateSubscription: (subscription: Subscription) => void;
  deleteSubscription: (id: string) => void;
  addReminder: (data: Omit<Reminder, "id" | "createdAt" | "notified">) => void;
  deleteReminder: (id: string) => void;
  markReminderNotified: (id: string) => void;
  getRemindersForSubscription: (subscriptionId: string) => Reminder[];
  activeSubscriptions: Subscription[];
  totalMonthlySpend: number;
  upcomingReminders: Reminder[];
  notificationPermission: NotificationPermission | "unsupported";
  requestNotifications: () => Promise<boolean>;
  oneSignalEnabled: boolean;
  requestOneSignal: () => Promise<boolean>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

const STORAGE_KEY = "subzero_data";

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(subscriptionReducer, initialState);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission | "unsupported">("unsupported");
  const [oneSignalEnabled, setOneSignalEnabled] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const subscriptions = (parsed.subscriptions || []).map((sub: Subscription) => ({
          ...sub,
          cancelLink: sub.cancelLink || "",
        }));
        dispatch({ type: "LOAD_STATE", payload: { ...parsed, subscriptions } });
      } else {
        dispatch({ type: "SET_SUBSCRIPTIONS", payload: sampleSubscriptions });
      }
    } catch (error) {
      console.warn("Error loading subscriptions:", error);
      dispatch({ type: "SET_SUBSCRIPTIONS", payload: sampleSubscriptions });
    }
    setIsLoaded(true);

    // Check notification permission on load
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  // Check and send reminders
  useEffect(() => {
    if (isLoaded && state.reminders) {
      // Send browser notifications
      checkAndSendReminders(state.reminders);
    }
  }, [state.reminders, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [state, isLoaded]);

  const addSubscription = useCallback(
    (data: Omit<Subscription, "id" | "createdAt">) => {
      dispatch({ type: "ADD_SUBSCRIPTION", payload: data });
    },
    []
  );

  const updateSubscription = useCallback((subscription: Subscription) => {
    dispatch({ type: "UPDATE_SUBSCRIPTION", payload: subscription });
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    dispatch({ type: "DELETE_SUBSCRIPTION", payload: id });
  }, []);

  const addReminder = useCallback(
    (data: Omit<Reminder, "id" | "createdAt" | "notified">) => {
      dispatch({ type: "ADD_REMINDER", payload: data });
    },
    []
  );

  const deleteReminder = useCallback((id: string) => {
    dispatch({ type: "DELETE_REMINDER", payload: id });
  }, []);

  const markReminderNotified = useCallback((id: string) => {
    dispatch({ type: "MARK_REMINDER_NOTIFIED", payload: id });
  }, []);

  const getRemindersForSubscription = useCallback(
    (subscriptionId: string) => {
      return (state.reminders || []).filter((r) => r.subscriptionId === subscriptionId);
    },
    [state.reminders]
  );

  const requestNotifications = useCallback(async () => {
    const granted = await requestNotificationPermission();
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotificationPermission(Notification.permission);
    }
    return granted;
  }, []);

  const requestOneSignal = useCallback(async () => {
    const { requestOneSignalPermission, isOneSignalSubscribed } = await import("@/components/OneSignalProvider");
    const granted = await requestOneSignalPermission();
    if (granted) {
      const subscribed = await isOneSignalSubscribed();
      setOneSignalEnabled(subscribed);
    }
    return granted;
  }, []);

  const activeSubscriptions = state.subscriptions;

  const upcomingReminders = (state.reminders || [])
    .filter((r) => {
      const reminderDate = new Date(r.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      reminderDate.setHours(0, 0, 0, 0);
      return reminderDate >= today && !r.notified;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalMonthlySpend = state.subscriptions.reduce((sum, sub) => {
    const monthly = sub.billingCycle === "weekly"
      ? sub.price * 4.33
      : sub.billingCycle === "yearly"
      ? sub.price / 12
      : sub.price;
    return sum + monthly;
  }, 0);

  return (
    <SubscriptionContext.Provider
      value={{
        state,
        addSubscription,
        updateSubscription,
        deleteSubscription,
        addReminder,
        deleteReminder,
        markReminderNotified,
        getRemindersForSubscription,
        activeSubscriptions,
        totalMonthlySpend,
        upcomingReminders,
        notificationPermission,
        requestNotifications,
        oneSignalEnabled,
        requestOneSignal,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptions() {
  const context = useContext(SubscriptionContext);
  if (context === undefined) {
    throw new Error("useSubscriptions must be used within a SubscriptionProvider");
  }
  return context;
}