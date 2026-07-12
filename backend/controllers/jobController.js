import Job from '../models/Job.js';
import Company from '../models/Company.js';
import StudentProfile from '../models/StudentProfile.js';
import { calculateMatchScore } from '../services/jobMatchingService.js';
import { notifyMatchingStudentsForJob } from '../services/notificationService.js';

export const createJob = async (req, res) => {
  try {
    const { title, description, requiredSkills, type, deadline } = req.body;

    // Validation matching the TRD: requiredSkills must be an array and have at least 1 item
    if (!requiredSkills || !Array.isArray(requiredSkills) || requiredSkills.length === 0) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'requiredSkills must contain at least one skill.'
        }
      });
    }

    if (!title || !description || !type || !deadline) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'title, description, type, and deadline are required fields.'
        }
      });
    }

    const job = new Job({
      recruiterId: req.user.id,
      title,
      description,
      requiredSkills,
      type,
      deadline: new Date(deadline),
      status: 'pending' // default state per TRD
    });

    await job.save();

    return res.status(201).json({
      id: job._id,
      title: job.title,
      status: job.status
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

export const updateJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const updates = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        error: {
          code: 'JOB_NOT_FOUND',
          message: 'No job found with this ID.'
        }
      });
    }

    // Ownership check: Recruiter must be the creator of the job
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only update your own job postings.'
        }
      });
    }

    // Validate skills if updated
    if (updates.requiredSkills) {
      if (!Array.isArray(updates.requiredSkills) || updates.requiredSkills.length === 0) {
        return res.status(400).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'requiredSkills must contain at least one skill.'
          }
        });
      }
    }

    // Apply updates
    Object.keys(updates).forEach((key) => {
      if (key === 'deadline') {
        job[key] = new Date(updates[key]);
      } else {
        job[key] = updates[key];
      }
    });

    await job.save();

    return res.status(200).json({
      id: job._id,
      updated: true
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

export const deleteJob = async (req, res) => {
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

    // Ownership check
    if (job.recruiterId.toString() !== req.user.id) {
      return res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Access denied. You can only delete your own job postings.'
        }
      });
    }

    await Job.findByIdAndDelete(jobId);

    return res.status(200).json({
      message: 'Job posting deleted successfully.'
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

export const getJobs = async (req, res) => {
  try {
    const { skill, type, deadlineBefore, page = 1, limit = 10 } = req.query;

    const query = { status: { $ne: 'rejected' } }; // Exclude rejected jobs

    if (type && type !== 'all') {
      query.type = type;
    }

    if (skill) {
      query.requiredSkills = { $regex: new RegExp(skill, 'i') };
    }

    if (deadlineBefore) {
      query.deadline = { $lte: new Date(deadlineBefore) };
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const totalCount = await Job.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    const jobs = await Job.find(query).skip(skip).limit(limitNum);

    // Fetch student skills for match score calculations
    let studentSkills = [];
    if (req.user && req.user.role === 'student') {
      const profile = await StudentProfile.findOne({ userId: req.user.id });
      if (profile) {
        studentSkills = profile.skills || [];
      }
    }

    // Map response structure and compute scores
    const mappedJobs = await Promise.all(
      jobs.map(async (job) => {
        // Fetch company name
        const company = await Company.findOne({ userId: job.recruiterId });
        const companyName = company ? company.companyName : 'Tech Solutions Inc.';

        let matchScore = null;
        if (req.user && req.user.role === 'student') {
          matchScore = await calculateMatchScore(studentSkills, job.requiredSkills);
        }

        return {
          id: job._id,
          title: job.title,
          company: companyName,
          type: job.type,
          deadline: job.deadline.toISOString().split('T')[0],
          matchScore
        };
      })
    );

    return res.status(200).json({
      jobs: mappedJobs,
      page: pageNum,
      totalPages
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

export const getJobById = async (req, res) => {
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

    // Fetch recruiter company name
    const company = await Company.findOne({ userId: job.recruiterId });
    const companyName = company ? company.companyName : 'Tech Solutions Inc.';

    // Fetch match score if student
    let matchScore = null;
    if (req.user && req.user.role === 'student') {
      const profile = await StudentProfile.findOne({ userId: req.user.id });
      if (profile) {
        matchScore = await calculateMatchScore(profile.skills || [], job.requiredSkills);
      }
    }

    // Fetch similar recommended jobs sharing similar skills, limited to 3 items
    const rawSimilar = await Job.find({
      _id: { $ne: job._id },
      status: { $ne: 'rejected' },
      requiredSkills: { $in: job.requiredSkills }
    }).limit(3);

    const similarJobs = await Promise.all(
      rawSimilar.map(async (simJob) => {
        const simCompany = await Company.findOne({ userId: simJob.recruiterId });
        const simCompanyName = simCompany ? simCompany.companyName : 'Tech Solutions Inc.';
        
        let simMatchScore = null;
        if (req.user && req.user.role === 'student') {
          const profile = await StudentProfile.findOne({ userId: req.user.id });
          if (profile) {
            simMatchScore = await calculateMatchScore(profile.skills || [], simJob.requiredSkills);
          }
        }

        return {
          id: simJob._id,
          title: simJob.title,
          companyName: simCompanyName,
          matchScore: simMatchScore
        };
      })
    );

    return res.status(200).json({
      id: job._id,
      title: job.title,
      company: companyName,
      description: job.description,
      requiredSkills: job.requiredSkills,
      deadline: job.deadline.toISOString().split('T')[0],
      matchScore,
      similarJobs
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
