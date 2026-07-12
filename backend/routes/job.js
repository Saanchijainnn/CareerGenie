import express from 'express';
import { createJob, updateJob, deleteJob, getJobs, getJobById } from '../controllers/jobController.js';
import { authenticate, optionalAuthenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, requireRole(['recruiter', 'faculty_coordinator']), createJob);
router.get('/', optionalAuthenticate, getJobs);
router.get('/:jobId', optionalAuthenticate, getJobById);
router.patch('/:jobId', authenticate, requireRole(['recruiter', 'faculty_coordinator']), updateJob);
router.delete('/:jobId', authenticate, requireRole(['recruiter', 'faculty_coordinator']), deleteJob);

export default router;
