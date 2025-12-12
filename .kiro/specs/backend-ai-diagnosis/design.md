# Backend + AI Diagnosis System Design

## Overview

This design document outlines the architecture, components, data models, and implementation strategy for the Far Car Fix backend system. The system integrates image processing, AI-powered diagnosis, real-time mechanic dispatch, and comprehensive user management into a scalable, production-ready platform.

### Key Design Goals

- **Scalability**: Handle 10,000+ concurrent users with auto-scaling
- **Performance**: Sub-3-second AI inference, sub-100ms database queries
- **Reliability**: 99.9% uptime with fault tolerance and graceful degradation
- **Security**: End-to-end encryption, JWT authentication, role-based access control
- **Maintainability**: Modular architecture, comprehensive logging, clear separation of concerns

## Architecture

### High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
│  (React Frontend - Already Implemented)                          │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS/REST
                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                           │
│  - Rate Limiting                                                 │
│  - Request Validation                                            │
│  - JWT Verification                                              │
│  - Load Balancing                                                │
└────────────────────────┬────────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│   Auth      │  │   Upload    │  │  Diagnosis  │
│  Service    │  │  Service    │  │   Service   │
└──────┬──────┘  └──────┬──────┘  └──────┬──────┘
       │                │                 │
       │                ▼                 ▼
       │         ┌─────────────┐   ┌─────────────┐
       │         │   Cloud     │   │  AI Engine  │
       │         │  Storage    │   │  (ML Model) │
       │         └─────────────┘   └─────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Database Layer                              │
│  - MongoDB (Issues, Reports, Mechanics)                          │
│  - Redis (Caching, Sessions)                                     │
│  - PostgreSQL (Transactions, Analytics)                          │
└─────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────────────┐
│                   External Services                              │
│  - Push Notifications (Firebase Cloud Messaging)                │
│  - Maps API (Google Maps / Mapbox)                              │
│  - Email Service (SendGrid)                                      │
└─────────────────────────────────────────────────────────────────┘
```



### Microservices Architecture

The system is divided into independent, scalable microservices:

1. **Auth Service**: User authentication, JWT management, role-based access
2. **Upload Service**: File handling, validation, compression, cloud storage
3. **Diagnosis Service**: AI model integration, inference orchestration
4. **Mechanic Service**: Location-based search, dispatch, tracking
5. **Notification Service**: Push notifications, email, SMS
6. **Admin Service**: Content management, analytics, model retraining

## Components and Interfaces

### 1. Auth Service

**Responsibilities:**
- User registration and login
- JWT token generation and validation
- Password hashing and verification
- Role-based access control (User, Mechanic, Admin)
- Session management

**API Endpoints:**
```
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh-token
GET    /api/auth/verify
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
```

**Interface:**
```typescript
interface AuthService {
  register(email: string, password: string, role: UserRole): Promise<User>;
  login(email: string, password: string): Promise<AuthToken>;
  verifyToken(token: string): Promise<TokenPayload>;
  refreshToken(refreshToken: string): Promise<AuthToken>;
  logout(userId: string): Promise<void>;
}
```

### 2. Upload Service

**Responsibilities:**
- Accept image/video uploads
- Validate file type, size, and content
- Compress images for optimization
- Upload to cloud storage (AWS S3 / Firebase Storage)
- Generate secure URLs
- Create database records

**API Endpoints:**
```
POST   /api/upload/image
POST   /api/upload/video
GET    /api/upload/:uploadId
DELETE /api/upload/:uploadId
```

**Interface:**
```typescript
interface UploadService {
  uploadImage(file: File, userId: string): Promise<UploadResult>;
  uploadVideo(file: File, userId: string): Promise<UploadResult>;
  validateFile(file: File): Promise<ValidationResult>;
  compressImage(file: File): Promise<File>;
  getUploadUrl(uploadId: string): Promise<string>;
}

