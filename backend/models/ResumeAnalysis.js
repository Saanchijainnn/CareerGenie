import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resumeFileUrl: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  score: {
    type: Number,
    min: 0,
    max: 100
  },
  strengths: {
    type: [String],
    default: []
  },
  gaps: {
    type: [String],
    default: []
  },
  keywordSuggestions: {
    type: [String],
    default: []
  },
  extractedSkills: {
    type: [String],
    default: []
  }
}, {
  timestamps: true
});

const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
export default ResumeAnalysis;
