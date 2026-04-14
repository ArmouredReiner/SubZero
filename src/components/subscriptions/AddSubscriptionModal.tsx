"use client";

import { useState, useEffect, useRef } from "react";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ExternalLink, XCircle, Search, Sparkles } from "lucide-react";
import { Subscription, BillingCycle, Category, CATEGORIES } from "@/lib/types";
import { format } from "date-fns";

interface AddSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: Omit<Subscription, "id" | "createdAt">) => void;
  editingSubscription?: Subscription | null;
  onUpdate?: (subscription: Subscription) => void;
  onDelete?: (id: string) => void;
}

// Popular subscriptions with auto-fill data
export const POPULAR_SUBSCRIPTIONS: Record<string, {
  name: string;
  price: number;
  billingCycle: BillingCycle;
  category: Category;
  cancelUrl: string;
}> = {
  "netflix": { name: "Netflix", price: 15.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.netflix.com/cancelplan" },
  "netflix standard": { name: "Netflix Standard", price: 18.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.netflix.com/cancelplan" },
  "netflix premium": { name: "Netflix Premium", price: 22.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.netflix.com/cancelplan" },
  "spotify": { name: "Spotify Premium", price: 11.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.spotify.com/account/subscription/" },
  "spotify family": { name: "Spotify Family", price: 16.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.spotify.com/account/subscription/" },
  "youtube premium": { name: "YouTube Premium", price: 16.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.youtube.com/paid_memberships" },
  "youtube music": { name: "YouTube Music Premium", price: 11.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.youtube.com/paid_memberships" },
  "disney+": { name: "Disney+", price: 13.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.disneyplus.com/account" },
  "disney+ basic": { name: "Disney+ Basic", price: 7.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.disneyplus.com/account" },
  "hbo max": { name: "HBO Max", price: 15.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.max.com/account" },
  "amazon prime": { name: "Amazon Prime", price: 14.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.amazon.com/gp/primecentral" },
  "amazon prime yearly": { name: "Amazon Prime (Yearly)", price: 139, billingCycle: "yearly", category: "entertainment", cancelUrl: "https://www.amazon.com/gp/primecentral" },
  "apple music": { name: "Apple Music", price: 10.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://apps.apple.com/account/subscriptions" },
  "apple tv+": { name: "Apple TV+", price: 9.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://apps.apple.com/account/subscriptions" },
  "apple one": { name: "Apple One", price: 32.97, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://apps.apple.com/account/subscriptions" },
  "adobe creative cloud": { name: "Adobe Creative Cloud", price: 59.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://account.adobe.com/plans" },
  "adobe all apps": { name: "Adobe Creative Cloud All Apps", price: 79.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://account.adobe.com/plans" },
  "microsoft 365": { name: "Microsoft 365 Personal", price: 10.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://account.microsoft.com/services" },
  "microsoft 365 family": { name: "Microsoft 365 Family", price: 16.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://account.microsoft.com/services" },
  "google one": { name: "Google One 100GB", price: 2.99, billingCycle: "monthly", category: "utilities", cancelUrl: "https://one.google.com/settings" },
  "google one 200gb": { name: "Google One 200GB", price: 3.99, billingCycle: "monthly", category: "utilities", cancelUrl: "https://one.google.com/settings" },
  "google one 2tb": { name: "Google One 2TB", price: 9.99, billingCycle: "monthly", category: "utilities", cancelUrl: "https://one.google.com/settings" },
  "dropbox": { name: "Dropbox Plus", price: 11.99, billingCycle: "monthly", category: "utilities", cancelUrl: "https://www.dropbox.com/account/plan" },
  "dropbox professional": { name: "Dropbox Professional", price: 19.99, billingCycle: "monthly", category: "utilities", cancelUrl: "https://www.dropbox.com/account/plan" },
  "notion": { name: "Notion Plus", price: 10, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.notion.so/my-account" },
  "slack": { name: "Slack Pro", price: 8.75, billingCycle: "monthly", category: "productivity", cancelUrl: "https://slack.com/admin/billing" },
  "slack business": { name: "Slack Business+", price: 15, billingCycle: "monthly", category: "productivity", cancelUrl: "https://slack.com/admin/billing" },
  "zoom": { name: "Zoom Pro", price: 15.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://zoom.us/account/billing" },
  "zoom yearly": { name: "Zoom Pro (Yearly)", price: 170.9, billingCycle: "yearly", category: "productivity", cancelUrl: "https://zoom.us/account/billing" },
  "github": { name: "GitHub Pro", price: 4, billingCycle: "monthly", category: "productivity", cancelUrl: "https://github.com/settings/billing" },
  "github copilot": { name: "GitHub Copilot", price: 10, billingCycle: "monthly", category: "productivity", cancelUrl: "https://github.com/settings/billing" },
  "figma": { name: "Figma Professional", price: 15, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.figma.com/billing/" },
  "figma starter": { name: "Figma Starter", price: 0, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.figma.com/billing/" },
  "canva": { name: "Canva Pro", price: 12.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.canva.com/settings/billing-and-teams/" },
  "canva team": { name: "Canva Teams", price: 17.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.canva.com/settings/billing-and-teams/" },
  "nyt": { name: "NYT Digital", price: 4, billingCycle: "weekly", category: "news", cancelUrl: "https://myaccount.nytimes.com/membercenter/account.html" },
  "nyt games": { name: "NYT Games", price: 6.99, billingCycle: "monthly", category: "news", cancelUrl: "https://myaccount.nytimes.com/membercenter/account.html" },
  "wsj": { name: "WSJ", price: 38.99, billingCycle: "monthly", category: "news", cancelUrl: "https://account.wsj.com" },
  "headspace": { name: "Headspace", price: 12.99, billingCycle: "monthly", category: "fitness", cancelUrl: "https://www.headspace.com/settings/subscription" },
  "headspace annual": { name: "Headspace (Annual)", price: 69.99, billingCycle: "yearly", category: "fitness", cancelUrl: "https://www.headspace.com/settings/subscription" },
  "calm": { name: "Calm Premium", price: 14.99, billingCycle: "monthly", category: "fitness", cancelUrl: "https://www.calm.com/account" },
  "calm annual": { name: "Calm Premium (Annual)", price: 79.99, billingCycle: "yearly", category: "fitness", cancelUrl: "https://www.calm.com/account" },
  "peloton": { name: "Peloton App All-Access", price: 44, billingCycle: "monthly", category: "fitness", cancelUrl: "https://members.onepeloton.com/settings/subscription" },
  "duolingo": { name: "Duolingo Plus", price: 12.99, billingCycle: "monthly", category: "fitness", cancelUrl: "https://www.duolingo.com/settings/plus" },
  "linkedin premium": { name: "LinkedIn Premium Career", price: 29.99, billingCycle: "monthly", category: "productivity", cancelUrl: "https://www.linkedin.com/mypreferences/d/managing-your-account" },
  "medium": { name: "Medium Membership", price: 5, billingCycle: "monthly", category: "news", cancelUrl: "https://medium.com/me/settings" },
  "hulu": { name: "Hulu", price: 7.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://secure.hulu.com/account" },
  "hulu no ads": { name: "Hulu (No Ads)", price: 17.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://secure.hulu.com/account" },
  "paramount+": { name: "Paramount+ Essential", price: 5.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.paramountplus.com/account/" },
  "paramount+ essential": { name: "Paramount+ Essential", price: 5.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.paramountplus.com/account/" },
  "peacock": { name: "Peacock Premium", price: 5.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.peacocktv.com/account/subscription" },
  "crunchyroll": { name: "Crunchyroll Premium", price: 7.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.crunchyroll.com/account/membership" },
  "audible": { name: "Audible Plus", price: 10.95, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.audible.com/account/membership" },
  "kindle unlimited": { name: "Kindle Unlimited", price: 11.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://www.amazon.com/hz/mycd/myx#/home/content/subscriptions" },
  "google play": { name: "Google Play Pass", price: 4.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://play.google.com/store/account/subscriptions" },
  "xbox game pass": { name: "Xbox Game Pass Ultimate", price: 16.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://account.microsoft.com/services" },
  "playstation plus": { name: "PlayStation Plus Essential", price: 9.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://store.playstation.com/subscriptions" },
  "nintendo switch online": { name: "Nintendo Switch Online", price: 3.99, billingCycle: "monthly", category: "entertainment", cancelUrl: "https://accounts.nintendo.com/membership" },
};

export function AddSubscriptionModal({
  isOpen,
  onClose,
  onAdd,
  editingSubscription,
  onUpdate,
  onDelete,
}: AddSubscriptionModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [nextPaymentDate, setNextPaymentDate] = useState("");
  const [category, setCategory] = useState<Category>("entertainment");
  const [cancelLink, setCancelLink] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [suggestions, setSuggestions] = useState<typeof POPULAR_SUBSCRIPTIONS[string][]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (editingSubscription) {
        setName(editingSubscription.name);
        setPrice(editingSubscription.price.toString());
        setBillingCycle(editingSubscription.billingCycle);
        setNextPaymentDate(editingSubscription.nextPaymentDate);
        setCategory(editingSubscription.category);
        setCancelLink(editingSubscription.cancelLink || "");
      } else {
        resetForm();
      }
    }
  }, [editingSubscription, isOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const resetForm = () => {
    setName("");
    setPrice("");
    setBillingCycle("monthly");
    setNextPaymentDate(format(new Date(), "yyyy-MM-dd"));
    setCategory("entertainment");
    setCancelLink("");
    setErrors({});
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    setCancelLink("");

    if (value.length > 0) {
      const lowerValue = value.toLowerCase();
      const matched: typeof POPULAR_SUBSCRIPTIONS[string][] = [];
      const seen = new Set<string>();

      for (const [key, sub] of Object.entries(POPULAR_SUBSCRIPTIONS)) {
        if (key.includes(lowerValue) || sub.name.toLowerCase().includes(lowerValue)) {
          if (!seen.has(sub.name)) {
            seen.add(sub.name);
            matched.push(sub);
          }
        }
      }
      setSuggestions(matched.slice(0, 5));
      setShowSuggestions(matched.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSelectSuggestion = (sub: typeof POPULAR_SUBSCRIPTIONS[string]) => {
    setName(sub.name);
    setPrice(sub.price.toString());
    setBillingCycle(sub.billingCycle);
    setCategory(sub.category);
    setCancelLink(sub.cancelUrl);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Service name is required";
    }

    if (!price || parseFloat(price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (!nextPaymentDate) {
      newErrors.nextPaymentDate = "Next payment date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const subscriptionData = {
      name: name.trim(),
      price: parseFloat(price),
      billingCycle,
      nextPaymentDate,
      category,
      cancelLink: cancelLink.trim(),
    };

    if (editingSubscription && onUpdate) {
      onUpdate({
        ...editingSubscription,
        ...subscriptionData,
      });
    } else {
      onAdd(subscriptionData);
    }

    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleOpenCancelLink = () => {
    if (cancelLink) {
      window.open(cancelLink, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = () => {
    if (editingSubscription && onDelete && confirm("Are you sure you want to delete this subscription?")) {
      onDelete(editingSubscription.id);
      handleClose();
    }
  };

  const hasCancelLink = !!cancelLink;

  const billingOptions = [
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
  ];

  const categoryOptions = CATEGORIES.map((c) => ({
    value: c.value,
    label: `${c.icon} ${c.label}`,
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={editingSubscription ? "Edit Subscription" : "Add Subscription"}
      size="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative" ref={inputRef}>
          <Input
            label="Subscription Name"
            placeholder="Netflix, Spotify, YouTube Premium, etc."
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            error={errors.name}
          />

          {showSuggestions && suggestions.length > 0 && !editingSubscription && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden">
              <div className="px-3 py-2 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Popular Subscriptions
              </div>
              {suggestions.map((sub, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleSelectSuggestion(sub)}
                  className="w-full px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900 dark:text-white">{sub.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 capitalize">{sub.category}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-900 dark:text-white">${sub.price.toFixed(2)}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">/{sub.billingCycle}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Price"
            type="number"
            step="0.01"
            min="0"
            placeholder="9.99"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            error={errors.price}
          />

          <Select
            label="Billing Cycle"
            options={billingOptions}
            value={billingCycle}
            onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Next Payment Date"
            type="date"
            value={nextPaymentDate}
            onChange={(e) => setNextPaymentDate(e.target.value)}
            error={errors.nextPaymentDate}
          />

          <Select
            label="Category"
            options={categoryOptions}
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          />
        </div>

        <div className="space-y-2">
          <Input
            label="Manage / Cancel Link"
            type="url"
            placeholder="https://..."
            value={cancelLink}
            onChange={(e) => setCancelLink(e.target.value)}
          />
          {cancelLink && (
            <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
              <ExternalLink className="w-3 h-3" />
              Cancel link added - users can cancel directly from the card
            </p>
          )}
        </div>

        {editingSubscription && hasCancelLink && (
          <Button
            type="button"
            variant="danger"
            onClick={handleOpenCancelLink}
            className="w-full gap-2"
          >
            <XCircle className="w-4 h-4" />
            Cancel {editingSubscription.name} Subscription
          </Button>
        )}

        <div className="flex gap-3 pt-4">
          {editingSubscription && onDelete && (
            <Button
              type="button"
              variant="ghost"
              onClick={handleDelete}
              className="text-red-500 hover:text-red-600 hover:bg-red-50"
            >
              Delete
            </Button>
          )}
          <Button type="button" variant="secondary" onClick={handleClose} className="flex-1">
            Cancel
          </Button>
          <Button type="submit" className="flex-1">
            {editingSubscription ? "Save Changes" : "Add Subscription"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}