interface UploadResult {
  uploadId: string;
  url: string;
  thumbnailUrl?: string;
  fileSize: number;
  mimeType: string;
  createdAt: Date;
}
```



### 3. Diagnosis Service

**Responsibilities:**
- Receive uploaded images
- Send images to AI Engine for inference
- Process AI predictions
- Fetch repair solutions from database
- Return structured diagnosis results

**API Endpoints:**
```
POST   /api/diagnosis/analyze
GET    /api/diagnosis/:diagnosisId
GET    /api/diagnosis/history/:userId
POST   /api/diagnosis/:diagnosisId/feedback
GET    /api/diagnosis/solutions/:issueId
```

**Interface:**
```typescript
interface DiagnosisService {
  analyzeImage(imageUrl: string, userId: string): Promise<DiagnosisResult>;
  getDiagnosis(diagnosisId: string): Promise<DiagnosisResult>;
  getUserHistory(userId: string): Promise<DiagnosisResult[]>;
  submitFeedback(diagnosisId: string, feedback: Feedback): Promise<void>;
  getSolution(issueId: string): Promise<RepairSolution>;
}

interface DiagnosisResult {
  diagnosisId: string;
  componentDetected: string;
  predictedIssue: string;
  confidence: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  stepsAvailable: boolean;
  estimatedRepairTime?: string;
  dangerAlert?: string;
  createdAt: Date;
}

interface RepairSolution {
  issueId: string;
  issueName: string;
  causes: string[];
  steps: RepairStep[];
  safetyWarnings: string[];
  difficultyLevel: 'easy' | 'moderate' | 'hard';
  estimatedTime: string;
  requiredTools: string[];
}

interface RepairStep {
  stepNo: number;
  title: string;
  description: string;
  imageUrl?: string;
  videoUrl?: string;
  estimatedTime: string;
  tips?: string[];
}
```

### 4. AI Engine Integration

**Responsibilities:**
- Load trained computer vision model
- Perform object detection (component identification)
- Classify damage/issue type
- Calculate confidence scores
- Return structured predictions

**Model Architecture:**
- **Base Model**: YOLOv8 or EfficientDet for object detection
- **Classification Head**: Custom CNN for issue classification
- **Training Data**: 50,000+ labeled images of car components and issues
- **Input**: 640x640 RGB images
- **Output**: Bounding boxes, class labels, confidence scores

**Interface:**
```typescript
interface AIEngine {
  predict(imageUrl: string): Promise<Prediction>;
  batchPredict(imageUrls: string[]): Promise<Prediction[]>;
  getModelInfo(): Promise<ModelInfo>;
}

interface Prediction {
  component: string;
  issue: string;
  confidence: number;
  boundingBox?: BoundingBox;
  alternativePredictions?: AlternativePrediction[];
}

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface AlternativePrediction {
  issue: string;
  confidence: number;
}
```



### 5. Mechanic Service

**Responsibilities:**
- Manage mechanic profiles
- Location-based search
- Dispatch mechanics to user locations
- Track mechanic status and location
- Calculate ETA
- Manage service tickets

**API Endpoints:**
```
POST   /api/mechanic/request
GET    /api/mechanic/nearby
GET    /api/mechanic/:mechanicId
PUT    /api/mechanic/:mechanicId/location
GET    /api/mechanic/ticket/:ticketId
PUT    /api/mechanic/ticket/:ticketId/status
GET    /api/mechanic/ticket/:ticketId/tracking
```

**Interface:**
```typescript
interface MechanicService {
  requestMechanic(userId: string, location: Location, issueId: string): Promise<ServiceTicket>;
  findNearbyMechanics(location: Location, radius: number): Promise<Mechanic[]>;
  getMechanic(mechanicId: string): Promise<Mechanic>;
  updateMechanicLocation(mechanicId: string, location: Location): Promise<void>;
  getTicket(ticketId: string): Promise<ServiceTicket>;
  updateTicketStatus(ticketId: string, status: TicketStatus): Promise<void>;
  trackMechanic(ticketId: string): Promise<TrackingInfo>;
}

interface Mechanic {
  mechanicId: string;
  name: string;
  phone: string;
  location: Location;
  expertise: string[];
  rating: number;
  reviewCount: number;
  availability: 'available' | 'busy' | 'offline';
  profileImage?: string;
}

