# Backend Setup Guide

## Prerequisites

Before starting, ensure you have the following installed:

1. **Node.js** (v18 or higher)
2. **MongoDB** (v6 or higher)
3. **Redis** (v7 or higher)

## Installation Steps

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Set Up MongoDB

#### Option A: Local MongoDB

1. Install MongoDB Community Edition from https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```
3. Verify MongoDB is running:
   ```bash
   mongosh
   ```

#### Option B: MongoDB Atlas (Cloud)

1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Add your IP address to whitelist
4. Create database user
5. Get connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)

### 3. Set Up Redis

#### Option A: Local Redis

**Windows:**
```bash
# Install via Chocolatey
choco install redis-64

# Or download from: https://github.com/microsoftarchive/redis/releases
# Start Redis
redis-server
```

**macOS:**
```bash
brew install redis
brew services start redis
```

**Linux:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

#### Option B: Redis Cloud

1. Create free account at https://redis.com/try-free/
2. Create database
3. Get connection details (host, port, password)

### 4. Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your configuration:

```env
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/farcarfix
# Or for Atlas: mongodb+srv://username:password@cluster.mongodb.net/farcarfix

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
# Or for Redis Cloud: 
# REDIS_HOST=redis-xxxxx.cloud.redislabs.com
# REDIS_PORT=12345
# REDIS_PASSWORD=your_password

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=24h
REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key
REFRESH_TOKEN_EXPIRES_IN=7d

# AWS S3 (for file uploads - will be configured later)
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1
AWS_S3_BUCKET=

# AI Inference Server (will be configured later)
AI_INFERENCE_URL=http://localhost:8000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### 5. Verify Setup

Run the development server:

```bash
npm run dev
```

You should see:
```
[INFO] MongoDB connected successfully
[INFO] Redis connected successfully
[INFO] Database seeded successfully
[INFO] Server running on port 5000
```

### 6. Test the API

Open your browser or use curl:

```bash
# Health check
curl http://localhost:5000/health

# API info
curl http://localhost:5000/api
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-12-11T..."
}
```

## Troubleshooting

### MongoDB Connection Issues

**Error: "MongoServerError: Authentication failed"**
- Check username and password in connection string
- Ensure database user has proper permissions

**Error: "MongooseServerSelectionError: connect ECONNREFUSED"**
- Verify MongoDB service is running
- Check if port 27017 is accessible
- For Atlas: verify IP whitelist

### Redis Connection Issues

**Error: "ECONNREFUSED 127.0.0.1:6379"**
- Verify Redis service is running
- Check if port 6379 is accessible

**Error: "NOAUTH Authentication required"**
- Add Redis password to .env file

### Port Already in Use

**Error: "EADDRINUSE: address already in use :::5000"**
- Change PORT in .env to different value (e.g., 5001)
- Or kill process using port 5000

## Next Steps

Once the backend is running successfully:

1. ✅ Phase 1 Complete - Backend foundation is set up
2. 📝 Next: Implement authentication (Phase 2, Task 5)
3. 📝 Then: File upload service (Phase 3, Task 8)

## Database Structure

The following collections are created automatically:

- **users** - User accounts (customers, mechanics, admins)
- **vehicle_issues** - Issue database with repair steps (seeded with 6 sample issues)
- **user_reports** - User-submitted diagnosis reports
- **mechanics** - Mechanic profiles and availability
- **service_tickets** - Mechanic dispatch tickets
- **audit_logs** - System audit trail (auto-expires after 90 days)
- **notifications** - Push notifications (auto-expires after 30 days)

## Useful Commands

```bash
# Development with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start

# Run tests
npm test

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

## MongoDB Compass (Optional)

For visual database management:

1. Download MongoDB Compass: https://www.mongodb.com/products/compass
2. Connect using your MongoDB URI
3. Browse collections and documents

## Redis Insight (Optional)

For visual Redis management:

1. Download Redis Insight: https://redis.com/redis-enterprise/redis-insight/
2. Connect to your Redis instance
3. View keys and cached data

## Support

If you encounter issues:
1. Check logs in `backend/logs/` directory
2. Verify all environment variables are set correctly
3. Ensure MongoDB and Redis are running
4. Check firewall settings for required ports (5000, 27017, 6379)
