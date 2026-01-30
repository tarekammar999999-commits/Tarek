# Quick Start Guide

This guide will get you up and running in 5 minutes.

## Prerequisites

- Node.js 18+
- PostgreSQL 15+ (or use Docker)

## Option 1: Docker (Recommended)

The easiest way to get started:

```bash
# 1. Clone and enter directory
cd osn-epg-app

# 2. Start everything with Docker
docker-compose up

# 3. Wait for services to start, then open:
# Frontend: http://localhost:5173
# Backend: http://localhost:3000
```

Done! The application will automatically:
- Set up PostgreSQL database
- Run migrations
- Generate sample data
- Start the server and frontend

## Option 2: Manual Setup (5 minutes)

### Step 1: Install PostgreSQL

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**macOS:**
```bash
brew install postgresql@15
brew services start postgresql@15
```

**Windows:**
Download and install from https://www.postgresql.org/download/windows/

### Step 2: Create Database

```bash
# Login to PostgreSQL
sudo -u postgres psql

# Create database and exit
CREATE DATABASE osn_epg;
\q
```

### Step 3: Setup Application

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your database password
# nano .env or use your favorite editor

# 4. Run database migrations
npm run db:migrate

# 5. Add sample data (optional but recommended)
npm run db:seed

# 6. Start the application
npm run dev
```

### Step 4: Open in Browser

- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

## First Steps

### 1. Search for Programs

Try searching for:
- "Breaking Bad"
- "Dark Knight"
- "Mission Impossible"

### 2. Filter Results

Use the filters to narrow down:
- Select a channel
- Choose program type (Movie, Series, etc.)
- Pick a date range

### 3. View Details

Click any program card to see:
- Full description
- All upcoming showtimes
- Channel information

### 4. Update EPG Data

Click the "Refresh" button in the header to trigger a manual EPG update.

## Common Issues

### Database Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solution:** Make sure PostgreSQL is running:
```bash
sudo systemctl status postgresql
# or
brew services list
```

### Port Already in Use

```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:** Change the port in `.env`:
```env
PORT=3001
```

### No Search Results

**Solution:** Run the seeder to add sample data:
```bash
npm run db:seed
```

## Next Steps

1. **Configure EPG Sources:** Edit `.env` to add real OSN EPG data sources
2. **Add Channels:** See README.md for how to add new channels
3. **Customize UI:** Modify React components in `src/components/`
4. **Deploy:** Check README.md for production deployment guide

## Getting Help

- Check the full [README.md](README.md) for detailed documentation
- Review API documentation in README.md
- Check troubleshooting section in README.md

## Useful Commands

```bash
# Development
npm run dev              # Start both frontend and backend
npm run server:dev       # Start backend only
npm run client:dev       # Start frontend only

# Database
npm run db:migrate       # Run migrations
npm run db:seed          # Seed sample data

# Production
npm run build            # Build frontend for production
```

Enjoy using the OSN EPG Application! 🎬📺
