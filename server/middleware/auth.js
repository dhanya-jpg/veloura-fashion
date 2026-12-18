import { queryGet } from '../db/database.js';
import { verifyToken } from '../utils/crypto.js';

export const COOKIE_NAME = 'veloura_token';

/** Extract JWT from httpOnly cookie or Authorization header and attach req.user if valid. */
export function attachAuth(req, _res, next) {
  const bearer = req.headers.authorization?.startsWith('Bearer ')
    ? req.headers.authorization.slice(7).trim()
    : null;
  const token = req.cookies?.[COOKIE_NAME] || bearer;

  if (token) {
    const decoded = verifyToken(token);
    if (decoded?.userId) {
      const user = queryGet(
        'SELECT id, firebase_uid, auth_provider, full_name, email, phone, style_preference, loyalty_points, tier, created_at FROM users WHERE id = ?',
        [decoded.userId]
      );
      if (user) {
        req.user = user;
      }
    }
  }

  const rawGuest = req.headers['x-guest-id'];
  req.guestId = typeof rawGuest === 'string' && rawGuest.trim() ? rawGuest.trim().slice(0, 64) : null;
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
  }
  next();
}

/** Return SQL filter condition matching either logged-in user_id or anonymous guest_id. */
export function getActorScope(req) {
  if (req.user) {
    return { column: 'user_id', value: req.user.id, isUser: true };
  }
  if (req.guestId) {
    return { column: 'guest_id', value: req.guestId, isUser: false };
  }
  return null;
}

export function computeTier(points) {
  if (points >= 2500) return 'Obsidian Noir';
  if (points >= 1000) return 'Champagne Gold';
  return 'Atelier Bronze';
}
