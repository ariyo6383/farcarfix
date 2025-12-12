# Implementation Guide

## Technology Stack

### Backend Framework
- **Node.js** (v18+) with **Express.js** or **NestJS**
- **TypeScript** for type safety
- **Alternative**: Python with FastAPI for AI-heavy workloads

### Databases
- **MongoDB**: Primary database for flexible document storage
- **Redis**: Caching layer and session management
- **PostgreSQL**: Optional for transactional data and analytics

### AI/ML Stack
- **PyTorch** or **TensorFlow**: Model training
- **YOLOv8** or **EfficientDet**: Object detection
- **ONNX Runtime**: Model inference optimization
- **TensorRT**: GPU acceleration (optional)

### Cloud Services
- **AWS S3** or **Firebase Storage**: File storage
- **AWS Lambda** or **Google Cloud Functions**: Serverless functions
- **Firebase Cloud Messaging**: Push notifications
- **Google Maps API**: Location and routing

### DevOps
- **Docker**: Containerization
- **Kubernetes**: Orchestration
- **GitHub Actions** or **GitLab CI**: CI/CD
- **Prometheus + Grafana**: Monitoring
- **ELK Stack**: Logging (Elasticsearch, Logstash, Kibana)

## Project Structure

```
backend/
├── src/
│   ├── services/
│   │   ├── auth/
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.routes.ts
│   │   │   └── auth.middleware.ts
│   │   ├── upload/
│   │   │   ├── upload.service.ts
│   │   │   ├── upload.controller.ts
│   │   │   └── upload.routes.ts
│   │   ├── diagnosis/
│   │   │   ├── diagnosis.service.ts
│   │   │   ├── diagnosis.controller.ts
│   │   │   ├── diagnosis.routes.ts
│   │   │   └── ai-engine.client.ts
│   │   ├── mechanic/
│   │   │   ├── mechanic.service.ts
│   │   │   ├── mechanic.controller.ts
│   │   │   └── mechanic.routes.ts
│   │   └── notification/
│   │       ├── notification.service.ts
│   │       ├── notification.controller.ts
│   │       └── notification.routes.ts
│   ├── models/
│   │   ├── user.model.ts
│   │   ├── issue.model.ts
│   │   ├── report.model.ts
│   │   ├── mechanic.model.ts
│   │   ├── ticket.model.ts
│   │   └── notification.model.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   └── error-handler.middleware.ts
│   ├── utils/
│   │   ├── jwt.util.ts
│   │   ├── encryption.util.ts
│   │   ├── file-validation.util.ts
│   │   └── distance.util.ts
│   ├── config/
│   │   ├── database.config.ts
│   │   ├── storage.config.ts
│   │   └── env.config.ts
│   └── app.ts
├── ai-engine/
│   ├── models/
│   │   ├── detection_model.py
│   │   └── classification_model.py
│   ├── inference/
│   │   ├── inference_server.py
│   │   └── preprocessing.py
│   ├── training/
│   │   ├── train_detector.py
│   │   ├── train_classifier.py
│   │   └── data_loader.py
│   └── requirements.txt
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.ai-engine
│   └── docker-compose.yml
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── scripts/
│   ├── seed-database.ts
│   ├── migrate.ts
│   └── deploy.sh
├── .env.example
├── package.json
└── tsconfig.json
```

## End-to-End Flow

### Flow 1: Image Upload → AI Diagnosis → Solution Retrieval

```
1. User uploads image via frontend
   ↓
2. Frontend sends POST /api/upload/image
   ↓
3. Upload Service:
   - Validates file (type, size, content)
   - Compresses image
   - Uploads to S3
   - Returns secure URL
   ↓
4. Frontend sends POST /api/diagnosis/analyze with image URL
   ↓
5. Diagnosis Service:
   - Fetches image from S3
   - Sends to AI Engine
   ↓
6. AI Engine:
   - Preprocesses image (resize, normalize)
   - Runs object detection (identifies component)
   - Runs classification (identifies issue)
   - Calculates confidence score
   - Returns prediction
   ↓
7. Diagnosis Service:
   - Validates prediction confidence
   - Queries database for matching issue
   - Creates user_report record
   - Returns diagnosis result
   ↓
8. Frontend displays diagnosis
   ↓
9. User requests solution
   ↓
10. Frontend sends GET /api/diagnosis/solutions/:issueId
    ↓
11. Diagnosis Service:
    - Fetches issue from database
    - Returns repair steps, images, warnings
    ↓
12. Frontend displays step-by-step guide
```

