# Requirements Document

## Introduction

This specification defines the backend infrastructure, database architecture, and AI-powered visual diagnosis system for Far Car Fix - an AI-based instant vehicle breakdown assistant. The system will enable users to upload images/videos of damaged car parts, receive AI-powered diagnosis, get step-by-step repair guidance, and request mechanic assistance when needed.

## Glossary

- **System**: The Far Car Fix backend application and associated services
- **User**: A vehicle owner using the application to diagnose car problems
- **Mechanic**: A verified service provider who can be dispatched to user locations
- **Admin**: System administrator managing content, mechanics, and AI models
- **AI Engine**: The computer vision model that analyzes uploaded images
- **Component**: A specific car part (engine, tire, battery, etc.)
- **Issue**: A diagnosed problem with a vehicle component
- **Confidence Score**: A numerical value (0-1) indicating AI prediction certainty
- **Severity Rating**: Classification of issue urgency (low, medium, high, critical)
- **Service Ticket**: A record of a mechanic assistance request
- **Inference API**: The endpoint that processes images through the AI model
- **JWT**: JSON Web Token used for authentication
- **Cloud Storage**: External storage service (AWS S3 or Firebase Storage)
- **Real-time Tracking**: Live location updates of dispatched mechanics

## Requirements

### Requirement 1: User Image Upload and Storage

**User Story:** As a user, I want to upload images or videos of my damaged car parts, so that the system can analyze them and provide diagnosis.

#### Acceptance Criteria

1. WHEN a user uploads an image file THEN the System SHALL accept JPG, PNG, and WEBP formats with maximum size of 10MB
2. WHEN a user uploads a video file THEN the System SHALL accept MP4 and MOV formats with maximum size of 50MB
3. WHEN a file is received THEN the System SHALL validate file type, size, and content before processing
4. WHEN validation passes THEN the System SHALL compress the image to optimize storage while maintaining diagnostic quality
5. WHEN compression completes THEN the System SHALL upload the file to Cloud Storage and generate a secure URL
6. WHEN upload succeeds THEN the System SHALL create a database record mapping the file URL to the user session
7. WHEN upload fails THEN the System SHALL return a descriptive error message and maintain system stability

### Requirement 2: AI Visual Diagnosis Engine

**User Story:** As a user, I want the system to automatically identify car problems from my uploaded images, so that I can understand what's wrong without manual inspection.

#### Acceptance Criteria

1. WHEN an image is uploaded THEN the System SHALL send it to the Inference API for processing
2. WHEN the AI Engine processes an image THEN the System SHALL detect the Component visible in the image
3. WHEN a Component is detected THEN the System SHALL classify the Issue affecting that component
4. WHEN classification completes THEN the System SHALL calculate a Confidence Score between 0 and 1
5. WHEN the Confidence Score exceeds 0.7 THEN the System SHALL determine the Severity Rating (low, medium, high, critical)
6. WHEN diagnosis completes THEN the System SHALL return a structured response containing component name, issue name, confidence score, and severity rating
7. WHEN the Confidence Score is below 0.7 THEN the System SHALL flag the diagnosis as uncertain and suggest manual review
8. WHEN the AI Engine fails THEN the System SHALL log the error and return a fallback response directing users to text-based diagnosis

### Requirement 3: Issue Solution Database

**User Story:** As a system administrator, I want a structured database of vehicle issues and repair solutions, so that users receive accurate and comprehensive repair guidance.

#### Acceptance Criteria

1. THE System SHALL maintain a vehicle_issues collection containing issue_id, component_name, issue_name, cause_description, repair_steps array, reference_images array, and danger_alert boolean
2. THE System SHALL maintain a user_reports collection containing report_id, user_id, image_url, predicted_issue_id, timestamp, and status
3. THE System SHALL maintain a mechanics collection containing mechanic_id, name, location coordinates, expertise array, availability status, and rating
4. THE System SHALL maintain a service_tickets collection containing ticket_id, user_id, mechanic_id, issue_id, status, created_at, and resolved_at
5. THE System SHALL maintain an audit_logs collection containing timestamp, user_id, action, api_endpoint, and result
6. WHEN querying issues THEN the System SHALL support search by component_name with response time under 100ms
7. WHEN querying issues THEN the System SHALL support search by severity rating with response time under 100ms
8. WHEN querying mechanics THEN the System SHALL support geospatial queries for location-based search

### Requirement 4: Automatic Repair Guidance API

**User Story:** As a user, I want to receive detailed step-by-step repair instructions with images, so that I can attempt to fix the problem myself.

#### Acceptance Criteria

1. WHEN an Issue is identified THEN the System SHALL retrieve the corresponding repair_steps from the database
2. WHEN repair steps exist THEN the System SHALL return an ordered array of step objects
3. WHEN returning steps THEN the System SHALL include step_no, description, image_url, and estimated_time for each step
4. WHEN the Issue has a danger_alert flag THEN the System SHALL include safety warnings in the response
5. WHEN reference images exist THEN the System SHALL provide secure URLs for each image
6. WHEN no repair steps exist THEN the System SHALL return a message indicating professional assistance is required
7. WHEN steps are complex THEN the System SHALL include difficulty_level (easy, moderate, hard) in the response

