import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/index.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { getDbPool } from './config/database.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Enable CORS for frontend Vite dev server and production
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

app.use(express.json());

// API health route
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Wellness & Healthcare Platform API is running',
    timestamp: new Date().toISOString(),
  });
});

// Mount all modular routes under /api
app.use('/api', apiRoutes);

// Global Error Handler
app.use(errorHandler);

// Attempt database pool connection asynchronously
getDbPool().catch((err) => {
  console.warn('[DB] Connection check completed:', err.message);
});

// Start server
app.listen(PORT, () => {
  console.log(`[Wellness API] Server running on http://localhost:${PORT}`);
});
