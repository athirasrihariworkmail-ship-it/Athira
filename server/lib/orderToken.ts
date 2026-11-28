import crypto from 'node:crypto';

const runtimeSecret =
  process.env.ORDER_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

export function signOrderAccessToken(orderCode: string): string {
  return crypto
    .createHmac('sha256', runtimeSecret)
    .update(`order-access:${orderCode}`)
    .digest('hex');
}

export function verifyOrderAccessToken(
  orderCode: string,
  candidateToken: string | undefined
): boolean {
  if (!candidateToken || typeof candidateToken !== 'string') return false;
  const expected = signOrderAccessToken(orderCode);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(candidateToken.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSandboxRazorpayPayment(
  razorpayOrderId: string,
  razorpayPaymentId: string
): string {
  return crypto
    .createHmac('sha256', runtimeSecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
}

export function verifySandboxRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): boolean {
  const expected = signSandboxRazorpayPayment(razorpayOrderId, razorpayPaymentId);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature.trim(), 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