interface ServiceTicket {
  ticketId: string;
  userId: string;
  mechanicId?: string;
  issueId: string;
  userLocation: Location;
  status: TicketStatus;
  estimatedArrival?: Date;
  createdAt: Date;
  acceptedAt?: Date;
  completedAt?: Date;
}

type TicketStatus = 'pending' | 'accepted' | 'en_route' | 'arrived' | 'in_progress' | 'completed' | 'cancelled';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

interface TrackingInfo {
  mechanicLocation: Location;
  userLocation: Location;
  distance: number;
  estimatedArrival: Date;
  route?: RoutePoint[];
}
```

### 6. Notification Service

**Responsibilities:**
- Send push notifications
- Send email notifications
- Send SMS alerts
- Manage notification preferences
- Handle notification delivery failures

**API Endpoints:**
```
POST   /api/notifications/send
GET    /api/notifications/:userId
PUT    /api/notifications/preferences
POST   /api/notifications/register-device
```

**Interface:**
```typescript
interface NotificationService {
  sendPushNotification(userId: string, notification: Notification): Promise<void>;
  sendEmail(userId: string, email: EmailContent): Promise<void>;
  sendSMS(userId: string, message: string): Promise<void>;
  getUserNotifications(userId: string): Promise<Notification[]>;
  updatePreferences(userId: string, preferences: NotificationPreferences): Promise<void>;
  registerDevice(userId: string, deviceToken: string): Promise<void>;
}

interface Notification {
  notificationId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
  priority: 'low' | 'normal' | 'high';
  createdAt: Date;
  read: boolean;
}

type NotificationType = 'mechanic_accepted' | 'mechanic_nearby' | 'status_update' | 'safety_alert' | 'service_complete';
```



## Data Models

### Database Schema

#### MongoDB Collections

**1. users**
```javascript
{
  _id: ObjectId,
  email: String (unique, indexed),
  passwordHash: String,
  role: String (enum: ['user', 'mechanic', 'admin']),
  profile: {
    firstName: String,
    lastName: String,
    phone: String,
    profileImage: String
  },
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  deviceTokens: [String],
  notificationPreferences: {
    push: Boolean,
    email: Boolean,
    sms: Boolean
  },
  createdAt: Date,
  updatedAt: Date,
  lastLogin: Date
}

// Indexes
db.users.createIndex({ email: 1 }, { unique: true })
db.users.createIndex({ role: 1 })
db.users.createIndex({ location: "2dsphere" })
```

**2. vehicle_issues**
```javascript
{
  _id: ObjectId,
  issueId: String (unique, indexed),
  componentName: String (indexed),
  issueName: String,
  description: String,
  causes: [String],
  severity: String (enum: ['low', 'medium', 'high', 'critical']),
  repairSteps: [{
    stepNo: Number,
    title: String,
    description: String,
    imageUrl: String,
    videoUrl: String,
    estimatedTime: String,
    tips: [String]
  }],
  referenceImages: [String],
  dangerAlert: Boolean,
  safetyWarnings: [String],
  difficultyLevel: String (enum: ['easy', 'moderate', 'hard']),
  requiredTools: [String],
  estimatedRepairTime: String,
  createdAt: Date,
  updatedAt: Date,
  version: Number
}

// Indexes
db.vehicle_issues.createIndex({ issueId: 1 }, { unique: true })
db.vehicle_issues.createIndex({ componentName: 1 })
db.vehicle_issues.createIndex({ severity: 1 })
db.vehicle_issues.createIndex({ componentName: 1, severity: 1 })
```

**3. user_reports**
```javascript
{
  _id: ObjectId,
  reportId: String (unique, indexed),
  userId: ObjectId (ref: users, indexed),
  imageUrl: String,
  thumbnailUrl: String,
  videoUrl: String,
  diagnosis: {
    componentDetected: String,
    predictedIssue: String,
    issueId: String (ref: vehicle_issues),
    confidence: Number,
    severity: String,
    alternativePredictions: [{
      issue: String,
      confidence: Number
    }]
  },
  status: String (enum: ['pending', 'diagnosed', 'resolved', 'mechanic_requested', 'completed']),
  feedback: {
    accurate: Boolean,
    helpful: Boolean,
    comments: String,
    rating: Number
  },
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  createdAt: Date,
  updatedAt: Date
}

