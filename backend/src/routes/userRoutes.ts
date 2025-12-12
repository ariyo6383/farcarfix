import { Router } from 'express';
import { authenticateUser } from '../middleware/authMiddleware';
import { User } from '../models';
import { logger } from '../utils/logger';

const router = Router();

// Get user profile
router.get('/profile', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.user_id;
    
    const user = await User.findByPk(userId);
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      success: true,
      user: user.toPublicJSON()
    });
  } catch (error) {
    logger.error('Error fetching user profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.user_id;
    const {
      full_name,
      phone,
      vehicle_make,
      vehicle_model,
      vehicle_year,
      vehicle_vin,
      location_lat,
      location_long
    } = req.body;

    const user = await User.findByPk(userId);
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await user.update({
      full_name: full_name || user.full_name,
      phone: phone || user.phone,
      vehicle_make: vehicle_make || user.vehicle_make,
      vehicle_model: vehicle_model || user.vehicle_model,
      vehicle_year: vehicle_year || user.vehicle_year,
      vehicle_vin: vehicle_vin || user.vehicle_vin,
      location_lat: location_lat ? parseFloat(location_lat) : user.location_lat,
      location_long: location_long ? parseFloat(location_long) : user.location_long
    });

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: user.toPublicJSON()
    });
  } catch (error) {
    logger.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Delete user account
router.delete('/account', authenticateUser, async (req, res) => {
  try {
    const userId = req.user?.user_id;
    
    const user = await User.findByPk(userId);
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Soft delete - deactivate account
    await user.update({ is_active: false });

    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    logger.error('Error deleting user account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

export default router;
