# AI-Powered Skill Gap Analysis & Job Recommendation Platform for MSMEs

An AI-driven platform that analyzes skills, identifies gaps, and recommends jobs for MSMEs and job seekers.

## Links

- **Live Demo**: [https://msme-job-platform-tbi.vercel.app](https://msme-job-platform-tbi.vercel.app)
- **Demo Video**: [https://youtube.com/watch?v=placeholder](https://youtube.com/watch?v=placeholder) *(To be updated upon video upload)*

---

## Screenshots

### Landing Page
![Home](C:\Users\ishit\.gemini\antigravity\brain\347cbcf0-fda5-4115-b9d1-d8ef46339262\readme_home_1786294700536.jpg)

### Employer Dashboard
![Dashboard](C:\Users\ishit\.gemini\antigravity\brain\347cbcf0-fda5-4115-b9d1-d8ef46339262\readme_dashboard_1786294724403.jpg)

### AI Cover Letter Generator
![AI Feature](C:\Users\ishit\.gemini\antigravity\brain\347cbcf0-fda5-4115-b9d1-d8ef46339262\readme_ai_1786294743713.jpg)

---

## Features

- **Candidate Portal**: Take skill assessments, view job recommendations, and track match percentage scores.
- **Employer/MSME Portal**: Post job vacancies, define required skills, and view automatically ranked candidates in the talent matchmaker.
- **AI Integration**: Automatically generate highly personalized cover letters matching candidate skills to specific job requirements using the Google Gemini API.
- **Full CRUD Support**: Create, read, update, and delete job postings seamlessly.
- **Responsive UI**: Sleek, fully responsive design powered by Tailwind CSS with support for dark mode.

---

## Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Lucide React (Icons). Deployed on **Vercel**.
- **Backend**: Python 3.x, Flask, Flask-SQLAlchemy, Flask-CORS, Gunicorn. Deployed on **Render**.
- **Database**: SQLite (Local Dev) / PostgreSQL (Production).
- **AI Integration**: Google Generative AI (Gemini 1.5 Flash).

---

## Setup Instructions

Follow these steps to run the project locally.

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/AI-Powered-Skill-Gap-Analysis-Job-Recommendation-Platform-for-MSMEs.git
cd AI-Powered-Skill-Gap-Analysis-Job-Recommendation-Platform-for-MSMEs
```

### 2. Backend Setup
```bash
cd backend
# Create and activate a virtual environment (optional but recommended)
python -m venv venv
venv\Scripts\activate # Windows

# Install dependencies
pip install -r requirements.txt
```
Create a `.env` file in the `backend/` directory:
```env
FLASK_APP=app.py
FLASK_ENV=development
DATABASE_URL=sqlite:///msme_jobs.db
GEMINI_API_KEY=your_google_gemini_api_key
PORT=5000
```
Run the backend:
```bash
python app.py
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
Create a `.env` file in the `frontend/` directory:
```env
VITE_API_URL=http://localhost:5000/api
```
Run the frontend:
```bash
npm run dev
```
Navigate to `http://localhost:5173`.

---

## API Documentation

| Method | Endpoint | Description | Example Payload / Response |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/jobs` | Retrieve all jobs | `[{ "title": "Dev", "company": "Acme", ... }]` |
| **POST** | `/api/jobs` | Post a new job vacancy | Request: `{ "title": "Dev", "salary": "$5k", "skills": ["React"] }` |
| **PUT** | `/api/jobs/<id>` | Update a job listing | Request: `{ "title": "Senior Dev" }` |
| **DELETE**| `/api/jobs/<id>` | Delete a job posting | Response: `204 No Content` |
| **GET** | `/api/candidates` | List matched applicants | `[{ "name": "Alice", "match_details": { "percentage": 85 } }]` |
| **POST** | `/api/ai/cover-letter` | Generate AI Cover Letter | Request: `{ "candidate_skills": ["JS"], "job_title": "Dev", "job_company": "Acme" }` |

---

## Architecture / Folder Structure

- **`backend/`**: Contains the Flask application (`app.py`), SQLAlchemy database models (`models.py`), and python dependencies (`requirements.txt`). Handles routing, database ORM interactions, and AI API integration.
- **`frontend/`**: The React workspace. 
  - **`src/components/`**: Houses reusable UI primitives (Buttons, Modals, Inputs, Loaders).
  - **`src/pages/`**: Contains page-level components corresponding to application routes (Home, Login, Dashboard, About).

The frontend communicates with the backend exclusively via RESTful JSON APIs, enabling clear separation of concerns.

---

## Known Limitations

- **Render Cold Starts**: On the free tier, the backend goes to sleep after 15 minutes of inactivity. The first request after sleeping may take 30–60 seconds to resolve.
- **AI Quota limits**: Generation is bound by Google Gemini's free tier rate limits. Heavy concurrent usage might result in HTTP 429 Too Many Requests errors.
- **Authentication**: Currently utilizing a mock/simplified auth flow for prototype demonstration. Production deployment would require full JWT/OAuth integration over HTTPS.

---

## Credits & Acknowledgements

- **AI Tools**: Assisted by Google Gemini (for application AI integration) and Anthropic/Claude (for development assistance).
- **Libraries**: Built utilizing Tailwind CSS, Lucide React icons, React Router, and ReportLab.
- **Sponsor**: Built as the capstone project for the TBI-GEU Internship.