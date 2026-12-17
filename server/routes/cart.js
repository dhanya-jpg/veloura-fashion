import express from 'express';
import { execute, queryAll, queryGet } from '../db/database.js';
import { getActorScope } from '../middleware/auth.js';

const router = express.Router();

export function fetchCartSummary(scope) {
  if (!scope) {
    return { items: [], subtotal: 0, savings: 0, itemCount: 0, shippingFee: 0, taxAmount: 0, total: 0 };
  }

  const rows = queryAll(
    `SELECT c.id, c.product_id, c.selected_size, c.selected_color, c.quantity,
            p.slug, p.name, p.price, p.original_price, p.discount_percent, p.images_json, p.stock,
            b.name AS brand_name
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     JOIN brands b ON b.id = p.brand_id
     WHERE c.${scope.column} = ?
     ORDER BY c.created_at DESC, c.id DESC`,
    [scope.value]
  );

  const items = rows.map((r) => ({
    ...r,
    image: JSON.parse(r.images_json || '[]')[0] || '',
    lineTotal: r.price * r.quantity
  }));

  const subtotal = items.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const mrpTotal = items.reduce((acc, i) => acc + i.original_price * i.quantity, 0);
  const savings = Math.max(0, mrpTotal - subtotal);
  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const shippingFee = subtotal === 0 || subtotal >= 2499 ? 0 : 149;
  const taxAmount = Math.round(subtotal * 0.05);
  const total = subtotal + shippingFee + taxAmount;

  return { items, subtotal, savings, itemCount, shippingFee, taxAmount, total };
}

router.get('/', (req, res) => {
  const scope = getActorScope(req);
  res.json(fetchCartSummary(scope));
});

router.post('/', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) {
    return res.status(400).json({ error: 'Missing guest session or account context.' });
  }
  const { productId, size = 'M', color = 'Obsidian', quantity = 1 } = req.body || {};
  const qty = Math.max(1, Math.min(10, Number(quantity) || 1));

  const product = queryGet('SELECT id, stock FROM products WHERE id = ?', [Number(productId)]);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }
  if (product.stock < 1) {
    return res.status(400).json({ error: 'This item is currently out of stock.' });
  }

  const existing = queryGet(
    `SELECT id, quantity FROM cart_items
     WHERE ${scope.column} = ? AND product_id = ? AND selected_size = ? AND selected_color = ?`,
    [scope.value, product.id, String(size), String(color)]
  );

  if (existing) {
    const nextQty = Math.min(product.stock, Math.min(10, existing.quantity + qty));
    execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [nextQty, existing.id]);
  } else {
    execute(
      `INSERT INTO cart_items (${scope.column}, product_id, selected_size, selected_color, quantity)
       VALUES (?, ?, ?, ?, ?)`,
      [scope.value, product.id, String(size), String(color), Math.min(qty, product.stock)]
    );
  }

  res.status(201).json(fetchCartSummary(scope));
});

router.patch('/:id', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) return res.status(400).json({ error: 'Session missing.' });

  const itemId = Number(req.params.id);
  const { quantity, size } = req.body || {};

  const existing = queryGet(
    `SELECT c.*, p.stock FROM cart_items c JOIN products p ON p.id = c.product_id WHERE c.id = ? AND c.${scope.column} = ?`,
    [itemId, scope.value]
  );
  if (!existing) {
    return res.status(404).json({ error: 'Bag item not found.' });
  }

  if (quantity !== undefined) {
    const qty = Number(quantity);
    if (qty <= 0) {
      execute('DELETE FROM cart_items WHERE id = ?', [itemId]);
    } else {
      execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [
        Math.min(existing.stock, Math.min(10, qty)),
        itemId
      ]);
    }
  }
  if (size) {
    execute('UPDATE cart_items SET selected_size = ? WHERE id = ?', [String(size), itemId]);
  }

  res.json(fetchCartSummary(scope));
});

router.delete('/:id', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) return res.status(400).json({ error: 'Session missing.' });
  execute(`DELETE FROM cart_items WHERE id = ? AND ${scope.column} = ?`, [Number(req.params.id), scope.value]);
  res.json(fetchCartSummary(scope));
});

router.delete('/', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) return res.status(400).json({ error: 'Session missing.' });
  execute(`DELETE FROM cart_items WHERE ${scope.column} = ?`, [scope.value]);
  res.json(fetchCartSummary(scope));
});

router.post('/validate-coupon', (req, res) => {
  const { code, subtotal = 0 } = req.body || {};
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return res.status(400).json({ error: 'Please enter a promo code.' });
  }

  const coupon = queryGet('SELECT * FROM coupons WHERE UPPER(code) = ? AND is_active = 1', [normalized]);
  if (!coupon) {
    return res.status(404).json({ error: 'Invalid or expired promo code.' });
  }
  if (Number(subtotal) < coupon.min_order) {
    return res.status(400).json({
      error: `Minimum bag subtotal of ₹${coupon.min_order.toLocaleString('en-IN')} required for ${coupon.code}.`
    });
  }

  let discount = 0;
  if (coupon.discount_type === 'percent') {
    discount = Math.round((Number(subtotal) * coupon.discount_value) / 100);
    if (coupon.max_discount > 0) {
      discount = Math.min(discount, coupon.max_discount);
    }
  } else {
    discount = Math.min(Number(subtotal), coupon.discount_value);
  }

  res.json({
    valid: true,
    coupon: { code: coupon.code, description: coupon.description },
    discount
  });
});

export default router;
