import express from 'express';
import { execute, queryAll, queryGet, runTransaction } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';
import { syncFirestoreDoc } from '../services/firebase.js';

const router = express.Router();

export function hydrateProduct(row) {
  if (!row) return null;
  return {
    ...row,
    sizes: JSON.parse(row.sizes_json || '[]'),
    colors: JSON.parse(row.colors_json || '[]'),
    images: JSON.parse(row.images_json || '[]'),
    is_trending: Boolean(row.is_trending),
    is_new: Boolean(row.is_new),
    is_flash_sale: Boolean(row.is_flash_sale),
    is_sustainable: Boolean(row.is_sustainable)
  };
}

function addMultiFilter(conditions, params, columnSql, rawValue) {
  if (!rawValue || rawValue === 'all') return;
  const list = String(rawValue)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
  if (!list.length) return;
  const placeholders = list.map(() => `LOWER(?)`).join(', ');
  conditions.push(`LOWER(${columnSql}) IN (${placeholders})`);
  params.push(...list);
}

router.get('/', (req, res) => {
  const {
    department,
    category,
    brand,
    occasion,
    fit,
    fabric,
    q,
    minPrice,
    maxPrice,
    size,
    color,
    minDiscount,
    minRating,
    trending,
    isNew,
    flash,
    sustainable,
    sort = 'featured',
    page = '1',
    limit = '24'
  } = req.query;

  const conditions = [];
  const params = [];

  addMultiFilter(conditions, params, 'p.department', department);
  addMultiFilter(conditions, params, 'p.category', category);
  addMultiFilter(conditions, params, 'p.occasion', occasion);
  addMultiFilter(conditions, params, 'p.fit', fit);
  addMultiFilter(conditions, params, 'p.fabric', fabric);

  if (brand && brand !== 'all') {
    const brandList = String(brand)
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);
    if (brandList.length) {
      const ph = brandList.map(() => 'LOWER(?)').join(', ');
      conditions.push(`(LOWER(b.slug) IN (${ph}) OR LOWER(b.name) IN (${ph}))`);
      params.push(...brandList, ...brandList);
    }
  }

  if (q && String(q).trim()) {
    const term = `%${String(q).trim()}%`;
    conditions.push(
      '(p.name LIKE ? OR p.description LIKE ? OR p.category LIKE ? OR p.department LIKE ? OR p.occasion LIKE ? OR p.fabric LIKE ? OR b.name LIKE ?)'
    );
    params.push(term, term, term, term, term, term, term);
  }
  if (minPrice !== undefined && minPrice !== '') {
    conditions.push('p.price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    conditions.push('p.price <= ?');
    params.push(Number(maxPrice));
  }
  if (minDiscount) {
    conditions.push('p.discount_percent >= ?');
    params.push(Number(minDiscount));
  }
  if (minRating) {
    conditions.push('p.rating >= ?');
    params.push(Number(minRating));
  }
  if (trending === '1' || trending === 'true') conditions.push('p.is_trending = 1');
  if (isNew === '1' || isNew === 'true') conditions.push('p.is_new = 1');
  if (flash === '1' || flash === 'true') conditions.push('p.is_flash_sale = 1');
  if (sustainable === '1' || sustainable === 'true') conditions.push('p.is_sustainable = 1');

  if (size && size !== 'all') {
    const sizeList = String(size)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (sizeList.length) {
      const ors = sizeList.map(() => 'p.sizes_json LIKE ?').join(' OR ');
      conditions.push(`(${ors})`);
      params.push(...sizeList.map((s) => `%"${s}"%`));
    }
  }

  if (color && color !== 'all') {
    const colorList = String(color)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (colorList.length) {
      const ors = colorList.map(() => 'LOWER(p.colors_json) LIKE LOWER(?)').join(' OR ');
      conditions.push(`(${ors})`);
      params.push(...colorList.map((c) => `%${c}%`));
    }
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const sortMap = {
    featured: 'p.is_trending DESC, p.popularity DESC, p.id ASC',
    newest: 'p.is_new DESC, p.created_at DESC, p.id DESC',
    popularity: 'p.popularity DESC, p.rating DESC, p.id ASC',
    price_asc: 'p.price ASC, p.popularity DESC',
    price_desc: 'p.price DESC, p.popularity DESC',
    discount: 'p.discount_percent DESC, p.price ASC',
    rating: 'p.rating DESC, p.review_count DESC'
  };
  const orderBy = sortMap[sort] || sortMap.featured;

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const pageSize = Math.min(80, Math.max(1, Number.parseInt(limit, 10) || 24));
  const offset = (pageNum - 1) * pageSize;

  const countRow = queryGet(
    `SELECT COUNT(*) AS total FROM products p JOIN brands b ON p.brand_id = b.id ${whereClause}`,
    params
  );

  const rows = queryAll(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug
     FROM products p
     JOIN brands b ON p.brand_id = b.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, pageSize, offset]
  );

  const categories = queryAll('SELECT DISTINCT category FROM products ORDER BY category ASC').map((r) => r.category);
  const departments = queryAll('SELECT DISTINCT department FROM products ORDER BY department ASC').map((r) => r.department);
  const occasions = queryAll('SELECT DISTINCT occasion FROM products ORDER BY occasion ASC').map((r) => r.occasion);
  const fits = queryAll('SELECT DISTINCT fit FROM products ORDER BY fit ASC').map((r) => r.fit);
  const fabrics = queryAll('SELECT DISTINCT fabric FROM products ORDER BY fabric ASC').map((r) => r.fabric);
  const brands = queryAll('SELECT name, slug FROM brands ORDER BY name ASC');
  const priceBounds = queryGet('SELECT MIN(price) AS min, MAX(price) AS max FROM products') || { min: 1999, max: 9999 };

  res.json({
    products: rows.map(hydrateProduct),
    total: countRow?.total || 0,
    page: pageNum,
    limit: pageSize,
    totalPages: Math.max(1, Math.ceil((countRow?.total || 0) / pageSize)),
    facets: { categories, departments, occasions, fits, fabrics, brands, priceBounds }
  });
});

