# Far Car Fix - Backend Architecture Documentation

## ✅ COMPLETED COMPONENTS

### 1. Database Schema (PostgreSQL)
**File:** `src/database/schema.sql`

Complete production-ready schema with 10 tables:
- ✅ `vehicle_issues` - Vehicle problem database with repair steps
- ✅ `users` - User accounts and profiles
- ✅ `user_reports` - AI diagnosis reports with images
- ✅ `mechanics` - Mechanic profiles and availability
- ✅ `mechanic_requests` - Service requests and tracking
- ✅ `ratings_reviews` - Mechanic ratings and reviews
- ✅ `flagged_uploads` - Invalid/inappropriate image detection
- ✅ `api_logs` - API request logging and monitoring
- ✅ `ai_training_data` - ML training dataset
- ✅ `notifications` - User and mechanic notifications

**Features:**
- UUID primary keys
- Proper foreign key relationships
- Indexes for performance optimization
- JSONB columns for flexible data
- Triggers for auto-updating timestamps
- Sample data insertion scripts

### 2. Sequelize Models
**Location:** `src/models/`

All models created with TypeScript + Sequelize-TypeScript:
- ✅ `VehicleIssue.ts` - Vehicle issues model
- ✅ `User.ts` - User model with password hashing
- ✅ `UserReport.ts` - Diagnosis reports model
- ✅ `Mechanic.ts` - Mechanic model with distance calculation
- ✅ `MechanicRequest.ts` - Service requests model
- ✅ `RatingReview.ts` - Reviews model
- ✅ `FlaggedUpload.ts` - Flagged content model
- ✅ `ApiLog.ts` - API logging model

**Features:**
- Full TypeScript type safety
- Automatic password hashing (bcrypt)
- Model associations (HasMany, BelongsTo)
- Custom methods (validatePassword, calculateDistance)
- Public JSON methods (exclude sensitive data)

### 3. Controllers
**Location:** `src/controllers/`

Business logic controllers:
- ✅ `diagnosisController.ts` - AI diagnosis endpoints
  - Upload image and get diagnosis
  - Get diagnosis by report ID
  - User diagnosis history
  - Search vehicle issues
  - Get issue details

- ✅ `mechanicController.ts` - Mechanic service endpoints
  - Find nearby mechanics
  - Request mechanic service
  - Get request details
  - Cancel requests
  - Rate and review mechanics
  - Get mechanic profiles

### 4. Services
**Location:** `src/services/`

- ✅ `aiDiagnosisService.ts` - OpenAI Vision API integration
  - Image analysis with GPT-4 Vision
  - Component detection
  - Issue matching from database
  - Confidence scoring
  - Fallback keyword matching

### 5. Configuration
- ✅ `config/database.ts` - PostgreSQL connection with Sequelize
- ✅ Database connection pooling
- ✅ Auto-sync in development mode

## 📋 REMAINING COMPONENTS TO BUILD

### 1. Additional Services
```
src/services/
├── imageValidationService.ts    - Image quality validation
├── notificationService.ts       - Push notifications
├── authService.ts               - JWT token management
└── uploadService.ts             - AWS S3/Cloud storage
```

### 2. Authentication & Authorization
```
src/controllers/
├── authController.ts            - Login, register, password reset
└── adminController.ts           - Admin panel operations

src/middleware/
├── authMiddleware.ts            - JWT verification
├── roleMiddleware.ts            - Role-based access control
└── validationMiddleware.ts      - Request validation
```

### 3. Routes
```
src/routes/
├── authRoutes.ts                - /api/auth/*
├── diagnosisRoutes.ts           - /api/diagnosis/*
├── mechanicRoutes.ts            - /api/mechanics/*
├── userRoutes.ts                - /api/users/*
└── adminRoutes.ts               - /api/admin/*
```

### 4. Middleware
```
src/middleware/
├── errorHandler.ts              - Global error handling
├── rateLimiter.ts               - API rate limiting
├── uploadMiddleware.ts          - Multer file upload
└── apiLogger.ts                 - Request/response logging
```

