# Far Car Fix - Backend API

## 🎉 Complete Backend Architecture

A production-ready Node.js/TypeScript backend for the Far Car Fix AI-based vehicle breakdown assistant.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Database Setup](#database-setup)
- [Environment Variables](#environment-variables)
- [Running the Server](#running-the-server)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Deployment](#deployment)

## ✨ Features

### Core Functionality
- ✅ **AI-Powered Diagnosis**: OpenAI GPT-4 Vision integration for vehicle issue detection
- ✅ **Image Upload & Validation**: Smart image quality checking and S3 storage
- ✅ **Mechanic Matching**: Location-based mechanic finding with distance calculation
- ✅ **Service Requests**: Complete workflow from request to completion
- ✅ **Ratings & Reviews**: Mechanic rating system with detailed feedback
- ✅ **Real-time Notifications**: Push notifications for users and mechanics

### Security & Performance
- ✅ **JWT Authentication**: Secure token-based authentication
- ✅ **Rate Limiting**: Redis-backed rate limiting for API protection
- ✅ **Input Validation**: Joi schema validation for all endpoints
- ✅ **Error Handling**: Comprehensive error handling and logging
- ✅ **API Logging**: Database logging of all API requests
- ✅ **CORS & Helmet**: Security headers and CORS configuration

### Database
- ✅ **PostgreSQL**: Production-ready relational database
- ✅ **Sequelize ORM**: Type-safe database operations
- ✅ **10 Core Tables**: Complete schema with relationships
- ✅ **Indexes**: Optimized queries with proper indexing
- ✅ **Triggers**: Auto-updating timestamps

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript 5.x
- **Framework**: Express.js
- **Database**: PostgreSQL 14+
- **ORM**: Sequelize + Sequelize-TypeScript
- **Cache**: Redis
- **Authentication**: JWT + bcrypt
- **AI**: OpenAI GPT-4 Vision API
- **Storage**: AWS S3
- **Image Processing**: Sharp
- **Validation**: Joi
- **Logging**: Winston
- **Testing**: Jest

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.ts              # Database configuration
│   ├── controllers/
│   │   ├── authController.ts        # Authentication logic
│   │   ├── diagnosisController.ts   # AI diagnosis logic
│   │   └── mechanicController.ts    # Mechanic services logic
│   ├── middleware/
│   │   ├── authMiddleware.ts        # JWT verification
│   │   ├── validationMiddleware.ts  # Request validation
│   │   ├── errorHandler.ts          # Error handling
│   │   ├── uploadMiddleware.ts      # File upload handling
│   │   ├── rateLimiter.ts           # Rate limiting
│   │   └── apiLogger.ts             # API logging
│   ├── models/
│   │   ├── User.ts                  # User model
│   │   ├── Mechanic.ts              # Mechanic model
│   │   ├── UserReport.ts            # Diagnosis report model
│   │   ├── VehicleIssue.ts          # Vehicle issues database
│   │   ├── MechanicRequest.ts       # Service request model
│   │   ├── RatingReview.ts          # Reviews model
│   │   ├── FlaggedUpload.ts         # Flagged content model
│   │   ├── ApiLog.ts                # API logs model
│   │   ├── Notification.ts          # Notifications model
│   │   └── index.ts                 # Model exports
│   ├── routes/
│   │   ├── authRoutes.ts            # Auth endpoints
│   │   ├── diagnosisRoutes.ts       # Diagnosis endpoints
│   │   ├── mechanicRoutes.ts        # Mechanic endpoints
│   │   └── userRoutes.ts            # User endpoints
│   ├── services/
│   │   ├── aiDiagnosisService.ts    # OpenAI integration
│   │   ├── imageValidationService.ts # Image processing
│   │   ├── notificationService.ts   # Notifications
│   │   └── authService.ts           # JWT management
│   ├── utils/
│   │   └── logger.ts                # Winston logger
│   ├── database/
│   │   └── schema.sql               # PostgreSQL schema
│   └── server.ts                    # Main server file
├── .env                             # Environment variables
├── .env.example                     # Environment template
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
└── README_COMPLETE.md               # This file
```

## 🚀 Installation

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- AWS Account (for S3)
- OpenAI API Key

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Install PostgreSQL

**macOS (Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
```

**Windows:**
Download from https://www.postgresql.org/download/windows/

### Step 3: Install Redis

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt install redis-server
sudo systemctl start redis
```

**Windows:**
Download from https://redis.io/download

## 💾 Database Setup

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE farcarfix;

# Create user (optional)
CREATE USER farcarfix_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE farcarfix TO farcarfix_user;

# Exit
\q
```

### Run Schema

```bash
# Run the schema file
psql -U postgres -d farcarfix -f src/database/schema.sql
```

### Verify Tables

```bash
psql -U postgres -d farcarfix

# List tables
\dt

# Should show:
# - vehicle_issues
# - users
# - user_reports
# - mechanics
# - mechanic_requests
# - ratings_reviews
# - flagged_uploads
# - api_logs
# - ai_training_data
# - notifications
```

## 🔐 Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Required Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=farcarfix
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Secrets (CHANGE THESE!)
JWT_ACCESS_SECRET=your-super-secret-access-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key

# AWS S3
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_S3_BUCKET=farcarfix-uploads

# Redis
REDIS_URL=redis://localhost:6379
```

## 🏃 Running the Server

### Development Mode

```bash
npm run dev
```

Server will start on http://localhost:5000

### Production Mode

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

### Watch Mode

```bash
npm run dev
```

## 📡 API Endpoints

### Authentication

```
POST   /api/auth/register/user          - Register new user
POST   /api/auth/register/mechanic      - Register new mechanic
POST   /api/auth/login/user             - User login
POST   /api/auth/login/mechanic         - Mechanic login
POST   /api/auth/refresh                - Refresh access token
POST   /api/auth/logout                 - Logout
POST   /api/auth/password/reset-request - Request password reset
POST   /api/auth/password/reset         - Reset password
POST   /api/auth/email/verify           - Verify email
```

### Diagnosis

```
POST   /api/diagnosis/upload            - Upload image for diagnosis
GET    /api/diagnosis/reports/:id       - Get diagnosis report
GET    /api/diagnosis/history           - Get user's diagnosis history
GET    /api/diagnosis/issues/search     - Search vehicle issues
GET    /api/diagnosis/issues/:id        - Get issue details
```

### Mechanics

```
GET    /api/mechanics/nearby            - Find nearby mechanics
POST   /api/mechanics/request           - Request mechanic service
GET    /api/mechanics/requests/:id      - Get request details
PUT    /api/mechanics/requests/:id/cancel - Cancel request
POST   /api/mechanics/requests/:id/rate - Rate mechanic
GET    /api/mechanics/:id               - Get mechanic profile
```

### Users

```
GET    /api/users/profile               - Get user profile
PUT    /api/users/profile               - Update user profile
DELETE /api/users/account               - Delete user account
```

### Health Check

```
GET    /health                          - Server health status
```

## 🧪 Testing

### Run Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

### Test Coverage

```bash
npm run test:coverage
```

## 📊 API Testing with Postman/Thunder Client

### Example: Register User

```http
POST http://localhost:5000/api/auth/register/user
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "vehicle_make": "Toyota",
  "vehicle_model": "Camry",
  "vehicle_year": 2020
}
```

### Example: Upload Image for Diagnosis

```http
POST http://localhost:5000/api/diagnosis/upload
Authorization: Bearer YOUR_ACCESS_TOKEN
Content-Type: multipart/form-data

image: [file]
user_description: "Engine making strange noise"
location_lat: 40.7128
location_long: -74.0060
```

### Example: Find Nearby Mechanics

```http
GET http://localhost:5000/api/mechanics/nearby?lat=40.7128&long=-74.0060&radius=50
```

## 🚢 Deployment

### Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: farcarfix
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

### Deploy to AWS/Heroku/DigitalOcean

1. Set up PostgreSQL database
2. Set up Redis instance
3. Configure environment variables
4. Deploy application
5. Run database migrations
6. Set up SSL/TLS certificates

## 📝 License

MIT License - see LICENSE file for details

## 👥 Contributors

- Your Team

## 🆘 Support

For issues and questions:
- GitHub Issues: [your-repo/issues]
- Email: support@farcarfix.com

---

**Built with ❤️ for Far Car Fix**
