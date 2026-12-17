import express from 'express';
import { execute, queryAll, queryGet, runTransaction } from '../db/database.js';
import { COOKIE_NAME, requireAuth } from '../middleware/auth.js';
import { hashPassword, signToken, verifyPassword } from '../utils/crypto.js';

const router = express.Router();

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/'
  });
}

/** Merge anonymous guest cart & wishlist items into authenticated user account. */
function mergeGuestData(userId, guestId) {
  if (!guestId) return;
  runTransaction(() => {
    const guestCart = queryAll('SELECT * FROM cart_items WHERE guest_id = ?', [guestId]);
    for (const item of guestCart) {
      const existing = queryGet(
        'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND selected_size = ? AND selected_color = ?',
        [userId, item.product_id, item.selected_size, item.selected_color]
      );
      if (existing) {
        execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [
          Math.min(existing.quantity + item.quantity, 10),
          existing.id
        ]);
        execute('DELETE FROM cart_items WHERE id = ?', [item.id]);
      } else {
        execute('UPDATE cart_items SET user_id = ?, guest_id = NULL WHERE id = ?', [userId, item.id]);
      }
    }

    const guestWishlist = queryAll('SELECT * FROM wishlist_items WHERE guest_id = ?', [guestId]);
    for (const w of guestWishlist) {
      const existing = queryGet(
        'SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?',
        [userId, w.product_id]
      );
      if (existing) {
        execute('DELETE FROM wishlist_items WHERE id = ?', [w.id]);
      } else {
        execute('UPDATE wishlist_items SET user_id = ?, guest_id = NULL WHERE id = ?', [userId, w.id]);
      }
    }
  });
}

router.post('/signup', (req, res) => {
  const { fullName, email, phone = '', password, stylePreference = 'Modern Minimalist' } = req.body || {};

  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = queryGet('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  const passwordHash = hashPassword(String(password));
  const info = execute(
    `INSERT INTO users (full_name, email, phone, password_hash, style_preference, loyalty_points, tier)
     VALUES (?, ?, ?, ?, ?, 250, 'Atelier Bronze')`,
    [String(fullName).trim(), normalizedEmail, String(phone).trim(), passwordHash, String(stylePreference)]
  );

  const userId = Number(info.lastInsertRowid);
  mergeGuestData(userId, req.guestId);

  const user = queryGet(
    'SELECT id, full_name, email, phone, style_preference, loyalty_points, tier, created_at FROM users WHERE id = ?',
    [userId]
  );
  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);

  res.status(201).json({ user, token });
});

router.post('/signin', (req, res) => {
  const { email, password } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const record = queryGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);
  if (!record || !verifyPassword(String(password), record.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password. Please verify and try again.' });
  }

  mergeGuestData(record.id, req.guestId);

  const { password_hash: _ignored, ...user } = record;
  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);

  res.json({ user, token });
});

router.post('/signout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

router.post('/forgot-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const user = queryGet('SELECT id, email FROM users WHERE email = ?', [normalizedEmail]);
  if (!user) {
    return res.status(404).json({ error: 'No account found with that email address.' });
  }

  if (newPassword) {
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    const passwordHash = hashPassword(String(newPassword));
    execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id]);
    return res.json({ ok: true, message: 'Password updated successfully. You may now sign in.' });
  }

  res.json({ ok: true, accountFound: true, message: 'Email verified. Enter your new password below.' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

router.put('/me', requireAuth, (req, res) => {
  const { fullName, phone, stylePreference } = req.body || {};
  if (!fullName || String(fullName).trim().length < 2) {
    return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
  }
  execute(
    'UPDATE users SET full_name = ?, phone = ?, style_preference = ? WHERE id = ?',
    [String(fullName).trim(), String(phone || '').trim(), String(stylePreference || req.user.style_preference), req.user.id]
  );
  const updated = queryGet(
    'SELECT id, full_name, email, phone, style_preference, loyalty_points, tier, created_at FROM users WHERE id = ?',
    [req.user.id]
  );
  res.json({ user: updated });
});

export default router;
