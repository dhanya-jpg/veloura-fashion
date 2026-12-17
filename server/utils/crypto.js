import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'veloura-atelier-obsidian-secret-2026';
const TOKEN_TTL = '7d';

/** Hash a plaintext password using scrypt and a per-user random salt. */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/** Constant-time password verification against stored salt:hash string. */
export function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash || '').split(':');
  if (!salt || !key) return false;
  const keyBuffer = Buffer.from(key, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) return false;
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

export function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export function generateOrderNumber() {
  const rand = Math.floor(10000 + Math.random() * 89999);
  return `VLR-2026-${rand}`;
}

export function generateGiftCardCode() {
  const seg = () => crypto.randomBytes(2).toString('hex').toUpperCase();
  return `VLR-${seg()}-${seg()}-${seg()}`;
}
