import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { queryGet } from './db/database.js';
import { seedDatabase } from './db/seed.js';
import { attachAuth } from './middleware/auth.js';
import { isFirebaseAdminEnabled } from './services/firebase.js';
import { isLiveRazorpayConfigured } from './routes/payments.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import brandRoutes from './routes/brands.js';
import cartRoutes from './routes/cart.js';
import wishlistRoutes from './routes/wishlist.js';
import addressRoutes from './routes/addresses.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import extrasRoutes from './routes/extras.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 5000);

// Ensure database is seeded and catalog variants are up-to-date on startup
seedDatabase();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(attachAuth);

app.get('/api/health', (_req, res) => {
  const products = queryGet('SELECT COUNT(*) AS cnt FROM products')?.cnt || 0;
  const brands = queryGet('SELECT COUNT(*) AS cnt FROM brands')?.cnt || 0;
  res.json({
    ok: true,
    service: 'veloura-api',
    products,
    brands,
    firebaseAdmin: isFirebaseAdminEnabled(),
    razorpayLive: isLiveRazorpayConfigured(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/extras', extrasRoutes);

// Serve built client in standalone Node production mode (Vercel CDN serves client/dist directly)
if (!process.env.VERCEL) {
  const distDir = path.resolve(__dirname, '../client/dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }
}

app.use((err, _req, res, _next) => {
  console.error('[API Error]', err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`VÉLOURA API running on http://localhost:${PORT}`);
  });
}

export default app;