### Requirement 5: Mechanic Dispatch System

**User Story:** As a user, I want to request a mechanic when I cannot fix the problem myself, so that I can get professional help at my location.

#### Acceptance Criteria

1. WHEN a user requests a Mechanic THEN the System SHALL capture the user's GPS coordinates
2. WHEN coordinates are received THEN the System SHALL query the mechanics collection for available mechanics within 50km radius
3. WHEN multiple mechanics are found THEN the System SHALL rank them by distance, rating, and expertise match
4. WHEN a suitable Mechanic is found THEN the System SHALL create a Service Ticket with status "pending"
5. WHEN a Service Ticket is created THEN the System SHALL send a notification to the selected Mechanic
6. WHEN a Mechanic accepts THEN the System SHALL update ticket status to "accepted" and provide ETA to the user
7. WHEN no Mechanic is available THEN the System SHALL notify the user and suggest alternative options
8. WHEN a Mechanic is en route THEN the System SHALL provide real-time location tracking to the user

### Requirement 6: Real-time Notification System

**User Story:** As a user, I want to receive timely notifications about my service request status, so that I stay informed throughout the repair process.

#### Acceptance Criteria

1. WHEN a Mechanic accepts a request THEN the System SHALL send a push notification to the User
2. WHEN a Mechanic is 5 minutes away THEN the System SHALL send a proximity alert to the User
3. WHEN a Service Ticket status changes THEN the System SHALL send a status update notification to the User
4. WHEN a critical Severity Rating is detected THEN the System SHALL send an immediate safety alert to the User
5. WHEN a service is completed THEN the System SHALL send a completion notification with feedback request to the User
6. WHEN notifications fail to deliver THEN the System SHALL retry up to 3 times with exponential backoff
7. WHEN a User has disabled notifications THEN the System SHALL respect user preferences and log the event

### Requirement 7: Admin Content Management

**User Story:** As an administrator, I want to manage issue types, repair steps, and mechanic profiles, so that the system stays up-to-date and accurate.

#### Acceptance Criteria

1. WHEN an Admin logs in THEN the System SHALL verify admin role and grant access to management dashboard
2. WHEN an Admin creates an issue THEN the System SHALL validate all required fields before saving to database
3. WHEN an Admin uploads reference images THEN the System SHALL process and store them in Cloud Storage
4. WHEN an Admin modifies repair steps THEN the System SHALL version the changes and maintain audit trail
5. WHEN an Admin adds a Mechanic THEN the System SHALL verify credentials and create mechanic profile
6. WHEN an Admin uploads training data THEN the System SHALL validate format and prepare for model retraining
7. WHEN an Admin triggers model retraining THEN the System SHALL queue the job and notify upon completion

### Requirement 8: Authentication and Security

**User Story:** As a system architect, I want robust security measures in place, so that user data and system resources are protected from unauthorized access.

#### Acceptance Criteria

1. WHEN a user registers THEN the System SHALL hash passwords using bcrypt with salt rounds of 12
2. WHEN a user logs in THEN the System SHALL generate a JWT with 24-hour expiration
3. WHEN an API request is received THEN the System SHALL validate the JWT before processing
4. WHEN a JWT expires THEN the System SHALL return 401 Unauthorized and require re-authentication
5. WHEN file uploads are received THEN the System SHALL scan for malicious content before storage
6. WHEN API rate limits are exceeded THEN the System SHALL return 429 Too Many Requests
7. WHEN sensitive data is stored THEN the System SHALL encrypt it using AES-256 encryption
8. WHEN database queries are executed THEN the System SHALL use parameterized queries to prevent SQL injection

### Requirement 9: Performance and Scalability

**User Story:** As a system architect, I want the backend to handle high traffic efficiently, so that users experience fast response times even during peak usage.

#### Acceptance Criteria

1. WHEN an image is uploaded THEN the System SHALL process it within 5 seconds
2. WHEN the AI Engine performs inference THEN the System SHALL return results within 3 seconds
3. WHEN database queries are executed THEN the System SHALL return results within 100ms for 95% of requests
4. WHEN API endpoints are called THEN the System SHALL handle at least 1000 requests per minute
5. WHEN Cloud Storage is accessed THEN the System SHALL use CDN for faster content delivery
6. WHEN the system experiences high load THEN the System SHALL auto-scale compute resources
7. WHEN caching is applicable THEN the System SHALL cache frequently accessed data with 5-minute TTL

### Requirement 10: Monitoring and Logging

**User Story:** As a system administrator, I want comprehensive logging and monitoring, so that I can troubleshoot issues and ensure system health.

#### Acceptance Criteria

1. WHEN any API request is received THEN the System SHALL log timestamp, endpoint, user_id, and response status
2. WHEN errors occur THEN the System SHALL log stack traces and context information
3. WHEN AI predictions are made THEN the System SHALL log input image hash, prediction, and confidence score
4. WHEN system metrics exceed thresholds THEN the System SHALL trigger alerts to administrators
5. WHEN logs are generated THEN the System SHALL rotate them daily and retain for 90 days
6. WHEN performance degrades THEN the System SHALL capture detailed profiling data
7. WHEN security events occur THEN the System SHALL log them separately with high priority
