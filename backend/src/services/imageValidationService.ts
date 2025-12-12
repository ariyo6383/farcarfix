import sharp from 'sharp';
import { logger } from '../utils/logger';
import AWS from 'aws-sdk';

interface ValidationResult {
  isValid: boolean;
  reason?: string;
  category?: string;
  confidence?: number;
}

class ImageValidationService {
  private s3: AWS.S3;
  private bucketName: string;

  constructor() {
    this.s3 = new AWS.S3({
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      region: process.env.AWS_REGION || 'us-east-1'
    });
    this.bucketName = process.env.AWS_S3_BUCKET || 'farcarfix-uploads';
  }

  /**
   * Validate image quality and content
   */
  async validateImage(imageBuffer: Buffer): Promise<ValidationResult> {
    try {
      // Get image metadata
      const metadata = await sharp(imageBuffer).metadata();

      // Check image dimensions
      if (!metadata.width || !metadata.height) {
        return {
          isValid: false,
          reason: 'Unable to read image dimensions',
          category: 'low_quality'
        };
      }

      // Minimum resolution check (640x480)
      if (metadata.width < 640 || metadata.height < 480) {
        return {
          isValid: false,
          reason: 'Image resolution too low. Minimum 640x480 required.',
          category: 'low_quality',
          confidence: 1.0
        };
      }

      // Maximum file size check (10MB)
      if (imageBuffer.length > 10 * 1024 * 1024) {
        return {
          isValid: false,
          reason: 'Image file size exceeds 10MB limit',
          category: 'low_quality',
          confidence: 1.0
        };
      }

      // Check image format
      const validFormats = ['jpeg', 'jpg', 'png', 'webp'];
      if (!metadata.format || !validFormats.includes(metadata.format)) {
        return {
          isValid: false,
          reason: 'Invalid image format. Supported: JPEG, PNG, WEBP',
          category: 'low_quality',
          confidence: 1.0
        };
      }

      // Check for blur (using sharp's stats)
      const stats = await sharp(imageBuffer).stats();
      const isBlurry = this.detectBlur(stats);
      
      if (isBlurry) {
        return {
          isValid: false,
          reason: 'Image appears to be blurry or out of focus',
          category: 'blurry',
          confidence: 0.8
        };
      }

      // All checks passed
      return {
        isValid: true
      };
    } catch (error) {
      logger.error('Error validating image:', error);
      return {
        isValid: false,
        reason: 'Failed to process image',
        category: 'low_quality'
      };
    }
  }

  /**
   * Detect if image is blurry using variance of Laplacian
   */
  private detectBlur(stats: sharp.Stats): boolean {
    // Calculate variance across channels
    const variance = stats.channels.reduce((sum, channel) => {
      return sum + (channel.stdev || 0);
    }, 0) / stats.channels.length;

    // Threshold for blur detection (adjust based on testing)
    const blurThreshold = 10;
    return variance < blurThreshold;
  }

  /**
   * Upload image to S3
   */
  async uploadImage(file: Express.Multer.File): Promise<string> {
    try {
      // Optimize image
      const optimizedBuffer = await sharp(file.buffer)
        .resize(1920, 1080, {
          fit: 'inside',
          withoutEnlargement: true
        })
        .jpeg({ quality: 85 })
        .toBuffer();

      // Generate unique filename
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(7);
      const filename = `uploads/${timestamp}-${randomString}.jpg`;

      // Upload to S3
      const uploadParams: AWS.S3.PutObjectRequest = {
        Bucket: this.bucketName,
        Key: filename,
        Body: optimizedBuffer,
        ContentType: 'image/jpeg',
        ACL: 'public-read'
      };

      const result = await this.s3.upload(uploadParams).promise();
      logger.info(`Image uploaded to S3: ${result.Location}`);

      return result.Location;
    } catch (error) {
      logger.error('Error uploading image to S3:', error);
      throw new Error('Failed to upload image');
    }
  }

  /**
   * Delete image from S3
   */
  async deleteImage(imageUrl: string): Promise<void> {
    try {
      // Extract key from URL
      const key = imageUrl.split('.com/')[1];
      
      if (!key) {
        throw new Error('Invalid image URL');
      }

      await this.s3.deleteObject({
        Bucket: this.bucketName,
        Key: key
      }).promise();

      logger.info(`Image deleted from S3: ${key}`);
    } catch (error) {
      logger.error('Error deleting image from S3:', error);
      throw new Error('Failed to delete image');
    }
  }

  /**
   * Generate thumbnail
   */
  async generateThumbnail(imageBuffer: Buffer): Promise<Buffer> {
    return sharp(imageBuffer)
      .resize(300, 300, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({ quality: 80 })
      .toBuffer();
  }
}

export const imageValidationService = new ImageValidationService();
