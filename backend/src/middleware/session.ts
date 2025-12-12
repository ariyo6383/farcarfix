import { Request, Response, NextFunction } from 'express';
import { CacheService, CacheKeys } from '../utils/cache';
import { logger } from '../utils/logger';

export interface SessionData {
  userId: string;
  email: string;
  role: string;
  createdAt: number;
  lastActivity: number;
}

// Extend Express Request type to include session
declare global {
  namespace Express {
    interface Request {
      session?: SessionData;
      sessionId?: string;
    }
  }
}

/**
 * Session middleware - validates and loads session data
 */
export const sessionMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const sessionId = req.headers['x-session-id'] as string;

    if (!sessionId) {
      return next();
    }

    // Load session from Redis
    const sessionKey = `session:${sessionId}`;
    const sessionData = await CacheService.get<SessionData>(sessionKey);

    if (sessionData) {
      // Update last activity
      sessionData.lastActivity = Date.now();
      await CacheService.set(sessionKey, sessionData, 86400); // 24 hour TTL

      req.session = sessionData;
      req.sessionId = sessionId;
    }

    next();
  } catch (error) {
    logger.error('Session middleware error:', error);
    next();
  }
};

/**
 * Create new session
 */
export const createSession = async (
  userId: string,
  email: string,
  role: string
): Promise<string> => {
  const sessionId = `${userId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const sessionData: SessionData = {
    userId,
    email,
    role,
    createdAt: Date.now(),
    lastActivity: Date.now(),
  };

  const sessionKey = `session:${sessionId}`;
  await CacheService.set(sessionKey, sessionData, 86400); // 24 hours

  return sessionId;
};

/**
 * Destroy session
 */
export const destroySession = async (sessionId: string): Promise<void> => {
  const sessionKey = `session:${sessionId}`;
  await CacheService.delete(sessionKey);
};

/**
 * Refresh session TTL
 */
export const refreshSession = async (sessionId: string): Promise<void> => {
  const sessionKey = `session:${sessionId}`;
  await CacheService.expire(sessionKey, 86400); // Reset to 24 hours
};
