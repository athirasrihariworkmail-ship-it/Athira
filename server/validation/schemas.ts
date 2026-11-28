import { z } from 'zod';

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name is too long.'),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{10,16}$/, 'Please enter a valid 10 to 15 digit phone number.'),
  customerEmail: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(120),
  deliveryAddress: z
    .string()
    .trim()
    .min(8, 'Please enter a complete delivery address.')
    .max(400),
  paymentMethod: z.enum(['COD', 'RAZORPAY']),
  notes: z.string().trim().max(300).optional(),
  items: z
    .array(
      z.object({
        menuItemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1, 'Your cart must contain at least one item.'),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'CONFIRMED',
    'PREPARING',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
  ]),
});

export const createPaymentSchema = z.object({
  orderId: z.number().int().positive(),
});

export const verifyPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpayOrderId: z.string().trim().min(5),
  razorpayPaymentId: z.string().trim().min(5),
  razorpaySignature: z.string().trim().min(16),
});

export const simulateSandboxPaymentSchema = z.object({
  orderId: z.number().int().positive(),
  razorpayOrderId: z.string().trim().startsWith('order_test_'),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  email: z.string().trim().email('Please enter a valid email address.').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s-]{10,16}$/, 'Please enter a valid phone number.'),
  message: z
    .string()
    .trim()
    .min(5, 'Please write a brief message (at least 5 characters).')
    .max(1500),
});

export const locationConfigSchema = z.object({
  addressText: z.string().trim().min(5).max(300),
  landmark: z.string().trim().min(2).max(120),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});
