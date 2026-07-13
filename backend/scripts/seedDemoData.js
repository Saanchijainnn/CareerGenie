import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import StudentProfile from '../models/StudentProfile.js';
import Application from '../models/Application.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import Notification from '../models/Notification.js';
import { calculateMatchScore } from '../services/jobMatchingService.js';

// Resolve directory paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env
dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('ERROR: MONGODB_URI is not defined in the environment variables.');
  process.exit(1);
}

const cleanOnly = process.argv.includes('--clean');

// -------------------------------------------------------------
// Seed Data Configurations
// -------------------------------------------------------------
const ADMIN_DATA = {
  name: 'CareerGenie Admin',
  email: 'admin@careergenie.com',
  passwordHash: 'Admin@123',
  role: 'admin'
};

const RECRUITER_DATA = [
  {
    name: 'Siddharth Malhotra',
    email: 'hr.google@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'Google',
    companyDescription: 'Google LLC is an American multinational technology company focusing on search engine technology, online advertising, cloud computing, computer software, quantum computing, e-commerce, artificial intelligence, and consumer electronics.'
  },
  {
    name: 'Priya Sharma',
    email: 'hr.microsoft@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'Microsoft',
    companyDescription: 'Microsoft Corporation is an American multinational technology corporation producing computer software, consumer electronics, personal computers, and related services.'
  },
  {
    name: 'Amit Verma',
    email: 'hr.amazon@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'Amazon',
    companyDescription: 'Amazon.com, Inc. is an American multinational technology company focusing on e-commerce, cloud computing, online advertising, digital streaming, and artificial intelligence.'
  },
  {
    name: 'Neha Gupta',
    email: 'hr.adobe@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'Adobe',
    companyDescription: 'Adobe Inc. is an American computer software company. It has historically focused upon the creation and publication of a wide range of content, including graphics, photography, illustration, animation, multimedia/video, motion pictures, and print.'
  },
  {
    name: 'Rajesh Patel',
    email: 'hr.tcs@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'TCS',
    companyDescription: 'Tata Consultancy Services is an Indian multinational information technology services and consulting company headquartered in Mumbai.'
  },
  {
    name: 'Sunita Rao',
    email: 'hr.infosys@careergenie.com',
    password: 'Recruiter@123',
    companyName: 'Infosys',
    companyDescription: 'Infosys Limited is an Indian multinational information technology company that provides business consulting, information technology and outsourcing services.'
  }
];