### Flow 2: Mechanic Request → Dispatch → Tracking

```
1. User clicks "Request Mechanic"
   ↓
2. Frontend sends POST /api/mechanic/request
   ↓
3. Mechanic Service:
   - Captures user location
   - Queries mechanics collection (geospatial)
   - Filters by availability and expertise
   - Ranks by distance and rating
   ↓
4. System creates service_ticket (status: pending)
   ↓
5. Notification Service sends push to top 3 mechanics
   ↓
6. First mechanic accepts
   ↓
7. Mechanic Service:
   - Updates ticket (status: accepted)
   - Calculates ETA
   ↓
8. Notification Service sends push to user
   ↓
9. Mechanic starts journey (status: en_route)
   ↓
10. Mechanic app sends location updates every 30 seconds
    ↓
11. Frontend polls GET /api/mechanic/ticket/:id/tracking
    ↓
12. Tracking Service:
    - Fetches mechanic location
    - Calculates distance and ETA
    - Returns tracking data
    ↓
13. Frontend displays real-time map
    ↓
14. Mechanic arrives (status: arrived)
    ↓
15. Notification Service sends arrival alert
    ↓
16. Service completed (status: completed)
    ↓
17. User rates mechanic
```



## AI Model Training Workflow

### Dataset Preparation

1. **Data Collection**
   - Collect 50,000+ images of car components and issues
   - Categories: Engine, Battery, Tires, Brakes, Coolant, Transmission, etc.
   - Issue types: Leaks, Cracks, Wear, Corrosion, Damage, etc.

2. **Data Annotation**
   - Use tools like LabelImg, CVAT, or Label Studio
   - Annotate bounding boxes for components
   - Label issue types for classification
   - Quality control: Multiple annotators per image

3. **Data Augmentation**
   - Rotation, flipping, scaling
   - Color jittering, brightness adjustment
   - Gaussian noise, blur
   - Synthetic data generation

4. **Dataset Split**
   - Training: 70% (35,000 images)
   - Validation: 15% (7,500 images)
   - Test: 15% (7,500 images)

### Model Training

**Phase 1: Object Detection (Component Identification)**

```python
# train_detector.py
import torch
from ultralytics import YOLO

# Load pretrained YOLOv8 model
model = YOLO('yolov8n.pt')

# Train on custom dataset
results = model.train(
    data='car_components.yaml',
    epochs=100,
    imgsz=640,
    batch=16,
    device='cuda',
    patience=20,
    save=True,
    project='models',
    name='component_detector'
)

# Validate
metrics = model.val()
print(f"mAP50: {metrics.box.map50}")
print(f"mAP50-95: {metrics.box.map}")

# Export to ONNX for production
model.export(format='onnx')
```

**Phase 2: Issue Classification**

```python
# train_classifier.py
import torch
import torch.nn as nn
from torchvision import models, transforms

# Load pretrained ResNet50
model = models.resnet50(pretrained=True)
num_classes = 50  # Number of issue types
model.fc = nn.Linear(model.fc.in_features, num_classes)

# Training loop
optimizer = torch.optim.Adam(model.parameters(), lr=0.001)
criterion = nn.CrossEntropyLoss()

for epoch in range(50):
    for images, labels in train_loader:
        outputs = model(images)
        loss = criterion(outputs, labels)
        
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
    
    # Validation
    val_accuracy = validate(model, val_loader)
    print(f"Epoch {epoch}: Val Accuracy = {val_accuracy:.2f}%")

# Save model
torch.save(model.state_dict(), 'models/issue_classifier.pth')
```

### Model Deployment

**Inference Server (FastAPI)**

