import crypto from 'node:crypto';
import { Request, Router } from 'express';
import {
  attachRazorpayOrderId,
  createContactSubmission,
  createOrderWithItems,
  getAllMenuItems,
  getHotelLocationSetting,
  getMenuItemById,
  getMenuItemsByIds,
  getOrderByIdOrCode,
  getOrdersForUser,
  markOrderPaid,
  markOrderPaymentFailed,
  updateOrderStatusById,
  upsertHotelLocationSetting,
} from '../../src/db/queries.ts';
import {
  signOrderAccessToken,
  verifyOrderAccessToken,
} from '../lib/orderToken.ts';
import {
  createRazorpayOrder,
  isRazorpayConfigured,
  issueSandboxPaymentPayload,
  verifyRazorpayPaymentSignature,
} from '../lib/razorpay.ts';
import {
  AuthRequest,
  isAdminUser,
  optionalAuth,
  requireAuth,
} from '../middleware/auth.ts';
import {
  contactFormSchema,
  createOrderSchema,
  createPaymentSchema,
  locationConfigSchema,
  simulateSandboxPaymentSchema,
  updateOrderStatusSchema,
  verifyPaymentSchema,
} from '../validation/schemas.ts';

export const apiRouter = Router();

const COMPANY_INFO = {
  name: 'Athira Hotel',
  phone: '7200510494',
  email: 'athira77@gmail.com',
  gstin: '33ATHIR2026H1Z5',
};

function canAccessOrder(
  req: AuthRequest,
  order: { orderCode: string; userUid: string | null }
): boolean {
  if (req.user) {
    if (isAdminUser(req.user)) return true;
    if (order.userUid && order.userUid === req.user.uid) return true;
  }
  const headerToken =
    typeof req.headers['x-order-token'] === 'string'
      ? req.headers['x-order-token']
      : undefined;
  const queryToken =
    typeof req.query.token === 'string' ? req.query.token : undefined;
  return verifyOrderAccessToken(order.orderCode, headerToken || queryToken);
}

function generateUniqueOrderCodes() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return {
    orderCode: `ATH-${year}-${suffix}`,
    invoiceNumber: `INV-ATH-${year}-${suffix}`,
  };
}

// Public Config (non-secret flags + configurable hotel map location)
apiRouter.get('/config/public', async (_req, res) => {
  try {
    const location = await getHotelLocationSetting();
    return res.json({
      razorpayMode: isRazorpayConfigured() ? 'live_test' : 'sandbox',
      razorpayKeyId: process.env.RAZORPAY_KEY_ID?.trim() || null,
      company: COMPANY_INFO,
      location,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to load configuration.' });
  }
});

// Configurable hotel map location update (authenticated)
apiRouter.put('/config/location', requireAuth, async (req: AuthRequest, res) => {
  const parsed = locationConfigSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid location details.',
    });
  }
  try {
    const updated = await upsertHotelLocationSetting(parsed.data);
    return res.json({ location: updated });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to save location.' });
  }
});

// GET /api/menu - Fetch all menu items (with optional category & search filter)
apiRouter.get('/menu', async (req, res) => {
  try {
    const all = await getAllMenuItems();
    const category =
      typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim().toLowerCase()
        : '';

    const filtered = all.filter((item) => {
      const matchesCategory =
        !category ||
        category.toLowerCase() === 'all' ||
        item.category.toLowerCase() === category.toLowerCase();
      const matchesSearch =
        !search ||
        item.name.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });

    return res.json({ items: filtered });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch menu.' });
  }
});

// GET /api/menu/:id - Fetch a specific food item
apiRouter.get('/menu/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid menu item ID.' });
  }
  try {
    const item = await getMenuItemById(id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found.' });
    }
    return res.json({ item });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch menu item.' });
  }
});