// Indexes
db.user_reports.createIndex({ reportId: 1 }, { unique: true })
db.user_reports.createIndex({ userId: 1, createdAt: -1 })
db.user_reports.createIndex({ status: 1 })
db.user_reports.createIndex({ "diagnosis.issueId": 1 })
```

**4. mechanics**
```javascript
{
  _id: ObjectId,
  mechanicId: String (unique, indexed),
  userId: ObjectId (ref: users),
  name: String,
  phone: String,
  email: String,
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  currentAddress: String,
  expertise: [String],
  certifications: [{
    name: String,
    issuedBy: String,
    issuedDate: Date,
    expiryDate: Date,
    certificateUrl: String
  }],
  availability: String (enum: ['available', 'busy', 'offline']),
  rating: Number,
  reviewCount: Number,
  completedJobs: Number,
  profileImage: String,
  vehicleInfo: {
    make: String,
    model: String,
    licensePlate: String
  },
  workingHours: {
    monday: { start: String, end: String },
    tuesday: { start: String, end: String },
    // ... other days
  },
  createdAt: Date,
  updatedAt: Date,
  lastLocationUpdate: Date
}

// Indexes
db.mechanics.createIndex({ mechanicId: 1 }, { unique: true })
db.mechanics.createIndex({ location: "2dsphere" })
db.mechanics.createIndex({ availability: 1 })
db.mechanics.createIndex({ rating: -1 })
db.mechanics.createIndex({ expertise: 1 })
```



**5. service_tickets**
```javascript
{
  _id: ObjectId,
  ticketId: String (unique, indexed),
  userId: ObjectId (ref: users, indexed),
  mechanicId: ObjectId (ref: mechanics, indexed),
  reportId: ObjectId (ref: user_reports),
  issueId: String (ref: vehicle_issues),})
```

Seconds: 0 ftereApir 1 }, { ex{ expiresAt:eIndex(tions.creat
db.notificays than 30 daolderfications delete noti Auto-ndex - TTL I

// type: 1 })x({s.createIndenotification)
db.1, read: 1 }rId: { useteIndex(.creatifications})
db.no: -1  createdAt 1,Id:x({ userteIndeeacrations.db.notifictrue })
, { unique: ionId: 1 }icatndex({ notif.createIationsb.notificexes
d

// IndAt: Date
},
  expiresateeadAt: Dd),
  rxe (indeateatedAt: Dg,
  cre StrinError:ryveeliber,
  d: NummptsliveryAtte
  delean,vered: Boodeliexed),
  ind: Boolean (']),
  readmal', 'high', 'nor ['lowtring (enum:: Srityprio,
  : Object datatring,
 
  body: Sg,le: Strin
  tit']),tevice_complealert', 'serety_', 'saftus_update'staearby', 'mechanic_naccepted', ['mechanic_ing (enum: pe: Str
  tyd),ndexe i: users,d (ref ObjectIserId:d),
  uexeind(unique, ring SttionId: 
  notificajectId,Ob
{
  _id: ascript`javions**
