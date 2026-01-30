import express from 'express';
import { query } from '../db/config.js';

const router = express.Router();

// GET /api/channels - List all available channels
router.get('/', async (req, res) => {
  try {
    const { active = 'true' } = req.query;
    
    let queryText = 'SELECT * FROM channels';
    const params = [];
    
    if (active === 'true') {
      queryText += ' WHERE active = true';
    }
    
    queryText += ' ORDER BY name ASC';
    
    const result = await query(queryText, params);
    
    // Get program count for each channel
    const channelsWithCounts = await Promise.all(
      result.rows.map(async (channel) => {
        const countResult = await query(
          `SELECT COUNT(*) as program_count
           FROM programs
           WHERE channel_id = $1 AND date >= CURRENT_DATE`,
          [channel.id]
        );
        
        return {
          ...channel,
          program_count: parseInt(countResult.rows[0].program_count)
        };
      })
    );
    
    res.json({
      success: true,
      data: channelsWithCounts,
      count: channelsWithCounts.length
    });
  } catch (error) {
    console.error('Channels fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch channels',
      error: error.message
    });
  }
});

// GET /api/channels/:id - Get specific channel details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await query(
      'SELECT * FROM channels WHERE id = $1 OR osn_id = $1',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found'
      });
    }
    
    // Get upcoming programs count
    const countResult = await query(
      `SELECT COUNT(*) as program_count
       FROM programs
       WHERE channel_id = $1 AND date >= CURRENT_DATE`,
      [result.rows[0].id]
    );
    
    res.json({
      success: true,
      data: {
        ...result.rows[0],
        program_count: parseInt(countResult.rows[0].program_count)
      }
    });
  } catch (error) {
    console.error('Channel fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch channel',
      error: error.message
    });
  }
});

export default router;
