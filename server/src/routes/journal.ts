import { Router, Response } from 'express';
import pool from '../utils/db';
import { AuthRequest } from '../middleware/auth';

const router = Router();

// Create or update journal entry for today
router.post('/', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      res.status(400).json({ error: 'Journal content is required' });
      return;
    }

    const result = await pool.query(
      `INSERT INTO journal_entries (user_id, content)
       VALUES ($1, $2)
       RETURNING *`,
      [req.userId, content.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Journal create error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update a journal entry
router.put('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { content } = req.body;

    const result = await pool.query(
      'UPDATE journal_entries SET content = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
      [content.trim(), req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Entry not found' });
      return;
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Journal update error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get today's entries
router.get('/today', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'SELECT * FROM journal_entries WHERE user_id = $1 AND entry_date = CURRENT_DATE ORDER BY created_at DESC',
      [req.userId]
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Journal today error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get journal history
router.get('/history', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      'SELECT * FROM journal_entries WHERE user_id = $1 ORDER BY entry_date DESC, created_at DESC LIMIT $2 OFFSET $3',
      [req.userId, limit, offset]
    );

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM journal_entries WHERE user_id = $1',
      [req.userId]
    );

    res.json({
      entries: result.rows,
      total: parseInt(countResult.rows[0].count),
      page,
      totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit),
    });
  } catch (error) {
    console.error('Journal history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a journal entry
router.delete('/:id', async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const result = await pool.query(
      'DELETE FROM journal_entries WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.userId]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'Entry not found' });
      return;
    }

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    console.error('Journal delete error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