// POST /api/orders - Create a new order
apiRouter.post('/orders', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = createOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid order submission.',
      issues: parsed.error.issues,
    });
  }

  const data = parsed.data;
  try {
    // Consolidate duplicate menuItemId lines safely
    const qtyById: Record<number, number> = {};
    for (const line of data.items) {
      qtyById[line.menuItemId] = (qtyById[line.menuItemId] || 0) + line.quantity;
    }
    const itemIds = Object.keys(qtyById).map(Number);
    const dbItems = await getMenuItemsByIds(itemIds);

    if (dbItems.length !== itemIds.length) {
      return res.status(400).json({
        error: 'One or more selected menu items could not be found.',
      });
    }

    const dbById: Record<number, (typeof dbItems)[number]> = {};
    for (const item of dbItems) {
      if (!item.isAvailable) {
        return res.status(400).json({
          error: `"${item.name}" is currently unavailable. Please remove it from your cart.`,
        });
      }
      dbById[item.id] = item;
    }

    let subtotalNum = 0;
    const orderLines = itemIds.map((id) => {
      const dbItem = dbById[id];
      const quantity = qtyById[id];
      const lineTotal = dbItem.price * quantity;
      subtotalNum += lineTotal;
      return {
        menuItemId: dbItem.id,
        itemName: dbItem.name,
        unitPrice: dbItem.price.toFixed(2),
        quantity,
        lineTotal: lineTotal.toFixed(2),
      };
    });

    // Authoritative server-side tax & fee math: 2.5% CGST + 2.5% SGST = 5% GST
    const cgstNum = Number((subtotalNum * 0.025).toFixed(2));
    const sgstNum = Number((subtotalNum * 0.025).toFixed(2));
    const packagingNum = 20;
    const deliveryNum = subtotalNum >= 500 ? 0 : 40;
    const totalNum = Number(
      (subtotalNum + cgstNum + sgstNum + packagingNum + deliveryNum).toFixed(2)
    );

    const { orderCode, invoiceNumber } = generateUniqueOrderCodes();

    const created = await createOrderWithItems({
      orderCode,
      invoiceNumber,
      userUid: req.user?.uid ?? null,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail,
      deliveryAddress: data.deliveryAddress,
      paymentMethod: data.paymentMethod,
      paymentStatus: 'PENDING',
      orderStatus: data.paymentMethod === 'COD' ? 'CONFIRMED' : 'CONFIRMED',
      subtotal: subtotalNum.toFixed(2),
      cgstAmount: cgstNum.toFixed(2),
      sgstAmount: sgstNum.toFixed(2),
      deliveryFee: deliveryNum.toFixed(2),
      packagingFee: packagingNum.toFixed(2),
      totalAmount: totalNum.toFixed(2),
      notes: data.notes,
      items: orderLines,
    });

    const accessToken = signOrderAccessToken(created.orderCode);
    return res.status(201).json({
      order: created,
      accessToken,
    });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to place order.' });
  }
});

// GET /api/orders - Fetch authenticated user's orders (or all for admin)
apiRouter.get('/orders', requireAuth, async (req: AuthRequest, res) => {
  try {
    const admin = isAdminUser(req.user);
    const list = await getOrdersForUser(req.user?.uid ?? null, admin);
    return res.json({ orders: list, isAdmin: admin });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to load orders.' });
  }
});

// GET /api/orders/:id - Fetch specific order details (auth or signed order token)
apiRouter.get('/orders/:id', optionalAuth, async (req: AuthRequest, res) => {
  const param = String(req.params.id || '').trim();
  if (!param) {
    return res.status(400).json({ error: 'Order ID is required.' });
  }
  try {
    const order = await getOrderByIdOrCode(param);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!canAccessOrder(req, order)) {
      return res.status(403).json({ error: 'Not authorized to view this order.' });
    }
    return res.json({ order });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to fetch order.' });
  }
});

// PUT /api/orders/:id/status - Update order status (authenticated owner/admin)
apiRouter.put('/orders/:id/status', requireAuth, async (req: AuthRequest, res) => {
  const param = String(req.params.id || '').trim();
  const parsed = updateOrderStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid status value.',
    });
  }
  try {
    const existing = await getOrderByIdOrCode(param);
    if (!existing) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    const admin = isAdminUser(req.user);
    const isOwner = Boolean(existing.userUid && existing.userUid === req.user?.uid);
    if (!admin && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to update this order.' });
    }
    const updated = await updateOrderStatusById(existing.id, parsed.data.status);
    return res.json({ order: { ...existing, ...updated } });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to update status.' });
  }
});

// POST /api/payments/create - Initiate Razorpay online payment (test mode)
apiRouter.post('/payments/create', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = createPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Valid orderId is required.' });
  }
  try {
    const order = await getOrderByIdOrCode(String(parsed.data.orderId));
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!canAccessOrder(req, order)) {
      return res.status(403).json({ error: 'Not authorized for this order.' });
    }
    if (order.paymentStatus === 'PAID') {
      return res.status(400).json({ error: 'This order has already been paid.' });
    }

    const rzpOrder = await createRazorpayOrder(
      order.orderCode,
      Number(order.totalAmount)
    );
    await attachRazorpayOrderId(order.id, rzpOrder.razorpayOrderId);

    return res.json({
      paymentOrder: {
        orderId: order.id,
        orderCode: order.orderCode,
        amountPaise: rzpOrder.amountPaise,
        currency: rzpOrder.currency,
        razorpayOrderId: rzpOrder.razorpayOrderId,
        keyId: rzpOrder.keyId,
        mode: rzpOrder.mode,
        customer: {
          name: order.customerName,
          email: order.customerEmail,
          contact: order.customerPhone,
        },
      },
    });
  } catch (error: any) {
    return res.status(500).json({
      error: error.message || 'Unable to initiate online payment.',
    });
  }
});

