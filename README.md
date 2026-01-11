# Company Builder

**Company Builder** is a web-based application that simulates building and managing a virtual company composed of AI employees with different roles (e.g., Frontend Developer, Backend Developer, Database Engineer).  
Users can create AI agents, assign them tasks, manage global AI behavior, and observe role-based outputs in a structured workflow.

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
- UX-driven control over AI behavior
- Full-stack web application development with modern tools
- Deployment of a production-ready SPA

Unlike a traditional ChatGPT-style interface, Company Builder focuses on **structured workflows** instead of free-form conversations.

---

## Key Features

### Authentication
- Email & password authentication using Supabase Auth
- Protected routes for authenticated users

### AI Employees
- Create AI employees with predefined roles
- Each role includes:
  - Internal system prompt (hidden from user)
  - Clear responsibility definition

Supported roles:
- Frontend Developer  
- Backend Developer  
- Database Engineer  
- DevOps Engineer  
- QA Engineer  
- UI/UX Designer  
- Product Manager  

### Tasks & Business Requirements
- Users define **business requirements** instead of rigid task templates
- Tasks are assigned to AI employees
- AI responses are generated based on the employee’s role
- Output format varies by role (e.g., React code, backend API code)

### Settings Panel
Fully functional user settings system:
- Company name
- Theme (Dark / Light)
- Compact mode
- AI behavior configuration:
  - Response verbosity
  - Code style
  - Output format
- Global AI rules (e.g., runnable code, best practices)

### Profile Management
- Editable user profile (full name)
- Avatar initials
- Secure logout
- Supabase Row-Level Security (RLS) enforced

### Production Deployment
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
