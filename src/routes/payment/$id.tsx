import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { CheckCircle2, Clock, XCircle, ShieldCheck } from "lucide-react";
import satellites from "@/assets/satellites.jpg.asset.json";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getPaymentStatus } from "@/lib/payments.functions";

const FINAL = ["SUCCESS", "FAILED", "EXPIRED"];
const statusQuery = (id: string) =>
  queryOptions({
    queryKey: ["payment", id],
    queryFn: () => getPaymentStatus({ data: { id } }),
    refetchInterval: (q) => (q.state.data && FINAL.includes(q.state.data.status) ? false : 4000),
  });

export const Route = createFileRoute("/payment/$id")({
  head: () => ({
    meta: [
      { title: "Payment status — Starlink to Cell" },
      { name: "description", content: "Verified Orange Money transaction status." },
      { property: "og:title", content: "Payment status — Starlink to Cell" },
      { property: "og:description", content: "Verified Orange Money transaction status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(statusQuery(params.id)),
  errorComponent: () => <Shell><p className="text-center text-muted-foreground">We couldn't load this payment. Please refresh.</p></Shell>,
  notFoundComponent: () => <Shell><p className="text-center text-muted-foreground">Payment not found.</p></Shell>,
  component: PaymentPage,
});

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-10" style={{ backgroundImage: `url(${satellites.url})` }}>
      <div className="absolute inset-0 bg-space/50" />
      <main className="relative w-full max-w-md rounded-3xl bg-panel/95 p-8 shadow-2xl backdrop-blur-md">{children}</main>
    </div>
  );
}

function PaymentPage() {
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(statusQuery(id));
  if (!p) return <Shell><p className="text-center text-muted-foreground">Payment not found.</p><Button asChild className="mt-6 w-full"><Link to="/">Back to plans</Link></Button></Shell>;

  const ok = p.status === "SUCCESS";
  const bad = p.status === "FAILED" || p.status === "EXPIRED";
  const Icon = ok ? CheckCircle2 : bad ? XCircle : Clock;
  const title = ok ? "Payment verified" : bad ? (p.status === "EXPIRED" ? "Payment expired" : "Payment failed") : "Waiting for Orange Money…";
  const note = ok
    ? "Orange Money confirmed your payment. Your plan is now active."
    : bad
      ? "No money was taken. You can try again."
      : "Approve the payment on your phone. This page updates automatically.";

  return (
    <Shell>
      <div className="flex flex-col items-center text-center">
        <Icon className={`h-14 w-14 ${ok ? "text-trial" : bad ? "text-destructive" : "animate-pulse text-brand"}`} />
        <h1 className="mt-4 text-2xl font-extrabold text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      </div>
      <Separator className="my-6" />
      <dl className="space-y-3 text-sm">
        <Row k="Plan" v={p.planName} />
        <Row k="Amount" v={p.amount === 0 ? "Free trial" : `${p.currency} ${p.amount}`} />
        <Row k="Orange number" v={`•••• ${p.phoneLast4}`} />
        <Row k="Status" v={p.status} />
        {p.txnId && <Row k="Transaction ID" v={p.txnId} />}
        <Row k="Reference" v={p.id.slice(0, 8).toUpperCase()} />
      </dl>
      <Button asChild className="mt-8 w-full bg-brand text-brand-foreground hover:bg-brand/90">
        <Link to="/">{bad ? "Try again" : "Back to plans"}</Link>
      </Button>
      <p className="mt-4 flex items-center justify-center gap-1 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5" /> Status verified directly with Orange Money
      </p>
    </Shell>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="truncate font-semibold text-foreground">{v}</dd>
    </div>
  );
}
