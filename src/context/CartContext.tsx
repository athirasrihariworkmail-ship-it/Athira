import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { CartItem, MenuItem, OrderRecord } from '../types/index.ts';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  cgst: number;
  sgst: number;
  packagingFee: number;
  deliveryFee: number;
  grandTotal: number;
  addItem: (menuItem: MenuItem, qty?: number) => void;
  updateQuantity: (menuItemId: number, qty: number) => void;
  removeItem: (menuItemId: number) => void;
  clearCart: () => void;
  getItemQuantity: (menuItemId: number) => number;
  sessionOrders: OrderRecord[];
  recordSessionOrder: (order: OrderRecord) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [sessionOrders, setSessionOrders] = useState<OrderRecord[]>([]);

  const addItem = useCallback((menuItem: MenuItem, qty = 1) => {
    if (!menuItem.isAvailable) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.menuItem.id === menuItem.id);
      if (idx === -1) {
        return [...prev, { menuItem, quantity: qty }];
      }
      return prev.map((entry, index) =>
        index === idx
          ? { ...entry, quantity: Math.min(25, entry.quantity + qty) }
          : entry
      );
    });
  }, []);

  const updateQuantity = useCallback((menuItemId: number, qty: number) => {
    setItems((prev) => {
      if (qty <= 0) {
        return prev.filter((i) => i.menuItem.id !== menuItemId);
      }
      return prev.map((i) =>
        i.menuItem.id === menuItemId
          ? { ...i, quantity: Math.min(25, qty) }
          : i
      );
    });
  }, []);

  const removeItem = useCallback((menuItemId: number) => {
    setItems((prev) => prev.filter((i) => i.menuItem.id !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (menuItemId: number) => {
      const found = items.find((i) => i.menuItem.id === menuItemId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const recordSessionOrder = useCallback((order: OrderRecord) => {
    setSessionOrders((prev) => {
      const filtered = prev.filter((o) => o.id !== order.id);
      return [order, ...filtered];
    });
  }, []);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, entry) => sum + entry.menuItem.price * entry.quantity,
      0
    );
    const totalCount = items.reduce((sum, entry) => sum + entry.quantity, 0);
    if (subtotal === 0) {
      return {
        subtotal: 0,
        cgst: 0,
        sgst: 0,
        packagingFee: 0,
        deliveryFee: 0,
        grandTotal: 0,
        totalCount: 0,
      };
    }
    const cgst = Number((subtotal * 0.025).toFixed(2));
    const sgst = Number((subtotal * 0.025).toFixed(2));
    const packagingFee = 20;
    const deliveryFee = subtotal >= 500 ? 0 : 40;
    const grandTotal = Number(
      (subtotal + cgst + sgst + packagingFee + deliveryFee).toFixed(2)
    );
    return {
      subtotal,
      cgst,
      sgst,
      packagingFee,
      deliveryFee,
      grandTotal,
      totalCount,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        ...totals,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        getItemQuantity,
        sessionOrders,
        recordSessionOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
