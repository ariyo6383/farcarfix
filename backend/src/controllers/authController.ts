import { Request, Response } from 'express';
import { User, Mechanic } from '../models';
import { authService } from '../services/authService';
import { notificationService } from '../services/notificationService';
import { logger } from '../utils/logger';

export class AuthController {
  /**
   * User registration
   */
  async registerUser(req: Request, res: Response): Promise<void> {
    try {
      const {
        email,
        password,
        full_name,
        phone,
        vehicle_make,
        vehicle_model,
        vehicle_year
      } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      // Create user
      const user = await User.create({
        email,
        password_hash: password, // Will be hashed by model hook
        full_name,
        phone,
        vehicle_make,
        vehicle_model,
        vehicle_year
      });

      // Generate tokens
      const tokens = authService.generateTokens({
        user_id: user.user_id,
        email: user.email,
        role: 'user'
      });

      // Send verification email
      const verificationToken = authService.generateEmailVerificationToken(email);
      await notificationService.sendEmail(
        email,
        'Verify your email',
        `Click here to verify: ${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        user: user.toPublicJSON(),
        tokens
      });
    } catch (error) {
      logger.error('Error in registerUser:', error);
      res.status(500).json({ error: 'Failed to register user' });
    }
  }

  /**
   * User login
   */
  async loginUser(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      // Check if user is active
      if (!user.is_active) {
        res.status(403).json({ error: 'Account is deactivated' });
        return;
      }

      // Validate password
      const isValidPassword = await user.validatePassword(password);
      if (!isValidPassword) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      // Update last login
      await user.update({ last_login: new Date() });

      // Generate tokens
      const tokens = authService.generateTokens({
        user_id: user.user_id,
        email: user.email,
        role: 'user'
      });

      res.json({
        success: true,
        message: 'Login successful',
        user: user.toPublicJSON(),
        tokens
      });
    } catch (error) {
      logger.error('Error in loginUser:', error);
      res.status(500).json({ error: 'Failed to login' });
    }
  }

  /**
   * Mechanic registration
   */
  async registerMechanic(req: Request, res: Response): Promise<void> {
    try {
      const {
        name,
        email,
        password,
        phone,
        expertise,
        location_lat,
        location_long,
        business_name,
        license_number,
        hourly_rate
      } = req.body;

      // Check if mechanic already exists
      const existingMechanic = await Mechanic.findOne({ where: { email } });
      if (existingMechanic) {
        res.status(400).json({ error: 'Email already registered' });
        return;
      }

      // Create mechanic
      const mechanic = await Mechanic.create({
        name,
        email,
        password_hash: password, // Will be hashed by model hook
        phone,
        expertise: Array.isArray(expertise) ? expertise : [expertise],
        location_lat: parseFloat(location_lat),
        location_long: parseFloat(location_long),
        business_name,
        license_number,
        hourly_rate: hourly_rate ? parseFloat(hourly_rate) : undefined,
        is_verified: false // Requires admin verification
      });

      // Generate tokens
      const tokens = authService.generateTokens({
        mechanic_id: mechanic.mechanic_id,
        email: mechanic.email,
        role: 'mechanic'
      });

      res.status(201).json({
        success: true,
        message: 'Mechanic registered successfully. Awaiting verification.',
        mechanic: mechanic.toPublicJSON(),
        tokens
      });
    } catch (error) {
      logger.error('Error in registerMechanic:', error);
      res.status(500).json({ error: 'Failed to register mechanic' });
    }
  }

  /**
   * Mechanic login
   */
  async loginMechanic(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find mechanic
      const mechanic = await Mechanic.findOne({ where: { email } });
      if (!mechanic) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      // Check if mechanic is active
      if (!mechanic.is_active) {
        res.status(403).json({ error: 'Account is deactivated' });
        return;
      }

      // Validate password
      const isValidPassword = await mechanic.validatePassword(password);
      if (!isValidPassword) {
        res.status(401).json({ error: 'Invalid email or password' });
        return;
      }

      // Update last active
      await mechanic.update({ last_active: new Date() });

      // Generate tokens
      const tokens = authService.generateTokens({
        mechanic_id: mechanic.mechanic_id,
        email: mechanic.email,
        role: 'mechanic'
      });

      res.json({
        success: true,
        message: 'Login successful',
        mechanic: mechanic.toPublicJSON(),
        tokens
      });
    } catch (error) {
      logger.error('Error in loginMechanic:', error);
      res.status(500).json({ error: 'Failed to login' });
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({ error: 'Refresh token required' });
        return;
      }

      const newAccessToken = await authService.refreshAccessToken(refreshToken);

      if (!newAccessToken) {
        res.status(401).json({ error: 'Invalid or expired refresh token' });
        return;
      }

      res.json({
        success: true,
        accessToken: newAccessToken
      });
    } catch (error) {
      logger.error('Error in refreshToken:', error);
      res.status(500).json({ error: 'Failed to refresh token' });
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(req: Request, res: Response): Promise<void> {
    try {
      const { email, role = 'user' } = req.body;

      // Find user or mechanic
      let account;
      if (role === 'user') {
        account = await User.findOne({ where: { email } });
      } else {
        account = await Mechanic.findOne({ where: { email } });
      }

      // Always return success to prevent email enumeration
      if (!account) {
        res.json({
          success: true,
          message: 'If the email exists, a password reset link has been sent'
        });
        return;
      }

      // Generate reset token
      const resetToken = authService.generatePasswordResetToken(email);

      // Send reset email
      await notificationService.sendEmail(
        email,
        'Password Reset Request',
        `Click here to reset your password: ${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`
      );

      res.json({
        success: true,
        message: 'If the email exists, a password reset link has been sent'
      });
    } catch (error) {
      logger.error('Error in requestPasswordReset:', error);
      res.status(500).json({ error: 'Failed to process password reset request' });
    }
  }

  /**
   * Reset password
   */
  async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { token, newPassword, role = 'user' } = req.body;

      // Verify token
      const email = authService.verifyPasswordResetToken(token);
      if (!email) {
        res.status(400).json({ error: 'Invalid or expired reset token' });
        return;
      }

      // Find and update user/mechanic
      if (role === 'user') {
        const user = await User.findOne({ where: { email } });
        if (user) {
          await user.update({ password_hash: newPassword });
        }
      } else {
        const mechanic = await Mechanic.findOne({ where: { email } });
        if (mechanic) {
          await mechanic.update({ password_hash: newPassword });
        }
      }

      res.json({
        success: true,
        message: 'Password reset successfully'
      });
    } catch (error) {
      logger.error('Error in resetPassword:', error);
      res.status(500).json({ error: 'Failed to reset password' });
    }
  }

  /**
   * Verify email
   */
  async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { token } = req.body;

      // Verify token
      const email = authService.verifyEmailVerificationToken(token);
      if (!email) {
        res.status(400).json({ error: 'Invalid or expired verification token' });
        return;
      }

      // Update user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      await user.update({ is_verified: true });

      res.json({
        success: true,
        message: 'Email verified successfully'
      });
    } catch (error) {
      logger.error('Error in verifyEmail:', error);
      res.status(500).json({ error: 'Failed to verify email' });
    }
  }

  /**
   * Logout (client-side token removal, optional server-side blacklist)
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      // In a production app, you might want to:
      // 1. Add token to blacklist in Redis
      // 2. Clear any server-side sessions
      
      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      logger.error('Error in logout:', error);
      res.status(500).json({ error: 'Failed to logout' });
    }
  }
}

export const authController = new AuthController();
