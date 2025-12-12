import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/authService';
import { logger } from '../utils/logger';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id?: string;
        mechanic_id?: string;
        email: string;
        role: 'user' | 'mechanic' | 'admin';
      };
    }
  }
}

/**
 * Verify JWT token and attach user to request
 */
export const authenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token
    const payload = authService.verifyAccessToken(token);
    
    if (!payload) {
      res.status(401).json({ error: 'Invalid or expired token' });
      return;
    }

    // Attach user to request
    req.user = payload;
    next();
  } catch (error) {
    logger.error('Error in authenticate middleware:', error);
    res.status(401).json({ error: 'Authentication failed' });
  }
};

/**
 * Verify user is authenticated (not mechanic)
 */
export const authenticateUser = (req: Request, res: Response, next: NextFunction): void => {
  authenticate(req, res, () => {
    if (req.user?.role !== 'user') {
      res.status(403).json({ error: 'User access required' });
      return;
    }
    next();
  });
};

/**
 * Verify mechanic is authenticated
 */
export const authenticateMechanic = (req: Request, res: Response, next: NextFunction): void => {
  authenticate(req, res, () => {
    if (req.user?.role !== 'mechanic') {
      res.status(403).json({ error: 'Mechanic access required' });
      return;
    }
    next();
  });
};

/**
 * Verify admin is authenticated
 */
export const authenticateAdmin = (req: Request, res: Response, next: NextFunction): void => {
  authenticate(req, res, () => {
    if (req.user?.role !== 'admin') {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }
    next();
  });
};

/**
 * Optional authentication - doesn't fail if no token
 */
export const optionalAuthenticate = (req: Request, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = authService.verifyAccessToken(token);
      
      if (payload) {
        req.user = payload;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};
