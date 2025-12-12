import { Request, Response } from 'express';
import { Mechanic, MechanicRequest, UserReport, User, RatingReview } from '../models';
import { Op } from 'sequelize';
import { logger } from '../utils/logger';
import { notificationService } from '../services/notificationService';

export class MechanicController {
  /**
   * Find nearby mechanics
   */
  async findNearbyMechanics(req: Request, res: Response): Promise<void> {
    try {
      const { lat, long, radius = 50, expertise } = req.query;

      if (!lat || !long) {
        res.status(400).json({ error: 'Latitude and longitude are required' });
        return;
      }

      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(long as string);
      const searchRadius = parseFloat(radius as string);

      // Find all available mechanics
      const whereClause: any = {
        is_active: true,
        is_verified: true,
        availability_status: ['available', 'on_call']
      };

      if (expertise) {
        whereClause.expertise = {
          [Op.contains]: [expertise]
        };
      }

      const mechanics = await Mechanic.findAll({
        where: whereClause,
        attributes: { exclude: ['password_hash'] }
      });

      // Filter by distance
      const nearbyMechanics = mechanics
        .map(mechanic => {
          const distance = mechanic.calculateDistance(latitude, longitude);
          return {
            ...mechanic.toPublicJSON(),
            distance_km: Math.round(distance * 10) / 10
          };
        })
        .filter(mechanic => mechanic.distance_km <= searchRadius)
        .sort((a, b) => a.distance_km - b.distance_km);

      res.json({
        success: true,
        mechanics: nearbyMechanics,
        count: nearbyMechanics.length
      });
    } catch (error) {
      logger.error('Error in findNearbyMechanics:', error);
      res.status(500).json({ error: 'Failed to find nearby mechanics' });
    }
  }

