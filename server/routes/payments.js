import crypto from 'node:crypto';
import express from 'express';
import { queryAll, queryGet } from '../db/database.js';
import { getActorScope } from '../middleware/auth.js';

const router = express.Router();

const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || '';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';
const SANDBOX_SECRET = process.env.JWT_SECRET || 'veloura-gateway-sandbox-secret-2026';

export function isLiveRazorpayConfigured() {
  return Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);
}

export function calculateCartAmounts(scope, couponCode = '', deliverySpeed = 'standard') {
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
  const expressFee = deliverySpeed === 'express' ? 199 : 0;
  const baseShipping = discountedSubtotal >= 2499 ? 0 : 149;
  const shippingFee = baseShipping + expressFee;
  const taxAmount = Math.round(discountedSubtotal * 0.05);
  const totalAmount = discountedSubtotal + shippingFee + taxAmount;

  return {
    cartRows,
    subtotal,
    discountAmount,
    appliedCoupon,
    shippingFee,
    taxAmount,
    totalAmount
  };
}

export function verifyGatewaySignature({ gatewayOrderId, paymentId, signature, mode }) {
  const secret = mode === 'razorpay_live' && RAZORPAY_KEY_SECRET ? RAZORPAY_KEY_SECRET : SANDBOX_SECRET;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${gatewayOrderId}|${paymentId}`)
    .digest('hex');

  if (!signature || expected.length !== signature.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected, 'utf8'), Buffer.from(signature, 'utf8'));
}

router.get('/config', (_req, res) => {
  const live = isLiveRazorpayConfigured();
  res.json({
    gateway: 'razorpay',
    mode: live ? 'razorpay_live' : 'sandbox_gateway',
    keyId: live ? RAZORPAY_KEY_ID : 'rzp_test_veloura_sandbox',
    currency: 'INR',
    methods: ['UPI', 'Card', 'NetBanking', 'Wallet', 'Cash on Delivery']
  });
});

router.post('/create-order', async (req, res, next) => {
  try {
    const scope = getActorScope(req);
    if (!scope) {
      return res.status(400).json({ error: 'Session missing. Please sign in or refresh.' });
    }

    const { couponCode = '', deliverySpeed = 'standard' } = req.body || {};
    const amounts = calculateCartAmounts(scope, couponCode, deliverySpeed);
    const amountInPaise = amounts.totalAmount * 100;

    if (isLiveRazorpayConfigured()) {
      const auth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `rcpt_${Date.now()}`
        })
      });
      const rzpOrder = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(502).json({ error: rzpOrder.error?.description || 'Razorpay gateway error.' });
      }
      return res.json({
        mode: 'razorpay_live',
        keyId: RAZORPAY_KEY_ID,
        gatewayOrderId: rzpOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        breakdown: {
          subtotal: amounts.subtotal,
          discountAmount: amounts.discountAmount,
          shippingFee: amounts.shippingFee,
          taxAmount: amounts.taxAmount,
          totalAmount: amounts.totalAmount
        }
      });
    }

    // Production-compatible signed sandbox gateway order (verifiable via HMAC-SHA256)
    const gatewayOrderId = `order_vlr_${crypto.randomBytes(6).toString('hex')}`;
    const sandboxPaymentId = `pay_vlr_${crypto.randomBytes(6).toString('hex')}`;
    const sandboxSignature = crypto
      .createHmac('sha256', SANDBOX_SECRET)
      .update(`${gatewayOrderId}|${sandboxPaymentId}`)
      .digest('hex');

    res.json({
      mode: 'sandbox_gateway',
      keyId: 'rzp_test_veloura_sandbox',
      gatewayOrderId,
      sandboxPaymentId,
      sandboxSignature,
      amount: amountInPaise,
      currency: 'INR',
      breakdown: {
        subtotal: amounts.subtotal,
        discountAmount: amounts.discountAmount,
        shippingFee: amounts.shippingFee,
        taxAmount: amounts.taxAmount,
        totalAmount: amounts.totalAmount
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