``notificat`

**7. 
``00 }): 77760erSecondsexpireAft: 1 }, { tampdex({ timesreateInogs.c_l
db.audit 90 dayshanogs older tlete l-detoex - Au
// TTL Ind1 })
de: usCoatstateIndex({ logs.cre)
db.audit_mp: -1 }imesta 1, tion:ex({ acteateIndt_logs.cr.audidb1 })
imestamp: - t userId: 1,ndex({gs.createI.audit_lo1 })
db -mestamp:eIndex({ tiogs.creataudit_l })
db.e: true1 }, { uniqu{ logId: eIndex(_logs.creatauditIndexes
db.

// bject
}adata: O
  met
  },tring   code: String,
    stack: Sng,
 e: Stri    messag: {
rrorber,
  e Numration:tring,
  duuserAgent: Sg,
  StrinipAddress: 
  Object,dy: Bo responsebject,
 tBody: O requesumber,
 tusCode: N  staing,
point: Strring,
  end method: St,
 ceId: String
  resource: String,resour  ndexed),
tring (i
  action: Ss), (ref: userObjectIduserId: ndexed),
  : Date (iamp  timest
ndexed),g (unique, ilogId: StrinectId,
   _id: Obj
{
 cript*
```javasdit_logs**6. au`

*
``s: 1 })tatu 1, siority: prdex({eIncreatts.e_tickeervic1 })
db.sdAt: -1, createtus: Index({ stakets.createvice_tic
db.ser})s: 1 tustaicId: 1, ex({ mechanreateIndkets.cce_tic.servi
db})At: -1 reated: 1, cuserIdIndex({ atetickets.creservice_true })
db.unique: Id: 1 }, { x({ ticketIndecreatetickets.vice_s
db.ser

// Indexe
}ason: StringlationRe cancele,
  DatdAt:  cancelleAt: Date,
ompleted
  cte,t: DacceptedA
  ate,: DaatedAtpd,
  utet: Da createdA  },
 te
tedAt: Da,
    crearingSt review: 
    Number,e:    scoring: {
rat}
  }],
  itude]
    gitude, lattes: [lonina  coord
    int",: "Potype {
      n:   locatioe,
 stamp: Datimering,
    t status: Ste: [{
   timelintring,
  icNotes: S  mechans: String,
),
  notefunded'], 're, 'paid': ['pending'g (enumin: StrntStatusaymer,
  pbeNumactualCost: r,
  best: NumtimatedCoesl: Date,
  lArrivatua
  acrival: Date,matedArsti']),
  ergency 'emehigh',ormal', 'w', 'n (enum: ['loStringriority: ),
  p'cancelled']ted',  'compleess',, 'in_progrved'oute', 'arri, 'en_red'ceptacng', 'num: ['pendi String (e
  status:  },s: String

    addres], latitudegitude,tes: [lon    coordinaoint",
"Ptype: n: {
    userLocatio
  


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### File Upload Properties

**Property 1: Valid file type acceptance**
*For any* uploaded file, if the file type is JPG, PNG, or WEBP and size is ≤10MB (or MP4/MOV ≤50MB for video), then the system should accept it for processing
**Validates: Requirements 1.1, 1.2**

**Property 2: Invalid file rejection**
*For any* uploaded file, if the file type is not in the allowed list or size exceeds limits, then the system should reject it with a descriptive error message
**Validates: Requirements 1.3, 1.7**

**Property 3: Compression preserves usability**
*For any* valid image file, after compression, the output file size should be smaller than the input while maintaining sufficient quality for AI diagnosis (SSIM > 0.95)
**Validates: Requirements 1.4**

**Property 4: Upload creates database record**
*For any* successful file upload, querying the database with the upload ID should return a record containing the correct file URL and user ID
**Validates: Requirements 1.6**

### AI Diagnosis Properties

**Property 5: Confidence score range**
*For any* AI prediction result, the confidence score must be a number between 0 and 1 inclusive
**Validates: Requirements 2.4**

**Property 6: High confidence triggers severity rating**
*For any* diagnosis with confidence score > 0.7, the response must include a severity rating (low, medium, high, or critical)
**Validates: Requirements 2.5**

**Property 7: Complete diagnosis response**
*For any* completed diagnosis, the response must contain all required fields: component name, issue name, confidence score, and severity rating
**Validates: Requirements 2.6**

**Property 8: Low confidence flagging**
*For any* diagnosis with confidence score < 0.7, the response must include an uncertainty flag or warning
**Validates: Requirements 2.7**

**Property 9: AI failure graceful degradation**
*For any* AI engine failure, the system should log the error and return a fallback response without crashing
**Validates: Requirements 2.8**

### Database Query Properties

**Property 10: Component search performance**
*For any* database query searching by component name, the response time should be less than 100ms for 95% of requests
**Validates: Requirements 3.6**

**Property 11: Severity search performance**
*For any* database query searching by severity rating, the response time should be less than 100ms for 95% of requests
**Validates: Requirements 3.7**

**Property 12: Geospatial query correctness**
*For any* location-based mechanic search with radius R, all returned mechanics should be within distance R from the query location
**Validates: Requirements 3.8**

### Repair Guidance Properties

**Property 13: Issue lookup completeness**
*For any* valid issue ID, the system should return the corresponding repair steps from the database
**Validates: Requirements 4.1**

**Property 14: Step ordering**
*For any* returned repair steps array, the steps should be ordered by step_no in ascending order
**Validates: Requirements 4.2**

**Property 15: Step data completeness**
*For any* repair step in the response, it must contain step_no, description, image_url, and estimated_time fields
**Validates: Requirements 4.3**

**Property 16: Danger alert inclusion**
*For any* issue with danger_alert flag set to true, the response must include safety warnings
**Validates: Requirements 4.4**

**Property 17: Image URL validity**
*For any* reference image in the response, the URL should be accessible and return a valid image
**Validates: Requirements 4.5**

### Mechanic Dispatch Properties

**Property 18: Location capture**
*For any* mechanic request, the system should capture and store the user's GPS coordinates
**Validates: Requirements 5.1**

**Property 19: Radius constraint**
*For any* mechanic search with 50km radius, all returned mechanics should be within 50km of the user location
**Validates: Requirements 5.2**

**Property 20: Mechanic ranking**
*For any* mechanic search result with multiple mechanics, they should be ordered by a combination of distance, rating, and expertise match
**Validates: Requirements 5.3**

**Property 21: Ticket creation**
*For any* successful mechanic match, a service ticket with status "pending" should be created in the database
**Validates: Requirements 5.4**

**Property 22: Notification on ticket creation**
*For any* created service ticket, a notification should be sent to the selected mechanic
**Validates: Requirements 5.5**

**Property 23: Status transition with ETA**
*For any* service ticket that transitions from "pending" to "accepted", the system should calculate and provide an ETA to the user
**Validates: Requirements 5.6**

### Notification Properties

**Property 24: Event-triggered notifications**
*For any* notification-triggering event (mechanic acceptance, status change, etc.), the appropriate notification should be sent to the user
**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

**Property 25: Notification retry**
*For any* failed notification delivery, the system should retry up to 3 times with exponential backoff
**Validates: Requirements 6.6**

**Property 26: Preference respect**
*For any* user with notifications disabled, the system should not send notifications to that user
**Validates: Requirements 6.7**

### Security Properties

**Property 27: Password hashing**
*For any* user registration, the stored password should be hashed using bcrypt with 12 salt rounds
**Validates: Requirements 8.1**

**Property 28: JWT expiration**
*For any* generated JWT token, the expiration time should be set to 24 hours from creation
**Validates: Requirements 8.2**

**Property 29: Authentication requirement**
*For any* protected API endpoint, requests without valid JWT should be rejected with 401 Unauthorized
**Validates: Requirements 8.3**

**Property 30: Expired token rejection**
*For any* API request with an expired JWT, the system should return 401 Unauthorized
**Validates: Requirements 8.4**

**Property 31: Malicious file detection**
*For any* uploaded file, the system should scan for malicious content before storing
**Validates: Requirements 8.5**

**Property 32: Rate limit enforcement**
*For any* user exceeding the rate limit (100 requests per 15 minutes), subsequent requests should return 429 Too Many Requests
**Validates: Requirements 8.6**

**Property 33: Data encryption**
*For any* sensitive data stored in the database, it should be encrypted using AES-256
**Validates: Requirements 8.7**

**Property 34: SQL injection prevention**
*For any* database query, the system should use parameterized queries to prevent SQL injection
**Validates: Requirements 8.8**

### Performance Properties

**Property 35: Image processing time**
*For any* uploaded image, the total processing time (upload + compression + storage) should be less than 5 seconds
**Validates: Requirements 9.1**

**Property 36: AI inference time**
*For any* image sent to the AI engine, the inference time should be less than 3 seconds
**Validates: Requirements 9.2**

**Property 37: Database query performance**
*For any* database query, 95% of requests should complete within 100ms
**Validates: Requirements 9.3**

**Property 38: API throughput**
*For any* 1-minute window, the system should handle at least 1000 API requests
**Validates: Requirements 9.4**

### Logging Properties

**Property 39: Request logging**
*For any* API request, the system should log timestamp, endpoint, user_id, and response status
**Validates: Requirements 10.1**

**Property 40: Error logging**
*For any* error occurrence, the system should log the stack trace and context information
**Validates: Requirements 10.2**

**Property 41: Prediction logging**
*For any* AI prediction, the system should log the input image hash, prediction result, and confidence score
**Validates: Requirements 10.3**



## Error Handling

### Error Response Format

All errors follow a consistent structure:

```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any[];
  };
  timestamp: string;
  requestId: string;
}
```

### Error Categories

1. **Validation Errors (400)**
   - Invalid input format
   - Missing required fields
   - Out-of-range values
   - File type/size violations

2. **Authentication Errors (401)**
   - Missing token
   - Invalid token
   - Expired token

3. **Authorization Errors (403)**
   - Insufficient permissions
   - Role-based access denied

4. **Not Found Errors (404)**
   - Resource doesn't exist
   - Invalid ID

5. **Conflict Errors (409)**
   - Duplicate resource
   - State conflict

6. **Rate Limit Errors (429)**
   - Too many requests
   - Quota exceeded

7. **Server Errors (500)**
   - Unexpected errors
   - Database failures
   - External service failures

### Retry Strategy

- **Transient Errors**: Retry with exponential backoff (3 attempts)
- **Rate Limits**: Wait and retry after specified time
- **Authentication**: Don't retry, require user action
- **Validation**: Don't retry, fix input

## Testing Strategy

### Unit Testing

**Coverage Target**: 80%+ code coverage

**Test Categories**:
1. **Service Layer Tests**
   - Business logic validation
   - Data transformation
   - Error handling

2. **Controller Tests**
   - Request validation
   - Response formatting
   - Error responses

3. **Utility Tests**
   - JWT generation/validation
   - File validation
   - Distance calculations
   - Encryption/decryption

**Example Unit Test**:
```typescript
describe('FileValidator', () => {
  describe('validateImage', () => {
    it('should accept valid JPEG images under 10MB', async () => {
      const validImage = await createTestImage('jpeg', 5 * 1024 * 1024);
      await expect(FileValidator.validateImage(validImage)).resolves.not.toThrow();
    });
    
    it('should reject images over 10MB', async () => {
      const largeImage = await createTestImage('jpeg', 15 * 1024 * 1024);
      await expect(FileValidator.validateImage(largeImage))
        .rejects.toThrow('File too large');
    });
    
    it('should reject non-image files', async () => {
      const textFile = Buffer.from('not an image');
      await expect(FileValidator.validateImage(textFile))
        .rejects.toThrow('Invalid file type');
    });
  });
});
```

### Property-Based Testing

**Framework**: fast-check (JavaScript/TypeScript) or Hypothesis (Python)

**Property Tests**:

```typescript
import fc from 'fast-check';

