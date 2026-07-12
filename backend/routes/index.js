import express from 'express';
import healthRoutes from './health.js';
import authRoutes from './auth.js';
import resumeRoutes from './resume.js';
import jobRoutes from './job.js';
import applicationRoutes from './application.js';
import notificationRoutes from './notification.js';
import adminRoutes from './admin.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Mount routes
router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/resume', resumeRoutes);
router.use('/jobs', jobRoutes);
router.use('/applications', applicationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

// Protected routes placeholders for verification
router.get('/notifications-placeholder', authenticate, (req, res) => {
  res.json({
    notifications: [
      {
        id: 'mock-notif-1',
        type: 'new_match',
        message: `Welcome ${req.user.email}! This is a mock notification.`,
        read: false
      }
    ]
  });
});

export default router;
