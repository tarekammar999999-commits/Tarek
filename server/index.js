import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cron from 'node-cron';
import scheduleRoutes from './routes/schedule.js';
import searchRoutes from './routes/search.js';
import programsRoutes from './routes/programs.js';
import channelsRoutes from './routes/channels.js';
import epgFetcher from './epg/fetcher.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    lastEpgUpdate: epgFetcher.getLastUpdate()
  });
});

// API Routes
app.use('/api/schedule', scheduleRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/programs', programsRoutes);
app.use('/api/channels', channelsRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║        OSN EPG Application Server                    ║
║                                                       ║
║        Server running on http://localhost:${PORT}       ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `);
  
  // Initial EPG update on startup
  console.log('Performing initial EPG data update...');
  epgFetcher.updateEPG()
    .then(() => console.log('✅ Initial EPG update completed'))
    .catch(err => console.error('❌ Initial EPG update failed:', err.message));
});

// Schedule automatic EPG updates
const cronSchedule = process.env.EPG_UPDATE_CRON || '0 2 * * *'; // Default: 2 AM daily
cron.schedule(cronSchedule, () => {
  console.log('Running scheduled EPG update...');
  epgFetcher.updateEPG()
    .then(() => console.log('✅ Scheduled EPG update completed'))
    .catch(err => console.error('❌ Scheduled EPG update failed:', err.message));
});

console.log(`Automatic EPG updates scheduled: ${cronSchedule}`);

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});
