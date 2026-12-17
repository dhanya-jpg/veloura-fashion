import express from 'express';
import { queryAll, queryGet } from '../db/database.js';
import { hydrateProduct } from './products.js';

const router = express.Router();

router.get('/', (_req, res) => {
  const brands = queryAll(
    `SELECT b.*, COUNT(p.id) AS product_count, MIN(p.price) AS starting_price
     FROM brands b
     LEFT JOIN products p ON p.brand_id = b.id
     GROUP BY b.id
     ORDER BY b.name ASC`
  ).map((b) => ({
    ...b,
    is_luxe: Boolean(b.is_luxe),
    is_sustainable: Boolean(b.is_sustainable)
  }));

  res.json({ brands });
});

router.get('/:slug', (req, res) => {
  const brand = queryGet('SELECT * FROM brands WHERE slug = ?', [req.params.slug]);
  if (!brand) {
    return res.status(404).json({ error: 'Brand not found.' });
  }

  const products = queryAll(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug
     FROM products p
     JOIN brands b ON p.brand_id = b.id
     WHERE p.brand_id = ?
     ORDER BY p.is_trending DESC, p.id ASC`,
    [brand.id]
  ).map(hydrateProduct);

  res.json({
    brand: {
      ...brand,
      is_luxe: Boolean(brand.is_luxe),
      is_sustainable: Boolean(brand.is_sustainable)
    },
    products
  });
});

export default router;
