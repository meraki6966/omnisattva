import { Router, Response } from 'express';
import pool from '../utils/db';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Get today's insight (rotating daily)
router.get('/today', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // First check if there's one assigned to today's date
    const specific = await pool.query(
      'SELECT * FROM daily_insights WHERE display_date = CURRENT_DATE AND is_active = true LIMIT 1'
    );

    if (specific.rows.length > 0) {
      res.json(specific.rows[0]);
      return;
    }

    // Otherwise, rotate through insights based on day of year
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM daily_insights WHERE is_active = true'
    );
    const totalInsights = parseInt(countResult.rows[0].count);

    if (totalInsights === 0) {
      res.json({ text: 'Be present. Be clear. Be you.', source: 'Omnisattva' });
      return;
    }

    const index = dayOfYear % totalInsights;

    const result = await pool.query(
      'SELECT * FROM daily_insights WHERE is_active = true ORDER BY sort_order ASC LIMIT 1 OFFSET $1',
      [index]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Insight error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
