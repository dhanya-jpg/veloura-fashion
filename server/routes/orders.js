import express from 'express';
import { execute, queryAll, queryGet, runTransaction } from '../db/database.js';
import { computeTier, getActorScope, requireAuth } from '../middleware/auth.js';
import { generateOrderNumber } from '../utils/crypto.js';
import { calculateCartAmounts, verifyGatewaySignature } from './payments.js';
import { syncFirestoreDoc } from '../services/firebase.js';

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

  const {
    shippingAddress,
    paymentMethod = 'UPI',
    couponCode = '',
    deliverySpeed = 'standard',
    paymentVerification = null
  } = req.body || {};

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

  const isCod = String(paymentMethod).toLowerCase().includes('cash');
  let paymentStatus = isCod ? 'COD Pending' : 'Paid';
  let paymentGateway = isCod ? 'cod' : 'razorpay';
  let paymentId = '';
  let gatewayOrderId = '';

  if (!isCod && paymentVerification) {
    const valid = verifyGatewaySignature({
      gatewayOrderId: paymentVerification.gatewayOrderId,
      paymentId: paymentVerification.paymentId,
      signature: paymentVerification.signature,
      mode: paymentVerification.mode
    });
    if (!valid) {
      return res.status(400).json({ error: 'Payment signature verification failed. Please retry checkout.' });
    }
    paymentId = String(paymentVerification.paymentId || '');
    gatewayOrderId = String(paymentVerification.gatewayOrderId || '');
    paymentGateway = paymentVerification.mode || 'razorpay';
    paymentStatus = 'Paid';
  }

  const createdOrder = runTransaction(() => {
    const amounts = calculateCartAmounts(scope, couponCode, deliverySpeed);
    const orderNumber = generateOrderNumber();

    const orderInsert = execute(
      `INSERT INTO orders (
        order_number, user_id, email, shipping_address_json, payment_method,
        payment_status, payment_gateway, payment_id, gateway_order_id,
        subtotal, discount_amount, coupon_code, shipping_fee, tax_amount, total_amount, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Confirmed')`,
      [
        orderNumber,
        req.user?.id || null,
        contactEmail,
        JSON.stringify(shippingAddress),
        String(paymentMethod),
        paymentStatus,
        paymentGateway,
        paymentId,
        gatewayOrderId,
        amounts.subtotal,
        amounts.discountAmount,
        amounts.appliedCoupon,
        amounts.shippingFee,
        amounts.taxAmount,
        amounts.totalAmount
      ]
    );

    const orderId = Number(orderInsert.lastInsertRowid);

    for (const row of amounts.cartRows) {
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
      const earnedPoints = Math.max(50, Math.round(amounts.totalAmount / 40));
      const newPoints = req.user.loyalty_points + earnedPoints;
      const newTier = computeTier(newPoints);
      execute('UPDATE users SET loyalty_points = ?, tier = ? WHERE id = ?', [newPoints, newTier, req.user.id]);
    }

    return queryGet('SELECT * FROM orders WHERE id = ?', [orderId]);
  });

  const hydrated = hydrateOrder(createdOrder);
  syncFirestoreDoc('orders', hydrated.order_number, {
    ...hydrated,
    uid: req.user?.firebase_uid || (req.user?.id ? String(req.user.id) : 'guest')
  });

  res.status(201).json({ order: hydrated });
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
  const updated = hydrateOrder(queryGet('SELECT * FROM orders WHERE id = ?', [order.id]));
  syncFirestoreDoc('orders', updated.order_number, { status: 'Cancelled', updated_at: updated.updated_at });
  res.json({ order: updated });
});

export default router;
