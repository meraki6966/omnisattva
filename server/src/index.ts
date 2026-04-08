import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { authMiddleware } from './middleware/auth';
import authRoutes from './routes/auth';
import checkinRoutes from './routes/checkins';
import practiceRoutes from './routes/practices';
import journalRoutes from './routes/journal';
import insightRoutes from './routes/insights';
import notificationRoutes from './routes/notifications';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', app: 'Omnisattva API', version: '1.0.0' });
});

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/checkins', authMiddleware, checkinRoutes);
app.use('/api/practices', authMiddleware, practiceRoutes);
app.use('/api/journal', authMiddleware, journalRoutes);
app.use('/api/insights', authMiddleware, insightRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║       🌿 OMNISATTVA API 🌊          ║
  ║    Clarity from the inside out       ║
  ║    by Meraki is Love                 ║
  ╠══════════════════════════════════════╣
  ║  Server running on port ${PORT}         ║
  ║  Environment: ${process.env.NODE_ENV || 'development'}          ║
  ╚══════════════════════════════════════╝
  `);
});

export default app;
