#!/bin/bash

# OSN EPG Application Setup Script
# This script helps you set up the application quickly

set -e

echo "=================================="
echo "OSN EPG Application Setup"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
echo "Checking Node.js..."
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version must be 18 or higher${NC}"
    echo "Current version: $(node -v)"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"

# Check PostgreSQL
echo ""
echo "Checking PostgreSQL..."
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL not found${NC}"
    echo "Would you like to use Docker instead? (y/n)"
    read -r use_docker
    if [[ "$use_docker" =~ ^[Yy]$ ]]; then
        echo "Setting up with Docker..."
        if ! command -v docker &> /dev/null; then
            echo -e "${RED}❌ Docker is not installed${NC}"
            echo "Please install Docker from https://www.docker.com/"
            exit 1
        fi
        docker-compose up -d
        echo -e "${GREEN}✅ Docker containers started${NC}"
        echo ""
        echo "Application is starting..."
        echo "Frontend: http://localhost:5173"
        echo "Backend: http://localhost:3000"
        echo ""
        echo "Run 'docker-compose logs -f' to view logs"
        exit 0
    else
        echo -e "${RED}❌ PostgreSQL is required${NC}"
        exit 1
    fi
fi

echo -e "${GREEN}✅ PostgreSQL found${NC}"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm install
echo -e "${GREEN}✅ Dependencies installed${NC}"

# Setup .env
echo ""
if [ ! -f .env ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created${NC}"
    echo -e "${YELLOW}⚠️  Please update .env with your database credentials${NC}"
else
    echo -e "${GREEN}✅ .env file already exists${NC}"
fi

# Check database connection
echo ""
echo "Checking database connection..."
DB_HOST=$(grep DB_HOST .env | cut -d '=' -f2)
DB_PORT=$(grep DB_PORT .env | cut -d '=' -f2)
DB_NAME=$(grep DB_NAME .env | cut -d '=' -f2)
DB_USER=$(grep DB_USER .env | cut -d '=' -f2)

# Test connection
if PGPASSWORD=$(grep DB_PASSWORD .env | cut -d '=' -f2) psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c '\q' 2>/dev/null; then
    echo -e "${GREEN}✅ Database connection successful${NC}"
    
    # Check if database exists
    if PGPASSWORD=$(grep DB_PASSWORD .env | cut -d '=' -f2) psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -c '\q' 2>/dev/null; then
        echo -e "${GREEN}✅ Database '$DB_NAME' exists${NC}"
    else
        echo -e "${YELLOW}⚠️  Database '$DB_NAME' does not exist${NC}"
        echo "Creating database..."
        PGPASSWORD=$(grep DB_PASSWORD .env | cut -d '=' -f2) psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null || echo "Database may already exist"
        echo -e "${GREEN}✅ Database created${NC}"
    fi
else
    echo -e "${RED}❌ Could not connect to database${NC}"
    echo "Please check your .env file and ensure PostgreSQL is running"
    exit 1
fi

# Run migrations
echo ""
echo "Running database migrations..."
npm run db:migrate
echo -e "${GREEN}✅ Migrations completed${NC}"

# Seed data
echo ""
echo "Would you like to seed sample data? (y/n)"
read -r seed_data
if [[ "$seed_data" =~ ^[Yy]$ ]]; then
    npm run db:seed
    echo -e "${GREEN}✅ Sample data added${NC}"
fi

# Success message
echo ""
echo "=================================="
echo -e "${GREEN}✅ Setup completed successfully!${NC}"
echo "=================================="
echo ""
echo "To start the application, run:"
echo "  npm run dev"
echo ""
echo "Then open in your browser:"
echo "  Frontend: http://localhost:5173"
echo "  Backend: http://localhost:3000"
echo ""
echo "For more information, see README.md"
echo ""
