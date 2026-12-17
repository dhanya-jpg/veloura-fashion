import express from 'express';
import { execute, queryAll, queryGet } from '../db/database.js';
import { getActorScope } from '../middleware/auth.js';
import { hydrateProduct } from './products.js';

const router = express.Router();

function fetchWishlist(scope) {
  if (!scope) return [];
  const rows = queryAll(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, w.created_at AS saved_at
     FROM wishlist_items w
     JOIN products p ON p.id = w.product_id
     JOIN brands b ON b.id = p.brand_id
     WHERE w.${scope.column} = ?
     ORDER BY w.created_at DESC, w.id DESC`,
    [scope.value]
  );
  return rows.map(hydrateProduct);
}

router.get('/', (req, res) => {
  const scope = getActorScope(req);
  const items = fetchWishlist(scope);
  res.json({ items, productIds: items.map((i) => i.id) });
});

router.post('/toggle', (req, res) => {
  const scope = getActorScope(req);
  if (!scope) return res.status(400).json({ error: 'Session context missing.' });

  const productId = Number(req.body?.productId);
  const product = queryGet('SELECT id FROM products WHERE id = ?', [productId]);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const existing = queryGet(
    `SELECT id FROM wishlist_items WHERE ${scope.column} = ? AND product_id = ?`,
    [scope.value, productId]
  );

  let saved = false;
  if (existing) {
    execute('DELETE FROM wishlist_items WHERE id = ?', [existing.id]);
  } else {
    execute(`INSERT INTO wishlist_items (${scope.column}, product_id) VALUES (?, ?)`, [
      scope.value,
      productId
    ]);
    saved = true;
  }

  const items = fetchWishlist(scope);
  res.json({ saved, items, productIds: items.map((i) => i.id) });
});

export default router;
