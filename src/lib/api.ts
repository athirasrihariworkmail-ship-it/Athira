import {
  HotelLocation,
  InvoiceData,
  MenuItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PublicConfig,
} from '../types/index.ts';

// Store session-scoped order receipt tokens strictly in memory (never localStorage)
const orderTokenStore: Record<string, string> = {};

export function rememberOrderToken(orderCode: string, token: string) {
  orderTokenStore[orderCode] = token;
}

export function getStoredOrderToken(orderCode: string): string | undefined {
  return orderTokenStore[orderCode];
}

async function apiFetch<T>(
  url: string,
  options: RequestInit = {},
  idToken?: string | null,
  orderCode?: string
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };

  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }
  if (orderCode && orderTokenStore[orderCode]) {
    headers['X-Order-Token'] = orderTokenStore[orderCode];
  }

  const res = await fetch(url, { ...options, headers });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.error || `Request failed (${res.status})`);
  }
  return json as T;
}

export async function fetchPublicConfig(): Promise<PublicConfig> {
  return apiFetch<PublicConfig>('/api/config/public');
}

export async function updateHotelLocation(
  payload: { addressText: string; landmark: string; lat: number; lng: number },
  idToken: string
): Promise<{ location: HotelLocation }> {
  return apiFetch<{ location: HotelLocation }>(
    '/api/config/location',
    {
      method: 'PUT',
      body: JSON.stringify(payload),
    },
    idToken
  );
}

export async function fetchMenu(params?: {
  category?: string;
  search?: string;
}): Promise<{ items: MenuItem[] }> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'All') {
    query.set('category', params.category);
  }
  if (params?.search?.trim()) {
    query.set('search', params.search.trim());
  }
  const qs = query.toString();
  return apiFetch<{ items: MenuItem[] }>(`/api/menu${qs ? `?${qs}` : ''}`);
}

export async function createOrder(
  payload: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    notes?: string;
    items: { menuItemId: number; quantity: number }[];
  },
  idToken?: string | null
): Promise<{ order: OrderRecord; accessToken: string }> {
  const res = await apiFetch<{ order: OrderRecord; accessToken: string }>(
    '/api/orders',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    },
    idToken
  );
  if (res.accessToken && res.order?.orderCode) {
    rememberOrderToken(res.order.orderCode, res.accessToken);
  }
  return res;
}

export async function fetchOrders(
  idToken: string
): Promise<{ orders: OrderRecord[]; isAdmin: boolean }> {
  return apiFetch<{ orders: OrderRecord[]; isAdmin: boolean }>(
    '/api/orders',
    {},
    idToken
  );
}

export async function fetchOrderById(
  idOrCode: string | number,
  idToken?: string | null,
  orderCode?: string
): Promise<{ order: OrderRecord }> {
  return apiFetch<{ order: OrderRecord }>(
    `/api/orders/${encodeURIComponent(String(idOrCode))}`,
    {},
    idToken,
    orderCode
  );
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
  idToken: string
): Promise<{ order: OrderRecord }> {
  return apiFetch<{ order: OrderRecord }>(
    `/api/orders/${orderId}/status`,
    {
      method: 'PUT',
      body: JSON.stringify({ status }),
    },
    idToken
  );
}

export async function createPaymentOrder(
  orderId: number,
  orderCode: string,
  idToken?: string | null
): Promise<{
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
}> {
  return apiFetch(
    '/api/payments/create',
    {
      method: 'POST',
      body: JSON.stringify({ orderId }),
    },
    idToken,
    orderCode
  );
}

export async function completeSandboxPayment(
  orderId: number,
  orderCode: string,
  razorpayOrderId: string,
  idToken?: string | null
): Promise<{ razorpayPaymentId: string; razorpaySignature: string }> {
  return apiFetch(
    '/api/payments/sandbox-complete',
    {
      method: 'POST',
      body: JSON.stringify({ orderId, razorpayOrderId }),
    },
    idToken,
    orderCode
  );
}

export async function verifyPayment(
  payload: {
    orderId: number;
    orderCode: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  },
  idToken?: string | null
): Promise<{ verified: boolean; order: OrderRecord }> {
  return apiFetch(
    '/api/payments/verify',
    {
      method: 'POST',
      body: JSON.stringify({
        orderId: payload.orderId,
        razorpayOrderId: payload.razorpayOrderId,
        razorpayPaymentId: payload.razorpayPaymentId,
        razorpaySignature: payload.razorpaySignature,
      }),
    },
    idToken,
    payload.orderCode
  );
}

export async function fetchInvoice(
  orderIdOrCode: string | number,
  orderCode: string,
  idToken?: string | null
): Promise<{ invoice: InvoiceData }> {
  return apiFetch<{ invoice: InvoiceData }>(
    `/api/invoices/${encodeURIComponent(String(orderIdOrCode))}`,
    {},
    idToken,
    orderCode
  );
}

export async function submitContactInquiry(payload: {
  name: string;
  email: string;
  phone: string;
  message: string;
}): Promise<{ message: string }> {
  return apiFetch<{ message: string }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
