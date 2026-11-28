import React, { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, X, XCircle } from 'lucide-react';
import { completeSandboxPayment, verifyPayment } from '../lib/api.ts';
import { OrderRecord } from '../types/index.ts';

interface RazorpayCheckoutModalProps {
  paymentOrder: {
    orderId: number;
    orderCode: string;
    amountPaise: number;
    currency: 'INR';
    razorpayOrderId: string;
    keyId: string | null;
    mode: 'live_test' | 'sandbox';
    customer: {
      name: string;
      email: string;
      contact: string;
    };
  };
  idToken?: string | null;
  onSuccess: (updatedOrder: OrderRecord) => void;
  onCancel: (reason?: string) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function RazorpayCheckoutModal({
  paymentOrder,
  idToken,
  onSuccess,
  onCancel,
}: RazorpayCheckoutModalProps) {
  const [processing, setProcessing] = useState(false);
  const [methodChoice, setMethodChoice] = useState<'UPI' | 'Card' | 'Netbanking'>('UPI');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (paymentOrder.mode !== 'live_test' || !paymentOrder.keyId) {
      return;
    }

    let cancelled = false;
    const launchRazorpay = () => {
      if (cancelled || !window.Razorpay) return;
      const rzp = new window.Razorpay({
        key: paymentOrder.keyId,
        amount: paymentOrder.amountPaise,
        currency: paymentOrder.currency,
        name: 'Athira Hotel',
        description: `Order ${paymentOrder.orderCode}`,
        order_id: paymentOrder.razorpayOrderId,
        prefill: {
          name: paymentOrder.customer.name,
          email: paymentOrder.customer.email,
          contact: paymentOrder.customer.contact,
        },
        theme: { color: '#964B5B' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setProcessing(true);
            const verified = await verifyPayment(
              {
                orderId: paymentOrder.orderId,
                orderCode: paymentOrder.orderCode,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              },
              idToken
            );
            onSuccess(verified.order);
          } catch (err: any) {
            setError(err.message || 'Payment verification failed.');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            if (!cancelled) onCancel('Payment window was closed before completion.');
          },
        },
      });
      rzp.open();
    };

    if (window.Razorpay) {
      launchRazorpay();
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = launchRazorpay;
    script.onerror = () => {
      setError('Unable to load Razorpay Checkout script.');
    };
    document.body.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, [paymentOrder, idToken, onSuccess, onCancel]);

  if (paymentOrder.mode === 'live_test' && paymentOrder.keyId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352F]/50 backdrop-blur-xs p-4">
        <div className="bg-white border border-[#F4C6CF] rounded-2xl p-6 max-w-sm w-full text-center space-y-3 shadow-lg">
          <ShieldCheck className="w-8 h-8 text-[#964B5B] mx-auto" />
          <h3 className="font-display text-lg font-semibold text-[#49352F]">
            {processing ? 'Verifying Payment...' : 'Opening Razorpay Test Gateway'}
          </h3>
          {error ? (
            <p className="text-sm text-red-700">{error}</p>
          ) : (
            <p className="text-xs text-[#765C54]">
              Please complete your test payment in the Razorpay window.
            </p>
          )}
          <button
            type="button"
            onClick={() => onCancel()}
            className="px-4 py-2 text-xs font-medium rounded-full border border-[#F4C6CF] text-[#49352F] hover:bg-[#FBE5E8] cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const handleSandboxPay = async () => {
    setError(null);
    setProcessing(true);
    try {
      const challenge = await completeSandboxPayment(
        paymentOrder.orderId,
        paymentOrder.orderCode,
        paymentOrder.razorpayOrderId,
        idToken
      );
      const verified = await verifyPayment(
        {
          orderId: paymentOrder.orderId,
          orderCode: paymentOrder.orderCode,
          razorpayOrderId: paymentOrder.razorpayOrderId,
          razorpayPaymentId: challenge.razorpayPaymentId,
          razorpaySignature: challenge.razorpaySignature,
        },
        idToken
      );
      onSuccess(verified.order);
    } catch (err: any) {
      setError(err.message || 'Verification failed.');
      setProcessing(false);
    }
  };

  const amountRupees = (paymentOrder.amountPaise / 100).toFixed(2);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#49352F]/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rzp-sandbox-title"
    >
      <div className="bg-white border border-[#F4C6CF] rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-[#964B5B] text-white px-6 py-5 flex items-start justify-between">
          <div>
            <p className="text-xs text-[#FBE5E8]">Razorpay Test Mode</p>
            <h3 id="rzp-sandbox-title" className="font-display text-xl font-semibold mt-0.5">
              Athira Hotel
            </h3>
            <p className="text-xs text-[#FBE5E8] mt-1 font-mono">
              {paymentOrder.orderCode}
            </p>
          </div>
          <div className="text-right">
            <button
              type="button"
              onClick={() => onCancel('Payment cancelled by user.')}
              aria-label="Close payment modal"
              className="text-white/80 hover:text-white mb-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-xl font-semibold tabular-nums">₹{amountRupees}</p>
          </div>
        </div>

        <div className="p-6 space-y-5 text-sm text-[#49352F]">
          <div className="bg-[#FFF8ED] border border-[#F4C6CF] rounded-xl p-3.5 text-xs text-[#765C54] flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-[#964B5B] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Test mode checkout. Your payment signature is cryptographically verified by the Athira Hotel backend before marking the order as paid.
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#765C54]">
              Select Test Instrument
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['UPI', 'Card', 'Netbanking'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setMethodChoice(opt)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    methodChoice === opt
                      ? 'bg-[#FBE5E8] border-[#964B5B] text-[#964B5B]'
                      : 'border-[#F4C6CF] text-[#49352F] hover:bg-[#FFF8ED]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#F4C6CF] p-3.5 text-xs space-y-1 bg-[#FFFDF9]">
            <div className="flex items-center gap-2 font-medium text-[#49352F]">
              <CreditCard className="w-4 h-4 text-[#964B5B]" aria-hidden="true" />
              <span>
                {methodChoice === 'UPI' && 'Test UPI ID: success@razorpay'}
                {methodChoice === 'Card' && 'Test Visa Card: •••• •••• •••• 1111'}
                {methodChoice === 'Netbanking' && 'Test Bank: Razorpay Sandbox Bank'}
              </span>
            </div>
            <p className="text-[#765C54]">
              Customer: {paymentOrder.customer.name} · {paymentOrder.customer.contact}
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              disabled={processing}
              onClick={handleSandboxPay}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full bg-[#964B5B] text-white text-sm font-medium hover:bg-[#7D3C4A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{processing ? 'Verifying...' : `Pay ₹${amountRupees}`}</span>
            </button>
            <button
              type="button"
              disabled={processing}
              onClick={() => onCancel('Payment was declined in test simulation.')}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-full border border-[#F4C6CF] text-[#765C54] text-sm font-medium hover:bg-[#FBE5E8]/60 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" aria-hidden="true" />
              <span>Simulate Failure</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