// POST /api/payments/sandbox-complete - Generates server-signed test payment credentials in sandbox mode only
apiRouter.post('/payments/sandbox-complete', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = simulateSandboxPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid sandbox payment request.' });
  }
  try {
    const order = await getOrderByIdOrCode(String(parsed.data.orderId));
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!canAccessOrder(req, order)) {
      return res.status(403).json({ error: 'Not authorized for this order.' });
    }
    if (order.razorpayOrderId !== parsed.data.razorpayOrderId) {
      return res.status(400).json({ error: 'Razorpay order mismatch.' });
    }
    const payload = issueSandboxPaymentPayload(parsed.data.razorpayOrderId);
    return res.json(payload);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Sandbox payment failed.' });
  }
});

// POST /api/payments/verify - Verify payment signature on backend before marking PAID
apiRouter.post('/payments/verify', optionalAuth, async (req: AuthRequest, res) => {
  const parsed = verifyPaymentSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid payment verification payload.',
    });
  }

  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;
  try {
    const order = await getOrderByIdOrCode(String(orderId));
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }
    if (!canAccessOrder(req, order)) {
      return res.status(403).json({ error: 'Not authorized to verify this payment.' });
    }
    if (order.razorpayOrderId !== razorpayOrderId) {
      await markOrderPaymentFailed(order.id);
      return res.status(400).json({ error: 'Order reference mismatch during verification.' });
    }

    const isValid = verifyRazorpayPaymentSignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    );

    if (!isValid) {
      await markOrderPaymentFailed(order.id);
      return res.status(400).json({
        error: 'Payment signature verification failed. Order remains unpaid.',
      });
    }

    const updated = await markOrderPaid(
      order.id,
      razorpayOrderId,
      razorpayPaymentId
    );

    return res.json({
      verified: true,
      order: { ...order, ...updated },
    });
  } catch (error: any) {
    return res.status(500).json({
      error: error.message || 'Payment verification encountered an error.',
    });
  }
});

// GET /api/invoices/:order_id - Generate or retrieve structured GST invoice
apiRouter.get('/invoices/:order_id', optionalAuth, async (req: AuthRequest, res) => {
  const param = String(req.params.order_id || '').trim();
  if (!param) {
    return res.status(400).json({ error: 'Order ID is required.' });
  }
  try {
    const order = await getOrderByIdOrCode(param);
    if (!order) {
      return res.status(404).json({ error: 'Invoice not found for this order.' });
    }
    if (!canAccessOrder(req, order)) {
      return res.status(403).json({ error: 'Not authorized to view this invoice.' });
    }

    const location = await getHotelLocationSetting();

    const invoice = {
      invoiceNumber: order.invoiceNumber,
      orderId: order.id,
      orderCode: order.orderCode,
      issuedAt: order.createdAt,
      hotel: {
        name: COMPANY_INFO.name,
        phone: COMPANY_INFO.phone,
        email: COMPANY_INFO.email,
        gstin: COMPANY_INFO.gstin,
        address: location.isConfigured
          ? location.addressText
          : 'Athira Hotel Culinary House (Address configurable)',
      },
      customer: {
        name: order.customerName,
        phone: order.customerPhone,
        email: order.customerEmail,
        deliveryAddress: order.deliveryAddress,
      },
      items: order.items.map((item) => ({
        name: item.itemName,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
      })),
      breakdown: {
        subtotal: Number(order.subtotal),
        cgstRatePercent: 2.5,
        cgstAmount: Number(order.cgstAmount),
        sgstRatePercent: 2.5,
        sgstAmount: Number(order.sgstAmount),
        totalGstAmount: Number(
          (Number(order.cgstAmount) + Number(order.sgstAmount)).toFixed(2)
        ),
        packagingFee: Number(order.packagingFee),
        deliveryFee: Number(order.deliveryFee),
        totalPayable: Number(order.totalAmount),
      },
      payment: {
        method: order.paymentMethod,
        status: order.paymentStatus,
        razorpayPaymentId: order.razorpayPaymentId,
      },
      orderStatus: order.orderStatus,
    };

    return res.json({ invoice });
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to generate invoice.' });
  }
});

// POST /api/contact - Save contact form submissions to Cloud SQL
apiRouter.post('/contact', async (req: Request, res) => {
  const parsed = contactFormSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your contact details.',
    });
  }
  try {
    const saved = await createContactSubmission(parsed.data);
    return res.status(201).json({
      submission: saved,
      message: 'Thank you for reaching out to Athira Hotel. We will respond shortly.',
    });
  } catch (error: any) {
    return res.status(500).json({
      error: error.message || 'Unable to submit contact inquiry.',
    });
  }
});
