import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
} from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal.tsx';
import { RazorpayCheckoutModal } from '../components/RazorpayCheckoutModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useCart } from '../context/CartContext.tsx';
import {
  createOrder,
  createPaymentOrder,
  fetchInvoice,
  fetchOrders,
  updateOrderStatus,
} from '../lib/api.ts';
import {
  AppPage,
  InvoiceData,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
} from '../types/index.ts';

interface OrderPageProps {
  menuItems: MenuItem[];
  onNavigate: (page: AppPage) => void;
}

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function OrderPage({ menuItems, onNavigate }: OrderPageProps) {
  const { user, signInWithGoogle, getIdToken } = useAuth();
  const {
    items,
    subtotal,
    cgst,
    sgst,
    packagingFee,
    deliveryFee,
    grandTotal,
    updateQuantity,
    removeItem,
    addItem,
    clearCart,
    sessionOrders,
    recordSessionOrder,
  } = useCart();

  const [activeTab, setActiveTab] = useState<'checkout' | 'history'>('checkout');

  // Checkout form state
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('RAZORPAY');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Post-order confirmation & Razorpay modal state
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [pendingPaymentOrder, setPendingPaymentOrder] = useState<{
    orderId: number;
    orderCode: string;
    amountPaise: number;
    currency: 'INR';
    razorpayOrderId: string;
    keyId: string | null;
    mode: 'live_test' | 'sandbox';
    customer: { name: string; email: string; contact: string };
  } | null>(null);
  const [paymentIdToken, setPaymentIdToken] = useState<string | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);

  // Order history & Invoice modal
  const [accountOrders, setAccountOrders] = useState<OrderRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<InvoiceData | null>(null);
  const [invoiceLoadingId, setInvoiceLoadingId] = useState<number | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const loadAccountOrders = useCallback(async () => {
    if (!user) {
      setAccountOrders([]);
      return;
    }
    try {
      setHistoryLoading(true);
      setHistoryError(null);
      const token = await getIdToken();
      if (!token) return;
      const res = await fetchOrders(token);
      setAccountOrders(res.orders);
    } catch (err: any) {
      setHistoryError(err.message || 'Unable to fetch order history.');
    } finally {
      setHistoryLoading(false);
    }
  }, [user, getIdToken]);

  useEffect(() => {
    if (activeTab === 'history' && user) {
      loadAccountOrders();
    }
  }, [activeTab, user, loadAccountOrders]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setFormError('Your cart is empty. Please add items from the menu.');
      return;
    }

    setFormError(null);
    setPaymentNotice(null);
    setSubmitting(true);

    try {
      const token = await getIdToken();
      const { order } = await createOrder(
        {
          customerName,
          customerPhone,
          customerEmail,
          deliveryAddress,
          paymentMethod,
          notes: notes.trim() || undefined,
          items: items.map((entry) => ({
            menuItemId: entry.menuItem.id,
            quantity: entry.quantity,
          })),
        },
        token
      );

      recordSessionOrder(order);

      if (paymentMethod === 'COD') {
        setConfirmedOrder(order);
        clearCart();
        setSubmitting(false);
        return;
      }

      // Initiate Razorpay test-mode payment
      const { paymentOrder } = await createPaymentOrder(
        order.id,
        order.orderCode,
        token
      );
      setPaymentIdToken(token);
      setPendingPaymentOrder(paymentOrder);
    } catch (err: any) {
      setFormError(err.message || 'Unable to place your order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = (updatedOrder: OrderRecord) => {
    setPendingPaymentOrder(null);
    recordSessionOrder(updatedOrder);
    setConfirmedOrder(updatedOrder);
    clearCart();
    setPaymentNotice('Online payment verified and recorded successfully.');
  };

  const handlePaymentCancel = (reason?: string) => {
    setPendingPaymentOrder(null);
    setPaymentNotice(
      reason ||
        'Online payment was not completed. Your order is saved as Pending Payment — you may retry payment from Order History.'
    );
  };

  const handleRetryPayment = async (order: OrderRecord) => {
    try {
      setPaymentNotice(null);
      const token = await getIdToken();
      const { paymentOrder } = await createPaymentOrder(
        order.id,
        order.orderCode,
        token
      );
      setPaymentIdToken(token);
      setPendingPaymentOrder(paymentOrder);
    } catch (err: any) {
      setHistoryError(err.message || 'Unable to initiate payment.');
    }
  };

  const handleOpenInvoice = async (order: OrderRecord) => {
    try {
      setInvoiceLoadingId(order.id);
      const token = await getIdToken();
      const { invoice } = await fetchInvoice(order.id, order.orderCode, token);
      setActiveInvoice(invoice);
    } catch (err: any) {
      setFormError(err.message || 'Unable to load invoice.');
      setHistoryError(err.message || 'Unable to load invoice.');
    } finally {
      setInvoiceLoadingId(null);
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await updateOrderStatus(orderId, status, token);
      recordSessionOrder(res.order);
      setAccountOrders((prev) =>
        prev.map((o) => (o.id === orderId ? res.order : o))
      );
      if (confirmedOrder?.id === orderId) {
        setConfirmedOrder(res.order);
      }
    } catch (err: any) {
      setHistoryError(err.message || 'Unable to update order status.');
    }
  };

  // Merge account orders + session guest orders uniquely
  const combinedHistory: OrderRecord[] = [...accountOrders];
  for (const so of sessionOrders) {
    if (!combinedHistory.some((o) => o.id === so.id)) {
      combinedHistory.unshift(so);
    }
  }

  const quickAddDishes = menuItems
    .filter((m) => m.isAvailable)
    .slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#F4C6CF]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#964B5B]">
            Online Ordering &amp; Billing
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#49352F] tracking-tight">
            Your Order &amp; Invoices
          </h1>
        </div>

        <div className="inline-flex items-center p-1 bg-[#FBE5E8] border border-[#F4C6CF] rounded-full self-start">
          <button
            type="button"
            onClick={() => setActiveTab('checkout')}
            className={`px-4 py-2 min-h-[38px] rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'checkout'
                ? 'bg-white text-[#964B5B] shadow-xs'
                : 'text-[#49352F] hover:text-[#964B5B]'
            }`}
          >
            Cart &amp; Checkout
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 min-h-[38px] rounded-full text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'history'
                ? 'bg-white text-[#964B5B] shadow-xs'
                : 'text-[#49352F] hover:text-[#964B5B]'
            }`}
          >
            Order History ({combinedHistory.length})
          </button>
        </div>
      </div>

      {paymentNotice && (
        <div className="bg-[#FBE5E8] border border-[#C77989] rounded-2xl px-5 py-3.5 text-sm text-[#49352F]">
          {paymentNotice}
        </div>
      )}

      {activeTab === 'checkout' ? (
        confirmedOrder ? (
          /* Order Confirmation Card */
          <div className="bg-white border border-[#F4C6CF] rounded-3xl p-8 shadow-sm max-w-2xl mx-auto space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-[#FBE5E8] text-[#964B5B] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#964B5B]">
                  Order Confirmed
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#49352F]">
                  Thank you, {confirmedOrder.customerName}!
                </h2>
                <p className="text-sm text-[#765C54]">
                  Your order{' '}
                  <span className="font-mono font-semibold text-[#49352F]">
                    {confirmedOrder.orderCode}
                  </span>{' '}
                  has been saved and sent to our kitchen.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-[#FFF8ED] border border-[#F4C6CF]/80 text-xs">
              <div>
                <p className="text-[#765C54]">Order ID</p>
                <p className="font-mono font-semibold text-[#49352F] mt-0.5">
                  {confirmedOrder.orderCode}
                </p>
              </div>
              <div>
                <p className="text-[#765C54]">Invoice No</p>
                <p className="font-mono font-semibold text-[#49352F] mt-0.5">
                  {confirmedOrder.invoiceNumber}
                </p>
              </div>
              <div>
                <p className="text-[#765C54]">Payment</p>
                <p className="font-semibold text-[#964B5B] mt-0.5">
                  {confirmedOrder.paymentMethod} · {confirmedOrder.paymentStatus}
                </p>
              </div>
              <div>
                <p className="text-[#765C54]">Total Payable</p>
                <p className="font-semibold text-[#49352F] tabular-nums mt-0.5">
                  ₹{Number(confirmedOrder.totalAmount).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleOpenInvoice(confirmedOrder)}
                disabled={invoiceLoadingId === confirmedOrder.id}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-[#964B5B] text-white text-sm font-medium hover:bg-[#7D3C4A] transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>
                  {invoiceLoadingId === confirmedOrder.id
                    ? 'Preparing Invoice...'
                    : 'View & Download Invoice'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  setActiveTab('history');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full border border-[#F4C6CF] text-sm font-medium text-[#49352F] hover:bg-[#FBE5E8] transition-colors cursor-pointer"
              >
                <span>Track Order Status</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onNavigate('menu');
                }}
                className="text-sm font-medium text-[#964B5B] hover:underline px-2 cursor-pointer"
              >
                Order More Dishes
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          /* Empty Cart State with Quick-Add */
          <div className="bg-white border border-[#F4C6CF] rounded-3xl p-8 sm:p-12 text-center space-y-6">
            <div className="w-14 h-14 rounded-full bg-[#FBE5E8] text-[#964B5B] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2 max-w-md mx-auto">
              <h2 className="font-display text-2xl font-semibold text-[#49352F]">
                Your Order Bag is Empty
              </h2>
              <p className="text-sm text-[#765C54]">
                Explore our freshly prepared courses or quick-add a signature dish below to begin checkout.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('menu')}
                className="px-6 py-2.5 min-h-[44px] rounded-full bg-[#964B5B] text-white text-sm font-medium hover:bg-[#7D3C4A] transition-colors cursor-pointer"
              >
                Browse Full Menu
              </button>
            </div>

            {quickAddDishes.length > 0 && (
              <div className="pt-6 border-t border-[#F4C6CF]/70 text-left space-y-4">
                <p className="text-xs font-semibold text-[#964B5B] text-center">
                  Quick Add Popular Selections
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {quickAddDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="border border-[#F4C6CF] rounded-2xl p-4 bg-[#FFF8ED]/70 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-sm text-[#49352F] truncate">
                          {dish.name}
                        </p>
                        <p className="text-xs text-[#765C54] tabular-nums">
                          ₹{dish.price}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addItem(dish)}
                        className="px-3.5 py-2 min-h-[38px] rounded-full bg-[#964B5B] text-white text-xs font-medium hover:bg-[#7D3C4A] shrink-0 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Active Cart + Checkout Form Split */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Cart Items & Bill Breakdown */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#F4C6CF] rounded-2xl p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-[#49352F]">
                    Selected Items
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    className="text-xs font-medium text-[#964B5B] hover:underline cursor-pointer"
                  >
                    + Add More
                  </button>
                </div>

                <ul className="divide-y divide-[#F4C6CF]/60">
                  {items.map(({ menuItem, quantity }) => (
                    <li
                      key={menuItem.id}
                      className="py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-[#49352F] truncate">
                          {menuItem.name}
                        </p>
                        <p className="text-xs text-[#765C54] tabular-nums">
                          ₹{menuItem.price} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <div className="inline-flex items-center gap-1.5 bg-[#FBE5E8] border border-[#F4C6CF] rounded-full p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(menuItem.id, quantity - 1)
                            }
                            aria-label={`Decrease quantity of ${menuItem.name}`}
                            className="w-7 h-7 rounded-full bg-white text-[#49352F] flex items-center justify-center hover:bg-[#FFF8ED] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="min-w-[1.25rem] text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(menuItem.id, quantity + 1)
                            }
                            aria-label={`Increase quantity of ${menuItem.name}`}
                            className="w-7 h-7 rounded-full bg-[#964B5B] text-white flex items-center justify-center hover:bg-[#7D3C4A] cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="w-16 text-right text-sm font-semibold text-[#49352F] tabular-nums">
                          ₹{menuItem.price * quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeItem(menuItem.id)}
                          aria-label={`Remove ${menuItem.name}`}
                          className="p-1.5 text-[#765C54] hover:text-red-700 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Bill Breakdown */}
                <div className="pt-4 border-t border-[#F4C6CF] space-y-2 text-sm">
                  <div className="flex justify-between text-[#765C54]">
                    <span>Item Subtotal</span>
                    <span className="tabular-nums text-[#49352F] font-medium">
                      ₹{subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#765C54]">
                    <span>CGST (2.5%)</span>
                    <span className="tabular-nums">₹{cgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#765C54]">
                    <span>SGST (2.5%)</span>
                    <span className="tabular-nums">₹{sgst.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-[#765C54]">
                    <span>Eco Packaging Charge</span>
                    <span className="tabular-nums">
                      ₹{packagingFee.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#765C54]">
                    <span>Delivery Fee (Free above ₹500)</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0
                        ? 'FREE'
                        : `₹${deliveryFee.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-[#F4C6CF] flex justify-between text-lg font-semibold text-[#964B5B]">
                    <span>Total Bill Amount</span>
                    <span className="tabular-nums">
                      ₹{grandTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Customer Information & Payment Selection */}
            <form
              onSubmit={handlePlaceOrder}
              className="lg:col-span-7 bg-white border border-[#F4C6CF] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6"
            >
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-semibold text-[#49352F]">
                  Delivery &amp; Payment Details
                </h2>
                <p className="text-xs text-[#765C54]">
                  Complete your delivery details to generate your Order ID and official GST invoice.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-medium text-[#49352F] mb-1.5"
                  >
                    Customer Name *
                  </label>
                  <input
                    id="order-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F4C6CF] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-phone"
                    className="block text-xs font-medium text-[#49352F] mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F4C6CF] bg-[#FFFDF9] text-sm text-[#49352F] tabular-nums focus:outline-2 focus:outline-[#964B5B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-email"
                  className="block text-xs font-medium text-[#49352F] mb-1.5"
                >
                  Email Address *
                </label>
                <input
                  id="order-email"
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F4C6CF] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
                />
              </div>

              <div>
                <label
                  htmlFor="order-address"
                  className="block text-xs font-medium text-[#49352F] mb-1.5"
                >
                  Delivery Address *
                </label>
                <textarea
                  id="order-address"
                  required
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Door no, street name, landmark, city & pincode"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#F4C6CF] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
                />
              </div>

              <div>
                <label
                  htmlFor="order-notes"
                  className="block text-xs font-medium text-[#49352F] mb-1.5"
                >
                  Kitchen Notes (Optional)
                </label>
                <input
                  id="order-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Less spicy, extra chutney"
                  className="w-full px-3.5 py-2.5 min-h-[42px] rounded-xl border border-[#F4C6CF] bg-[#FFFDF9] text-sm text-[#49352F] focus:outline-2 focus:outline-[#964B5B]"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-[#49352F]">
                  Choose Payment Option
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('RAZORPAY')}
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'RAZORPAY'
                        ? 'bg-[#FBE5E8] border-[#964B5B]'
                        : 'bg-[#FFFDF9] border-[#F4C6CF] hover:bg-[#FFF8ED]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#49352F]">
                      <CreditCard
                        className="w-4 h-4 text-[#964B5B]"
                        aria-hidden="true"
                      />
                      <span>Online Payment (Razorpay)</span>
                    </div>
                    <p className="text-xs text-[#765C54] mt-1">
                      UPI, Cards &amp; Netbanking · Test Mode verified by backend
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
                      paymentMethod === 'COD'
                        ? 'bg-[#FBE5E8] border-[#964B5B]'
                        : 'bg-[#FFFDF9] border-[#F4C6CF] hover:bg-[#FFF8ED]'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-[#49352F]">
                      <Truck
                        className="w-4 h-4 text-[#964B5B]"
                        aria-hidden="true"
                      />
                      <span>Cash on Delivery</span>
                    </div>
                    <p className="text-xs text-[#765C54] mt-1">
                      Pay in cash or UPI upon doorstep delivery
                    </p>
                  </button>
                </div>
              </div>

              {formError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 min-h-[46px] rounded-full bg-[#964B5B] text-white text-sm font-semibold shadow-sm hover:bg-[#7D3C4A] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Placing Order...'
                  : paymentMethod === 'RAZORPAY'
                    ? `Proceed to Pay ₹${grandTotal.toFixed(2)}`
                    : `Confirm COD Order · ₹${grandTotal.toFixed(2)}`}
              </button>
            </form>
          </div>
        )
      ) : (
        /* Order History & Status Tab */
        <div className="space-y-6">
          {!user && (
            <div className="bg-[#FBE5E8]/60 border border-[#F4C6CF] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="font-semibold text-sm text-[#49352F]">
                  Sign in with Google to view all your saved orders across sessions
                </p>
                <p className="text-xs text-[#765C54]">
                  Orders placed during this session are listed below automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[40px] rounded-full bg-[#964B5B] text-white text-xs sm:text-sm font-medium hover:bg-[#7D3C4A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            </div>
          )}

          {historyError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-800">
              {historyError}
            </div>
          )}

          {historyLoading ? (
            <div className="bg-white border border-[#F4C6CF] rounded-2xl p-8 text-center text-sm text-[#765C54]">
              Loading your order history...
            </div>
          ) : combinedHistory.length === 0 ? (
            <div className="bg-white border border-[#F4C6CF] rounded-2xl p-10 text-center space-y-3">
              <Clock
                className="w-8 h-8 text-[#964B5B] mx-auto"
                aria-hidden="true"
              />
              <p className="font-display text-xl text-[#49352F]">
                No orders yet
              </p>
              <p className="text-sm text-[#765C54]">
                Place an order from our menu to track status and download GST invoices.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {combinedHistory.map((order) => (
                <article
                  key={order.id}
                  className="bg-white border border-[#F4C6CF] rounded-2xl p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F4C6CF]/60">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#765C54]">
                        <span className="font-mono font-semibold text-sm text-[#49352F]">
                          {order.orderCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {new Date(order.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#964B5B]">
                          {order.paymentMethod} ({order.paymentStatus})
                        </span>
                      </div>
                      <p className="text-xs text-[#765C54]">
                        {order.customerName} · {order.deliveryAddress}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-base font-semibold text-[#49352F] tabular-nums">
                        ₹{Number(order.totalAmount).toFixed(2)}
                      </span>
                      {order.paymentMethod === 'RAZORPAY' &&
                        order.paymentStatus !== 'PAID' && (
                          <button
                            type="button"
                            onClick={() => handleRetryPayment(order)}
                            className="px-4 py-2 min-h-[38px] rounded-full bg-[#964B5B] text-white text-xs font-medium hover:bg-[#7D3C4A] transition-colors cursor-pointer"
                          >
                            Pay Now
                          </button>
                        )}
                      <button
                        type="button"
                        onClick={() => handleOpenInvoice(order)}
                        disabled={invoiceLoadingId === order.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-full bg-[#FBE5E8] border border-[#F4C6CF] text-xs font-medium text-[#49352F] hover:bg-[#F4C6CF]/70 transition-colors cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#964B5B]" aria-hidden="true" />
                        <span>
                          {invoiceLoadingId === order.id
                            ? 'Loading...'
                            : 'Invoice / PDF'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#49352F]">
                      {order.items.map((line) => (
                        <span key={line.id}>
                          {line.quantity}× {line.itemName}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-[#765C54]">Status:</span>
                      {user ? (
                        <select
                          aria-label={`Order status for ${order.orderCode}`}
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleStatusChange(
                              order.id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="px-3 py-1.5 rounded-full border border-[#F4C6CF] bg-[#FFF8ED] text-xs font-medium text-[#49352F] focus:outline-2 focus:outline-[#964B5B] cursor-pointer"
                        >
                          {ORDER_STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs font-semibold text-[#964B5B]">
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {pendingPaymentOrder && (
        <RazorpayCheckoutModal
          paymentOrder={pendingPaymentOrder}
          idToken={paymentIdToken}
          onSuccess={handlePaymentSuccess}
          onCancel={handlePaymentCancel}
        />
      )}

      {activeInvoice && (
        <InvoiceModal
          invoice={activeInvoice}
          onClose={() => setActiveInvoice(null)}
        />
      )}
    </div>
  );
}
