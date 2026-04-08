import { Router, Response } from 'express';
import pool from '../utils/db';
import { AuthRequest } from '../middleware/auth';

const router = Router();

/**
 * POST /api/notifications/register
 * Stores or updates the device push token for the authenticated user.
 * Called by the client after receiving the OS push registration token.
 */
router.post('/register', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { token } = req.body;
    const userId = req.userId!;

    if (!token || typeof token !== 'string') {
      res.status(400).json({ error: 'token is required' });
      return;
    }

    await pool.query(
      'UPDATE users SET push_token = $1, updated_at = NOW() WHERE id = $2',
      [token, userId]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Failed to register push token:', err);
    res.status(500).json({ error: 'Failed to register token' });
  }
});

export default router;
