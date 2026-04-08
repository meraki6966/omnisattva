import { Router, Response } from 'express';
import pool from '../utils/db';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Get all active practices
router.get('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const category = req.query.category as string;
    let query = 'SELECT * FROM practices WHERE is_active = true';
    const params: any[] = [];

    if (category) {
      query += ' AND category = $1';
      params.push(category);
    }

    query += ' ORDER BY sort_order ASC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Practices error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single practice
router.get('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT * FROM practices WHERE id = $1 AND is_active = true',
      [req.params.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Practice not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Practice error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Mark practice as completed
router.post('/:id/complete', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'INSERT INTO practice_completions (user_id, practice_id) VALUES ($1, $2) RETURNING *',
      [req.userId, req.params.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Complete practice error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user's practice history
router.get('/user/history', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      `SELECT pc.*, p.title, p.category, p.duration_seconds, p.icon
       FROM practice_completions pc
       JOIN practices p ON pc.practice_id = p.id
       WHERE pc.user_id = $1
       ORDER BY pc.completed_at DESC
       LIMIT 50`,
      [req.userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Practice history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get suggested practice based on check-in
router.get('/user/suggested', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Get today's check-in
    const checkin = await pool.query(
      'SELECT * FROM checkins WHERE user_id = $1 AND checkin_date = CURRENT_DATE',
      [req.userId]
    );

    let category = 'grounding'; // default

    if (checkin.rows.length > 0) {
      const { mind_level, heart_level, energy_level } = checkin.rows[0];
      const lowest = Math.min(mind_level, heart_level, energy_level);

      if (lowest === mind_level) category = 'breathwork';
      else if (lowest === heart_level) category = 'gratitude';
      else if (lowest === energy_level) category = 'energy';
    }

    // Get a practice from that category they haven't done recently
    const result = await pool.query(
      `SELECT p.* FROM practices p
       WHERE p.category = $1 AND p.is_active = true
       AND p.id NOT IN (
         SELECT practice_id FROM practice_completions
         WHERE user_id = $2 AND completed_at > NOW() - INTERVAL '7 days'
       )
       ORDER BY RANDOM()
       LIMIT 1`,
      [category, req.userId]
    );

    if (result.rows.length === 0) {
      // Fallback: any practice from that category
      const fallback = await pool.query(
        'SELECT * FROM practices WHERE category = $1 AND is_active = true ORDER BY RANDOM() LIMIT 1',
        [category]
      );
      res.json(fallback.rows[0] || null);
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Suggested practice error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
