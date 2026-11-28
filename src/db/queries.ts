import { desc, eq, inArray } from 'drizzle-orm';
import { db } from './index.ts';
import {
  contactSubmissions,
  hotelSettings,
  menuItems,
  orderItems,
  orders,
  users,
} from './schema.ts';

export const SEED_MENU_ITEMS = [
  // Breakfast
  {
    name: 'Ghee Roast Masala Dosa',
    slug: 'ghee-roast-masala-dosa',
    category: 'Breakfast',
    description:
      'Crisp fermented rice crepe brushed with clarified A2 butter, spiced potato masala, roasted coconut chutney, and drumstick sambar.',
    price: 185,
    imageUrl: '/src/assets/images/dish_breakfast_dosa_1795870785073.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 15,
  },
  {
    name: 'Mallige Idli & Medu Vada Trio',
    slug: 'mallige-idli-medu-vada-trio',
    category: 'Breakfast',
    description:
      'Steamed jasmine-soft rice cakes paired with crisp lentil fritters, ginger-tomato pachadi, and piping hot tiffin sambar.',
    price: 145,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 12,
  },
  {
    name: 'Appam with Coconut Stew',
    slug: 'appam-with-coconut-stew',
    category: 'Breakfast',
    description:
      'Lacy-edged fermented rice hoppers served with slow-simmered garden vegetables in fragrant cardamom coconut milk.',
    price: 210,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 18,
  },
  // Lunch
  {
    name: 'Saffron Hyderabadi Dum Biryani',
    slug: 'saffron-hyderabadi-dum-biryani',
    category: 'Lunch',
    description:
      'Long-grain aged basmati layered with Kashmiri saffron, caramelized shallots, mint, roasted cashews, and mirchi ka salan.',
    price: 360,
    imageUrl: '/src/assets/images/dish_lunch_biryani_1795870787453.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: false,
    prepTimeMinutes: 25,
  },
  {
    name: 'Athira Royal Heritage Thali',
    slug: 'athira-royal-heritage-thali',
    category: 'Lunch',
    description:
      'A curated seasonal midday platter with paneer makhani, coastal vegetable curry, jeera pulao, phulkas, raita, and saffron sweet.',
    price: 420,
    imageUrl: '/src/assets/images/hero_athira_feast_1795870786699.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 20,
  },
  {
    name: 'Malabar Paneer & Cashew Korma',
    slug: 'malabar-paneer-cashew-korma',
    category: 'Lunch',
    description:
      'Hand-pressed cottage cheese simmered in a velvety toasted cashew, fennel, and rosewater gravy served with flaky parotta.',
    price: 310,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 20,
  },
  // Dinner
  {
    name: 'Smoked Butter Paneer & Garlic Naan',
    slug: 'smoked-butter-paneer-garlic-naan',
    category: 'Dinner',
    description:
      'Char-grilled paneer cubes in heirloom tomato velvet sauce finished with kasuri methi, paired with two hearth-baked garlic naans.',
    price: 340,
    imageUrl: null,
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 22,
  },
  {
    name: 'Nizam Subz Dum Handi',
    slug: 'nizam-subz-dum-handi',
    category: 'Dinner',
    description:
      'Slow-cooked seasonal vegetables, lotus stem, and saffron rice sealed under pastry crust in a clay handi with burani raita.',
    price: 325,
    imageUrl: '/src/assets/images/dish_lunch_biryani_1795870787453.jpg',
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 25,
  },
  {
    name: 'Tellicherry Pepper Chicken Roast',
    slug: 'tellicherry-pepper-chicken-roast',
    category: 'Dinner',
    description:
      'Pan-roasted tender chicken glazed with freshly cracked Tellicherry black pepper, curry leaves, shallots, and warm Malabar ghee rice.',
    price: 390,
    imageUrl: null,
    isAvailable: false,
    isFeatured: false,
    isVegetarian: false,
    prepTimeMinutes: 25,
  },
  // Snacks
  {
    name: 'Artisanal Samosa & Paneer Cutlet Platter',
    slug: 'artisanal-samosa-paneer-cutlet-platter',
    category: 'Snacks',
    description:
      'Flaky spiced potato triangles and crisp herb-crusted cottage cheese cutlets with fresh garden mint and date-tamarind chutneys.',
    price: 175,
    imageUrl: '/src/assets/images/dish_snack_chaat_1795870787468.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 15,
  },
  {
    name: 'Crispy Lotus Stem Honey Chilli',
    slug: 'crispy-lotus-stem-honey-chilli',
    category: 'Snacks',
    description:
      'Thinly sliced lotus root tossed until crisp with toasted sesame seeds, wildflower honey, ginger juliennes, and spring scallions.',
    price: 230,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 14,
  },
  {
    name: 'Spiced Onion Pakora & Masala Chai Pairing',
    slug: 'spiced-onion-pakora-pairing',
    category: 'Snacks',
    description:
      'Lacy chickpea-battered red onion fritters seasoned with carom seeds and curry leaves, served crisp with raw mango chutney.',
    price: 140,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 12,
  },
  // Beverages
  {
    name: 'Rose Pistachio Royal Falooda',
    slug: 'rose-pistachio-royal-falooda',
    category: 'Beverages',
    description:
      'Chilled Damascus rose milk layered with soaked sweet basil seeds, vermicelli, house-churned kulfi, and crushed pistachios.',
    price: 165,
    imageUrl: '/src/assets/images/dish_snack_chaat_1795870787468.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 8,
  },
  {
    name: 'Brass Tumbler Filter Kaapi',
    slug: 'brass-tumbler-filter-kaapi',
    category: 'Beverages',
    description:
      'Single-estate Chikmagalur dark roast decoction whisked with caramelized farm milk and poured into a traditional brass davara.',
    price: 95,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 6,
  },
  {
    name: 'Cardamom Rosewater Masala Chai',
    slug: 'cardamom-rosewater-masala-chai',
    category: 'Beverages',
    description:
      'Assam CTC brewed slowly with crushed green cardamom pods, fresh ginger, cinnamon bark, and a delicate mist of rosewater.',
    price: 85,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 8,
  },
  // Desserts
  {
    name: 'Saffron & Rose Petal Rasmalai',
    slug: 'saffron-rose-petal-rasmalai',
    category: 'Desserts',
    description:
      'Cloud-soft cottage cheese medallions steeped in chilled Kashmiri saffron rabri, finished with green pistachios and dried rose petals.',
    price: 160,
    imageUrl: '/src/assets/images/dish_dessert_rasmalai_1795870786492.jpg',
    isAvailable: true,
    isFeatured: true,
    isVegetarian: true,
    prepTimeMinutes: 10,
  },
  {
    name: 'Warm Elaneer Coconut Payasam',
    slug: 'warm-elaneer-coconut-payasam',
    category: 'Desserts',
    description:
      'Silky tender coconut pudding lightly sweetened with palm jaggery, roasted cashews, and fragrant nutmeg.',
    price: 155,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 10,
  },
  {
    name: 'Pistachio Kulfi Terrine',
    slug: 'pistachio-kulfi-terrine',
    category: 'Desserts',
    description:
      'Slow-reduced milk gelato infused with roasted Iranian pistachios, green cardamom, and crisp spun sugar.',
    price: 145,
    imageUrl: null,
    isAvailable: true,
    isFeatured: false,
    isVegetarian: true,
    prepTimeMinutes: 8,
  },
];

