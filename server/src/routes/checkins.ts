import { Router, Response } from 'express';
import pool from '../utils/db';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Create daily check-in
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { mindLevel, heartLevel, energyLevel } = req.body;
    const userId = req.userId!;

    if (!mindLevel || !heartLevel || !energyLevel) {
      res.status(400).json({ error: 'All three levels are required' });
      return;
    }

    // Insert or update today's check-in
    const result = await pool.query(
      `INSERT INTO checkins (user_id, mind_level, heart_level, energy_level)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, checkin_date)
       DO UPDATE SET mind_level = $2, heart_level = $3, energy_level = $4
       RETURNING *`,
      [userId, mindLevel, heartLevel, energyLevel]
    );

    // Update streak
    const userResult = await pool.query(
      'SELECT last_checkin_date, current_streak, longest_streak FROM users WHERE id = $1',
      [userId]
    );
    const user = userResult.rows[0];
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    let newStreak = 1;
    if (user.last_checkin_date) {
      const lastDate = new Date(user.last_checkin_date).toISOString().split('T')[0];
      if (lastDate === yesterday) {
        newStreak = user.current_streak + 1;
      } else if (lastDate === today) {
        newStreak = user.current_streak;
      }
    }

    const longestStreak = Math.max(newStreak, user.longest_streak);

    await pool.query(
      'UPDATE users SET current_streak = $1, longest_streak = $2, last_checkin_date = $3, updated_at = NOW() WHERE id = $4',
      [newStreak, longestStreak, today, userId]
    );

    res.status(201).json({
      checkin: result.rows[0],
      streak: newStreak,
      longestStreak,
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Server error during check-in' });
  }
});

// Get today's check-in
router.get('/today', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT * FROM checkins WHERE user_id = $1 AND checkin_date = CURRENT_DATE',
      [req.userId]
    );
    res.json(result.rows[0] || null);
  } catch (error) {
    console.error('Get checkin error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get check-in history (last 30 days)
router.get('/history', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const days = parseInt(req.query.days as string) || 30;
    const result = await pool.query(
      `SELECT * FROM checkins
       WHERE user_id = $1 AND checkin_date >= CURRENT_DATE - INTERVAL '1 day' * $2
       ORDER BY checkin_date DESC`,
      [req.userId, days]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
