import multer from 'multer';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import StudentProfile from '../models/StudentProfile.js';
import { parsePDF, analyzeResumeText } from '../services/resumeAnalysisService.js';
import PDFDocument from 'pdfkit';

// Configure multer for memory storage, limiting files to PDF only, max 5MB
const storage = multer.memoryStorage();
const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('INVALID_FILE_TYPE'), false);
  }
};

export const uploadMiddleware = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
}).single('resume');

// Helper to run the text extraction and LLM analysis in the background
const runBackgroundAnalysis = async (analysisId, studentUserId, buffer) => {
  try {
    // 1. Extract text from PDF
    const text = await parsePDF(buffer);

    // 2. Perform AI parsing / keyword matching
    const result = await analyzeResumeText(text);

    // 3. Update database record with completed status and payload
    await ResumeAnalysis.findByIdAndUpdate(analysisId, {
      status: 'completed',
      score: result.score,
      strengths: result.strengths,
      gaps: result.gaps,
      keywordSuggestions: result.keywordSuggestions,
      extractedSkills: result.extractedSkills
    });

    // 4. Update the student profile with the extracted skills (merging new ones)
    const profile = await StudentProfile.findOne({ userId: studentUserId });
    if (profile) {
      const mergedSkills = Array.from(new Set([...(profile.skills || []), ...result.extractedSkills]));
      profile.skills = mergedSkills;
      await profile.save();
    }
  } catch (error) {
    console.error(`Background analysis failed for ID ${analysisId}:`, error.message);
    await ResumeAnalysis.findByIdAndUpdate(analysisId, {
      status: 'failed'
    });
  }
};

export const uploadResume = (req, res) => {
  uploadMiddleware(req, res, async (err) => {
    // Handle Multer or filter errors
    if (err) {
      if (err.message === 'INVALID_FILE_TYPE' || err.code === 'LIMIT_FILE_TYPE') {
        return res.status(400).json({
          error: {
            code: 'INVALID_FILE_TYPE',
            message: 'Only PDF files are supported.'
          }
        });
      }
      return res.status(400).json({
        error: {
          code: 'UPLOAD_ERROR',
          message: err.message
        }
      });
    }

    if (!req.file) {
      return res.status(400).json({
        error: {
          code: 'NO_FILE_UPLOADED',
          message: 'Please provide a PDF resume file in the "resume" field.'
        }
      });
    }

    try {
      // Create initial ResumeAnalysis tracking record
      const analysis = new ResumeAnalysis({
        studentId: req.user.id,
        resumeFileUrl: `mock://uploads/${Date.now()}_${req.file.originalname}`,
        status: 'processing'
      });

      await analysis.save();

      // Bind the latest analysis reference to StudentProfile
      await StudentProfile.findOneAndUpdate(
        { userId: req.user.id },
        { latestResumeAnalysisId: analysis._id },
        { upsert: true }
      );

      // Trigger background parsing asynchronously
      runBackgroundAnalysis(analysis._id, req.user.id, req.file.buffer).catch(console.error);

      // Return 202 Accepted immediately
      return res.status(202).json({
        analysisId: analysis._id,
        status: 'processing'
      });
    } catch (error) {
      return res.status(500).json({
        error: {
          code: 'SERVER_ERROR',
          message: error.message
        }
      });
    }
  });
};

export const getAnalysis = async (req, res) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findById(analysisId);
    if (!analysis) {
      return res.status(404).json({
        error: {
          code: 'ANALYSIS_NOT_FOUND',
          message: 'No analysis found with this ID.'
        }
      });
    }

    // Ownership check: Student can only view their own resume analysis
    if (req.user.role === 'student' && analysis.studentId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only view your own resume analysis.'
        }
      });
    }

    // Map output fields exactly to the API specifications
    return res.status(200).json({
      analysisId: analysis._id,
      status: analysis.status,
      score: analysis.score,
      strengths: analysis.strengths,
      gaps: analysis.gaps,
      keywordSuggestions: analysis.keywordSuggestions,
      extractedSkills: analysis.extractedSkills
    });
  } catch (error) {
    return res.status(500).json({
      error: {
        code: 'SERVER_ERROR',
        message: error.message
      }
    });
  }
};

export const getReport = async (req, res) => {
  try {
    const { analysisId } = req.params;

    const analysis = await ResumeAnalysis.findById(analysisId);
    if (!analysis) {
      return res.status(404).json({
        error: {
          code: 'ANALYSIS_NOT_FOUND',
          message: 'No analysis found with this ID.'
        }
      });
    }

    // Ownership check
    if (req.user.role === 'student' && analysis.studentId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only view your own report.'
        }
      });
    }

    if (analysis.status === 'processing') {
      return res.status(400).json({
        error: {
          code: 'REPORT_NOT_READY',
          message: 'Analysis is still processing.'
        }
      });
    }

    if (analysis.status === 'failed') {
      return res.status(400).json({
        error: {
          code: 'REPORT_FAILED',
          message: 'Resume analysis failed. Please try re-uploading.'
        }
      });
    }

    // Initialize PDFKit Document
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Resume-Report-${analysisId}.pdf"`);

    // Stream the generated PDF directly to response
    doc.pipe(res);

    // Header styling
    doc.fillColor('#0f172a').fontSize(24).text('CareerGenie', { lineGap: 6 });
    doc.fillColor('#64748b').fontSize(12).text('AI Resume Feedback & Placement Report', { lineGap: 18 });
    doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, 95).lineTo(550, 95).stroke();
    doc.moveDown(2);

    // Score layout
    doc.fillColor('#0f172a').fontSize(16).text('Resume Score Summary', { underline: true, lineGap: 8 });
    doc.fontSize(36).fillColor('#0d9488').text(`${analysis.score} / 100`, { lineGap: 6 });
    
    doc.fontSize(10).fillColor('#64748b').text(`Status: ${analysis.status.toUpperCase()}`);
    doc.text(`Analysis ID: ${analysisId}`);
    doc.moveDown(2);

    // Strengths
    doc.fillColor('#0f172a').fontSize(14).text('Strengths', { lineGap: 8 });
    doc.fillColor('#334155').fontSize(11);
    analysis.strengths.forEach((str) => {
      doc.text(`• ${str}`, { paragraphGap: 6 });
    });
    doc.moveDown(1.5);

    // Gaps
    doc.fillColor('#0f172a').fontSize(14).text('Areas of Improvement', { lineGap: 8 });
    doc.fillColor('#334155').fontSize(11);
    analysis.gaps.forEach((gap) => {
      doc.text(`• ${gap}`, { paragraphGap: 6 });
    });
    doc.moveDown(1.5);

    // Keywords suggestions
    doc.fillColor('#0f172a').fontSize(14).text('Recommended Keywords to Add', { lineGap: 8 });
    doc.fillColor('#334155').fontSize(11).text(analysis.keywordSuggestions.join(', '), { paragraphGap: 12 });
    doc.moveDown(1.5);

    // Extracted Skills
    doc.fillColor('#0f172a').fontSize(14).text('Extracted Skills', { lineGap: 8 });
    doc.fillColor('#334155').fontSize(11).text(analysis.extractedSkills.join(', '), { paragraphGap: 12 });

    // End / finalize stream
    doc.end();
  } catch (error) {
    // If headers already sent, we can't write json error
    if (!res.headersSent) {
      return res.status(500).json({
        error: {
          code: 'SERVER_ERROR',
          message: error.message
        }
      });
    }
  }
};
