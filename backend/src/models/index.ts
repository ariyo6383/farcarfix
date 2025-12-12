// Export all models
export { VehicleIssue } from './VehicleIssue';
export { User } from './User';
export { UserReport } from './UserReport';
export { Mechanic } from './Mechanic';
export { MechanicRequest } from './MechanicRequest';
export { RatingReview } from './RatingReview';
export { FlaggedUpload } from './FlaggedUpload';
export { ApiLog } from './ApiLog';

// Default export for sequelize-typescript
import { VehicleIssue } from './VehicleIssue';
import { User } from './User';
import { UserReport } from './UserReport';
import { Mechanic } from './Mechanic';
import { MechanicRequest } from './MechanicRequest';
import { RatingReview } from './RatingReview';
import { FlaggedUpload } from './FlaggedUpload';
import { ApiLog } from './ApiLog';

export default [
  VehicleIssue,
  User,
  UserReport,
  Mechanic,
  MechanicRequest,
  RatingReview,
  FlaggedUpload,
  ApiLog
];