let menuSeedPromise: Promise<void> | null = null;

async function ensureMenuSeeded() {
  if (menuSeedPromise) {
    return menuSeedPromise;
  }
  menuSeedPromise = (async () => {
    try {
      const existing = await db.select({ id: menuItems.id }).from(menuItems).limit(1);
      if (existing.length === 0) {
        await db.insert(menuItems).values(SEED_MENU_ITEMS).onConflictDoNothing();
      }
    } catch (err) {
      menuSeedPromise = null;
      throw err;
    }
  })();
  return menuSeedPromise;
}

export async function getOrCreateUser(uid: string, email: string, name?: string | null) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        name: name || null,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          ...(name ? { name } : {}),
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database error in getOrCreateUser:', error);
    throw new Error('Unable to synchronize user profile.', { cause: error });
  }
}

export async function getAllMenuItems() {
  try {
    await ensureMenuSeeded();
    return await db.select().from(menuItems).orderBy(menuItems.id);
  } catch (error) {
    console.error('Database error in getAllMenuItems:', error);
    throw new Error('Unable to load menu items right now.', { cause: error });
  }
}

export async function getMenuItemById(id: number) {
  try {
    await ensureMenuSeeded();
    const rows = await db.select().from(menuItems).where(eq(menuItems.id, id)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database error in getMenuItemById:', error);
    throw new Error('Unable to load menu item details.', { cause: error });
  }
}

export async function getMenuItemsByIds(ids: number[]) {
  try {
    await ensureMenuSeeded();
    if (ids.length === 0) return [];
    return await db.select().from(menuItems).where(inArray(menuItems.id, ids));
  } catch (error) {
    console.error('Database error in getMenuItemsByIds:', error);
    throw new Error('Unable to verify menu item pricing.', { cause: error });
  }
}

export interface CreateOrderInput {
  orderCode: string;
  invoiceNumber: string;
  userUid: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  paymentMethod: 'COD' | 'RAZORPAY';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED';
  orderStatus: 'CONFIRMED' | 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  subtotal: string;
  cgstAmount: string;
  sgstAmount: string;
  deliveryFee: string;
  packagingFee: string;
  totalAmount: string;
  notes?: string;
  items: {
    menuItemId: number;
    itemName: string;
    unitPrice: string;
    quantity: number;
    lineTotal: string;
  }[];
}

export async function createOrderWithItems(input: CreateOrderInput) {
  try {
    return await db.transaction(async (tx) => {
      const [insertedOrder] = await tx
        .insert(orders)
        .values({
          orderCode: input.orderCode,
          invoiceNumber: input.invoiceNumber,
          userUid: input.userUid,
          customerName: input.customerName,
          customerPhone: input.customerPhone,
          customerEmail: input.customerEmail,
          deliveryAddress: input.deliveryAddress,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentStatus,
          orderStatus: input.orderStatus,
          subtotal: input.subtotal,
          cgstAmount: input.cgstAmount,
          sgstAmount: input.sgstAmount,
          deliveryFee: input.deliveryFee,
          packagingFee: input.packagingFee,
          totalAmount: input.totalAmount,
          notes: input.notes ?? null,
        })
        .returning();

      const insertedItems = await tx
        .insert(orderItems)
        .values(
          input.items.map((item) => ({
            orderId: insertedOrder.id,
            menuItemId: item.menuItemId,
            itemName: item.itemName,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            lineTotal: item.lineTotal,
          }))
        )
        .returning();

      return { ...insertedOrder, items: insertedItems };
    });
  } catch (error) {
    console.error('Database error in createOrderWithItems:', error);
    throw new Error('Unable to create your order. Please try again.', { cause: error });
  }
}

export async function getOrderByIdOrCode(idOrCode: string) {
  try {
    const numericId = /^\d+$/.test(idOrCode) ? Number(idOrCode) : null;
    const orderRows =
      numericId !== null
        ? await db.select().from(orders).where(eq(orders.id, numericId)).limit(1)
        : await db.select().from(orders).where(eq(orders.orderCode, idOrCode)).limit(1);

    const order = orderRows[0];
    if (!order) return null;

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    return { ...order, items };
  } catch (error) {
    console.error('Database error in getOrderByIdOrCode:', error);
    throw new Error('Unable to retrieve order details.', { cause: error });
  }
}

export async function getOrdersForUser(userUid: string | null, isAdmin: boolean) {
  try {
    const orderRows = isAdmin
      ? await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(50)
      : userUid
        ? await db
            .select()
            .from(orders)
            .where(eq(orders.userUid, userUid))
            .orderBy(desc(orders.createdAt))
            .limit(50)
        : [];

    if (orderRows.length === 0) return [];

    const orderIds = orderRows.map((o) => o.id);
    const allItems = await db
      .select()
      .from(orderItems)
      .where(inArray(orderItems.orderId, orderIds));

    const itemsByOrderId: Record<number, typeof allItems> = {};
    for (const item of allItems) {
      if (!itemsByOrderId[item.orderId]) {
        itemsByOrderId[item.orderId] = [];
      }
      itemsByOrderId[item.orderId].push(item);
    }

    return orderRows.map((o) => ({
      ...o,
      items: itemsByOrderId[o.id] ?? [],
    }));
  } catch (error) {
    console.error('Database error in getOrdersForUser:', error);
    throw new Error('Unable to load order history.', { cause: error });
  }
}

export async function updateOrderStatusById(
  orderId: number,
  orderStatus: string
) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ orderStatus })
      .where(eq(orders.id, orderId))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database error in updateOrderStatusById:', error);
    throw new Error('Unable to update order status.', { cause: error });
  }
}

