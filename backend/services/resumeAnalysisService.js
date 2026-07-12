import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { PDFParse } = require('pdf-parse');

/**
 * Extracts raw text from a PDF file buffer.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
export const parsePDF = async (buffer) => {
  try {
    const parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    await parser.destroy();
    return textResult.text;
  } catch (error) {
    throw new Error(`Failed to parse PDF text: ${error.message}`);
  }
};

/**
 * Analyzes the resume text using a swappable AI provider (OpenAI, Anthropic, or Local Fallback).
 * @param {string} text 
 * @returns {Promise<Object>}
 */
export const analyzeResumeText = async (text) => {
  const provider = (process.env.RESUME_AI_PROVIDER || 'local').toLowerCase();
  const apiKey = process.env.RESUME_AI_API_KEY;

  if (provider === 'openai' && apiKey && apiKey !== 'placeholder') {
    return analyzeWithOpenAI(text, apiKey);
  }

  if (provider === 'anthropic' && apiKey && apiKey !== 'placeholder') {
    return analyzeWithAnthropic(text, apiKey);
  }

  // Fallback to local NLP rule-based parser
  return analyzeWithLocalParser(text);
};

/**
 * Calls OpenAI Chat Completions API.
 */
async function analyzeWithOpenAI(text, apiKey) {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are an expert resume analyzer for campus placements. Analyze the provided resume text and return a JSON object with:
              - score: Number (0-100)
              - strengths: Array of strings (3 items)
              - gaps: Array of strings (2-3 items)
              - keywordSuggestions: Array of strings (3-5 items to add)
              - extractedSkills: Array of strings (technical skills found)`
          },
          {
            role: 'user',
            content: text
          }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI API returned status ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    return {
      score: result.score || 70,
      strengths: result.strengths || [],
      gaps: result.gaps || [],
      keywordSuggestions: result.keywordSuggestions || [],
      extractedSkills: result.extractedSkills || []
    };
  } catch (error) {
    console.error('OpenAI analysis failed, falling back to local:', error.message);
    return analyzeWithLocalParser(text);
  }
}

/**
 * Calls Anthropic Messages API.
 */
async function analyzeWithAnthropic(text, apiKey) {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 1000,
        messages: [
          {
            role: 'user',
            content: `Analyze the following resume text and return ONLY a valid JSON object. Do not include any conversational text.
            JSON structure:
            {
              "score": 85,
              "strengths": ["Strong action verbs", "Clear formatting"],
              "gaps": ["Missing quantified metrics"],
              "keywordSuggestions": ["Agile", "CI/CD"],
              "extractedSkills": ["JavaScript", "React"]
            }
            
            Resume text:
            ${text}`
          }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Anthropic API returned status ${response.status}: ${errText}`);
    }

    const data = await response.json();
    const result = JSON.parse(data.content[0].text);
    return {
      score: result.score || 70,
      strengths: result.strengths || [],
      gaps: result.gaps || [],
      keywordSuggestions: result.keywordSuggestions || [],
      extractedSkills: result.extractedSkills || []
    };
  } catch (error) {
    console.error('Anthropic analysis failed, falling back to local:', error.message);
    return analyzeWithLocalParser(text);
  }
}

/**
 * Local/Rule-based scanner for fallback parsing.
 */
function analyzeWithLocalParser(text) {
  const normalizedText = text.toLowerCase();
  
  const skillKeywords = [
    { skill: 'React', regex: /\breact(\.js)?\b/i },
    { skill: 'JavaScript', regex: /\b(javascript|js)\b/i },
    { skill: 'Node.js', regex: /\bnode(\.js)?\b/i },
    { skill: 'Express.js', regex: /\bexpress(\.js)?\b/i },
    { skill: 'MongoDB', regex: /\bmongo(db)?\b/i },
    { skill: 'PostgreSQL', regex: /\b(postgres|postgresql|psql)\b/i },
    { skill: 'SQL', regex: /\bsql\b/i },
    { skill: 'Python', regex: /\bpython\b/i },
    { skill: 'TypeScript', regex: /\btypescript\b/i },
    { skill: 'TailwindCSS', regex: /\btailwind(css)?\b/i },
    { skill: 'Redux', regex: /\bredux\b/i },
    { skill: 'Docker', regex: /\bdocker\b/i },
    { skill: 'Git', regex: /\bgit\b/i },
    { skill: 'Java', regex: /\bjava\b/i },
    { skill: 'C++', regex: /\bc\+\+\b/i }
  ];

  const extractedSkills = [];
  const missingSkills = [];

  skillKeywords.forEach(({ skill, regex }) => {
    if (regex.test(normalizedText)) {
      extractedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  // Calculate score based on match count
  const skillCount = extractedSkills.length;
  let score = 50; // base score
  if (skillCount > 0) {
    score = Math.min(60 + (skillCount * 4), 100);
  }

  // Generate strengths based on findings
  const strengths = [];
  if (extractedSkills.includes('React') || extractedSkills.includes('JavaScript')) {
    strengths.push('Good foundation in modern frontend web technologies.');
  }
  if (extractedSkills.includes('Node.js') || extractedSkills.includes('Express.js')) {
    strengths.push('Demonstrates server-side development understanding.');
  }
  if (skillCount >= 6) {
    strengths.push('Strong diversity of technical skills listed in the profile.');
  } else {
    strengths.push('Clear and simple technical presentation.');
  }

  // Generate gaps based on missing skills
  const gaps = [];
  const keywordSuggestions = [];

  if (!extractedSkills.includes('SQL') && !extractedSkills.includes('PostgreSQL')) {
    gaps.push('No relational database experience listed. Placement roles commonly require SQL.');
    keywordSuggestions.push('PostgreSQL', 'SQL');
  }
  if (!extractedSkills.includes('Docker')) {
    gaps.push('Lack of containerization or devops terms (e.g. Docker, CI/CD).');
    keywordSuggestions.push('Docker', 'CI/CD');
  }
  if (skillCount < 4) {
    gaps.push('Technical stack list is sparse. Consider adding projects to show practical application.');
  }

  // Fill in suggestions if empty
  if (keywordSuggestions.length === 0) {
    keywordSuggestions.push('TypeScript', 'Jest', 'AWS');
  }

  return {
    score,
    strengths: strengths.slice(0, 3),
    gaps: gaps.slice(0, 2),
    keywordSuggestions: keywordSuggestions.slice(0, 4),
    extractedSkills
  };
}
