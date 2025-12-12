import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { logger } from '../utils/logger';

/**
 * Validate request body against Joi schema
 */
export const validateBody = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
      return;
    }

    req.body = value;
    next();
  };
};

/**
 * Validate query parameters
 */
export const validateQuery = (schema: Joi.ObjectSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const { error, value } = schema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      res.status(400).json({
        error: 'Validation failed',
        details: errors
      });
      return;
    }

    req.query = value;
    next();
  };
};

// Common validation schemas
export const schemas = {
  // User registration
  registerUser: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    full_name: Joi.string().min(2).max(255).required(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).optional(),
    vehicle_make: Joi.string().max(100).optional(),
    vehicle_model: Joi.string().max(100).optional(),
    vehicle_year: Joi.number().integer().min(1900).max(new Date().getFullYear() + 1).optional()
  }),

  // User login
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  // Mechanic registration
  registerMechanic: Joi.object({
    name: Joi.string().min(2).max(255).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required(),
    phone: Joi.string().pattern(/^[0-9+\-\s()]+$/).required(),
    expertise: Joi.alternatives().try(
      Joi.string(),
      Joi.array().items(Joi.string())
    ).required(),
    location_lat: Joi.number().min(-90).max(90).required(),
    location_long: Joi.number().min(-180).max(180).required(),
    business_name: Joi.string().max(255).optional(),
    license_number: Joi.string().max(100).optional(),
    hourly_rate: Joi.number().min(0).optional()
  }),

  // Diagnosis upload
  diagnosisUpload: Joi.object({
    user_description: Joi.string().max(1000).optional(),
    location_lat: Joi.number().min(-90).max(90).optional(),
    location_long: Joi.number().min(-180).max(180).optional()
  }),

  // Mechanic request
  mechanicRequest: Joi.object({
    report_id: Joi.string().uuid().required(),
    mechanic_id: Joi.string().uuid().optional(),
    location_lat: Joi.number().min(-90).max(90).required(),
    location_long: Joi.number().min(-180).max(180).required(),
    location_address: Joi.string().max(500).optional(),
    urgency_level: Joi.string().valid('low', 'normal', 'high', 'emergency').default('normal'),
    user_notes: Joi.string().max(1000).optional()
  }),

  // Rating
  rating: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    review_text: Joi.string().max(1000).optional(),
    response_time_rating: Joi.number().integer().min(1).max(5).optional(),
    professionalism_rating: Joi.number().integer().min(1).max(5).optional(),
    quality_rating: Joi.number().integer().min(1).max(5).optional(),
    would_recommend: Joi.boolean().default(true)
  }),

  // Password reset request
  passwordResetRequest: Joi.object({
    email: Joi.string().email().required(),
    role: Joi.string().valid('user', 'mechanic').default('user')
  }),

  // Password reset
  passwordReset: Joi.object({
    token: Joi.string().required(),
    newPassword: Joi.string().min(8).required(),
    role: Joi.string().valid('user', 'mechanic').default('user')
  }),

  // Email verification
  emailVerification: Joi.object({
    token: Joi.string().required()
  }),

  // Refresh token
  refreshToken: Joi.object({
    refreshToken: Joi.string().required()
  }),

  // Search issues
  searchIssues: Joi.object({
    query: Joi.string().max(200).optional(),
    component: Joi.string().max(100).optional(),
    severity: Joi.string().valid('low', 'medium', 'high').optional()
  }),

  // Find nearby mechanics
  findNearbyMechanics: Joi.object({
    lat: Joi.number().min(-90).max(90).required(),
    long: Joi.number().min(-180).max(180).required(),
    radius: Joi.number().min(1).max(200).default(50),
    expertise: Joi.string().max(100).optional()
  }),

  // Pagination
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10),
    status: Joi.string().optional()
  })
};
