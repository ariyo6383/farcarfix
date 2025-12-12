import { Request, Response, NextFunction } from 'express';
import { ApiLog } from '../models';
import { logger } from '../utils/logger';

/**
 * Log API requests to database
 */
export const apiLogger = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  const startTime = Date.now();

  // Store original end function
  const originalEnd = res.end;

  // Override end function to capture response
  res.end = function (chunk?: any, encoding?: any, callback?: any): any {
    // Restore original end function
    res.end = originalEnd;

    // Calculate response time
    const responseTime = Date.now() - startTime;

    // Log to database (async, don't wait)
    ApiLog.create({
      endpoint: req.path,
      method: req.method,
      user_id: req.user?.user_id || req.user?.mechanic_id,
      ip_address: req.ip || req.socket.remoteAddress,
      user_agent: req.get('user-agent'),
      request_body: ['POST', 'PUT', 'PATCH'].includes(req.method) ? req.body : undefined,
      response_status: res.statusCode,
      response_time_ms: responseTime,
      success: res.statusCode < 400
    }).catch((error) => {
      logger.error('Failed to log API request:', error);
    });

    // Call original end function
    return originalEnd.call(this, chunk, encoding, callback);
  };

  next();
};

/**
 * Log requests to console (development only)
 */
export const consoleLogger = (req: Request, res: Response, next: NextFunction): void => {
  if (process.env.NODE_ENV === 'development') {
    const startTime = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusColor = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
      const resetColor = '\x1b[0m';

      logger.info(
        `${req.method} ${req.path} ${statusColor}${res.statusCode}${resetColor} - ${duration}ms`
      );
    });
  }

  next();
};
