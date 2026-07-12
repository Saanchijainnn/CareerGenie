import Notification from '../models/Notification.js';
import User from '../models/User.js';
import StudentProfile from '../models/StudentProfile.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { calculateMatchScore } from './jobMatchingService.js';
import { sendEmail } from './emailService.js';

/**
 * Creates a notification in the database and triggers an email alert.
 * 
 * @param {string} userId - ID of the target user
 * @param {string} type - Notification type ('new_match' | 'status_change' | 'deadline_reminder')
 * @param {string} message - Notification text
 * @param {string} emailSubject - Email subject line
 * @param {string} emailBody - Email body text
 */
export const createNotification = async (userId, type, message, emailSubject, emailBody) => {
  try {
    // 1. Save notification to database
    const notification = new Notification({
      userId,
      type,
      message,
      read: false
    });
    await notification.save();

    // 2. Fetch user's email to send alert
    const user = await User.findById(userId);
    if (user && user.email) {
      await sendEmail(user.email, emailSubject, emailBody);
    }
    
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error.message);
  }
};

/**
 * Scans all student profiles, calculates match scores for a newly posted job,
 * and notifies students with a match score >= 50%.
 * 
 * @param {object} job - Mongoose Job document
 */
export const notifyMatchingStudentsForJob = async (job) => {
  try {
    const students = await StudentProfile.find({});
    
    for (const student of students) {
      if (!student.skills || student.skills.length === 0) continue;

      const score = await calculateMatchScore(student.skills, job.requiredSkills);
      
      // Notify if score is >= 50%
      if (score >= 50) {
        const message = `New job match: ${job.title} (${score}%)`;
        const emailSubject = `New CareerGenie Job Match: ${job.title}`;
        const emailBody = `Hello! You have a new job match: "${job.title}" with a match score of ${score}%. Log in to CareerGenie to review this position and submit your application before the deadline.`;

        await createNotification(student.userId, 'new_match', message, emailSubject, emailBody);
      }
    }
  } catch (error) {
    console.error('Error notifying students for job:', error.message);
  }
};

/**
 * Scans active jobs with deadlines expiring in the next 48 hours,
 * and notifies matched students (score >= 50%) who haven't applied yet.
 */
export const sendDeadlineReminders = async () => {
  try {
    const fortyEightHoursFromNow = new Date(Date.now() + 48 * 3600 * 1000);
    
    // Find active jobs expiring in the next 48 hours
    const upcomingJobs = await Job.find({
      deadline: { $gt: new Date(), $lte: fortyEightHoursFromNow },
      status: { $ne: 'rejected' }
    });

    let reminderCount = 0;

    for (const job of upcomingJobs) {
      const students = await StudentProfile.find({});
      
      for (const student of students) {
        if (!student.skills || student.skills.length === 0) continue;

        // Calculate score
        const score = await calculateMatchScore(student.skills, job.requiredSkills);
        
        if (score >= 50) {
          // Check if already applied
          const alreadyApplied = await Application.findOne({
            studentId: student.userId,
            jobId: job._id
          });

          if (!alreadyApplied) {
            const deadlineStr = job.deadline.toISOString().split('T')[0];
            const message = `Reminder: The deadline for ${job.title} is approaching on ${deadlineStr}.`;
            const emailSubject = `CareerGenie Deadline Reminder: ${job.title}`;
            const emailBody = `Hello! The deadline to apply for "${job.title}" is approaching on ${deadlineStr}. Your profile is a good match (${score}%) but you haven't applied yet. Log in to CareerGenie and apply today!`;

            await createNotification(student.userId, 'deadline_reminder', message, emailSubject, emailBody);
            reminderCount++;
          }
        }
      }
    }

    return reminderCount;
  } catch (error) {
    console.error('Error sending deadline reminders:', error.message);
    throw error;
  }
};
