import { Router } from 'express';
import { mechanicController } from '../controllers/mechanicController';
import { authenticateUser } from '../middleware/authMiddleware';
import { validateBody, validateQuery, schemas } from '../middleware/validationMiddleware';
import { mechanicRequestLimiter } from '../middleware/rateLimiter';

const router = Router();

// Find nearby mechanics
router.get(
  '/nearby',
  validateQuery(schemas.findNearbyMechanics),
  mechanicController.findNearbyMechanics
);

// Request mechanic service
router.post(
  '/request',
  authenticateUser,
  mechanicRequestLimiter,
  validateBody(schemas.mechanicRequest),
  mechanicController.requestMechanic
);

// Get request details
router.get(
  '/requests/:requestId',
  authenticateUser,
  mechanicController.getRequestDetails
);

// Cancel request
router.put(
  '/requests/:requestId/cancel',
  authenticateUser,
  mechanicController.cancelRequest
);

// Rate and review mechanic
router.post(
  '/requests/:requestId/rate',
  authenticateUser,
  validateBody(schemas.rating),
  mechanicController.rateMechanic
);

// Get mechanic profile
router.get(
  '/:mechanicId',
  mechanicController.getMechanicProfile
);

export default router;