```python
# inference_server.py
from fastapi import FastAPI, File, UploadFile
from PIL import Image
import torch
import onnxruntime as ort
import numpy as np

app = FastAPI()

# Load models
detector_session = ort.InferenceSession('models/component_detector.onnx')
classifier = torch.load('models/issue_classifier.pth')
classifier.eval()

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # Read and preprocess image
    image = Image.open(file.file)
    image_array = preprocess_image(image)
    
    # Object detection
    detections = detector_session.run(None, {'images': image_array})[0]
    component = get_top_detection(detections)
    
    # Issue classification
    with torch.no_grad():
        features = extract_features(image_array, component['bbox'])
        logits = classifier(features)
        issue_idx = torch.argmax(logits).item()
        confidence = torch.softmax(logits, dim=1)[0][issue_idx].item()
    
    return {
        "component": component['class'],
        "issue": ISSUE_CLASSES[issue_idx],
        "confidence": float(confidence),
        "boundingBox": component['bbox']
    }

def preprocess_image(image):
    # Resize to 640x640
    image = image.resize((640, 640))
    # Convert to numpy array
    image_array = np.array(image).astype(np.float32) / 255.0
    # Normalize
    mean = np.array([0.485, 0.456, 0.406])
    std = np.array([0.229, 0.224, 0.225])
    image_array = (image_array - mean) / std
    # Add batch dimension
    return np.expand_dims(image_array.transpose(2, 0, 1), axis=0)
```

### Model Retraining Pipeline

```typescript
// retrain.service.ts
export class RetrainService {
  async triggerRetraining(datasetPath: string): Promise<void> {
    // 1. Validate new training data
    await this.validateDataset(datasetPath);
    
    // 2. Merge with existing dataset
    await this.mergeDatasets(datasetPath);
    
    // 3. Queue training job
    const jobId = await this.queueTrainingJob({
      dataset: 'merged_dataset',
      epochs: 50,
      batchSize: 16,
      learningRate: 0.0001
    });
    
    // 4. Monitor training progress
    await this.monitorTraining(jobId);
    
    // 5. Validate new model
    const metrics = await this.validateModel(jobId);
    
    // 6. If metrics improved, deploy new model
    if (metrics.accuracy > this.currentModelAccuracy) {
      await this.deployModel(jobId);
      await this.notifyAdmins('Model updated successfully');
    }
  }
  
  private async queueTrainingJob(config: TrainingConfig): Promise<string> {
    // Use job queue (Bull, BullMQ, or AWS Batch)
    const job = await this.trainingQueue.add('train-model', config);
    return job.id;
  }
}
```

## Security Implementation

### JWT Authentication

```typescript
// jwt.util.ts
import jwt from 'jsonwebtoken';

export class JWTUtil {
  private static SECRET = process.env.JWT_SECRET!;
  private static REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
  
  static generateToken(userId: string, role: string): string {
    return jwt.sign(
      { userId, role },
      this.SECRET,
      { expiresIn: '24h' }
    );
  }
  
  static generateRefreshToken(userId: string): string {
    return jwt.sign(
      { userId },
      this.REFRESH_SECRET,
      { expiresIn: '7d' }
    );
  }
  
  static verifyToken(token: string): TokenPayload {
    try {
      return jwt.verify(token, this.SECRET) as TokenPayload;
    } catch (error) {
      throw new UnauthorizedError('Invalid token');
    }
  }
}

// auth.middleware.ts
export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const payload = JWTUtil.verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

### File Upload Security

```typescript
// file-validation.util.ts
import fileType from 'file-type';
import sharp from 'sharp';

export class FileValidator {
  private static ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  private static MAX_SIZE = 10 * 1024 * 1024; // 10MB
  
  static async validateImage(buffer: Buffer): Promise<void> {
    // Check file size
    if (buffer.length > this.MAX_SIZE) {
      throw new ValidationError('File too large');
    }
    
    // Verify actual file type (not just extension)
    const type = await fileType.fromBuffer(buffer);
    if (!type || !this.ALLOWED_TYPES.includes(type.mime)) {
      throw new ValidationError('Invalid file type');
    }
    
    // Verify it's a valid image
    try {
      await sharp(buffer).metadata();
    } catch (error) {
      throw new ValidationError('Corrupted image file');
    }
    
    // Scan for malicious content (optional)
    await this.scanForMalware(buffer);
  }
  
  private static async scanForMalware(buffer: Buffer): Promise<void> {
    // Integrate with ClamAV or similar
    // For now, basic checks
    const suspicious = buffer.toString('utf8').includes('<script>');
    if (suspicious) {
      throw new SecurityError('Suspicious content detected');
    }
  }
}
```

### Rate Limiting

```typescript
// rate-limit.middleware.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URL);

export const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:api:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
});

export const uploadLimiter = rateLimit({
  store: new RedisStore({
    client: redis,
    prefix: 'rl:upload:'
  }),
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 uploads per hour
  message: 'Upload limit exceeded'
});
```

