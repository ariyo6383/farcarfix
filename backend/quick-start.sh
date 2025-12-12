#!/bin/bash

# Far Car Fix Backend - Quick Start Script
# This script helps you set up the backend quickly

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║   🚗 Far Car Fix Backend - Quick Start              ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) detected${NC}"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL is not installed${NC}"
    echo "Please install PostgreSQL 14+ from https://www.postgresql.org/"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✅ PostgreSQL detected${NC}"
fi

# Check if Redis is installed
if ! command -v redis-cli &> /dev/null; then
    echo -e "${YELLOW}⚠️  Redis is not installed${NC}"
    echo "Please install Redis from https://redis.io/"
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✅ Redis detected${NC}"
fi

echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install dependencies${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please edit .env file with your configuration${NC}"
    echo ""
    read -p "Press Enter to continue after editing .env..."
fi

echo ""
echo "🗄️  Database Setup"
echo "=================="
echo ""
echo "Please ensure PostgreSQL is running and create the database:"
echo ""
echo -e "${YELLOW}Commands to run:${NC}"
echo "  psql -U postgres"
echo "  CREATE DATABASE farcarfix;"
echo "  \\q"
echo ""
echo "Then run the schema:"
echo "  psql -U postgres -d farcarfix -f src/database/schema.sql"
echo ""
read -p "Have you completed the database setup? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Please complete database setup and run this script again${NC}"
    exit 1
fi

echo ""
echo "🔨 Building TypeScript..."
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build successful${NC}"
echo ""

echo "╔═══════════════════════════════════════════════════════╗"
echo "║                                                       ║"
echo "║   ✅ Setup Complete!                                 ║"
echo "║                                                       ║"
echo "╚═══════════════════════════════════════════════════════╝"
echo ""
echo "🚀 To start the server:"
echo ""
echo "  Development mode:  npm run dev"
echo "  Production mode:   npm start"
echo ""
echo "📚 Documentation:"
echo "  - README_COMPLETE.md"
echo "  - ARCHITECTURE.md"
echo "  - DEPLOYMENT_CHECKLIST.md"
echo ""
echo "🔗 API will be available at: http://localhost:5000"
echo ""
echo "Happy coding! 🎉"
