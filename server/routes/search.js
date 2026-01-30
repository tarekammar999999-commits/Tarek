import express from 'express';
import { query } from '../db/config.js';

const router = express.Router();

// GET /api/search?q=<query>&channel=<channel>&type=<type>&from=<date>&to=<date>
router.get('/', async (req, res) => {
  try {
    const { 
      q, 
      channel, 
      type, 
      from, 
      to, 
      limit = 50, 
      offset = 0 
    } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const searchTerm = q.trim();
    const params = [];
    let paramIndex = 1;

    // Base query with search
    let queryText = `
      SELECT 
        p.id,
        p.title,
        p.type,
        p.description,
        p.season,
        p.episode,
        p.start_time,
        p.end_time,
        p.date,
        c.name as channel_name,
        c.id as channel_id,
        CASE 
          WHEN LOWER(p.title) = LOWER($${paramIndex}) THEN 1
          WHEN LOWER(p.title) LIKE LOWER($${paramIndex + 1}) THEN 2
          WHEN LOWER(p.title) LIKE LOWER($${paramIndex + 2}) THEN 3
          ELSE 4
        END as rank
      FROM programs p
      JOIN channels c ON p.channel_id = c.id
      WHERE c.active = true
        AND p.date >= CURRENT_DATE
        AND (
          LOWER(p.title) LIKE LOWER($${paramIndex + 2})
          OR LOWER(p.description) LIKE LOWER($${paramIndex + 2})
        )
    `;

    params.push(searchTerm, `${searchTerm}%`, `%${searchTerm}%`);
    paramIndex += 3;

    // Add channel filter
    if (channel) {
      queryText += ` AND (c.osn_id = $${paramIndex} OR LOWER(c.name) = LOWER($${paramIndex}))`;
      params.push(channel);
      paramIndex++;
    }

    // Add type filter
    if (type) {
      queryText += ` AND p.type = $${paramIndex}`;
      params.push(type);
      paramIndex++;
    }

    // Add date range filters
    if (from) {
      queryText += ` AND p.date >= $${paramIndex}`;
      params.push(from);
      paramIndex++;
    }

    if (to) {
      queryText += ` AND p.date <= $${paramIndex}`;
      params.push(to);
      paramIndex++;
    }

    // Order by rank and date
    queryText += `
      ORDER BY rank ASC, p.date ASC, p.start_time ASC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    params.push(parseInt(limit), parseInt(offset));

    const result = await query(queryText, params);

    // Get total count for pagination
    let countQuery = `
      SELECT COUNT(*) as total
      FROM programs p
      JOIN channels c ON p.channel_id = c.id
      WHERE c.active = true
        AND p.date >= CURRENT_DATE
        AND (
          LOWER(p.title) LIKE LOWER($1)
          OR LOWER(p.description) LIKE LOWER($1)
        )
    `;

    const countParams = [`%${searchTerm}%`];
    let countParamIndex = 2;

    if (channel) {
      countQuery += ` AND (c.osn_id = $${countParamIndex} OR LOWER(c.name) = LOWER($${countParamIndex}))`;
      countParams.push(channel);
      countParamIndex++;
    }

    if (type) {
      countQuery += ` AND p.type = $${countParamIndex}`;
      countParams.push(type);
      countParamIndex++;
    }

    if (from) {
      countQuery += ` AND p.date >= $${countParamIndex}`;
      countParams.push(from);
      countParamIndex++;
    }

    if (to) {
      countQuery += ` AND p.date <= $${countParamIndex}`;
      countParams.push(to);
      countParamIndex++;
    }

    const countResult = await query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: (parseInt(offset) + result.rows.length) < total
      }
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: 'Search failed',
      error: error.message
    });
  }
});

// GET /api/search/autocomplete?q=<query>
router.get('/autocomplete', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: []
      });
    }

    const searchTerm = q.trim();
    
    const result = await query(
      `SELECT DISTINCT title
       FROM programs
       WHERE LOWER(title) LIKE LOWER($1)
         AND date >= CURRENT_DATE
       ORDER BY title
       LIMIT 10`,
      [`%${searchTerm}%`]
    );

    res.json({
      success: true,
      data: result.rows.map(r => r.title)
    });
  } catch (error) {
    console.error('Autocomplete error:', error);
    res.status(500).json({
      success: false,
      message: 'Autocomplete failed',
      error: error.message
    });
  }
});

export default router;
