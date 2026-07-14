# 🚀 CareerGenie - AI Powered Resume Analyzer & Job Matching Platform

> **CareerGenie** is a full-stack MERN application that streamlines the campus recruitment process by connecting **Students**, **Recruiters**, and **Administrators** on a single platform. It provides resume analysis, intelligent job matching, application tracking, and role-based dashboards to simplify hiring and improve career opportunities.

---

## 🌐 Live Demo

**Frontend:** https://career-genie-pi.vercel.app/

**Backend:** https://careergenie-p9n4.onrender.com/

> ⚠️ **Demo Credentials:** Sample Student, Recruiter, and Admin accounts are preloaded for testing purposes.

---

# 📖 About the Project

CareerGenie is a full-stack recruitment platform designed to bridge the gap between students and recruiters. Students can upload resumes, receive resume analysis, explore job opportunities, and track their applications. Recruiters can manage job postings and applicants, while administrators oversee the entire platform through a centralized dashboard.

The project follows a scalable MERN architecture with secure JWT authentication, MongoDB Atlas integration, and separate dashboards for Students, Recruiters, and Admins.

---

# ✨ Features

## 👨‍🎓 Student Portal

- 🔐 Secure Authentication
- 📄 Resume Upload (PDF)
- 📊 Resume Analysis & Feedback
- 🎯 Intelligent Job Matching
- 💼 Browse Available Jobs
- 📝 Apply for Jobs
- 📌 Track Application Status
- 🔔 Notifications
- 👤 Profile Management
- 📈 Student Dashboard

---

## 💼 Recruiter Portal

- 🔐 Secure Recruiter Authentication
- 🏢 Company Dashboard
- ➕ Create Job Postings
- ✏️ Edit & Delete Jobs
- 👥 View Applicants
- 📊 Recruiter Dashboard
- 📈 Job Analytics

---

## 👨‍💻 Admin Portal

- 🔐 Secure Admin Authentication
- 👥 User Management
- 🏢 Recruiter Management
- 🎓 Student Management
- 📊 Platform Analytics
- 📢 Notification Management
- ⚙️ Dashboard Overview

---

# 🛠️ Tech Stack

### Frontend

- React.js
- Vite
- React Router
- CSS

### Backend

- Node.js
- Express.js
- JWT Authentication
- Bcrypt.js

### Database

- MongoDB Atlas
- Mongoose

### Deployment

- Vercel
- Render

### Tools

- Git & GitHub
- Postman
- VS Code

---

# 📂 Project Structure

```text
CareerGenie
│
├── frontend
│   ├── src
│   ├── components
│   ├── pages
│   ├── assets
│   └── services
│
├── backend
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── scripts
│   ├── services
│   └── utils
│
└── README.md
```

---

# 🔐 Authentication & Authorization

CareerGenie uses **JWT-based Authentication** with **Bcrypt Password Hashing**.

The platform supports three different user roles:

- 👨‍🎓 Student
- 💼 Recruiter
- 👨‍💻 Admin

Each role has dedicated dashboards and role-based access to ensure secure authorization.

---

# 📊 Core Modules

- Authentication
- Resume Upload
- Resume Analysis
- Job Listings
- Job Applications
- Student Dashboard
- Recruiter Dashboard
- Admin Dashboard
- Notifications

---

# 💾 Database

MongoDB Atlas stores the following collections:

- Users
- Student Profiles
- Recruiters
- Companies
- Jobs
- Applications
- Resume Analyses
- Notifications

---

# 🚀 Getting Started

## Clone the Repository

```bash
git clone https://github.com/Saanchijainnn/CareerGenie.git
```

---

## Install Backend

```bash
cd backend
npm install
npm run dev
```

---

## Install Frontend

```bash
cd frontend
npm install
npm run dev
```

---

# 🔑 Environment Variables

Create a `.env` file inside the backend folder.

```env
PORT=5000

MONGODB_URI=YOUR_MONGODB_ATLAS_URI

JWT_SECRET=YOUR_SECRET_KEY
```

---

# 🚀 Future Enhancements

The next version of CareerGenie will include:

- 🤖 AI Resume Optimization
- 📄 AI Cover Letter Generator
- 🎯 AI Skill Match Percentage
- 🛣️ AI Career Roadmap Generator
- 📂 Resume Version History
- 📊 Recruiter Analytics Dashboard
- ❤️ Saved Jobs
- 🔍 Advanced Job Filters
- 🔔 Real-Time Notifications

---

# 📚 Learning Outcomes

This project helped me gain practical experience in:

- MERN Stack Development
- REST API Development
- JWT Authentication
- MongoDB Atlas
- Role-Based Authorization
- CRUD Operations
- File Upload Handling
- Backend Architecture
- Deployment using Render & Vercel
- Git & GitHub Workflow

---

# 👩‍💻 Developed By

## Saanchi Jain

**B.Tech CSE (AI & ML)**

Full Stack Developer | AI/ML Enthusiast

🔗 **GitHub:** https://github.com/Saanchijainnn

🔗 **LinkedIn:** https://www.linkedin.com/in/saanchi-jain-75807231b

---

# ⭐ Support

If you found this project useful, consider giving it a ⭐ on GitHub.

---

# 📄 License

This project is developed for educational and portfolio purposes.
