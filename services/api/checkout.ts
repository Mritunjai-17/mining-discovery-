export interface CheckoutPayload {
  planName: string;
  amountInSubunits: number;
  billingCycle: string;
}

export interface RazorpayOrder {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyRazorpayPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export async function createCheckoutSession(
  payload: CheckoutPayload,
  signal?: AbortSignal,
): Promise<RazorpayOrder> {
  const res = await fetch('/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error ?? 'Failed to create Razorpay order');
  }

  return (await res.json()) as RazorpayOrder;
}

export async function verifyRazorpayPayment(
  payload: VerifyRazorpayPaymentPayload,
): Promise<void> {
  const res = await fetch('/api/checkout/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const data = (await res.json()) as { error?: string };
    throw new Error(data.error ?? 'Payment verification failed');
  }
}
