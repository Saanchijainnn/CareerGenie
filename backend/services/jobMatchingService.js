// Service for Job and Skills Matching using embeddings/cosine similarity

// Dictionary to normalize common tech synonyms and shorthand mappings
const SYNONYMS = {
  'js': 'javascript',
  'javascript': 'javascript',
  'react': 'react',
  'reactjs': 'react',
  'react.js': 'react',
  'node': 'node',
  'nodejs': 'node',
  'node.js': 'node',
  'postgres': 'postgresql',
  'postgresql': 'postgresql',
  'mongodb': 'mongodb',
  'mongo': 'mongodb',
  'ts': 'typescript',
  'typescript': 'typescript',
  'css3': 'css',
  'css': 'css',
  'html5': 'html',
  'html': 'html',
  'express': 'express',
  'expressjs': 'express',
  'express.js': 'express'
};

/**
 * Normalizes a skill name by lowercasing, trimming, and resolving synonyms.
 * @param {string} skill 
 * @returns {string}
 */
const normalizeSkill = (skill) => {
  if (!skill) return '';
  const clean = skill.trim().toLowerCase();
  return SYNONYMS[clean] || clean;
};

/**
 * Computes a matching percentage between student skills and job required skills.
 * Uses a hybrid scoring method: 60% Keyword Coverage + 40% Cosine Similarity.
 * 
 * @param {string[]} studentSkills 
 * @param {string[]} jobRequiredSkills 
 * @returns {Promise<number>}
 */
export const calculateMatchScore = async (studentSkills, jobRequiredSkills) => {
  if (!studentSkills || !Array.isArray(studentSkills) || studentSkills.length === 0) return 0;
  if (!jobRequiredSkills || !Array.isArray(jobRequiredSkills) || jobRequiredSkills.length === 0) return 0;

  // Normalize skill arrays
  const normStudent = studentSkills.map(normalizeSkill).filter(Boolean);
  const normJob = jobRequiredSkills.map(normalizeSkill).filter(Boolean);

  // Eliminate duplicates within each list
  const uniqueStudent = [...new Set(normStudent)];
  const uniqueJob = [...new Set(normJob)];

  // Find intersection
  const matched = uniqueJob.filter(skill => uniqueStudent.includes(skill));
  const intersectionSize = matched.length;

  if (intersectionSize === 0) return 0;

  // 1. Keyword Coverage Score (percentage of job requirements met)
  const coverage = (intersectionSize / uniqueJob.length) * 100;

  // 2. Cosine Similarity of binary bag-of-words vectors
  // Cosine Sim = |A ∩ B| / sqrt(|A| * |B|)
  const cosine = (intersectionSize / Math.sqrt(uniqueStudent.length * uniqueJob.length)) * 100;

  // 3. Combine scores: 60% coverage, 40% cosine
  const hybridScore = Math.round(0.6 * coverage + 0.4 * cosine);

  return Math.min(Math.max(hybridScore, 0), 100);
};
