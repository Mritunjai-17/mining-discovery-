"use client";

import { useEffect, useState, Suspense, type FormEvent } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Script from "next/script";
import { ArrowLeft, Check, ShieldCheck, Lock } from "lucide-react";
import Link from "next/link";
import {
  createCheckoutSession,
  verifyRazorpayPayment,
  type RazorpayOrder,
} from "@/services/api/checkout";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import { pricingPlans } from "@/config/content/submit-news";

interface RazorpaySuccessResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
  };
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image: string;
  order_id: string;
  handler: (response: RazorpaySuccessResponse) => void;
  modal: {
    ondismiss: () => void;
  };
  theme: {
    color: string;
  };
}

interface RazorpayCheckout {
  open: () => void;
  on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayCheckout;
  }
}

function formatAmount(amountInSubunits: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
  }).format(amountInSubunits / 100);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

interface CheckoutFormProps {
  planName: string;
  amount: number;
  order: RazorpayOrder;
  isRazorpayReady: boolean;
}

function CheckoutForm({ planName, amount, order, isRazorpayReady }: CheckoutFormProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!window.Razorpay) {
      setErrorMessage("Razorpay checkout is still loading. Please try again.");
      return;
    }

    setErrorMessage(null);

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: "Mining Discovery",
      description: `${planName} package`,
      image: `${window.location.origin}/logo-md.webp`,
      order_id: order.orderId,
      handler: async (response) => {
        setIsProcessing(true);
        try {
          await verifyRazorpayPayment(response);
          router.push(`/submit-news?success=true&plan=${encodeURIComponent(planName)}`);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Payment verification failed";
          setErrorMessage(message);
          setIsProcessing(false);
        }
      },
      modal: {
        ondismiss: () => {
          setIsProcessing(false);
        },
      },
      theme: {
        color: "#b79347",
      },
    });

    checkout.on("payment.failed", (response) => {
      setErrorMessage(response.error?.description ?? "Payment failed. Please try again.");
      setIsProcessing(false);
    });

    setIsProcessing(true);
    checkout.open();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="rounded-xl border border-gray-100 bg-gray-50 p-5">
        <p className="text-sm font-black tracking-wider text-navy uppercase">Razorpay Checkout</p>
        <p className="mt-2 text-sm font-medium leading-6 text-gray-500">
          Continue to Razorpay to pay securely with supported cards, wallets, net banking, or UPI
          options available for your account.
        </p>
      </div>

      {errorMessage && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
          {errorMessage}
        </p>
      )}

      <Button
        type="submit"
        disabled={!isRazorpayReady || isProcessing}
        className="w-full rounded-xl py-7 text-sm font-black tracking-widest uppercase shadow-xl transition-transform active:scale-95"
      >
        {isProcessing ? "Processing..." : `Pay ${formatAmount(amount, order.currency)}`}
      </Button>

      <div className="flex items-center justify-center gap-2 text-xs font-medium text-gray-600">
        <Lock size={12} />
        <span>Secured by Razorpay · 256-bit SSL encryption</span>
      </div>
    </form>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const planName = searchParams.get("plan") ?? "";
  const amount = Number(searchParams.get("amount") ?? "0");
  const cycle = searchParams.get("cycle") ?? "monthly";
  const selectedPlan = pricingPlans.find((plan) => plan.name === planName);
  const includedFeatures = selectedPlan?.features ?? [
    `${capitalize(cycle)} billing — cancel anytime`,
    "Dedicated support throughout",
  ];
  const summaryFeatures = includedFeatures.slice(0, 5);

  const [order, setOrder] = useState<RazorpayOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRazorpayReady, setIsRazorpayReady] = useState(false);

  useEffect(() => {
    if (!planName || !amount) {
      router.replace("/submit-news");
      return;
    }

    const controller = new AbortController();

    createCheckoutSession(
      { planName, amountInSubunits: amount, billingCycle: cycle },
      controller.signal,
    )
      .then(setOrder)
      .catch((err: unknown) => {
        // Ignore aborted requests (caused by React Strict Mode double-mount cleanup)
        if (err instanceof Error && err.name === "AbortError") return;
        const msg = err instanceof Error ? err.message : "Failed to load checkout";
        setError(msg);
      });

    return () => controller.abort();
  }, [planName, amount, cycle, router]);

  return (
    <main className="min-h-screen bg-gray-50/50">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setIsRazorpayReady(true)}
        onError={() => setError("Failed to load Razorpay checkout")}
      />
      <div className="bg-navy py-5">
        <Container>
          <Link
            href="/submit-news"
            className="inline-flex items-center gap-2 text-sm font-bold text-white/60 transition-colors hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to packages
          </Link>
        </Container>
      </div>

      <Container className="py-12 lg:py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-2">

          {/* ── Order Summary ── */}
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-micro font-black tracking-widest text-brand-bronze uppercase mb-2">
                Order Summary
              </p>
              <h1 className="text-3xl font-black tracking-tighter text-navy uppercase lg:text-4xl">
                {planName} Package
              </h1>
              <p className="mt-2 text-sm font-medium text-gray-500">
                {capitalize(cycle)} distribution billing cycle
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-baseline justify-between border-b border-gray-100 pb-4">
                <span className="text-sm font-bold text-gray-600">Subtotal</span>
                <span className="font-black text-navy">
                  {formatAmount(amount, order?.currency ?? "USD")}
                </span>
              </div>
              <div className="flex items-baseline justify-between pt-4">
                <span className="text-base font-black text-navy">Total due today</span>
                <span className="text-2xl font-black text-navy">
                  {formatAmount(amount, order?.currency ?? "USD")}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:border-brand-gold">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-brand-gold">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-black tracking-wider text-navy uppercase">
                    What&apos;s included
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Key highlights from this package
                  </p>
                </div>
              </div>
              <ul className="space-y-4 text-sm text-gray-500">
                {summaryFeatures.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-brand-gold/20 text-brand-gold">
                      <Check size={10} strokeWidth={4} />
                    </div>
                    <span className="font-bold leading-tight text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ── Payment Form ── */}
          <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm lg:p-10">
            <h2 className="mb-6 text-lg font-black tracking-tighter text-navy uppercase">
              Payment Details
            </h2>

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-600">
                {error}
              </div>
            ) : !order ? (
              <div className="flex h-48 items-center justify-center">
                <div className="size-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand-gold" />
              </div>
            ) : (
              <CheckoutForm
                planName={planName}
                amount={amount}
                order={order}
                isRazorpayReady={isRazorpayReady}
              />
            )}
          </div>
        </div>
      </Container>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50/50">
          <div className="size-8 animate-spin rounded-full border-2 border-gray-200 border-t-brand-gold" />
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
