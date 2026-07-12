import express from 'express';
import {
  getUsers,
  updateUserStatus,
  getPendingJobs,
  approveJob,
  rejectJob,
  getAnalytics
} from '../controllers/adminController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/users', authenticate, requireRole(['admin']), getUsers);
router.patch('/users/:userId/status', authenticate, requireRole(['admin']), updateUserStatus);
router.get('/jobs/pending', authenticate, requireRole(['admin']), getPendingJobs);
router.patch('/jobs/:jobId/approve', authenticate, requireRole(['admin']), approveJob);
router.patch('/jobs/:jobId/reject', authenticate, requireRole(['admin']), rejectJob);
router.get('/analytics', authenticate, requireRole(['admin']), getAnalytics);

export default router;
