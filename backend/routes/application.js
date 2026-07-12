import express from 'express';
import {
  createApplication,
  getStudentApplications,
  getJobApplications,
  updateApplicationStatus
} from '../controllers/applicationController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, requireRole(['student']), createApplication);
router.get('/me', authenticate, requireRole(['student']), getStudentApplications);
router.get('/job/:jobId', authenticate, requireRole(['recruiter', 'faculty_coordinator']), getJobApplications);
router.patch('/:applicationId/status', authenticate, requireRole(['recruiter', 'faculty_coordinator']), updateApplicationStatus);

export default router;
