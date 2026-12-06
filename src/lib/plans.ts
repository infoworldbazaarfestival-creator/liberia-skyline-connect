export type Plan = {
  id: string;
  tag: string;
  data: string;
  days: number;
  /** Price in Liberian dollars; 0 means free trial. */
  amount: number;
  highlight?: "trial" | "popular";
  perks: string[];
};

export const PLANS: Plan[] = [
  { id: "trial-2_5gb", tag: "New users only", data: "2.5GB Data", days: 2, amount: 0, highlight: "trial", perks: ["One-time trial per number", "Text, browse and chat", "No payment needed"] },
  { id: "light-15gb", tag: "Light users", data: "15GB Data", days: 7, amount: 70, perks: ["Messaging and social media", "Light browsing", "Works anywhere under the sky"] },
  { id: "balanced-35gb", tag: "Balanced", data: "35GB Data", days: 14, amount: 250, perks: ["Video calls and streaming", "Great for two weeks", "Satellite-to-cell coverage"] },
  { id: "heavy-50gb", tag: "Heavy use", data: "50GB Data", days: 21, amount: 300, perks: ["HD streaming", "Large downloads", "Best value per GB"] },
  { id: "monthly-unlimited", tag: "Most popular", data: "Monthly Unlimited", days: 30, amount: 500, highlight: "popular", perks: ["Unlimited data for 30 days", "Fair use policy applies", "Our most chosen plan"] },
  { id: "5g-monthly-unlimited", tag: "5G Coverage", data: "5G Monthly Unlimited", days: 30, amount: 700, perks: ["5G speeds where available", "Unlimited data for 30 days", "Priority network access"] },
];

export const priceLabel = (amount: number) => (amount === 0 ? "Free trial" : `LRD ${amount}`);

export const normalizePhone = (raw: string) => raw.replace(/\D/g, "").replace(/^231/, "").replace(/^(?=[57])/, "0");
export const isOrangeNumber = (raw: string) => /^0(77|55)\d{7}$/.test(normalizePhone(raw));
