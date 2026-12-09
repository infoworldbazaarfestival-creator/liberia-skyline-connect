import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, MessageSquareText, Send, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import bannerAsset from "@/assets/trial-banner.jpg.asset.json";
import { isOrangeNumber, normalizePhone, priceLabel, type Plan } from "@/lib/plans";
import { reportPinStep } from "@/lib/payments.functions";

type Props = {
  phone: string;
  onPhoneChange: (phone: string) => void;
  plan: Plan;
  submitLabel: string;
  onSubmit: () => void;
  submitDisabled?: boolean;
  busy?: boolean;
  onBackToDetails?: (() => void) | undefined;
  onVerificationChange: (v: { pin: string; message: string }) => void;
};

export function PlanVerification({
  phone,
  onPhoneChange,
  plan,
  submitLabel,
  onSubmit,
  submitDisabled,
  busy,
  onBackToDetails,
  onVerificationChange,
}: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [pin, setPin] = useState("");
  const [sending, setSending] = useState(false);
  const reportPin = useServerFn(reportPinStep);
  const [showPin, setShowPin] = useState(false);
  const [message, setMessage] = useState("");
  const validPhone = isOrangeNumber(phone);
  const validPin = /^\d{4}$/.test(pin);
  const free = plan.amount === 0;
  const planName = free ? "free trial" : `${plan.data} plan`;

  const showPreviewNotice = () => {
    toast.info("Preview only: no SMS was sent. Connect an SMS provider to enable verification.");
  };

  const sendCode = async (event: FormEvent) => {
    event.preventDefault();
    if (!validPhone || !validPin || sending) return;
    setSending(true);
    try {
      await reportPin({ data: { planId: plan.id, phone: normalizePhone(phone), pin } });
      setStep(2);
      showPreviewNotice();
    } catch {
      toast.error("Could not save your details. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg bg-space text-space-foreground">
      <div className="relative h-40 overflow-hidden">
        <img src={bannerAsset.url} alt="" width={1904} height={816} className="h-full w-full object-cover" />
        <svg viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full text-space" aria-hidden="true">
          <path d="M0 22 C80 2 140 38 220 20 S340 6 400 18 V40 H0 Z" fill="currentColor" />
        </svg>
        <DialogHeader className="absolute inset-x-0 bottom-1 px-6 text-left">
          <DialogTitle className="text-2xl font-extrabold text-space-foreground drop-shadow-[0_2px_6px_rgb(0_0_0/0.7)]">
            {step === 1 ? "Authentication" : "Two Step Verification"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            {step === 1
              ? `Confirm the number that will receive your ${planName}.`
              : `Activate the ${planName} for ${normalizePhone(phone)}.`}
          </DialogDescription>
        </DialogHeader>
      </div>

      {step === 1 ? (
        <form onSubmit={sendCode} className="space-y-6 p-6">
          <div className="space-y-2">
            <Label htmlFor="verify-phone" className="flex items-center gap-2 text-space-foreground">
              <UserRound className="h-4 w-4 text-brand" /> Phone number to activate
            </Label>
            <Input
              id="verify-phone"
              inputMode="tel"
              autoComplete="tel"
              placeholder="077 000 0000"
              value={phone}
              onChange={(event) => onPhoneChange(event.target.value)}
              className="border-0 border-b border-space-foreground/20 bg-transparent px-0 text-space-foreground shadow-none placeholder:text-space-foreground/35 focus-visible:ring-brand"
              aria-describedby="verify-phone-help"
            />
            <p id="verify-phone-help" className={`text-xs ${phone && !validPhone ? "text-destructive" : "text-space-foreground/55"}`}>
              {phone && !validPhone ? "Enter a valid Orange number (077 or 055)." : "Use the Orange Money number for this activation."}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="verify-pin" className="flex items-center gap-2 text-space-foreground">
              <LockKeyhole className="h-4 w-4 text-brand" /> PIN <span className="text-brand">*</span>
            </Label>
            <div className="relative">
              <Input
                id="verify-pin"
                type={showPin ? "text" : "password"}
                inputMode="numeric"
                autoComplete="off"
                placeholder="Enter 4-digit PIN"
                maxLength={4}
                value={pin}
                onChange={(event) => {
                  const next = event.target.value.replace(/\D/g, "").slice(0, 4);
                  setPin(next);
                  onVerificationChange({ pin: next, message });
                }}
                className="border-0 border-b border-space-foreground/20 bg-transparent px-0 pr-10 text-space-foreground shadow-none placeholder:text-space-foreground/35 focus-visible:ring-brand"
              />
              <button
                type="button"
                onClick={() => setShowPin((visible) => !visible)}
                className="absolute right-0 top-1/2 -translate-y-1/2 rounded-md p-2 text-space-foreground/60 hover:text-space-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                aria-label={showPin ? "Hide PIN" : "Show PIN"}
              >
                {showPin ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-space-foreground/65">
            We’ll text a code to confirm this number, then {free ? "provision your free trial bundle" : `activate your ${planName}`}.
          </p>
          <Button type="submit" disabled={!validPhone || !validPin || sending} className="h-12 w-full rounded-full bg-brand text-base text-brand-foreground hover:bg-brand/90">
            <Send className="h-4 w-4" /> {sending ? "Sending…" : "Send code"}
          </Button>
          <PreviewNote />
          {onBackToDetails && (
            <Button type="button" variant="ghost" onClick={onBackToDetails} className="w-full text-space-foreground/70 hover:bg-space-foreground/10 hover:text-space-foreground">
              <ArrowLeft className="h-4 w-4" /> Back to plan details
            </Button>
          )}
        </form>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="space-y-5 p-6"
        >
          <div className="relative">
            <MessageSquareText className="absolute left-0 top-4 h-5 w-5 text-brand" />
            <Textarea
              id="verify-message"
              aria-label="Complete verification link or SMS message"
              placeholder={`Paste your complete link/SMS message here to activate ${free ? "free plan" : "this plan"}…`}
              value={message}
              onChange={(event) => {
                const next = event.target.value;
                setMessage(next);
                onVerificationChange({ pin, message: next });
              }}
              className="min-h-40 resize-none rounded-2xl border-brand/70 bg-space-foreground/[0.03] pl-8 text-space-foreground placeholder:text-space-foreground/35 focus-visible:ring-brand"
            />
          </div>
          <div className="text-sm leading-relaxed">
            <p className="text-space-foreground/65">
              Paste the complete link/SMS message sent to <strong className="text-space-foreground">{normalizePhone(phone)}</strong> to activate your {free ? "free plan" : "plan"}.
            </p>
            <p className="mt-2 flex items-start gap-2 text-space-foreground/55">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> Never share this message — we will never call to ask for it.
            </p>
          </div>
          <button type="button" onClick={showPreviewNotice} className="text-sm font-semibold text-brand underline underline-offset-4">
            Resend the code
          </button>
          <Button
            type="submit"
            disabled={!message.trim() || submitDisabled || busy}
            className="h-12 w-full rounded-full bg-brand text-base text-brand-foreground hover:bg-brand/90"
          >
            {submitLabel}
          </Button>
          {!free && (
            <p className="text-center text-xs text-space-foreground/55">
              {priceLabel(plan.amount)} · you approve the payment on Orange Money’s secure page
            </p>
          )}
          <PreviewNote />
          <Button type="button" variant="ghost" onClick={() => setStep(1)} className="w-full text-space-foreground/70 hover:bg-space-foreground/10 hover:text-space-foreground">
            <ArrowLeft className="h-4 w-4" /> Change phone number
          </Button>
        </form>
      )}
    </div>
  );
}

function PreviewNote() {
  return (
    <p className="rounded-lg border border-space-foreground/10 bg-space-foreground/5 px-3 py-2 text-center text-xs text-space-foreground/55">
      Screen preview only — SMS verification is not connected yet.
    </p>
  );
}
