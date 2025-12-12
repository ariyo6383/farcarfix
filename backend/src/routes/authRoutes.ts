import { Router } from 'express';
import { authController } from '../controllers/authController';
import { validateBody, schemas } from '../middleware/validationMiddleware';
import { authLimiter } from '../middleware/rateLimiter';

const router = Router();

// User authentication
router.post(
  '/register/user',
  authLimiter,
  validateBody(schemas.registerUser),
  authController.registerUser
);

router.post(
  '/login/user',
  authLimiter,
  validateBody(schemas.login),
  authController.loginUser
);

// Mechanic authentication
router.post(
  '/register/mechanic',
  authLimiter,
  validateBody(schemas.registerMechanic),
  authController.registerMechanic
);

router.post(
  '/login/mechanic',
  authLimiter,
  validateBody(schemas.login),
  authController.loginMechanic
);

// Token management
router.post(
  '/refresh',
  validateBody(schemas.refreshToken),
  authController.refreshToken
);

router.post('/logout', authController.logout);

// Password management
router.post(
  '/password/reset-request',
  authLimiter,
  validateBody(schemas.passwordResetRequest),
  authController.requestPasswordReset
);

router.post(
  '/password/reset',
  authLimiter,
  validateBody(schemas.passwordReset),
  authController.resetPassword
);

// Email verification
router.post(
  '/email/verify',
  validateBody(schemas.emailVerification),
  authController.verifyEmail
);

export default router;
