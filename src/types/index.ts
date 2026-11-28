export type MenuCategory =
  | 'All'
  | 'Breakfast'
  | 'Lunch'
  | 'Dinner'
  | 'Snacks'
  | 'Beverages'
  | 'Desserts';

export interface MenuItem {
  id: number;
  name: string;
  slug: string;
  category: Exclude<MenuCategory, 'All'>;
  description: string;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  isVegetarian: boolean;
  prepTimeMinutes: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export type OrderStatus =
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentMethod = 'COD' | 'RAZORPAY';
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface OrderItemLine {
  id: number;
  orderId: number;
  menuItemId: number;
  itemName: string;
  unitPrice: string;
  quantity: number;
  lineTotal: string;
}

export interface OrderRecord {
  id: number;
  orderCode: string;
  invoiceNumber: string;
  userUid: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  subtotal: string;
  cgstAmount: string;
  sgstAmount: string;
  deliveryFee: string;
  packagingFee: string;
  totalAmount: string;
  notes: string | null;
  createdAt: string;
  items: OrderItemLine[];
}

export interface InvoiceData {
  invoiceNumber: string;
  orderId: number;
  orderCode: string;
  issuedAt: string;
  hotel: {
    name: string;
    phone: string;
    email: string;
    gstin: string;
    address: string;
  };
  customer: {
    name: string;
    phone: string;
    email: string;
    deliveryAddress: string;
  };
  items: {
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  breakdown: {
    subtotal: number;
    cgstRatePercent: number;
    cgstAmount: number;
    sgstRatePercent: number;
    sgstAmount: number;
    totalGstAmount: number;
    packagingFee: number;
    deliveryFee: number;
    totalPayable: number;
  };
  payment: {
    method: PaymentMethod;
    status: PaymentStatus;
    razorpayPaymentId: string | null;
  };
  orderStatus: OrderStatus;
}

export interface HotelLocation {
  id: number;
  settingKey: string;
  addressText: string;
  landmark: string;
  lat: number;
  lng: number;
  isConfigured: boolean;
}

export interface PublicConfig {
  razorpayMode: 'live_test' | 'sandbox';
  razorpayKeyId: string | null;
  company: {
    name: string;
    phone: string;
    email: string;
    gstin: string;
  };
  location: HotelLocation;
}

export type AppPage = 'home' | 'menu' | 'order' | 'about' | 'contact';
