# API Specification

## Complete API Endpoints Reference

### Authentication Endpoints

#### POST /api/auth/register
Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "role": "user",
  "profile": {
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+1234567890"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "email": "user@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here"
  }
}
```

#### POST /api/auth/login
Authenticate user and receive JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "usr_abc123",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "expiresIn": 86400
  }
}
```

### Upload Endpoints

#### POST /api/upload/image
Upload an image for diagnosis.

**Request (multipart/form-data):**
```
file: [binary image data]
userId: usr_abc123
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "uploadId": "upl_xyz789",
    "url": "https://storage.example.com/uploads/xyz789.jpg",
    "thumbnailUrl": "https://storage.example.com/uploads/xyz789_thumb.jpg",
    "fileSize": 2048576,
    "mimeType": "image/jpeg",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### Diagnosis Endpoints

#### POST /api/diagnosis/analyze
Analyze uploaded image and return diagnosis.

**Request:**
```json
{
  "imageUrl": "https://storage.example.com/uploads/xyz789.jpg",
  "userId": "usr_abc123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "diagnosisId": "diag_456def",
    "componentDetected": "Engine Coolant System",
    "predictedIssue": "Coolant Leak",
    "confidence": 0.92,
    "severity": "high",
    "stepsAvailable": true,
    "estimatedRepairTime": "30-45 minutes",
    "dangerAlert": "Do not open radiator cap when engine is hot",
    "alternativePredictions": [
      {
        "issue": "Radiator Damage",
        "confidence": 0.78
      }
    ],
    "createdAt": "2024-01-15T10:31:00Z"
  }
}
```

#### GET /api/diagnosis/solutions/:issueId
Get detailed repair solution for diagnosed issue.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "issueId": "iss_coolant_leak",
    "issueName": "Coolant Leak",
    "causes": [
      "Damaged radiator hose",
      "Loose hose clamp",
      "Cracked coolant reservoir",
      "Faulty radiator cap"
    ],
    "steps": [
      {
        "stepNo": 1,
        "title": "Safety First - Let Engine Cool",
        "description": "Turn off the engine and wait at least 30 minutes for it to cool completely. Never open the radiator cap on a hot engine.",
        "imageUrl": "https://storage.example.com/guides/coolant_step1.jpg",
        "estimatedTime": "30 minutes",
        "tips": [
          "Touch the hood to check if it's cool",
          "Look for steam - if present, wait longer"
        ]
      },
      {
        "stepNo": 2,
        "title": "Locate the Leak",
        "description": "Check under the car for puddles. Coolant is usually green, orange, or pink. Inspect hoses, connections, and the radiator for visible damage.",
        "imageUrl": "https://storage.example.com/guides/coolant_step2.jpg",
        "estimatedTime": "10 minutes"
      }
    ],
    "safetyWarnings": [
      "Never open radiator cap when engine is hot",
      "Coolant is toxic - keep away from children and pets",
      "Wear gloves when handling coolant"
    ],
    "difficultyLevel": "moderate",
    "requiredTools": [
      "Flashlight",
      "Gloves",
      "Replacement coolant",
      "Funnel",
      "Wrench set"
    ],
    "estimatedTime": "45-60 minutes"
  }
}
```



### Mechanic Endpoints

#### POST /api/mechanic/request
Request a mechanic to be dispatched to user location.

**Request:**
```json
{
  "userId": "usr_abc123",
  "location": {
    "latitude": 40.7128,
    "longitude": -74.0060,
    "address": "123 Main St, New York, NY 10001"
  },
  "issueId": "iss_coolant_leak",
  "reportId": "rep_xyz789",
  "priority": "high",
  "notes": "Car is overheating, need immediate assistance"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticketId": "tkt_789ghi",
    "status": "pending",
    "nearbyMechanics": [
      {
        "mechanicId": "mech_001",
        "name": "Mike's Auto Repair",
        "distance": 2.3,
        "rating": 4.8,
        "estimatedArrival": "15-20 minutes"
      }
    ],
    "message": "Searching for available mechanics in your area..."
  }
}
```

#### GET /api/mechanic/ticket/:ticketId/tracking
Get real-time tracking information for dispatched mechanic.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "ticketId": "tkt_789ghi",
    "status": "en_route",
    "mechanic": {
      "mechanicId": "mech_001",
      "name": "Mike Johnson",
      "phone": "+1234567890",
      "profileImage": "https://storage.example.com/profiles/mech_001.jpg",
      "vehicle": {
        "make": "Ford",
        "model": "Transit",
        "licensePlate": "ABC-1234"
      }
    },
    "tracking": {
      "mechanicLocation": {
        "latitude": 40.7200,
        "longitude": -74.0100
      },
      "userLocation": {
        "latitude": 40.7128,
        "longitude": -74.0060
      },
      "distance": 1.2,
      "estimatedArrival": "2024-01-15T11:15:00Z",
      "route": [
        {"latitude": 40.7200, "longitude": -74.0100},
        {"latitude": 40.7180, "longitude": -74.0080},
        {"latitude": 40.7150, "longitude": -74.0070}
      ]
    },
    "lastUpdate": "2024-01-15T11:00:00Z"
  }
}
```

### Notification Endpoints

#### POST /api/notifications/send
Send a notification to a user (Admin/System use).

**Request:**
```json
{
  "userId": "usr_abc123",
  "type": "mechanic_accepted",
  "title": "Mechanic On The Way!",
  "body": "Mike Johnson has accepted your request and will arrive in 15 minutes.",
  "data": {
    "ticketId": "tkt_789ghi",
    "mechanicId": "mech_001"
  },
  "priority": "high"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "notificationId": "notif_123abc",
    "delivered": true,
    "createdAt": "2024-01-15T11:00:00Z"
  }
}
```

### Admin Endpoints

#### POST /api/admin/issues
Create a new vehicle issue entry.

**Request:**
```json
{
  "componentName": "Brake System",
  "issueName": "Brake Pad Wear",
  "description": "Worn brake pads causing reduced braking performance",
  "causes": [
    "Normal wear and tear",
    "Aggressive driving",
    "Poor quality brake pads"
  ],
  "severity": "high",
  "repairSteps": [
    {
      "stepNo": 1,
      "title": "Jack Up Vehicle",
      "description": "Safely lift the vehicle and secure with jack stands",
      "estimatedTime": "10 minutes"
    }
  ],
  "dangerAlert": true,
  "safetyWarnings": [
    "Never work under a vehicle supported only by a jack",
    "Test brakes in a safe area after replacement"
  ],
  "difficultyLevel": "moderate",
  "requiredTools": ["Jack", "Jack stands", "Lug wrench", "C-clamp"],
  "estimatedRepairTime": "60-90 minutes"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "issueId": "iss_brake_pad_wear",
    "message": "Issue created successfully",
    "createdAt": "2024-01-15T11:00:00Z"
  }
}
```

## Error Responses

All endpoints follow a consistent error response format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ]
  },
  "timestamp": "2024-01-15T11:00:00Z",
  "requestId": "req_abc123"
}
```

### Common Error Codes

- `VALIDATION_ERROR` (400): Invalid request data
- `UNAUTHORIZED` (401): Missing or invalid authentication token
- `FORBIDDEN` (403): Insufficient permissions
- `NOT_FOUND` (404): Resource not found
- `CONFLICT` (409): Resource already exists
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_ERROR` (500): Server error
- `SERVICE_UNAVAILABLE` (503): Service temporarily unavailable

