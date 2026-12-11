import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import path from 'node:path';
import { connectDB } from './server/config/db';
import { errorHandler } from './server/middleware/errorHandler';
import { notFound } from './server/middleware/notFound';
import applicationRoutes from './server/routes/applicationRoutes';

dotenv.config();

async function startServer(): Promise<void> {
  await connectDB();

  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || true,
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/applications', applicationRoutes);
  app.use('/api', notFound);
  app.use(errorHandler);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(`[CareerTrack] Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('[CareerTrack] Failed to start server:', error);
  process.exit(1);
});
