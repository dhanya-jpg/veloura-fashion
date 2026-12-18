import express from 'express';
import { execute, queryAll, queryGet } from '../db/database.js';
import { generateGiftCardCode } from '../utils/crypto.js';
import { hydrateProduct } from './products.js';
import { syncFirestoreDoc } from '../services/firebase.js';

const router = express.Router();

router.post('/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const existing = queryGet('SELECT id FROM newsletter_subscribers WHERE email = ?', [email]);
  if (!existing) {
    execute('INSERT INTO newsletter_subscribers (email) VALUES (?)', [email]);
    syncFirestoreDoc('newsletter_subscribers', email, { email });
  }
  res.status(201).json({ ok: true, message: 'Welcome to VÉLOURA Atelier Dispatch. Use code VELOURA20 for 20% off.' });
});

router.post('/support', (req, res) => {
  const { name, email, subject, orderNumber = '', message } = req.body || {};
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'Please complete name, email, subject, and message.' });
  }
  const info = execute(
    'INSERT INTO support_tickets (user_id, name, email, subject, order_number, message) VALUES (?, ?, ?, ?, ?, ?)',
    [req.user?.id || null, String(name).trim(), String(email).trim(), String(subject).trim(), String(orderNumber).trim(), String(message).trim()]
  );
  const ticketId = `TKT-${1000 + Number(info.lastInsertRowid)}`;
  syncFirestoreDoc('support_tickets', ticketId, {
    ticketId,
    uid: req.user?.firebase_uid || 'guest',
    name: String(name).trim(),
    email: String(email).trim(),
    subject: String(subject).trim(),
    orderNumber: String(orderNumber).trim(),
    message: String(message).trim(),
    status: 'Open'
  });
  res.status(201).json({
    ok: true,
    ticketId,
    message: 'Concierge request logged. Our fashion specialists respond within 4 hours.'
  });
});

router.post('/gift-cards', (req, res) => {
  const { amount = 2500, occasion = 'Signature Celebration', recipientEmail, senderName, message = '' } =
    req.body || {};
  const numericAmount = Number(amount);
  if (!recipientEmail || !senderName || numericAmount < 500 || numericAmount > 25000) {
    return res.status(400).json({ error: 'Enter recipient email, sender name, and amount between ₹500 and ₹25,000.' });
  }
  const code = generateGiftCardCode();
  const info = execute(
    `INSERT INTO gift_cards (code, amount, occasion, recipient_email, sender_name, message, purchased_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      code,
      numericAmount,
      String(occasion),
      String(recipientEmail).trim().toLowerCase(),
      String(senderName).trim(),
      String(message).trim(),
      req.user?.id || null
    ]
  );
  const card = queryGet('SELECT * FROM gift_cards WHERE id = ?', [Number(info.lastInsertRowid)]);
  syncFirestoreDoc('gift_cards', card.code, card);
  res.status(201).json({ giftCard: card });
});

router.post('/style-finder', (req, res) => {
  const { mood = 'minimalist', department = 'all', budget = 'all' } = req.body || {};
  const conditions = [];
  const params = [];

  if (department && department !== 'all') {
    conditions.push('LOWER(p.department) = LOWER(?)');
    params.push(String(department));
  }
  if (budget === 'under3k') {
    conditions.push('p.price <= 3500');
  } else if (budget === 'mid') {
    conditions.push('p.price BETWEEN 3500 AND 7000');
  } else if (budget === 'luxe') {
    conditions.push('p.price >= 6500');
  }

  if (mood === 'craft') {
    conditions.push("(p.department = 'indie' OR p.is_sustainable = 1)");
  } else if (mood === 'street') {
    conditions.push("p.category IN ('Sneakers', 'Denim', 'Jackets', 'Activewear', 'Hoodies', 'T-Shirts')");
  } else if (mood === 'avant') {
    conditions.push("(p.department = 'luxe' OR p.category IN ('Blazers', 'Dresses', 'Watches', 'Handbags', 'Kurtas'))");
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  let matches = queryAll(
    `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug
     FROM products p
     JOIN brands b ON b.id = p.brand_id
     ${where}
     ORDER BY p.rating DESC, p.is_trending DESC
     LIMIT 8`,
    params
  ).map(hydrateProduct);

  if (matches.length < 4) {
    matches = queryAll(
      `SELECT p.*, b.name AS brand_name, b.slug AS brand_slug
       FROM products p JOIN brands b ON b.id = p.brand_id
       ORDER BY p.is_trending DESC, p.rating DESC LIMIT 8`
    ).map(hydrateProduct);
  }

  res.json({ recommendations: matches });
});

export default router;
