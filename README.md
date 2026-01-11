# Company Builder

**Company Builder** is a web-based application that simulates building and managing a virtual company composed of AI employees with different roles (e.g., Frontend Developer, Backend Developer, Database Engineer).  

Users can create AI agents, assign them tasks individually or as teams, manage global AI behavior, and observe role-based outputs in a structured workflow with agentic orchestration.

> ⚠️ This version does **not** integrate a real AI API. AI responses are simulated to demonstrate system architecture, UX design, and multi-agent orchestration concepts.

---

## Live Demo

**Production URL:**  
https://company-builder-one.vercel.app

---

## Project Purpose

The goal of this project is to explore:
- AI agent orchestration concepts
- Role-based task execution
- Agentic workflow patterns with Project Manager coordination
- UX-driven control over AI behavior
- Full-stack web application development with modern tools
- Deployment of a production-ready SPA

Unlike a traditional ChatGPT-style interface, Company Builder focuses on **structured workflows** and **multi-agent collaboration** instead of free-form conversations.

---

## Key Features

### 🔐 Authentication
- Email & password authentication using Supabase Auth
- Protected routes for authenticated users

### 👥 AI Employees
- Create AI employees with predefined roles
- Each role includes:
  - Internal system prompt (hidden from user)
  - Clear responsibility definition

**Supported roles:**
- 🎨 Frontend Developer  
- ⚙️ Backend Developer  
- 💾 Database Engineer  
- 🚀 DevOps Engineer  
- ✅ QA Engineer  
- 🎯 UI/UX Designer  
- 📊 Product Manager  

### 📋 Tasks & Business Requirements
- Users define **business requirements** instead of rigid task templates
- Tasks are assigned to AI employees
- AI responses are generated based on the employee's role
- Output format varies by role (e.g., React code, backend API code)

### 🏢 Team Management (Agentic Workflow)
- **Create AI Teams** with a Project Manager and team members
- **Agentic Task Execution:**
  - Project Manager analyzes requirements and coordinates the team
  - Team members are assigned work iteratively
  - PM reviews progress after each iteration
  - Process continues until PM approves completion (max 10 iterations)
- **Live execution logs** showing each AI agent's contribution
- **Final compiled output** combining all team members' work
- Demonstrates multi-agent orchestration patterns

> Note: AI responses are currently simulated. Real AI API integration (OpenAI/Claude) is ready for production deployment.

### ⚙️ Settings Panel
Fully functional user settings system:
- Company name
- Theme (Dark / Light)
- Compact mode
- AI behavior configuration:
  - Response verbosity
  - Code style
  - Output format
- Global AI rules (e.g., runnable code, best practices)

### 👤 Profile Management
- Editable user profile (full name)
- Avatar initials
- Secure logout
- Supabase Row-Level Security (RLS) enforced

### 🚀 Production Deployment
- Deployed on Vercel
- Environment variables securely managed
- SPA routing fixed via rewrite rules
- Supabase production backend

---

## Architecture Overview

### Frontend
- React (Vite)
- React Router (SPA routing)
- Context API for authentication state

### Backend / Services
- Supabase
  - Authentication
  - PostgreSQL database
  - Row Level Security (RLS)

### Deployment
- Vercel (Static SPA hosting)
- GitHub integration with automatic deployments

---

## Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | React + Vite |
| Routing | react-router-dom |
| Backend | Supabase |
| Auth | Supabase Auth |
| Database | PostgreSQL (Supabase) |
| Hosting | Vercel |
| Version Control | Git + GitHub |

---

## Application Screens

The application includes **11+ distinct screens** (excluding Login/Register):

1. Dashboard Summary
2. AI Employees List
3. Employee Detail View
4. New Employee Form
5. Tasks List
6. Task Detail View
7. New Task Form
8. **Teams Management** (Company)
9. **Team Task Assignment & Execution**
10. Profile Settings
11. Application Settings

---

## Database Schema

### Tables
- `users` - User profiles and settings
- `ai_employees` - AI agent definitions
- `tasks` - Individual task assignments
- **`teams`** - AI team compositions
- **`team_members`** - Team membership relations
- **`team_tasks`** - Team-based task executions
- **`iteration_logs`** - Agentic workflow execution logs

### Key Relationships
- Users → AI Employees (one-to-many)
- Users → Teams (one-to-many)
- Teams → Team Members (one-to-many)
- Teams → Project Manager (one-to-one)
- Team Tasks → Iteration Logs (one-to-many)

---

## Limitations

- No real AI model integration (OpenAI / LLM APIs not connected)
- AI outputs are simulated based on role logic
- No team collaboration (single-user system)
- No persistent AI memory beyond database records

These limitations are intentional to keep the project focused on **system design and UX**, not API costs.

---

## Development Setup (Local)
```bash
git clone https://github.com/mfzorlu/Company-Builder.git
cd Company-Builder
npm install
npm run dev
```

The application will be available at `http://localhost:5173`

### Environment Variables

Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Deployment

### Vercel Deployment

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

Vercel automatically detects Vite and configures the build.

---

## Future Enhancements

- Real AI API integration (OpenAI GPT-4 / Anthropic Claude)
- Multi-user collaboration
- Real-time updates with Supabase subscriptions
- Advanced analytics dashboard
- Export functionality for generated code
- AI memory and context preservation

---

## Author

**Muhammet Furkan Zorlu**  
Istanbul University - Faculty of Computer and Information Technologies  
CITF1003 - Introduction to Information Technologies and Applications

---

## Acknowledgments

- **Dr. Abdullah Önden** - Course Instructor
- **Supabase** - Backend infrastructure
- **Vercel** - Hosting platform
- **React Team** - Frontend framework

---

**Built with ❤️ for CITF1003 Final Term Project**
