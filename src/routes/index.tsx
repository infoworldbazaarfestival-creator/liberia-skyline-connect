import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, ShieldCheck, Satellite, Loader2 } from "lucide-react";
import { toast } from "sonner";
import satellites from "@/assets/satellites.jpg.asset.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Starlink to Cell Data Plans — Liberia" },
      { name: "description", content: "Fast, reliable satellite data plans, paid via Orange Money." },
      { property: "og:title", content: "Starlink to Cell Data Plans — Liberia" },
      { property: "og:description", content: "Fast, reliable satellite data plans, paid via Orange Money." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Plan = {
  tag: string;
  data: string;
  days: number;
  price: string;
  highlight?: "trial" | "popular";
  perks: string[];
};

const PLANS: Plan[] = [
  { tag: "New users only", data: "2.5GB Data", days: 2, price: "Free trial", highlight: "trial", perks: ["One-time trial per number", "Text, browse and chat", "No payment needed"] },
  { tag: "Light users", data: "15GB Data", days: 7, price: "LRD 70", perks: ["Messaging and social media", "Light browsing", "Works anywhere under the sky"] },
  { tag: "Balanced", data: "35GB Data", days: 14, price: "LRD 250", perks: ["Video calls and streaming", "Great for two weeks", "Satellite-to-cell coverage"] },
  { tag: "Heavy use", data: "50GB Data", days: 21, price: "LRD 300", perks: ["HD streaming", "Large downloads", "Best value per GB"] },
  { tag: "Most popular", data: "Monthly Unlimited", days: 30, price: "LRD 500", highlight: "popular", perks: ["Unlimited data for 30 days", "Fair use policy applies", "Our most chosen plan"] },
  { tag: "5G Coverage", data: "5G Monthly Unlimited", days: 30, price: "LRD 700", perks: ["5G speeds where available", "Unlimited data for 30 days", "Priority network access"] },
];

function Index() {
  const [selected, setSelected] = useState<Plan | null>(null);
  const [phone, setPhone] = useState("");
  const [paying, setPaying] = useState(false);

  const valid = /^0?(77|55)\d{7}$/.test(phone.replace(/\s/g, ""));

  const pay = () => {
    if (!selected) return;
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setSelected(null);
      setPhone("");
      toast.success(
        selected.price === "Free trial"
          ? "Your free trial is being activated."
          : "Redirecting to Orange Money to approve payment…",
      );
    }, 1200);
  };

  return (
    <div
      className="relative min-h-screen bg-cover bg-center bg-fixed px-4 py-8 sm:py-10"
      style={{ backgroundImage: `url(${satellites.url})` }}
    >
      <div className="absolute inset-0 bg-space/40" />
      <main className="relative mx-auto max-w-6xl rounded-3xl bg-panel/95 p-6 shadow-2xl backdrop-blur-md sm:p-10">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
              Starlink to Cell
              <span className="block text-brand">Data Plans</span>
            </h1>
            <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand sm:text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              Fast, reliable satellite data — paid via Orange Money
            </p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-xl bg-muted-foreground/80 px-4 py-3">
            <span className="text-xs text-panel/80">Powered by</span>
            <span className="flex h-10 w-10 flex-col items-center justify-center rounded-lg bg-brand text-[10px] font-bold leading-tight text-brand-foreground">
              Max it<span className="text-[8px] font-medium">LR</span>
            </span>
            <span className="leading-tight">
              <span className="block font-bold text-brand">Maxit</span>
              <span className="block text-xs text-panel/80">Liberia</span>
            </span>
          </div>
        </header>

        <Separator className="my-8" />

        <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Choose your plan
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PLANS.map((p) => (
            <button
              key={p.data}
              type="button"
              onClick={() => setSelected(p)}
              className={`group relative flex aspect-[7/5] flex-col justify-between overflow-hidden rounded-2xl border bg-cover bg-center p-6 text-left shadow-lg transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-brand ${
                p.highlight === "trial"
                  ? "border-trial"
                  : p.highlight === "popular"
                    ? "border-brand"
                    : "border-transparent"
              }`}
              style={{ backgroundImage: `url(${satellites.url})` }}
            >
              <span className="absolute inset-0 bg-linear-to-t from-space via-space/60 to-space/20" />
              <Badge
                variant="outline"
                className="relative w-fit border-white/40 bg-white/10 text-[11px] uppercase tracking-wide text-space-foreground"
              >
                {p.tag}
              </Badge>
              <span className="relative text-space-foreground">
                <span className="block text-lg font-bold">{p.data}</span>
                <span className="block text-xs text-space-foreground/75">{p.days}-Days Plan</span>
                <span className="mt-2 block text-2xl font-extrabold">{p.price}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold">
                  View details <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-4">
          <Separator className="hidden flex-1 sm:block" />
          <p className="text-center text-xs text-muted-foreground sm:max-w-3xl">
            You'll approve payment on Orange Money's secure page. We never see your PIN — your plan
            activates automatically once Orange confirms the payment.
          </p>
          <Separator className="hidden flex-1 sm:block" />
        </div>
      </main>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <Badge className="w-fit bg-brand text-brand-foreground">{selected.tag}</Badge>
                <DialogTitle className="flex items-center gap-2 text-2xl">
                  <Satellite className="h-5 w-5 text-brand" /> {selected.data}
                </DialogTitle>
                <DialogDescription>
                  {selected.days}-Days Plan · <span className="font-semibold text-foreground">{selected.price}</span>
                </DialogDescription>
              </DialogHeader>
              <ul className="space-y-2">
                {selected.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-trial" /> {perk}
                  </li>
                ))}
              </ul>
              <div className="space-y-2">
                <Label htmlFor="phone">Orange Money number</Label>
                <Input
                  id="phone"
                  inputMode="tel"
                  placeholder="077 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                {phone && !valid && (
                  <p className="text-xs text-destructive">Enter a valid Orange number (077 or 055).</p>
                )}
              </div>
              <Button
                disabled={!valid || paying}
                onClick={pay}
                className="w-full bg-brand text-brand-foreground hover:bg-brand/90"
              >
                {paying && <Loader2 className="h-4 w-4 animate-spin" />}
                {selected.price === "Free trial" ? "Activate free trial" : `Pay ${selected.price} with Orange Money`}
              </Button>
              <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure payment — we never see your PIN
              </p>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