export async function attachRazorpayOrderId(orderId: number, razorpayOrderId: string) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ razorpayOrderId })
      .where(eq(orders.id, orderId))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database error in attachRazorpayOrderId:', error);
    throw new Error('Unable to initialize payment record.', { cause: error });
  }
}

export async function markOrderPaid(
  orderId: number,
  razorpayOrderId: string,
  razorpayPaymentId: string
) {
  try {
    const [updated] = await db
      .update(orders)
      .set({
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
        razorpayOrderId,
        razorpayPaymentId,
      })
      .where(eq(orders.id, orderId))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database error in markOrderPaid:', error);
    throw new Error('Unable to record verified payment.', { cause: error });
  }
}

export async function markOrderPaymentFailed(orderId: number) {
  try {
    const [updated] = await db
      .update(orders)
      .set({ paymentStatus: 'FAILED' })
      .where(eq(orders.id, orderId))
      .returning();
    return updated ?? null;
  } catch (error) {
    console.error('Database error in markOrderPaymentFailed:', error);
    throw new Error('Unable to update payment failure status.', { cause: error });
  }
}

export async function createContactSubmission(data: {
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  try {
    const [inserted] = await db
      .insert(contactSubmissions)
      .values(data)
      .returning();
    return inserted;
  } catch (error) {
    console.error('Database error in createContactSubmission:', error);
    throw new Error('Unable to save your message. Please try again.', { cause: error });
  }
}

export async function getHotelLocationSetting() {
  try {
    const rows = await db
      .select()
      .from(hotelSettings)
      .where(eq(hotelSettings.settingKey, 'primary_location'))
      .limit(1);

    if (rows[0]) return rows[0];

    return {
      id: 0,
      settingKey: 'primary_location',
      addressText: 'Address pending confirmation — configurable hospitality district pin',
      landmark: 'Athira Hotel Flagship Dining Room',
      lat: 13.0827,
      lng: 80.2707,
      isConfigured: false,
      updatedAt: new Date(),
    };
  } catch (error) {
    console.error('Database error in getHotelLocationSetting:', error);
    throw new Error('Unable to load hotel location configuration.', { cause: error });
  }
}

export async function upsertHotelLocationSetting(data: {
  addressText: string;
  landmark: string;
  lat: number;
  lng: number;
}) {
  try {
    const [result] = await db
      .insert(hotelSettings)
      .values({
        settingKey: 'primary_location',
        addressText: data.addressText,
        landmark: data.landmark,
        lat: data.lat,
        lng: data.lng,
        isConfigured: true,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: hotelSettings.settingKey,
        set: {
          addressText: data.addressText,
          landmark: data.landmark,
          lat: data.lat,
          lng: data.lng,
          isConfigured: true,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  } catch (error) {
    console.error('Database error in upsertHotelLocationSetting:', error);
    throw new Error('Unable to update hotel map location.', { cause: error });
  }
}
