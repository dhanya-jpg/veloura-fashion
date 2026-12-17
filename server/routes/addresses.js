import express from 'express';
import { execute, queryAll, queryGet, runTransaction } from '../db/database.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const addresses = queryAll(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [req.user.id]
  );
  res.json({ addresses });
});

router.post('/', (req, res) => {
  const { label = 'Home', recipientName, phone, line1, line2 = '', city, state, pincode, isDefault = false } =
    req.body || {};

  if (!recipientName || !phone || !line1 || !city || !state || !pincode) {
    return res.status(400).json({ error: 'Please complete all required address fields.' });
  }

  const created = runTransaction(() => {
    const existingCount = queryGet('SELECT COUNT(*) AS cnt FROM addresses WHERE user_id = ?', [req.user.id]).cnt;
    const makeDefault = Boolean(isDefault) || existingCount === 0;
    if (makeDefault) {
      execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }
    const info = execute(
      `INSERT INTO addresses (user_id, label, recipient_name, phone, line1, line2, city, state, pincode, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        String(label).trim(),
        String(recipientName).trim(),
        String(phone).trim(),
        String(line1).trim(),
        String(line2).trim(),
        String(city).trim(),
        String(state).trim(),
        String(pincode).trim(),
        makeDefault ? 1 : 0
      ]
    );
    return queryGet('SELECT * FROM addresses WHERE id = ?', [Number(info.lastInsertRowid)]);
  });

  res.status(201).json({ address: created });
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = queryGet('SELECT * FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!existing) return res.status(404).json({ error: 'Address not found.' });

  const { label, recipientName, phone, line1, line2, city, state, pincode, isDefault } = req.body || {};

  runTransaction(() => {
    if (isDefault) {
      execute('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }
    execute(
      `UPDATE addresses
       SET label = ?, recipient_name = ?, phone = ?, line1 = ?, line2 = ?, city = ?, state = ?, pincode = ?, is_default = ?
       WHERE id = ? AND user_id = ?`,
      [
        label ?? existing.label,
        recipientName ?? existing.recipient_name,
        phone ?? existing.phone,
        line1 ?? existing.line1,
        line2 ?? existing.line2,
        city ?? existing.city,
        state ?? existing.state,
        pincode ?? existing.pincode,
        isDefault !== undefined ? (isDefault ? 1 : 0) : existing.is_default,
        id,
        req.user.id
      ]
    );
  });

  const addresses = queryAll(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [req.user.id]
  );
  res.json({ addresses });
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  execute('DELETE FROM addresses WHERE id = ? AND user_id = ?', [id, req.user.id]);
  const addresses = queryAll(
    'SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [req.user.id]
  );
  res.json({ addresses });
});

export default router;
