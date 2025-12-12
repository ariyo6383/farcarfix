import { Router } from 'express';
import { diagnosisController } from '../controllers/diagnosisController';
import { authenticateUser } from '../middleware/authMiddleware';
import { validateBody, validateQuery, schemas } from '../middleware/validationMiddleware';
import { uploadSingleImage } from '../middleware/uploadMiddleware';
import { uploadLimiter } from '../middleware/rateLimiter';

const router = Router();

// Upload image and get diagnosis
router.post(
  '/upload',
  authenticateUser,
  uploadLimiter,
  uploadSingleImage,
  validateBody(schemas.diagnosisUpload),
  diagnosisController.uploadAndDiagnose
);

// Get diagnosis by report ID
router.get(
  '/reports/:reportId',
  authenticateUser,
  diagnosisController.getDiagnosisByReportId
);

// Get user's diagnosis history
router.get(
  '/history',
  authenticateUser,
  validateQuery(schemas.pagination),
  diagnosisController.getUserDiagnosisHistory
);

// Search vehicle issues
router.get(
  '/issues/search',
  validateQuery(schemas.searchIssues),
  diagnosisController.searchIssues
);

// Get issue details by ID
router.get(
  '/issues/:issueId',
  diagnosisController.getIssueById
);

export default router;