### 5. Utilities
```
src/utils/
├── logger.ts                    - Winston logger
├── validators.ts                - Input validation schemas
└── helpers.ts                   - Common helper functions
```

### 6. Main Server File
```
src/server.ts                    - Express app setup
```

### 7. Environment Configuration
```
backend/.env                     - Environment variables
```

## 🏗️ ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (Frontend)                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   API GATEWAY (Express)                  │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Middleware: Auth, Rate Limit, Validation, CORS  │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┼────────────┐
        │            │            │
        ▼            ▼            ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│  Auth    │  │Diagnosis │  │ Mechanic │
│Controller│  │Controller│  │Controller│
└────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │             │
     └─────────────┼─────────────┘
                   │
        ┌──────────┼──────────┐
        │          │          │
        ▼          ▼          ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│   AI     │  │  Image   │  │Notification│
│ Service  │  │ Service  │  │  Service  │
└────┬─────┘  └────┬─────┘  └────┬─────┘
     │             │             │
     └─────────────┼─────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│              DATABASE (PostgreSQL)                       │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Tables: users, mechanics, reports, issues, etc  │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────┐
│           EXTERNAL SERVICES                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  OpenAI API  │  │   AWS S3     │  │   Redis      │ │
│  │  (Vision)    │  │  (Storage)   │  │  (Cache)     │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 🔐 SECURITY FEATURES

- ✅ Password hashing with bcrypt
- ✅ UUID primary keys (no sequential IDs)
- ✅ SQL injection protection (Sequelize ORM)
- ⏳ JWT authentication
- ⏳ Rate limiting
- ⏳ CORS configuration
- ⏳ Helmet security headers
- ⏳ Input validation
- ⏳ File upload restrictions

## 📊 API ENDPOINTS (Planned)

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/forgot-password` - Password reset

### Diagnosis
- `POST /api/diagnosis/upload` - Upload image for diagnosis
- `GET /api/diagnosis/:reportId` - Get diagnosis details
- `GET /api/diagnosis/history` - User's diagnosis history
- `GET /api/diagnosis/issues/search` - Search issues
- `GET /api/diagnosis/issues/:issueId` - Get issue details

### Mechanics
- `GET /api/mechanics/nearby` - Find nearby mechanics
- `POST /api/mechanics/request` - Request mechanic service
- `GET /api/mechanics/requests/:requestId` - Get request details
- `PUT /api/mechanics/requests/:requestId/cancel` - Cancel request
- `POST /api/mechanics/requests/:requestId/rate` - Rate mechanic
- `GET /api/mechanics/:mechanicId` - Get mechanic profile

### User
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/notifications` - Get notifications

## 🚀 DEPLOYMENT CHECKLIST

- [ ] Set up PostgreSQL database
- [ ] Configure environment variables
- [ ] Set up AWS S3 for image storage
- [ ] Configure Redis for caching
- [ ] Set up OpenAI API key
- [ ] Configure CORS for frontend domain
- [ ] Set up SSL/TLS certificates
- [ ] Configure logging and monitoring
- [ ] Set up CI/CD pipeline
- [ ] Database migrations
- [ ] Seed initial data

## 📝 NEXT STEPS

1. Complete remaining services (image validation, notifications, auth)
2. Create all route files
3. Implement middleware (auth, validation, error handling)
4. Create main server.ts file
5. Set up environment configuration
6. Write API documentation
7. Create database migration scripts
8. Write unit and integration tests
9. Set up Docker configuration
10. Deploy to production

## 🛠️ TECHNOLOGY STACK

- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL
- **ORM:** Sequelize + Sequelize-TypeScript
- **Authentication:** JWT + bcrypt
- **AI:** OpenAI GPT-4 Vision API
- **Storage:** AWS S3
- **Cache:** Redis
- **Logging:** Winston
- **Validation:** Joi
- **Testing:** Jest
- **Documentation:** Swagger/OpenAPI
