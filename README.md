# OSN EPG Application

A complete, production-ready web application for fetching, parsing, storing, and searching OSN TV schedule (EPG) data.

![OSN EPG](https://img.shields.io/badge/OSN-EPG%20Application-red)
![Node.js](https://img.shields.io/badge/Node.js-v18+-green)
![React](https://img.shields.io/badge/React-18-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)

## Features

- 🔍 **Advanced Search** - Real-time search with autocomplete suggestions
- 📺 **Multi-Channel Support** - Browse schedules across all OSN channels
- 🎬 **Program Details** - View complete program information with all showtimes
- 🎯 **Smart Filtering** - Filter by channel, type, date range
- 📱 **Responsive Design** - Mobile-first, works on all devices
- ⚡ **Fast Performance** - Optimized database queries with full-text search
- 🔄 **Auto-Updates** - Scheduled daily EPG data updates
- 🎨 **Modern UI** - Clean, Netflix-inspired interface

## Technology Stack

### Backend
- **Node.js** with Express - RESTful API server
- **PostgreSQL** - Database with optimized indexes
- **node-cron** - Scheduled EPG updates
- **axios** - HTTP client for fetching EPG data
- **xml2js** - XMLTV parser
- **cheerio** - HTML/XML parsing

### Frontend
- **React 18** - UI framework
- **Vite** - Fast development and build tool
- **CSS3** - Modern styling with CSS Grid/Flexbox

### Database
- **PostgreSQL 15** with pg_trgm extension for fuzzy search
- Full-text search indexes
- Optimized queries for fast results

## Prerequisites

- Node.js v18 or higher
- PostgreSQL 15 or higher
- npm or yarn

## Installation

### Option 1: Quick Start with Docker

1. **Clone the repository**
```bash
git clone <repository-url>
cd osn-epg-app
```

2. **Start with Docker Compose**
```bash
docker-compose up
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

### Option 2: Manual Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd osn-epg-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up PostgreSQL**

Create a PostgreSQL database:
```sql
CREATE DATABASE osn_epg;
```

4. **Configure environment variables**

Copy `.env.example` to `.env` and update values:
```bash
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=osn_epg
DB_USER=postgres
DB_PASSWORD=your_password
PORT=3000
```

5. **Run database migrations**
```bash
npm run db:migrate
```

6. **Seed sample data** (optional)
```bash
npm run db:seed
```

7. **Start the application**
```bash
npm run dev
```

The application will start:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 1. Search Programs
Search for programs by title or description.

**Endpoint:** `GET /api/search`

**Query Parameters:**
- `q` (required) - Search query
- `channel` (optional) - Filter by channel ID or name
- `type` (optional) - Filter by program type (movie, episode, sport, news, show)
- `from` (optional) - Start date (YYYY-MM-DD)
- `to` (optional) - End date (YYYY-MM-DD)
- `limit` (optional) - Results per page (default: 50)
- `offset` (optional) - Pagination offset (default: 0)

**Example:**
```bash
curl "http://localhost:3000/api/search?q=batman&type=movie"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "The Dark Knight",
      "type": "movie",
      "description": "Batman faces the Joker...",
      "start_time": "2024-01-15T20:00:00Z",
      "end_time": "2024-01-15T22:32:00Z",
      "date": "2024-01-15",
      "channel_name": "OSN Movies First",
      "channel_id": 1
    }
  ],
  "pagination": {
    "total": 1,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

#### 2. Get Autocomplete Suggestions
Get title suggestions for search autocomplete.

**Endpoint:** `GET /api/search/autocomplete`

**Query Parameters:**
- `q` (required) - Search query (minimum 2 characters)

**Example:**
```bash
curl "http://localhost:3000/api/search/autocomplete?q=bat"
```

#### 3. Get Program Details
Get detailed information about a program including all showtimes.

**Endpoint:** `GET /api/programs/:id`

**Example:**
```bash
curl "http://localhost:3000/api/programs/1"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "program": { /* program details */ },
    "showtimes": [ /* array of all upcoming showtimes */ ]
  }
}
```

#### 4. Get All Programs
Get programs with optional filters.

**Endpoint:** `GET /api/programs`

**Query Parameters:**
- `channel` (optional) - Filter by channel
- `type` (optional) - Filter by type
- `date` (optional) - Filter by date
- `upcoming` (optional) - Show only upcoming programs (default: true)
- `limit` (optional) - Results per page (default: 50)
- `offset` (optional) - Pagination offset (default: 0)

#### 5. List All Channels
Get all available channels.

**Endpoint:** `GET /api/channels`

**Example:**
```bash
curl "http://localhost:3000/api/channels"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "OSN Movies First",
      "osn_id": "osn_movies_first",
      "active": true,
      "program_count": 150
    }
  ]
}
```

#### 6. Get Channel Details
Get details for a specific channel.

**Endpoint:** `GET /api/channels/:id`

#### 7. Get Schedule for Channel
Get schedule for a specific channel and date.

**Endpoint:** `GET /api/schedule/:channel`

**Query Parameters:**
- `date` (optional) - Date in YYYY-MM-DD format

**Example:**
```bash
curl "http://localhost:3000/api/schedule/osn_movies_first?date=2024-01-15"
```

#### 8. Trigger EPG Update
Manually trigger an EPG data update.

**Endpoint:** `POST /api/schedule/fetch`

**Example:**
```bash
curl -X POST "http://localhost:3000/api/schedule/fetch"
```

#### 9. Get Update Status
Get the last EPG update status.

**Endpoint:** `GET /api/schedule/status`

## Database Schema

### Tables

#### channels
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR) - Channel name
- aliases (TEXT[]) - Alternate names
- osn_id (VARCHAR) - Unique OSN identifier
- active (BOOLEAN) - Is channel active
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### programs
```sql
- id (SERIAL PRIMARY KEY)
- channel_id (INTEGER) - References channels(id)
- title (VARCHAR) - Program title
- type (VARCHAR) - movie, series, episode, show, sport, news
- description (TEXT) - Program description
- season (INTEGER) - Season number (for series)
- episode (INTEGER) - Episode number (for series)
- start_time (TIMESTAMP) - Start time
- end_time (TIMESTAMP) - End time
- date (DATE) - Broadcast date
- raw_data (JSONB) - Original EPG data
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### program_search
```sql
- program_id (INTEGER PRIMARY KEY) - References programs(id)
- searchable_title (TEXT) - Normalized title for search
- searchable_description (TEXT) - Normalized description
- tsv_title (tsvector) - Full-text search vector for title
- tsv_description (tsvector) - Full-text search vector for description
```

### Indexes

The database uses optimized indexes for fast queries:
- GIN index on `title` for fuzzy matching
- B-tree index on `date`, `channel_id`, `start_time`
- Full-text search indexes on `tsv_title` and `tsv_description`
- Composite index on `(channel_id, date)` for schedule queries

## EPG Data Sources

### Configuring Data Sources

Update the `.env` file with your EPG data sources:

```env
EPG_SOURCE_PRIMARY=https://example.com/osn/epg.xml
EPG_SOURCE_FALLBACK=https://example.com/osn/epg-backup.xml
```

### Supported Formats

The application supports XMLTV format. Example XMLTV structure:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<tv>
  <channel id="osn_movies_first">
    <display-name>OSN Movies First</display-name>
  </channel>
  <programme start="20240115200000 +0000" stop="20240115223200 +0000" channel="osn_movies_first">
    <title>The Dark Knight</title>
    <desc>Batman faces the Joker in this epic thriller.</desc>
    <category>Movie</category>
  </programme>
</tv>
```

### Adding New Channels

1. Add the channel to the database:
```sql
INSERT INTO channels (name, osn_id, aliases)
VALUES ('New Channel', 'new_channel_id', ARRAY['Alternate Name']);
```

2. The EPG fetcher will automatically import programs for this channel on the next update.

### Custom EPG Sources

To implement a custom EPG source:

1. Edit `server/epg/fetcher.js`
2. Add a new fetch method (e.g., `fetchFromCustomAPI`)
3. Parse the data into the standard format:
```javascript
{
  channelId: 'string',
  title: 'string',
  type: 'movie|episode|sport|news|show',
  description: 'string',
  season: number | null,
  episode: number | null,
  startTime: Date,
  endTime: Date,
  date: 'YYYY-MM-DD',
  rawData: object
}
```

## Automatic Updates

EPG data is automatically updated based on the cron schedule in `.env`:

```env
EPG_UPDATE_CRON=0 2 * * *  # Daily at 2 AM
```

Common cron patterns:
- `0 2 * * *` - Daily at 2 AM
- `0 */6 * * *` - Every 6 hours
- `0 0 * * 0` - Weekly on Sunday at midnight

To manually trigger an update:
```bash
curl -X POST http://localhost:3000/api/schedule/fetch
```

## Development

### Project Structure
```
osn-epg-app/
├── server/                 # Backend code
│   ├── db/                # Database configuration
│   │   ├── config.js      # Database connection
│   │   ├── schema.sql     # Database schema
│   │   ├── migrate.js     # Migration script
│   │   └── seed.js        # Seed data script
│   ├── epg/               # EPG fetching logic
│   │   └── fetcher.js     # EPG fetcher and parser
│   ├── routes/            # API routes
│   │   ├── channels.js    # Channel endpoints
│   │   ├── programs.js    # Program endpoints
│   │   ├── schedule.js    # Schedule endpoints
│   │   └── search.js      # Search endpoints
│   └── index.js           # Express server
├── src/                   # Frontend code
│   ├── components/        # React components
│   │   ├── Header.jsx
│   │   ├── SearchBar.jsx
│   │   ├── Filters.jsx
│   │   ├── Results.jsx
│   │   ├── ProgramCard.jsx
│   │   └── ProgramModal.jsx
│   ├── App.jsx            # Main app component
│   ├── api.js             # API client functions
│   ├── index.css          # Global styles
│   └── main.jsx           # React entry point
├── docker-compose.yml     # Docker configuration
├── Dockerfile             # Docker image
├── vite.config.js         # Vite configuration
├── package.json           # Dependencies
└── README.md              # This file
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

### Code Style

The project follows standard JavaScript/React conventions:
- ES6+ syntax
- Functional React components with hooks
- Async/await for asynchronous operations
- Descriptive variable and function names

### Building for Production

1. **Build the frontend**
```bash
npm run build
```

2. **Set production environment**
```bash
export NODE_ENV=production
```

3. **Start the server**
```bash
node server/index.js
```

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DB_HOST=your-database-host
DB_PORT=5432
DB_NAME=osn_epg
DB_USER=your-db-user
DB_PASSWORD=your-secure-password
PORT=3000
EPG_SOURCE_PRIMARY=your-epg-source
EPG_UPDATE_CRON=0 2 * * *
```

### Docker Deployment

1. Build the image:
```bash
docker build -t osn-epg-app .
```

2. Run with docker-compose:
```bash
docker-compose up -d
```

### Nginx Reverse Proxy (Optional)

Example Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:5173;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
```

## Troubleshooting

### Database Connection Issues

If you get connection errors:
1. Verify PostgreSQL is running: `pg_isready`
2. Check credentials in `.env`
3. Ensure database exists: `psql -l`

### EPG Update Fails

If EPG updates fail:
1. Check EPG source URLs in `.env`
2. Review logs for error messages
3. Manually trigger update: `POST /api/schedule/fetch`
4. Verify network connectivity to EPG sources

### Frontend Not Loading

1. Clear browser cache
2. Check console for errors
3. Verify API is running: `curl http://localhost:3000/health`
4. Rebuild frontend: `npm run build`

### Search Not Working

1. Verify PostgreSQL extensions are installed:
```sql
SELECT * FROM pg_extension WHERE extname = 'pg_trgm';
```

2. If missing, install it:
```sql
CREATE EXTENSION pg_trgm;
```

## Performance Optimization

### Database
- Regularly run `VACUUM ANALYZE` on the database
- Monitor slow queries with `pg_stat_statements`
- Add indexes for frequently searched fields

### Application
- Use connection pooling (already configured)
- Cache frequently accessed data
- Implement rate limiting for API endpoints

## Security Considerations

1. **Database**: Use strong passwords and restrict access
2. **API**: Implement rate limiting and authentication for production
3. **Environment Variables**: Never commit `.env` to version control
4. **Input Validation**: All user inputs are sanitized
5. **CORS**: Configure appropriate CORS settings for production

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create an issue on GitHub
- Email: support@example.com

## Acknowledgments

- OSN for TV schedule data
- PostgreSQL team for the excellent database
- React and Node.js communities

---

**Built with ❤️ for OSN viewers**
