import jwt from 'jsonwebtoken';
import { User, Mechanic } from '../models';
import { logger } from '../utils/logger';

interface TokenPayload {
  user_id?: string;
  mechanic_id?: string;
  email: string;
  role: 'user' | 'mechanic' | 'admin';
}

interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  private accessTokenSecret: string;
  private refreshTokenSecret: string;
  private accessTokenExpiry: string;
  private refreshTokenExpiry: string;

  constructor() {
    this.accessTokenSecret = process.env.JWT_ACCESS_SECRET || 'access-secret-key-change-in-production';
    this.refreshTokenSecret = process.env.JWT_REFRESH_SECRET || 'refresh-secret-key-change-in-production';
    this.accessTokenExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
    this.refreshTokenExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  /**
   * Generate access and refresh tokens
   */
  generateTokens(payload: TokenPayload): TokenPair {
    const accessToken = jwt.sign(payload, this.accessTokenSecret, {
      expiresIn: this.accessTokenExpiry
    });

    const refreshToken = jwt.sign(payload, this.refreshTokenSecret, {
      expiresIn: this.refreshTokenExpiry
    });

    return { accessToken, refreshToken };
  }

  /**
   * Verify access token
   */
  verifyAccessToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret) as TokenPayload;
      return decoded;
    } catch (error) {
      logger.error('Error verifying access token:', error);
      return null;
    }
  }

  /**
   * Verify refresh token
   */
  verifyRefreshToken(token: string): TokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.refreshTokenSecret) as TokenPayload;
      return decoded;
    } catch (error) {
      logger.error('Error verifying refresh token:', error);
      return null;
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<string | null> {
    try {
      const payload = this.verifyRefreshToken(refreshToken);
      
      if (!payload) {
        return null;
      }

      // Verify user/mechanic still exists and is active
      if (payload.user_id) {
        const user = await User.findByPk(payload.user_id);
        if (!user || !user.is_active) {
          return null;
        }
      } else if (payload.mechanic_id) {
        const mechanic = await Mechanic.findByPk(payload.mechanic_id);
        if (!mechanic || !mechanic.is_active) {
          return null;
        }
      }

      // Generate new access token
      const newAccessToken = jwt.sign(payload, this.accessTokenSecret, {
        expiresIn: this.accessTokenExpiry
      });

      return newAccessToken;
    } catch (error) {
      logger.error('Error refreshing access token:', error);
      return null;
    }
  }

  /**
   * Generate password reset token
   */
  generatePasswordResetToken(email: string): string {
    return jwt.sign({ email, purpose: 'password-reset' }, this.accessTokenSecret, {
      expiresIn: '1h'
    });
  }

  /**
   * Verify password reset token
   */
  verifyPasswordResetToken(token: string): string | null {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret) as any;
      if (decoded.purpose === 'password-reset') {
        return decoded.email;
      }
      return null;
    } catch (error) {
      logger.error('Error verifying password reset token:', error);
      return null;
    }
  }

  /**
   * Generate email verification token
   */
  generateEmailVerificationToken(email: string): string {
    return jwt.sign({ email, purpose: 'email-verification' }, this.accessTokenSecret, {
      expiresIn: '24h'
    });
  }

  /**
   * Verify email verification token
   */
  verifyEmailVerificationToken(token: string): string | null {
    try {
      const decoded = jwt.verify(token, this.accessTokenSecret) as any;
      if (decoded.purpose === 'email-verification') {
        return decoded.email;
      }
      return null;
    } catch (error) {
      logger.error('Error verifying email verification token:', error);
      return null;
    }
  }
}

export const authService = new AuthService();
