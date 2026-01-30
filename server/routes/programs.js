import express from 'express';
import { query } from '../db/config.js';

const router = express.Router();

// GET /api/programs/:id - Get program details with all showtimes
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get the specific program
    const programResult = await query(
      `SELECT p.*, c.name as channel_name, c.id as channel_id
       FROM programs p
       JOIN channels c ON p.channel_id = c.id
       WHERE p.id = $1`,
      [id]
    );

    if (programResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Program not found'
      });
    }

    const program = programResult.rows[0];

    // Get all future showtimes for this program title
    const showtimesResult = await query(
      `SELECT p.*, c.name as channel_name, c.id as channel_id
       FROM programs p
       JOIN channels c ON p.channel_id = c.id
       WHERE p.title = $1
         AND p.date >= CURRENT_DATE
         AND p.start_time >= NOW()
       ORDER BY p.start_time ASC`,
      [program.title]
    );

    res.json({
      success: true,
      data: {
        program,
        showtimes: showtimesResult.rows
      }
    });
  } catch (error) {
    console.error('Program fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch program details',
      error: error.message
    });
  }
});

// GET /api/programs - Get programs with filters
router.get('/', async (req, res) => {
  try {
    const { 
      channel, 
      type, 
      date,
      upcoming = 'true',
      limit = 50, 
      offset = 0 
    } = req.query;

    const params = [];
    let paramIndex = 1;

    let queryText = `
      SELECT p.*, c.name as channel_name, c.id as channel_id
      FROM programs p
      JOIN channels c ON p.channel_id = c.id
      WHERE c.active = true
    `;

    // Filter upcoming programs
    if (upcoming === 'true') {
      queryText += ` AND p.start_time >= NOW()`;
    }

    // Channel filter
    if (channel) {
      queryText += ` AND (c.osn_id = $${paramIndex} OR LOWER(c.name) = LOWER($${paramIndex}))`;
      params.push(channel);
      paramIndex++;
    }

    // Type filter
    if (type) {
      queryText += ` AND p.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    // Date filter
    if (date) {
      queryText += ` AND p.date = $${paramIndex}`;
      params.push(date);
      paramIndex++;
    } else if (upcoming === 'true') {
      queryText += ` AND p.date >= CURRENT_DATE`;
    }

    queryText += `
      ORDER BY p.start_time ASC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(parseInt(limit), parseInt(offset));

    const result = await query(queryText, params);

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Programs fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch programs',
      error: error.message
    });
  }
});

export default router;
