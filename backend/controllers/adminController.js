import User from '../models/User.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import { notifyMatchingStudentsForJob } from '../services/notificationService.js';

export const getUsers = async (req, res) => {
  try {
    const { role, status, page = 1, limit = 10 } = req.query;

    const query = {};
    if (role) query.role = role;
    if (status) query.status = status;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const totalCount = await User.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limitNum) || 1;

    const users = await User.find(query).skip(skip).limit(limitNum);

    const mappedUsers = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status
    }));

    return res.status(200).json({
      users: mappedUsers,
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

export const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: "Status must be either 'active' or 'suspended'."
        }
      });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        error: {
          code: 'USER_NOT_FOUND',
          message: 'No user found with this ID.'
        }
      });
    }

    user.status = status;
    await user.save();

    return res.status(200).json({
      id: user._id,
      status: user.status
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

export const getPendingJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'pending' });

    const mappedJobs = await Promise.all(
      jobs.map(async (job) => {
        const company = await Company.findOne({ userId: job.recruiterId });
        const companyName = company ? company.companyName : 'Tech Solutions';

        return {
          id: job._id,
          title: job.title,
          recruiter: companyName
        };
      })
    );

    return res.status(200).json({
      jobs: mappedJobs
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

export const approveJob = async (req, res) => {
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

    job.status = 'approved';
    await job.save();

    // Trigger matching student notifications in the background
    notifyMatchingStudentsForJob(job).catch((err) =>
      console.error('Failed to notify matching students for job:', err.message)
    );

    return res.status(200).json({
      id: job._id,
      status: 'approved'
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

export const rejectJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { reason } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        error: {
          code: 'JOB_NOT_FOUND',
          message: 'No job found with this ID.'
        }
      });
    }

    job.status = 'rejected';
    await job.save();

    return res.status(200).json({
      id: job._id,
      status: 'rejected'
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

export const getAnalytics = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalJobs = await Job.countDocuments({});
    const totalApplications = await Application.countDocuments({});

    // Dynamic average match score using Mongoose aggregate
    const agg = await Application.aggregate([
      { $group: { _id: null, avgScore: { $avg: '$matchScore' } } }
    ]);
    const avgMatchScore = agg.length > 0 ? Math.round(agg[0].avgScore * 10) / 10 : 0;

    return res.status(200).json({
      totalUsers,
      totalJobs,
      totalApplications,
      avgMatchScore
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
