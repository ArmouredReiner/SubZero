import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/context/ThemeContext";
import { SubscriptionProvider } from "@/context/SubscriptionContext";
import { ToastContainer } from "@/components/ui/Toast";
import { OneSignalProvider } from "@/components/OneSignalProvider";

export const metadata: Metadata = {
  title: "SubZero - Subscription Killer App",
  description: "Track all your subscriptions, monitor payments, and save money",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>❄️</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 dark:bg-slate-900 antialiased">
        <ThemeProvider>
          <SubscriptionProvider>
            <OneSignalProvider />
            {children}
            <ToastContainer />
          </SubscriptionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}