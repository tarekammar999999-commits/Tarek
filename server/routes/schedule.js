import express from 'express';
import { query } from '../db/config.js';
import epgFetcher from '../epg/fetcher.js';

const router = express.Router();

// POST /api/schedule/fetch - Trigger EPG fetch and update
router.post('/fetch', async (req, res) => {
  try {
    const result = await epgFetcher.updateEPG();
    res.json({
      success: true,
      message: 'EPG update completed',
      data: result,
      lastUpdate: epgFetcher.getLastUpdate()
    });
  } catch (error) {
    console.error('EPG fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update EPG data',
      error: error.message
    });
  }
});

// GET /api/schedule/:channel - Get schedule for specific channel
router.get('/:channel', async (req, res) => {
  try {
    const { channel } = req.params;
    const { date } = req.query;
    
    let queryText = `
      SELECT p.*, c.name as channel_name
      FROM programs p
      JOIN channels c ON p.channel_id = c.id
      WHERE (c.osn_id = $1 OR LOWER(c.name) = LOWER($1))
    `;
    
    const params = [channel];
    
    if (date) {
      queryText += ' AND p.date = $2';
      params.push(date);
    } else {
      queryText += ' AND p.date >= CURRENT_DATE';
    }
    
    queryText += ' ORDER BY p.start_time ASC';
    
    const result = await query(queryText, params);
    
    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length
    });
  } catch (error) {
    console.error('Schedule fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch schedule',
      error: error.message
    });
  }
});

// GET /api/schedule/status - Get last update status
router.get('/status', async (req, res) => {
  try {
    const lastUpdate = epgFetcher.getLastUpdate();
    const programCount = await query(
      'SELECT COUNT(*) as count FROM programs WHERE date >= CURRENT_DATE'
    );
    
    res.json({
      success: true,
      lastUpdate,
      upcomingPrograms: parseInt(programCount.rows[0].count)
    });
  } catch (error) {
    console.error('Status fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch status',
      error: error.message
    });
  }
});

export default router;