describe('AI Diagnosis Properties', () => {
  it('Property 5: Confidence scores are always between 0 and 1', () => {
    fc.assert(
      fc.asyncProperty(
        fc.webUrl(), // Generate random image URLs
        async (imageUrl) => {
          const result = await diagnosisService.analyzeImage(imageUrl, 'test-user');
          expect(result.confidence).toBeGreaterThanOrEqual(0);
          expect(result.confidence).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 100 }
    );
  });
  
  it('Property 12: Geospatial queries respect radius constraint', () => {
    fc.assert(
      fc.asyncProperty(
        fc.double({ min: -90, max: 90 }), // latitude
        fc.double({ min: -180, max: 180 }), // longitude
        async (lat, lng) => {
          const mechanics = await mechanicService.findNearby(
            { latitude: lat, longitude: lng },
            50 // 50km radius
          );
          
          for (const mechanic of mechanics) {
            const distance = calculateDistance(
              { latitude: lat, longitude: lng },
              mechanic.location
            );
            expect(distance).toBeLessThanOrEqual(50);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Integration Testing

**Test Scenarios**:
1. **End-to-End Upload Flow**
   - Upload image → Compress → Store → Verify URL

2. **Complete Diagnosis Flow**
   - Upload → AI Analysis → Fetch Solution → Return Steps

3. **Mechanic Dispatch Flow**
   - Request → Search → Create Ticket → Notify → Track

4. **Authentication Flow**
   - Register → Login → Access Protected Route → Refresh Token

**Example Integration Test**:
```typescript
describe('Diagnosis Integration', () => {
  it('should complete full diagnosis workflow', async () => {
    // 1. Upload image
    const uploadResult = await request(app)
      .post('/api/upload/image')
      .attach('file', 'test-images/coolant-leak.jpg')
      .expect(200);
    
    expect(uploadResult.body.data.url).toBeDefined();
    
    // 2. Analyze image
    const diagnosisResult = await request(app)
      .post('/api/diagnosis/analyze')
      .send({ imageUrl: uploadResult.body.data.url })
      .set('Authorization', `Bearer ${testToken}`)
      .expect(200);
    
    expect(diagnosisResult.body.data.componentDetected).toBeDefined();
    expect(diagnosisResult.body.data.confidence).toBeGreaterThan(0.7);
    
    // 3. Fetch solution
    const solutionResult = await request(app)
      .get(`/api/diagnosis/solutions/${diagnosisResult.body.data.predictedIssue}`)
      .set('Authorization', `Bearer ${testToken}`)
      .expect(200);
    
    expect(solutionResult.body.data.steps).toBeInstanceOf(Array);
    expect(solutionResult.body.data.steps.length).toBeGreaterThan(0);
  });
});
```

### Load Testing

**Tool**: k6 or Artillery

**Scenarios**:
1. **Baseline Load**: 100 concurrent users
2. **Peak Load**: 1000 concurrent users
3. **Stress Test**: Gradually increase to failure point
4. **Spike Test**: Sudden traffic surge

**Example k6 Script**:
```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up
    { duration: '5m', target: 100 }, // Stay at 100
    { duration: '2m', target: 1000 }, // Spike
    { duration: '5m', target: 1000 }, // Stay at 1000
    { duration: '2m', target: 0 }, // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'], // 95% under 3s
    http_req_failed: ['rate<0.01'], // <1% failures
  },
};

export default function () {
  const payload = JSON.stringify({
    imageUrl: 'https://example.com/test-image.jpg',
  });
  
  const params = {
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${__ENV.TEST_TOKEN}`,
    },
  };
  
  const res = http.post('https://api.farcarfix.com/api/diagnosis/analyze', payload, params);
  
  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 3s': (r) => r.timings.duration < 3000,
    'has diagnosis': (r) => JSON.parse(r.body).data.componentDetected !== undefined,
  });
  
  sleep(1);
}
```

## Deployment Strategy

### Environments

1. **Development**: Local development with Docker Compose
2. **Staging**: Pre-production environment for testing
3. **Production**: Live environment with auto-scaling

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: |
          npm install
          npm run test
          npm run test:integration
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Build Docker images
        run: |
          docker build -t farcarfix/backend:${{ github.sha }} -f docker/Dockerfile.backend .
          docker build -t farcarfix/ai-engine:${{ github.sha }} -f docker/Dockerfile.ai-engine .
      - name: Push to registry
        run: |
          docker push farcarfix/backend:${{ github.sha }}
          docker push farcarfix/ai-engine:${{ github.sha }}
  
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/backend backend=farcarfix/backend:${{ github.sha }}
          kubectl set image deployment/ai-engine ai-engine=farcarfix/ai-engine:${{ github.sha }}
          kubectl rollout status deployment/backend
          kubectl rollout status deployment/ai-engine
```

### Monitoring and Alerting

**Metrics to Monitor**:
- API response times (p50, p95, p99)
- Error rates by endpoint
- AI inference latency
- Database query performance
- Cache hit rates
- Queue lengths
- Active connections
- CPU and memory usage

**Alerts**:
- Error rate > 1%
- Response time p95 > 5s
- AI inference time > 5s
- Database connection pool exhausted
- Disk usage > 80%
- Memory usage > 85%

**Dashboard Panels**:
1. Request rate and latency
2. Error rate by endpoint
3. AI model performance
4. Database performance
5. System resources
6. Active users
7. Mechanic availability

