import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
}

function getRazorpayCredentials() {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error('Razorpay keys are not configured');
  }

  return { keyId, keySecret };
}

function createReceipt() {
  return `md_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function POST(req: NextRequest) {
  try {
    const { planName, amountInSubunits, billingCycle } = (await req.json()) as {
      planName: string;
      amountInSubunits: number;
      billingCycle: string;
    };

    if (!planName || !Number.isInteger(amountInSubunits) || amountInSubunits <= 0) {
      return NextResponse.json({ error: 'Invalid checkout payload' }, { status: 400 });
    }

    const { keyId, keySecret } = getRazorpayCredentials();
    const currency = process.env.NEXT_PUBLIC_RAZORPAY_CURRENCY ?? 'USD';
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

    const razorpayRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountInSubunits,
        currency,
        receipt: createReceipt(),
        notes: { planName, billingCycle },
      }),
    });

    const data = (await razorpayRes.json()) as RazorpayOrderResponse & {
      error?: { description?: string };
    };

    if (!razorpayRes.ok) {
      return NextResponse.json(
        { error: data.error?.description ?? 'Razorpay order creation failed' },
        { status: razorpayRes.status },
      );
    }

    return NextResponse.json({
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