  /**
   * Request a mechanic
   */
  async requestMechanic(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.user_id;
      const {
        report_id,
        mechanic_id,
        location_lat,
        location_long,
        location_address,
        urgency_level = 'normal',
        user_notes
      } = req.body;

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      if (!report_id || !location_lat || !location_long) {
        res.status(400).json({ error: 'Missing required fields' });
        return;
      }

      // Verify report belongs to user
      const report = await UserReport.findOne({
        where: { report_id, user_id: userId }
      });

      if (!report) {
        res.status(404).json({ error: 'Report not found' });
        return;
      }

      // If specific mechanic requested, verify availability
      if (mechanic_id) {
        const mechanic = await Mechanic.findByPk(mechanic_id);
        if (!mechanic || mechanic.availability_status === 'offline') {
          res.status(400).json({ error: 'Mechanic not available' });
          return;
        }
      }

      // Create mechanic request
      const request = await MechanicRequest.create({
        report_id,
        user_id: userId,
        mechanic_id: mechanic_id || null,
        location_lat: parseFloat(location_lat),
        location_long: parseFloat(location_long),
        location_address,
        urgency_level,
        user_notes,
        status: mechanic_id ? 'pending' : 'pending'
      });

      // Update report status
      await report.update({ status: 'mechanic_requested' });

      // Send notification to mechanic if specified
      if (mechanic_id) {
        await notificationService.notifyMechanic(mechanic_id, {
          type: 'new_request',
          title: 'New Service Request',
          message: `You have a new ${urgency_level} priority service request`,
          related_id: request.request_id
        });
      }

      res.status(201).json({
        success: true,
        request_id: request.request_id,
        message: 'Mechanic request created successfully'
      });
    } catch (error) {
      logger.error('Error in requestMechanic:', error);
      res.status(500).json({ error: 'Failed to request mechanic' });
    }
  }

  /**
   * Get mechanic request details
   */
  async getRequestDetails(req: Request, res: Response): Promise<void> {
    try {
      const { requestId } = req.params;
      const userId = req.user?.user_id;

      const request = await MechanicRequest.findOne({
        where: { request_id: requestId, user_id: userId },
        include: [
          {
            model: Mechanic,
            as: 'mechanic',
            attributes: { exclude: ['password_hash'] }
          },
          {
            model: UserReport,
            as: 'report'
          }
        ]
      });

      if (!request) {
        res.status(404).json({ error: 'Request not found' });
        return;
      }

      res.json({
        success: true,
        request
      });
    } catch (error) {
      logger.error('Error in getRequestDetails:', error);
      res.status(500).json({ error: 'Failed to fetch request details' });
    }
  }

  /**
   * Cancel mechanic request
   */
  async cancelRequest(req: Request, res: Response): Promise<void> {
    try {
      const { requestId } = req.params;
      const userId = req.user?.user_id;
      const { reason } = req.body;

      const request = await MechanicRequest.findOne({
        where: { request_id: requestId, user_id: userId }
      });

      if (!request) {
        res.status(404).json({ error: 'Request not found' });
        return;
      }

      if (['completed', 'cancelled'].includes(request.status)) {
        res.status(400).json({ error: 'Cannot cancel this request' });
        return;
      }

      await request.update({
        status: 'cancelled',
        user_notes: reason ? `${request.user_notes || ''}\nCancellation reason: ${reason}` : request.user_notes
      });

      // Notify mechanic if assigned
      if (request.mechanic_id) {
        await notificationService.notifyMechanic(request.mechanic_id, {
          type: 'request_cancelled',
          title: 'Request Cancelled',
          message: 'A service request has been cancelled by the user',
          related_id: request.request_id
        });
      }

      res.json({
        success: true,
        message: 'Request cancelled successfully'
      });
    } catch (error) {
      logger.error('Error in cancelRequest:', error);
      res.status(500).json({ error: 'Failed to cancel request' });
    }
  }

  /**
   * Rate and review mechanic
   */
  async rateMechanic(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.user_id;
      const { requestId } = req.params;
      const {
        rating,
        review_text,
        response_time_rating,
        professionalism_rating,
        quality_rating,
        would_recommend = true
      } = req.body;

      if (!userId) {
        res.status(401).json({ error: 'User not authenticated' });
        return;
      }

      if (!rating || rating < 1 || rating > 5) {
        res.status(400).json({ error: 'Invalid rating (must be 1-5)' });
        return;
      }

      // Verify request exists and is completed
      const request = await MechanicRequest.findOne({
        where: { request_id: requestId, user_id: userId, status: 'completed' }
      });

      if (!request) {
        res.status(404).json({ error: 'Completed request not found' });
        return;
      }

      if (!request.mechanic_id) {
        res.status(400).json({ error: 'No mechanic assigned to this request' });
        return;
      }

      // Check if already reviewed
      const existingReview = await RatingReview.findOne({
        where: { request_id: requestId }
      });

      if (existingReview) {
        res.status(400).json({ error: 'Request already reviewed' });
        return;
      }

      // Create review
      const review = await RatingReview.create({
        request_id: requestId,
        user_id: userId,
        mechanic_id: request.mechanic_id,
        rating,
        review_text,
        response_time_rating,
        professionalism_rating,
        quality_rating,
        would_recommend
      });

      // Update mechanic's average rating
      const mechanic = await Mechanic.findByPk(request.mechanic_id);
      if (mechanic) {
        const reviews = await RatingReview.findAll({
          where: { mechanic_id: mechanic.mechanic_id }
        });
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        await mechanic.update({ rating: avgRating });
      }

      res.status(201).json({
        success: true,
        review_id: review.review_id,
        message: 'Review submitted successfully'
      });
    } catch (error) {
      logger.error('Error in rateMechanic:', error);
      res.status(500).json({ error: 'Failed to submit review' });
    }
  }

  /**
   * Get mechanic profile
   */
  async getMechanicProfile(req: Request, res: Response): Promise<void> {
    try {
      const { mechanicId } = req.params;

      const mechanic = await Mechanic.findByPk(mechanicId, {
        attributes: { exclude: ['password_hash'] },
        include: [
          {
            model: RatingReview,
            as: 'reviews',
            limit: 10,
            order: [['created_at', 'DESC']],
            include: [
              {
                model: User,
                as: 'user',
                attributes: ['full_name', 'profile_image_url']
              }
            ]
          }
        ]
      });

      if (!mechanic) {
        res.status(404).json({ error: 'Mechanic not found' });
        return;
      }

      res.json({
        success: true,
        mechanic
      });
    } catch (error) {
      logger.error('Error in getMechanicProfile:', error);
      res.status(500).json({ error: 'Failed to fetch mechanic profile' });
    }
  }
}

export const mechanicController = new MechanicController();
