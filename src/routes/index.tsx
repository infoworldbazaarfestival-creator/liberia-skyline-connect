import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PLANS, priceLabel, isOrangeNumber, type Plan } from "@/lib/plans";
import { startPayment } from "@/lib/payments.functions";
import { useState } from "react";
import { ArrowRight, Check, ShieldCheck, Satellite, Loader2 } from "lucide-react";
import { toast } from "sonner";
import satellites from "@/assets/satellites.jpg.asset.json";
import { Badge } from "@/components/ui/badge";
import { FreeTrialVerification } from "@/components/FreeTrialVerification";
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

function Index() {
  const [selected, setSelected] = useState<Plan | null>(null);
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const start = useServerFn(startPayment);
  const valid = isOrangeNumber(phone);
  const mutation = useMutation({
    mutationFn: start,
    onSuccess: (r) => {
      if ("error" in r) return void toast.error(r.error);
      if (r.redirectUrl) window.location.href = r.redirectUrl;
      else void navigate({ to: "/payment/$id", params: { id: r.paymentId } });
    },
    onError: () => toast.error("Something went wrong. Please try again."),
  });
  const paying = mutation.isPending;
  const pay = () => selected && mutation.mutate({ data: { planId: selected.id, phone } });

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
              key={p.id}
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
                <span className="mt-2 block text-2xl font-extrabold">{priceLabel(p.amount)}</span>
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
        <DialogContent className={selected?.amount === 0 ? "border-space bg-space p-0 sm:max-w-md [&>button]:z-10 [&>button]:text-space-foreground/70 [&>button]:hover:text-space-foreground" : "sm:max-w-md"}>
          {selected && (selected.amount === 0 ? (
            <FreeTrialVerification key={selected.id} phone={phone} onPhoneChange={setPhone} />
          ) : (
            <>
              <DialogHeader>
                <Badge className="w-fit bg-brand text-brand-foreground">{selected.tag}</Badge>
                <DialogTitle className="flex items-center gap-2 text-2xl">
                  <Satellite className="h-5 w-5 text-brand" /> {selected.data}
                </DialogTitle>
                <DialogDescription>
                  {selected.days}-Days Plan · <span className="font-semibold text-foreground">{priceLabel(selected.amount)}</span>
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
                {`Pay ${priceLabel(selected.amount)} with Orange Money`}
              </Button>
              <p className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                <ShieldCheck className="h-3.5 w-3.5" /> Secure payment — we never see your PIN
              </p>
            </>
          ))}
        </DialogContent>
      </Dialog>
    </div>
  );
}