const JOB_DATA = {
  'Google': [
    { title: 'Software Engineer Intern', type: 'internship', requiredSkills: ['React', 'Node.js', 'JavaScript', 'HTML', 'CSS'], description: 'Work with engineering teams on Google Search user interfaces. Requires knowledge of web technologies and Git.', location: 'Bangalore', package: '₹12,00,000 / year' },
    { title: 'Machine Learning Resident', type: 'internship', requiredSkills: ['Python', 'TensorFlow', 'PyTorch', 'SQL'], description: 'Conduct ML research and build production models for Google Cloud Platform. Background in linear algebra and statistics required.', location: 'Hyderabad', package: '₹15,00,000 / year' },
    { title: 'Site Reliability Engineer', type: 'full-time', requiredSkills: ['Go', 'Python', 'Linux', 'Docker', 'Kubernetes'], description: 'Design, write, and deliver software to improve the availability, scalability, latency, and efficiency of services.', location: 'Remote', package: '₹24,00,000 / year' },
    { title: 'Front-End Engineer', type: 'full-time', requiredSkills: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS'], description: 'Build premium interfaces for Youtube Creator Hub. Experience with modern build systems and clean UI styling required.', location: 'Bangalore', package: '₹18,00,000 / year' },
    { title: 'Android Developer Intern', type: 'internship', requiredSkills: ['Kotlin', 'Java', 'Android SDK', 'Git'], description: 'Design new customer features for the Android platform. Requires familiarity with Material Design and lifecycle events.', location: 'Bangalore', package: '₹10,00,000 / year' },
    { title: 'Cloud Security Architect', type: 'full-time', requiredSkills: ['Go', 'Python', 'AWS', 'Security', 'Docker'], description: 'Architect cloud-native infrastructure security topologies. Secure IAM boundaries across multiple workspace configurations.', location: 'Bangalore', package: '₹22,00,000 / year' }
  ],
  'Microsoft': [
    { title: 'Cloud Solution Architect', type: 'full-time', requiredSkills: ['Azure', 'C#', 'SQL', 'Cloud Computing'], description: 'Architect robust hybrid cloud configurations for enterprise clients. Requires deep knowledge of cloud service layers and security.', location: 'Noida', package: '₹22,00,000 / year' },
    { title: 'Data Scientist', type: 'full-time', requiredSkills: ['Python', 'R', 'SQL', 'Machine Learning'], description: 'Mine structured data to extract predictive insight for Windows and Office users. Build automated dashboard alerts.', location: 'Remote', package: '₹20,00,000 / year' },
    { title: 'Support Engineer Intern', type: 'internship', requiredSkills: ['Windows Server', 'Active Directory', 'Networking', 'SQL'], description: 'Resolve enterprise-tier virtualization issues. Ideal placement for students with strong networking fundamentals.', location: 'Bangalore', package: '₹6,00,000 / year' },
    { title: 'Software Development Engineer', type: 'full-time', requiredSkills: ['C++', 'C#', 'Java', 'Data Structures'], description: 'Deliver OS improvements and core compiler modifications. Requires flawless understanding of low-level memory patterns.', location: 'Hyderabad', package: '₹26,00,000 / year' },
    { title: 'Edge Developer Intern', type: 'internship', requiredSkills: ['C++', 'JavaScript', 'HTML', 'CSS'], description: 'Develop performance modifications inside Microsoft Edge browser runtime. Ideal coding exercise for C++ students.', location: 'Remote', package: '₹9,00,000 / year' },
    { title: 'Teams Backend Engineer', type: 'full-time', requiredSkills: ['C#', 'TypeScript', 'Node.js', 'SQL', 'WebRTC'], description: 'Build high-performance real-time messaging backends for Microsoft Teams chat pipelines.', location: 'Noida', package: '₹21,00,000 / year' }
  ],
  'Amazon': [
    { title: 'Software Development Engineer - I', type: 'full-time', requiredSkills: ['Java', 'Spring Boot', 'SQL', 'AWS', 'Data Structures'], description: 'Implement microservice backends for Amazon Web Services (AWS) billing workflows. Relies heavily on queueing theory and caching.', location: 'Bangalore', package: '₹28,00,000 / year' },
    { title: 'Cloud Support Intern', type: 'internship', requiredSkills: ['Linux', 'Networking', 'AWS', 'Python'], description: 'Support AWS EC2 and RDS instances for scale customers. Requires scripting and troubleshooting capabilities.', location: 'Hyderabad', package: '₹8,00,000 / year' },
    { title: 'Systems Engineer', type: 'full-time', requiredSkills: ['Linux', 'Bash', 'Python', 'AWS', 'Docker'], description: 'Maintain physical data center deployments and host virtualization layers. Scripting-heavy systems role.', location: 'Remote', package: '₹16,00,000 / year' },
    { title: 'Web Development Intern', type: 'internship', requiredSkills: ['React', 'JavaScript', 'CSS', 'HTML'], description: 'Design frontend seller portals. Requires knowledge of modular CSS structures and responsive UI configurations.', location: 'Remote', package: '₹5,00,000 / year' },
    { title: 'Business Intelligence Engineer', type: 'full-time', requiredSkills: ['SQL', 'Python', 'Tableau', 'Redshift'], description: 'Build pipeline reporting queries for international shipping stats. Requires complex query structures and analytics dashboards.', location: 'Chennai', package: '₹19,00,000 / year' },
    { title: 'Operations Analyst Intern', type: 'internship', requiredSkills: ['SQL', 'Excel', 'Statistics', 'Python'], description: 'Support global logistics networks. Run statistical tests on fleet transit times and distribution cycles.', location: 'Bangalore', package: '₹6,00,000 / year' }
  ],
  'Adobe': [
    { title: 'Software Engineer', type: 'full-time', requiredSkills: ['C++', 'Java', 'Design Patterns', 'Data Structures'], description: 'Develop image processing algorithms for Photoshop core engine. Requires deep vector geometry skills.', location: 'Noida', package: '₹24,00,000 / year' },
    { title: 'Quality Assurance Intern', type: 'internship', requiredSkills: ['Selenium', 'Java', 'Python', 'Testing'], description: 'Automate rendering tests for Adobe Acrobat Web integrations. Experience with CI/CD and automation frames desired.', location: 'Bangalore', package: '₹6,50,000 / year' },
    { title: 'UI/UX Designer', type: 'full-time', requiredSkills: ['Figma', 'Adobe XD', 'HTML', 'CSS'], description: 'Design layouts for Adobe Portfolio service. Requires aesthetic eye, spacing guidelines, and glassmorphic vector creation.', location: 'Remote', package: '₹14,00,000 / year' },
    { title: 'Full-Stack Developer', type: 'full-time', requiredSkills: ['Node.js', 'React', 'MongoDB', 'Express'], description: 'Build modern sharing widgets for Adobe Document Cloud. Premium editorial styled dashboard creation.', location: 'Noida', package: '₹18,00,000 / year' },
    { title: 'Creative Cloud Backend Intern', type: 'internship', requiredSkills: ['Node.js', 'C++', 'AWS', 'Docker'], description: 'Optimize backend synchronization algorithms for Creative Cloud assets. Requires multithreading skills.', location: 'Noida', package: '₹8,50,000 / year' },
    { title: 'Product Manager', type: 'full-time', requiredSkills: ['Agile', 'Figma', 'Product Strategy', 'Analytics'], description: 'Manage feature roadmaps for Creative Cloud services. Coordinate across engineering and design groups.', location: 'Bangalore', package: '₹20,00,000 / year' }
  ],
  'TCS': [
    { title: 'Ninja Developer', type: 'full-time', requiredSkills: ['Java', 'SQL', 'HTML', 'CSS', 'Python'], description: 'Join TCS Tata core developer group supporting global banking applications. Clean coding, testing, and Git versioning required.', location: 'Chennai', package: '₹3,60,000 / year' },
    { title: 'Digital Systems Engineer', type: 'full-time', requiredSkills: ['React', 'Node.js', 'SQL', 'Java', 'JavaScript'], description: 'Build high-performance web endpoints. Demands solid database query structures and modular frontend architecture.', location: 'Pune', package: '₹7,00,000 / year' },
    { title: 'Database Administrator', type: 'full-time', requiredSkills: ['SQL', 'Oracle', 'Linux', 'Database Administration'], description: 'Perform backups, query optimizations, and scale schema updates for large transaction engines.', location: 'Mumbai', package: '₹5,50,000 / year' },
    { title: 'Systems Analyst', type: 'full-time', requiredSkills: ['Project Management', 'Agile', 'SQL', 'Excel'], description: 'Translate customer requirements into detailed project tickets. Run sprint schedules.', location: 'Remote', package: '₹6,20,000 / year' },
    { title: 'Support Engineer Intern', type: 'internship', requiredSkills: ['Windows', 'Linux', 'SQL', 'Troubleshooting'], description: 'Support application infrastructure and debug network connection parameters.', location: 'Pune', package: '₹3,00,000 / year' },
    { title: 'Cybersecurity Analyst', type: 'full-time', requiredSkills: ['Linux', 'Networking', 'Security', 'SIEM', 'Firewalls'], description: 'Monitor enterprise firewall alerts and log anomalies. Run security scans and audit compliance states.', location: 'Chennai', package: '₹6,80,000 / year' }
  ],
  'Infosys': [
    { title: 'System Engineer', type: 'full-time', requiredSkills: ['Java', 'Python', 'SQL', 'C++'], description: 'Configure internal business logic setups. Undergo training program in core full-stack paradigms.', location: 'Mysore', package: '₹4,00,000 / year' },
    { title: 'Power Programmer', type: 'full-time', requiredSkills: ['Spring Boot', 'Angular', 'SQL', 'Docker', 'Microservices'], description: 'Develop complex API interfaces for retail billing channels. High-level Java and docker orchestration required.', location: 'Bangalore', package: '₹9,50,000 / year' },
    { title: 'Web Developer Intern', type: 'internship', requiredSkills: ['HTML', 'CSS', 'JavaScript', 'React'], description: 'Construct internal training dashboards. Requires responsive CSS skill layouts.', location: 'Remote', package: '₹3,00,000 / year' },
    { title: 'Network Engineer', type: 'full-time', requiredSkills: ['Networking', 'Cisco', 'Linux', 'Security'], description: 'Monitor global firewall nodes. Requires knowledge of routing protocols, secure connections, and command configurations.', location: 'Hyderabad', package: '₹5,00,000 / year' },
    { title: 'Cloud Support Specialist', type: 'full-time', requiredSkills: ['AWS', 'Azure', 'Linux', 'Networking'], description: 'Support cloud deployments and help migration programs. Solve instance access issues.', location: 'Bangalore', package: '₹6,00,000 / year' },
    { title: 'Operations Intern', type: 'internship', requiredSkills: ['Excel', 'SQL', 'Power BI', 'Agile'], description: 'Support internal operational teams. Track resource allocation matrices and build status presentations.', location: 'Hyderabad', package: '₹3,20,000 / year' }
  ]
};

const STUDENT_DATA = [
  { name: 'Rohan Sharma', email: 'rohan.sharma@careergenie.edu', branch: 'CSE', skills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript', 'HTML', 'CSS', 'Git'], year: 2026 },
  { name: 'Aarav Patel', email: 'aarav.patel@careergenie.edu', branch: 'AI & ML', skills: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Scikit-Learn', 'Pandas', 'NumPy'], year: 2027 },
  { name: 'Diya Iyer', email: 'diya.iyer@careergenie.edu', branch: 'IT', skills: ['Java', 'Spring Boot', 'SQL', 'Hibernate', 'AWS', 'Git', 'HTML', 'CSS'], year: 2026 },
  { name: 'Vihaan Gupta', email: 'vihaan.gupta@careergenie.edu', branch: 'ECE', skills: ['C++', 'Embedded C', 'IoT', 'MATLAB', 'Python', 'Arduino', 'Raspberry Pi'], year: 2026 },
  { name: 'Ananya Nair', email: 'ananya.nair@careergenie.edu', branch: 'Data Science', skills: ['Python', 'R', 'SQL', 'Tableau', 'Power BI', 'Statistics', 'Excel'], year: 2027 },
  { name: 'Kabir Joshi', email: 'kabir.joshi@careergenie.edu', branch: 'CSE', skills: ['React Native', 'Swift', 'Kotlin', 'Firebase', 'JavaScript', 'Node.js'], year: 2026 },
  { name: 'Ishaan Reddy', email: 'ishaan.reddy@careergenie.edu', branch: 'Mechanical', skills: ['AutoCAD', 'SolidWorks', 'MATLAB', 'Python', 'ANSYS', 'Excel'], year: 2026 },
  { name: 'Meera Krishnan', email: 'meera.krishnan@careergenie.edu', branch: 'Civil', skills: ['AutoCAD', 'Revit', 'STAAD Pro', 'Project Management', 'Excel'], year: 2026 },
  { name: 'Sai Teja', email: 'sai.teja@careergenie.edu', branch: 'EEE', skills: ['MATLAB', 'LabVIEW', 'Power Systems', 'Circuit Design', 'Python'], year: 2027 },
  { name: 'Riya Saxena', email: 'riya.saxena@careergenie.edu', branch: 'AI & ML', skills: ['Python', 'Keras', 'NLP', 'Computer Vision', 'SQL', 'Pandas'], year: 2026 },
  { name: 'Devansh Verma', email: 'devansh.verma@careergenie.edu', branch: 'CSE', skills: ['Go', 'Docker', 'Kubernetes', 'Linux', 'Python', 'Git', 'AWS'], year: 2026 },
  { name: 'Kavya Bansal', email: 'kavya.bansal@careergenie.edu', branch: 'IT', skills: ['PHP', 'Laravel', 'MySQL', 'JavaScript', 'HTML', 'CSS', 'Bootstrap'], year: 2026 },
  { name: 'Aditya Rao', email: 'aditya.rao@careergenie.edu', branch: 'ECE', skills: ['C', 'C++', 'SystemVerilog', 'VHDL', 'Assembly', 'MATLAB'], year: 2027 },
  { name: 'Sanya Malhotra', email: 'sanya.malhotra@careergenie.edu', branch: 'Data Science', skills: ['Python', 'SQL', 'PySpark', 'ETL', 'Hadoop', 'Tableau'], year: 2026 },
  { name: 'Reyansh Shah', email: 'reyansh.shah@careergenie.edu', branch: 'CSE', skills: ['Angular', 'TypeScript', 'Node.js', 'PostgreSQL', 'Express', 'Git'], year: 2027 },
  { name: 'Anika Choudhury', email: 'anika.choudhury@careergenie.edu', branch: 'AI & ML', skills: ['Python', 'Scikit-Learn', 'TensorFlow', 'SQL', 'Statistics', 'NLP'], year: 2026 },
  { name: 'Arjun Singhal', email: 'arjun.singhal@careergenie.edu', branch: 'Mechanical', skills: ['SolidWorks', 'ANSYS', 'MATLAB', 'C++', 'CAD', 'Git'], year: 2026 },
  { name: 'Shruti Kapoor', email: 'shruti.kapoor@careergenie.edu', branch: 'Civil', skills: ['STAAD Pro', 'AutoCAD', 'Surveying', 'Excel', 'Estimation'], year: 2027 },
  { name: 'Pranav Bhat', email: 'pranav.bhat@careergenie.edu', branch: 'EEE', skills: ['Power Electronics', 'Simulink', 'MATLAB', 'C', 'Microcontrollers'], year: 2026 },
  { name: 'Avani Sen', email: 'avani.sen@careergenie.edu', branch: 'IT', skills: ['React', 'TypeScript', 'Redux', 'Tailwind', 'JavaScript', 'HTML', 'CSS'], year: 2027 },
  { name: 'Yash Vardhan', email: 'yash.vardhan@careergenie.edu', branch: 'CSE', skills: ['Java', 'Spring Boot', 'MySQL', 'Docker', 'Jenkins', 'Kubernetes'], year: 2026 },
  { name: 'Isha Deshmukh', email: 'isha.deshmukh@careergenie.edu', branch: 'Data Science', skills: ['R', 'Python', 'SQL', 'Excel', 'Statistics', 'Power BI'], year: 2027 },
  { name: 'Madhav Anand', email: 'madhav.anand@careergenie.edu', branch: 'AI & ML', skills: ['Python', 'PyTorch', 'Computer Vision', 'Deep Learning', 'C++'], year: 2026 },
  { name: 'Tanvi Pillai', email: 'tanvi.pillai@careergenie.edu', branch: 'ECE', skills: ['Embedded Systems', 'IoT', 'C', 'C++', 'RTOS', 'Python'], year: 2026 },
  { name: 'Hrithik Roy', email: 'hrithik.roy@careergenie.edu', branch: 'CSE', skills: ['Vue.js', 'Node.js', 'Firebase', 'GraphQL', 'JavaScript', 'Git'], year: 2026 },
  { name: 'Sneha Mishra', email: 'sneha.mishra@careergenie.edu', branch: 'IT', skills: ['React', 'Node.js', 'MongoDB', 'Express', 'JavaScript', 'SQL'], year: 2027 },
  { name: 'Gaurav Dubey', email: 'gaurav.dubey@careergenie.edu', branch: 'Mechanical', skills: ['Thermodynamics', 'AutoCAD', 'SolidWorks', 'Python', 'MATLAB'], year: 2026 },
  { name: 'Kriti Sethi', email: 'kriti.sethi@careergenie.edu', branch: 'Civil', skills: ['Project Management', 'AutoCAD', 'Revit', 'Primavera', 'Excel'], year: 2027 },
  { name: 'Abhishek Jha', email: 'abhishek.jha@careergenie.edu', branch: 'EEE', skills: ['Control Systems', 'MATLAB', 'C++', 'Circuit Design', 'Arduino'], year: 2026 },
  { name: 'Nisha Hegde', email: 'nisha.hegde@careergenie.edu', branch: 'AI & ML', skills: ['Python', 'TensorFlow', 'SQL', 'Pandas', 'Machine Learning', 'Git'], year: 2027 }
];

// -------------------------------------------------------------
// Seeding & Cleaning Logic
// -------------------------------------------------------------
const cleanData = async () => {
  console.log('Cleaning seeded demo data...');

  // Delete seeded admin
  const adminResult = await User.deleteOne({ email: ADMIN_DATA.email });
  if (adminResult.deletedCount > 0) {
    console.log('Deleted Admin user.');
  }

  // Find recruiter users
  const recruiterEmails = RECRUITER_DATA.map(r => r.email);
  const recruiters = await User.find({ email: { $in: recruiterEmails } });
  const recruiterIds = recruiters.map(r => r._id);

  // Delete recruiter companies
  const companyResult = await Company.deleteMany({ userId: { $in: recruiterIds } });
  console.log(`Deleted ${companyResult.deletedCount} Company profiles.`);

  // Delete recruiter jobs
  const jobResult = await Job.deleteMany({ recruiterId: { $in: recruiterIds } });
  console.log(`Deleted ${jobResult.deletedCount} Job postings.`);

  // Delete recruiter users
  const recruiterUserResult = await User.deleteMany({ _id: { $in: recruiterIds } });
  console.log(`Deleted ${recruiterUserResult.deletedCount} Recruiter users.`);

  // Find student users
  const studentEmails = STUDENT_DATA.map(s => s.email);
  const students = await User.find({ email: { $in: studentEmails } });
  const studentIds = students.map(s => s._id);

  // Delete student profiles
  const profileResult = await StudentProfile.deleteMany({ userId: { $in: studentIds } });
  console.log(`Deleted ${profileResult.deletedCount} Student profiles.`);

  // Delete student applications
  const applicationResult = await Application.deleteMany({ studentId: { $in: studentIds } });
  console.log(`Deleted ${applicationResult.deletedCount} Job applications.`);

  // Delete student resume analyses
  const analysisResult = await ResumeAnalysis.deleteMany({ studentId: { $in: studentIds } });
  console.log(`Deleted ${analysisResult.deletedCount} Resume analyses.`);

  // Delete student notifications
  const notificationResult = await Notification.deleteMany({ userId: { $in: studentIds } });
  console.log(`Deleted ${notificationResult.deletedCount} Notifications.`);

  // Delete student users
  const studentUserResult = await User.deleteMany({ _id: { $in: studentIds } });
  console.log(`Deleted ${studentUserResult.deletedCount} Student users.`);

  console.log('Demo data cleaning completed successfully.');
};

const seedData = async () => {
  console.log('Starting demo data seeding...');

  // Track counts of actually inserted documents
  const stats = {
    users: 0,
    recruiters: 0,
    companies: 0,
    jobs: 0,
    applications: 0,
    notifications: 0,
    resumeAnalyses: 0,
    studentProfiles: 0
  };

  // 1. Seed Admin
  let admin = await User.findOne({ email: ADMIN_DATA.email });
  if (!admin) {
    admin = new User(ADMIN_DATA);
    await admin.save();
    console.log(`+ Seeded Admin: ${admin.email}`);
    stats.users++;
  } else {
    console.log(`~ Admin already exists: ${admin.email}`);
  }

  // 2. Seed Recruiters
  const recruiterMap = {};
  for (const rData of RECRUITER_DATA) {
    let recruiter = await User.findOne({ email: rData.email });
    if (!recruiter) {
      recruiter = new User({
        name: rData.name,
        email: rData.email,
        passwordHash: rData.password,
        role: 'recruiter'
      });
      await recruiter.save();
      console.log(`+ Seeded Recruiter: ${recruiter.email}`);
      stats.users++;
      stats.recruiters++;
    } else {
      console.log(`~ Recruiter already exists: ${recruiter.email}`);
    }
    recruiterMap[rData.companyName] = recruiter;

    // Seed Company Profile
    let company = await Company.findOne({ userId: recruiter._id });
    if (!company) {
      company = new Company({
        userId: recruiter._id,
        companyName: rData.companyName,
        companyDescription: rData.companyDescription
      });
      await company.save();
      console.log(`  + Seeded Company profile for: ${rData.companyName}`);
      stats.companies++;
    } else {
      console.log(`  ~ Company profile already exists for: ${rData.companyName}`);
    }
  }

  // 3. Seed Jobs
  const jobList = [];
  for (const [companyName, jobs] of Object.entries(JOB_DATA)) {
    const recruiter = recruiterMap[companyName];
    if (!recruiter) continue;

    for (const jData of jobs) {
      let job = await Job.findOne({ title: jData.title, recruiterId: recruiter._id });
      if (!job) {
        // Construct detailed rich description incorporating Location, Type, Package details
        const fullDescription = `${jData.description}\n\n---\n**Details:**\n- **Work Environment:** ${jData.title.includes('Remote') ? 'Remote' : jData.title.includes('Intern') ? 'Hybrid' : 'On-site'}\n- **Compensation:** ${jData.package}\n- **Primary Location:** ${jData.location}\n- **Target Eligibility:** Open to B.Tech final and pre-final year students with relevant skills.`;
        
        // Randomly set status: 80% approved, 20% pending
        const status = Math.random() > 0.2 ? 'approved' : 'pending';

        // Set deadline to a future date
        const deadlineDate = new Date();
        deadlineDate.setDate(deadlineDate.getDate() + Math.floor(Math.random() * 90) + 15); // 15 to 105 days in the future

        job = new Job({
          recruiterId: recruiter._id,
          title: jData.title,
          description: fullDescription,
          requiredSkills: jData.requiredSkills,
          type: jData.type,
          deadline: deadlineDate,
          status: status,
          views: Math.floor(Math.random() * 50) + 5
        });
        await job.save();
        console.log(`    + Seeded Job: "${jData.title}" under ${companyName} (${status})`);
        stats.jobs++;
      } else {
        console.log(`    ~ Job already exists: "${jData.title}" under ${companyName}`);
      }
      jobList.push(job);
    }
  }

  // 4. Seed Students
  const studentMap = [];
  for (const sData of STUDENT_DATA) {
    let student = await User.findOne({ email: sData.email });
    if (!student) {
      student = new User({
        name: sData.name,
        email: sData.email,
        passwordHash: 'Student@123',
        role: 'student'
      });
      await student.save();
      console.log(`+ Seeded Student: ${student.email}`);
      stats.users++;
    } else {
      console.log(`~ Student already exists: ${student.email}`);
    }

    // Seed Resume Analysis
    let resumeAnalysis = await ResumeAnalysis.findOne({ studentId: student._id });
    if (!resumeAnalysis) {
      const score = Math.floor(Math.random() * 30) + 65; // Score between 65 and 95
      
      // Determine strengths and gaps dynamically based on skills
      const strengths = [
        `Excellent core programming foundation in ${sData.skills.slice(0, 2).join(' & ')}.`,
        `Proven proficiency in standard development workflows and structure patterns.`,
        `Includes modern library setups and clear, modular component divisions.`
      ];
      const gaps = [
        `Consider incorporating testing frameworks (e.g. Jest, Cypress) to increase coverage.`,
        `Could benefit from adding dockerization or pipeline-deployment keywords.`,
        `Needs more depth in architectural concepts and design patterns.`
      ];
      const keywordSuggestions = [
        'TypeScript',
        'Docker',
        'CI/CD Pipelines',
        'Jest Testing',
        'Redis Caching'
      ];

      resumeAnalysis = new ResumeAnalysis({
        studentId: student._id,
        resumeFileUrl: `https://careergenie-resumes.s3.amazonaws.com/resumes/${sData.name.toLowerCase().replace(/\s+/g, '-')}-resume.pdf`,
        status: 'completed',
        score: score,
        strengths: strengths,
        gaps: gaps,
        keywordSuggestions: keywordSuggestions,
        extractedSkills: sData.skills
      });
      await resumeAnalysis.save();
      console.log(`  + Seeded Resume Analysis for: ${sData.name} (Score: ${score}%)`);
      stats.resumeAnalyses++;
    } else {
      console.log(`  ~ Resume Analysis already exists for: ${sData.name}`);
    }

    // Seed/Update StudentProfile
    let profile = await StudentProfile.findOne({ userId: student._id });
    if (!profile) {
      profile = new StudentProfile({
        userId: student._id,
        skills: sData.skills,
        education: [{
          degree: `B.Tech in ${sData.branch}`,
          institution: 'Indian Institute of Technology (IIT)',
          year: sData.year
        }],
        latestResumeAnalysisId: resumeAnalysis._id
      });
      await profile.save();
      console.log(`  + Seeded Student Profile for: ${sData.name}`);
      stats.studentProfiles++;
    } else {
      // Sync profile fields if not synced
      let modified = false;
      if (profile.skills.length === 0) {
        profile.skills = sData.skills;
        modified = true;
      }
      if (profile.education.length === 0) {
        profile.education = [{
          degree: `B.Tech in ${sData.branch}`,
          institution: 'Indian Institute of Technology (IIT)',
          year: sData.year
        }];
        modified = true;
      }
      if (!profile.latestResumeAnalysisId) {
        profile.latestResumeAnalysisId = resumeAnalysis._id;
        modified = true;
      }
      if (modified) {
        await profile.save();
        console.log(`  * Updated existing Student Profile fields for: ${sData.name}`);
      } else {
        console.log(`  ~ Student Profile already fully configured for: ${sData.name}`);
      }
    }

    studentMap.push({ user: student, skills: sData.skills });
  }

  // 5. Seed Applications
  // Each student applies to 2-6 random jobs
  const approvedJobs = jobList.filter(j => j.status === 'approved');
  if (approvedJobs.length === 0) {
    console.warn('WARNING: No approved jobs found to apply to!');
  } else {
    console.log('Seeding applications...');
    for (const student of studentMap) {
      const existingAppsCount = await Application.countDocuments({ studentId: student.user._id });
      
      if (existingAppsCount > 0) {
        console.log(`  ~ Student ${student.user.email} already has ${existingAppsCount} applications. Skipping application seeding.`);
        continue;
      }

      // Determine how many applications to create (2 to 6)
      const targetAppsCount = Math.floor(Math.random() * 5) + 2; 

      // Pick random jobs
      const shuffled = [...approvedJobs].sort(() => 0.5 - Math.random());
      const selectedJobs = shuffled.slice(0, targetAppsCount);

      for (const job of selectedJobs) {
        // Calculate match score
        const score = await calculateMatchScore(student.skills, job.requiredSkills);
        
        // Random status: 50% applied, 20% reviewed, 15% accepted, 15% rejected
        const rand = Math.random();
        let status = 'applied';
        if (rand > 0.85) status = 'accepted';
        else if (rand > 0.70) status = 'rejected';
        else if (rand > 0.50) status = 'reviewed';

        try {
          const app = new Application({
            studentId: student.user._id,
            jobId: job._id,
            matchScore: score,
            status: status
          });
          await app.save();
          console.log(`    + Student ${student.user.name} applied to "${job.title}" (Score: ${score}%, Status: ${status})`);
          stats.applications++;
        } catch (err) {
          if (err.code === 11000) {
            // Duplicate index studentId + jobId
            console.log(`    ~ Application already exists for Student ${student.user.name} -> Job "${job.title}"`);
          } else {
            console.error(`    x Error creating application: ${err.message}`);
          }
        }
      }
    }
  }

  // 6. Seed Notifications
  console.log('Seeding notifications...');
  for (const student of studentMap) {
    const notificationsCount = await Notification.countDocuments({ userId: student.user._id });
    if (notificationsCount > 0) {
      console.log(`  ~ Notifications already seeded for ${student.user.email}`);
      continue;
    }

    // Add 1 match notification
    const randomJob = approvedJobs[Math.floor(Math.random() * approvedJobs.length)];
    if (randomJob) {
      const matchScore = await calculateMatchScore(student.skills, randomJob.requiredSkills);
      await Notification.create({
        userId: student.user._id,
        type: 'new_match',
        message: `New job match found: "${randomJob.title}" with a match score of ${matchScore}%.`,
        read: false
      });
      stats.notifications++;
    }

    // Add 1 status change notification
    await Notification.create({
      userId: student.user._id,
      type: 'status_change',
      message: 'Your resume feedback report has been generated successfully.',
      read: true
    });
    stats.notifications++;

    console.log(`    + Seeded Notifications for: ${student.user.name}`);
  }

  console.log('\n======================================');
  console.log('       SEEDING SUMMARY RESULTS');
  console.log('======================================');
  console.log(`Inserted Users:             ${stats.users}`);
  console.log(`  - Recruiters:             ${stats.recruiters}`);
  console.log(`  - Students:               ${stats.users - stats.recruiters - (admin ? 0 : 1)}`);
  console.log(`Inserted Companies:         ${stats.companies}`);
  console.log(`Inserted Jobs:              ${stats.jobs}`);
  console.log(`Inserted Applications:      ${stats.applications}`);
  console.log(`Inserted Notifications:     ${stats.notifications}`);
  console.log(`Inserted Resume Analyses:   ${stats.resumeAnalyses}`);
  console.log(`Inserted Student Profiles:  ${stats.studentProfiles}`);
  console.log('======================================\n');
};

const run = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Successfully connected to MongoDB.');

    if (cleanOnly) {
      await cleanData();
    } else {
      await seedData();
    }
  } catch (error) {
    console.error('Seeder execution error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
  }
};

run();
