import crypto from 'node:crypto';
import {
  signSandboxRazorpayPayment,
  verifySandboxRazorpaySignature,
} from './orderToken.ts';

export interface RazorpayOrderResult {
  mode: 'live_test' | 'sandbox';
  keyId: string | null;
  razorpayOrderId: string;
  amountPaise: number;
  currency: 'INR';
  sandboxChallengeSignature?: string;
}

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim()
  );
}

export async function createRazorpayOrder(
  orderCode: string,
  totalRupees: number
): Promise<RazorpayOrderResult> {
  const amountPaise = Math.round(totalRupees * 100);
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';

  if (keyId && keySecret) {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const response = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderCode,
        payment_capture: 1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Razorpay order creation failed:', response.status, errorText);
      throw new Error('Unable to initiate Razorpay payment order.');
    }

    const data = (await response.json()) as { id: string; amount: number };
    return {
      mode: 'live_test',
      keyId,
      razorpayOrderId: data.id,
      amountPaise: data.amount,
      currency: 'INR',
    };
  }

  // Test-mode sandbox fallback when RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET are not yet configured
  const razorpayOrderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
  return {
    mode: 'sandbox',
    keyId: null,
    razorpayOrderId,
    amountPaise,
    currency: 'INR',
  };
}

export function issueSandboxPaymentPayload(razorpayOrderId: string) {
  const razorpayPaymentId = `pay_test_${crypto.randomBytes(8).toString('hex')}`;
  const razorpaySignature = signSandboxRazorpayPayment(
    razorpayOrderId,
    razorpayPaymentId
  );
  return {
    razorpayPaymentId,
    razorpaySignature,
  };
}

export function verifyRazorpayPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (keySecret && !razorpayOrderId.startsWith('order_test_')) {
    const expected = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(razorpaySignature.trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }

  return verifySandboxRazorpaySignature(
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature
  );
}
