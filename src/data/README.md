# Mock Database Documentation

## Overview

This directory contains the frontend mock database implementation that simulates the backend database structure specified in `.kiro/specs/backend-ai-diagnosis/`.

## Files

### `database.types.ts`
TypeScript interfaces matching the backend database schema:
- `VehicleIssue` - Vehicle problems and repair solutions
- `UserReport` - User diagnosis history
- `Mechanic` - Mechanic profiles and availability
- `AuditLog` - System activity logs
- `SearchFilters` - Search and filter parameters

### `mockDatabase.ts`
Mock data and search functions:
- **vehicleIssuesDB**: 6 sample vehicle issues with repair steps
- **mechanicsDB**: 3 sample mechanics with locations
- **userReportsDB**: 2 sample user reports
- **Search Functions**:
  - `searchIssuesByComponent(component)` - Search by component name
  - `searchIssuesBySeverity(severity)` - Filter by severity level
  - `searchIssuesByTerm(searchTerm)` - Full-text search
  - `getIssueById(issueId)` - Get specific issue
  - `getNearbyMechanics(lat, long, radius)` - Location-based mechanic search

## Features Implemented

### ✅ Issues Database (Option B - Frontend Mock)
- **Search by Component**: Engine, Brakes, Battery, Tires, etc.
- **Search by Severity**: Critical, High, Medium, Low
- **Full-text Search**: Search across issue names, components, and descriptions
- **Fast Filtering**: Instant client-side filtering
- **Clickable Issues**: Navigate to diagnosis page with pre-filled query

### Database Structure

```typescript
VehicleIssue {
  issue_id: string
  component_name: string
  issue_name: string
  cause_description: string
  repair_steps: RepairStep[]
  reference_images: string[]
  danger_alert: boolean
  severity: 'low' | 'medium' | 'high' | 'critical'
  estimated_time: string
  difficulty: 'easy' | 'moderate' | 'hard'
}
```

## UI Components

### `IssuesDatabase.tsx`
Searchable issues database component with:
- Search bar for full-text search
- Severity filter buttons
- Grid layout of issue cards
- Real-time filtering
- Click to navigate to diagnosis

## Next Steps (Option A - Backend Implementation)

To implement the real backend as specified:

1. **Set up Node.js Backend**
   - Express.js or NestJS server
   - TypeScript configuration
   - Environment variables

2. **Database Setup**
   - MongoDB Atlas or local MongoDB
   - Create collections: vehicle_issues, user_reports, mechanics, audit_logs
   - Set up indexes for fast search

3. **API Endpoints**
   - `GET /api/issues` - List all issues
   - `GET /api/issues/search?q=term` - Search issues
   - `GET /api/issues/filter?severity=high` - Filter by severity
   - `GET /api/issues/:id` - Get specific issue
   - `GET /api/mechanics/nearby?lat=40.7&long=-74` - Find mechanics

4. **Connect Frontend**
   - Replace mock data imports with API calls
   - Use fetch or axios for HTTP requests
   - Add loading states and error handling

5. **Authentication**
   - Implement JWT authentication
   - Protect user-specific endpoints
   - Add user session management

## Sample Data

The mock database includes:
- **6 Vehicle Issues**: Coolant leak, brake pad wear, dead battery, flat tire, oil leak, alternator failure
- **3 Mechanics**: Available in New York area with different expertise
- **2 User Reports**: Sample diagnosis history

## Usage Example

```typescript
import { searchIssuesByTerm, vehicleIssuesDB } from '@/data/mockDatabase';

// Search for brake issues
const brakeIssues = searchIssuesByTerm('brake');

// Get all high severity issues
const criticalIssues = vehicleIssuesDB.filter(i => i.severity === 'high');

// Find issue by ID
const issue = vehicleIssuesDB.find(i => i.issue_id === 'iss_coolant_leak');
```

## Performance

Current implementation:
- **Client-side filtering**: Instant results (< 1ms)
- **No API calls**: Works offline
- **Small dataset**: 6 issues, easily scalable

Future backend implementation:
- **Server-side search**: < 100ms response time
- **Database indexes**: Optimized queries
- **Pagination**: Handle thousands of issues
- **Caching**: Redis for frequently accessed data