router.get('/:slug', (req, res) => {
  const row = queryGet(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug, b.tagline AS brand_tagline, b.origin AS brand_origin
     FROM products p
     JOIN brands b ON p.brand_id = b.id
     WHERE p.slug = ?`,
    [req.params.slug]
  );
  if (!row) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const reviews = queryAll(
    'SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC',
    [row.id]
  );

  const related = queryAll(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug
     FROM products p
     JOIN brands b ON p.brand_id = b.id
     WHERE (p.department = ? OR p.category = ?) AND p.id != ?
     ORDER BY p.is_trending DESC, p.rating DESC
     LIMIT 4`,
    [row.department, row.category, row.id]
  ).map(hydrateProduct);

  res.json({
    product: hydrateProduct(row),
    reviews,
    related
  });
});

router.post('/:slug/reviews', requireAuth, (req, res) => {
  const { rating, title, comment } = req.body || {};
  const numericRating = Number(rating);
  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
  }
  if (!title || String(title).trim().length < 2 || !comment || String(comment).trim().length < 5) {
    return res.status(400).json({ error: 'Please include a short review title and detailed feedback.' });
  }

  const product = queryGet('SELECT id FROM products WHERE slug = ?', [req.params.slug]);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const created = runTransaction(() => {
    const insert = execute(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [product.id, req.user.id, req.user.full_name, numericRating, String(title).trim(), String(comment).trim()]
    );

    const stats = queryGet(
      'SELECT COUNT(*) AS cnt, ROUND(AVG(rating), 1) AS avg_rating FROM reviews WHERE product_id = ?',
      [product.id]
    );
    execute('UPDATE products SET review_count = ?, rating = ? WHERE id = ?', [
      stats.cnt,
      stats.avg_rating || numericRating,
      product.id
    ]);

    return queryGet('SELECT * FROM reviews WHERE id = ?', [Number(insert.lastInsertRowid)]);
  });

  syncFirestoreDoc('reviews', created.id, {
    ...created,
    productSlug: req.params.slug,
    uid: req.user.firebase_uid || String(req.user.id)
  });

  res.status(201).json({ review: created });
});

export default router;
