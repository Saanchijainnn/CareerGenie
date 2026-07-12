import express from 'express';
import { uploadResume, getAnalysis, getReport } from '../controllers/resumeController.js';
import { authenticate, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.post('/upload', authenticate, requireRole(['student']), uploadResume);
router.get('/analysis/:analysisId', authenticate, getAnalysis);
router.get('/analysis/:analysisId/report', authenticate, getReport);

export default router;
