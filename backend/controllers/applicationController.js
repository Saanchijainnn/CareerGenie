import Application from '../models/Application.js';
import Job from '../models/Job.js';
import StudentProfile from '../models/StudentProfile.js';
import User from '../models/User.js';
import { calculateMatchScore } from '../services/jobMatchingService.js';
import { createNotification } from '../services/notificationService.js';

export const createApplication = async (req, res) => {
  try {
    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'jobId is a required field.'
        }
      });
    }

    // Check if the job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        error: {
          code: 'JOB_NOT_FOUND',
          message: 'No job found with this ID.'
        }
      });
    }

    // Check if the student has already applied
    const existingApp = await Application.findOne({ studentId: req.user.id, jobId });
    if (existingApp) {
      return res.status(409).json({
        error: {
          code: 'ALREADY_APPLIED',
          message: 'You have already applied to this job.'
        }
      });
    }

    // Fetch the student's profile to extract skills
    const profile = await StudentProfile.findOne({ userId: req.user.id });
    if (!profile || !profile.skills || profile.skills.length === 0) {
      return res.status(400).json({
        error: {
          code: 'NO_RESUME_UPLOADED',
          message: 'Please upload a resume first to extract skills before applying.'
        }
      });
    }

    // Compute the match score
    const matchScore = await calculateMatchScore(profile.skills, job.requiredSkills);

    // Save application record
    const application = new Application({
      studentId: req.user.id,
      jobId,
      matchScore,
      status: 'applied'
    });

    await application.save();

    return res.status(201).json({
      applicationId: application._id,
      status: application.status,
      matchScore: application.matchScore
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

export const getStudentApplications = async (req, res) => {
  try {
    const apps = await Application.find({ studentId: req.user.id }).populate('jobId');

    const mappedApps = apps.map((app) => ({
      id: app._id,
      jobTitle: app.jobId ? app.jobId.title : 'Unknown Title',
      status: app.status,
      appliedAt: app.createdAt.toISOString().split('T')[0]
    }));

    return res.status(200).json({
      applications: mappedApps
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

export const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        error: {
          code: 'JOB_NOT_FOUND',
          message: 'No job found with this ID.'
        }
      });
    }

    // Check recruiter ownership
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only view applications for your own job postings.'
        }
      });
    }

    const apps = await Application.find({ jobId }).sort({ matchScore: -1 }).populate('studentId');

    const mappedApplicants = apps.map((app) => ({
      id: app._id,
      studentName: app.studentId ? app.studentId.name : 'Unknown Student',
      matchScore: app.matchScore,
      status: app.status
    }));

    return res.status(200).json({
      applicants: mappedApplicants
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

export const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const validStatuses = ['applied', 'reviewed', 'accepted', 'rejected'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_STATUS',
          message: 'Status must be one of: applied, reviewed, accepted, rejected.'
        }
      });
    }

    const app = await Application.findById(applicationId).populate('jobId');
    if (!app) {
      return res.status(404).json({
        error: {
          code: 'APPLICATION_NOT_FOUND',
          message: 'No application found with this ID.'
        }
      });
    }

    // Check ownership: permitted if user is a faculty coordinator OR if they are the recruiter who posted the job
    const isCoordinator = req.user.role === 'faculty_coordinator';
    const isJobOwner = app.jobId && app.jobId.recruiterId.toString() === req.user.id;

    if (!isCoordinator && !isJobOwner) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only update applicant status for your own job postings.'
        }
      });
    }

    app.status = status;
    await app.save();

    const jobTitle = app.jobId ? app.jobId.title : 'Job Opportunity';
    const msg = `Your application for "${jobTitle}" status updated to: ${status}.`;
    const emailSubject = `CareerGenie Application Update: ${jobTitle}`;
    const emailBody = `Hello! The status of your application for "${jobTitle}" has been updated by the recruiter to: "${status.toUpperCase()}". Log in to CareerGenie to track your application process.`;
    
    createNotification(app.studentId, 'status_change', msg, emailSubject, emailBody).catch(err => console.error("Notification trigger failed:", err.message));

    return res.status(200).json({
      id: app._id,
      status: app.status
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
