import express from 'express';
import { execute, queryAll, queryGet, runTransaction } from '../db/database.js';
import { computeTier, getActorScope, requireAuth } from '../middleware/auth.js';
import { generateOrderNumber } from '../utils/crypto.js';

const router = express.Router();

function hydrateOrder(order) {
  if (!order) return null;
  const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  return {
    ...order,
    shippingAddress: JSON.parse(order.shipping_address_json || '{}'),
    items
  };
}

router.get('/', requireAuth, (req, res) => {
  const orders = queryAll('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC', [
    req.user.id
  ]).map(hydrateOrder);
  res.json({ orders });
});

router.get('/track', (req, res) => {
  const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();

  if (!orderNumber) {
    return res.status(400).json({ error: 'Order number is required.' });
  }

  const order = email
    ? queryGet('SELECT * FROM orders WHERE UPPER(order_number) = ? AND LOWER(email) = ?', [orderNumber, email])
    : queryGet('SELECT * FROM orders WHERE UPPER(order_number) = ?', [orderNumber]);

  if (!order) {
    return res.status(404).json({ error: 'No matching order found. Check the order number and email.' });
  }

  res.json({ order: hydrateOrder(order) });
});

router.post('/', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) {
    return res.status(400).json({ error: 'Session missing. Please refresh or sign in.' });
  }

  const { shippingAddress, paymentMethod = 'UPI', couponCode = '', deliverySpeed = 'standard' } = req.body || {};

  if (
    !shippingAddress ||
    !shippingAddress.recipientName ||
    !shippingAddress.phone ||
    !shippingAddress.line1 ||
    !shippingAddress.city ||
    !shippingAddress.state ||
    !shippingAddress.pincode
  ) {
    return res.status(400).json({ error: 'Complete shipping address details are required.' });
  }

  const contactEmail = req.user?.email || String(shippingAddress.email || '').trim().toLowerCase();
  if (!contactEmail) {
    return res.status(400).json({ error: 'Contact email is required for order confirmation.' });
  }

  const createdOrder = runTransaction(() => {
    const cartRows = queryAll(
      `SELECT c.*, p.name, p.price, p.stock, p.images_json, b.name AS brand_name
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       JOIN brands b ON b.id = p.brand_id
       WHERE c.${scope.column} = ?`,
      [scope.value]
    );

    if (!cartRows.length) {
      const err = new Error('Your shopping bag is empty.');
      err.status = 400;
      throw err;
    }

    for (const row of cartRows) {
      if (row.stock < row.quantity) {
        const err = new Error(`Insufficient stock for ${row.name}. Only ${row.stock} left.`);
        err.status = 400;
        throw err;
      }
    }

    const subtotal = cartRows.reduce((sum, r) => sum + r.price * r.quantity, 0);

    let discountAmount = 0;
    let appliedCoupon = '';
    if (couponCode && String(couponCode).trim()) {
      const normalized = String(couponCode).trim().toUpperCase();
      const coupon = queryGet('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1', [normalized]);
      if (coupon && subtotal >= coupon.min_order) {
        appliedCoupon = coupon.code;
        if (coupon.discount_type === 'percent') {
          discountAmount = Math.round((subtotal * coupon.discount_value) / 100);
          if (coupon.max_discount > 0) discountAmount = Math.min(discountAmount, coupon.max_discount);
        } else {
          discountAmount = Math.min(subtotal, coupon.discount_value);
        }
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const expressFee = deliverySpeed === 'express' ? 249 : 0;
    const baseShipping = discountedSubtotal >= 2499 ? 0 : 149;
    const shippingFee = baseShipping + expressFee;
    const taxAmount = Math.round(discountedSubtotal * 0.05);
    const totalAmount = discountedSubtotal + shippingFee + taxAmount;
    const orderNumber = generateOrderNumber();

    const orderInsert = execute(
      `INSERT INTO orders (
        order_number, user_id, email, shipping_address_json, payment_method,
        subtotal, discount_amount, coupon_code, shipping_fee, tax_amount, total_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
      [
        orderNumber,
        req.user?.id || null,
        contactEmail,
        JSON.stringify(shippingAddress),
        String(paymentMethod),
        subtotal,
        discountAmount,
        appliedCoupon,
        shippingFee,
        taxAmount,
        totalAmount
      ]
    );

    const orderId = Number(orderInsert.lastInsertRowid);

    for (const row of cartRows) {
      const firstImage = JSON.parse(row.images_json || '[]')[0] || '';
      execute(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_image, brand_name, selected_size, selected_color, unit_price, quantity
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          row.product_id,
          row.name,
          firstImage,
          row.brand_name,
          row.selected_size,
          row.selected_color,
          row.price,
          row.quantity
        ]
      );
      execute('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?', [row.quantity, row.product_id]);
    }

    execute(`DELETE FROM cart_items WHERE ${scope.column} = ?`, [scope.value]);

    if (req.user) {
      const earnedPoints = Math.max(50, Math.round(totalAmount / 40));
      const newPoints = req.user.loyalty_points + earnedPoints;
      const newTier = computeTier(newPoints);
      execute('UPDATE users SET loyalty_points = ?, tier = ? WHERE id = ?', [newPoints, newTier, req.user.id]);
    }

    return queryGet('SELECT * FROM orders WHERE id = ?', [orderId]);
  });

  res.status(201).json({ order: hydrateOrder(createdOrder) });
});

router.patch('/:orderNumber/cancel', requireAuth, (req, res) => {
  const order = queryGet('SELECT * FROM orders WHERE order_number = ? AND user_id = ?', [
    req.params.orderNumber,
    req.user.id
  ]);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  if (['Delivered', 'Cancelled'].includes(order.status)) {
    return res.status(400).json({ error: `Cannot cancel an order already marked ${order.status}.` });
  }

  execute("UPDATE orders SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?", [order.id]);
  const updated = queryGet('SELECT * FROM orders WHERE id = ?', [order.id]);
  res.json({ order: hydrateOrder(updated) });
});

export default router;
