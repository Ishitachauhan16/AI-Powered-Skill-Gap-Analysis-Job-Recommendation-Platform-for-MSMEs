import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, Input, Modal, Toast, Loader } from '../components/ui';
import { 
  Briefcase, 
  GraduationCap, 
  User, 
  PlusCircle, 
  CheckCircle2, 
  Plus, 
  Building, 
  BookOpen, 
  ChevronRight, 
  Trash2,
  Award,
  Sparkles,
  BookMarked,
  Edit2,
  Inbox
} from 'lucide-react';

export default function Dashboard() {
  const location = useLocation();
  // Views toggle: 'candidate' | 'employer', preferring state from navigation
  const [activePortal, setActivePortal] = useState(location.state?.portal || 'candidate');
  
  // State for Toast notifications
  const [toast, setToast] = useState(null);
  
  // State for Candidates and Jobs loaded from API
  const [employerJobs, setEmployerJobs] = useState([]);
  const [candidateList, setCandidateList] = useState([]);

  // State for Candidate Profile
  const [candidateSkills, setCandidateSkills] = useState(['HTML', 'CSS', 'React', 'Git']);
  const [candidateName, setCandidateName] = useState(() => localStorage.getItem('candidateName') || 'Candidate');
  const [candidateEmail] = useState(() => localStorage.getItem('candidateEmail') || '');
  
  const [targetRole, setTargetRole] = useState(1); // references job posting ID
  const [showAssessment, setShowAssessment] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [generatedLetter, setGeneratedLetter] = useState('');
  const [showLetterModal, setShowLetterModal] = useState(false);
  const [letterJob, setLetterJob] = useState(null);
  const [isGeneratingLetter, setIsGeneratingLetter] = useState(false);

  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const authFetch = (url, options = {}) => {
    const token = localStorage.getItem('token');
    const headers = {
      ...options.headers,
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
    return fetch(url, { ...options, headers });
  };

  const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

  useEffect(() => {
    // 1. Fetch all jobs
    authFetch(`${apiUrl}/jobs`)
      .then(res => {
        if (!res.ok) throw new Error("Backend response error");
        return res.json();
      })
      .then(jobs => {
        // Inject courses locally since they are not in db schema
        const jobsWithCourses = jobs.map(j => {
          const titleLower = j.title.toLowerCase();
          const courses = (titleLower.includes('react') || titleLower.includes('frontend'))
            ? [
                { name: 'Modern React & Vite (Scrimba)', url: 'https://scrimba.com' },
                { name: 'Tailwind CSS Essentials (Udemy)', url: 'https://udemy.com' }
              ]
            : (titleLower.includes('full stack') || titleLower.includes('engineer') || titleLower.includes('developer'))
            ? [
                { name: 'Node.js & Express Foundations', url: 'https://coursera.org' },
                { name: 'SQL & Database Engineering (Coursera)', url: 'https://coursera.org' }
              ]
            : [
                { name: 'SEO & Copywriting Bootcamp (Skillshare)', url: 'https://skillshare.com' }
              ];
          return { ...j, courses };
        });

        setEmployerJobs(jobsWithCourses);
        
        // 2. Fetch candidates matching the first job (if jobs exist)
        const activeJobId = jobsWithCourses.length > 0 ? jobsWithCourses[0].id : '';
        const candUrl = activeJobId ? `${apiUrl}/candidates?job_id=${activeJobId}` : `${apiUrl}/candidates`;
        authFetch(candUrl)
          .then(res => res.json())
          .then(cands => setCandidateList(cands))
          .catch(err => console.error("Error loading candidates match list:", err));
      })
      .catch(err => {
        console.error("Error fetching jobs, falling back to mock:", err);
        // Fallback mock
        const fallbackJobs = [
          {
            id: 1,
            title: 'React Frontend Developer',
            company: 'Spark Digital Solutions',
            salary: '$3,500 - $4,800 / mo',
            location: 'New Delhi, India',
            skills: ['HTML', 'CSS', 'React', 'Git', 'Tailwind'],
            description: 'Responsible for translating design wires to code. Must be proficient in React Hooks and Git workflows.',
            courses: [
              { name: 'Modern React & Vite (Scrimba)', url: '#' },
              { name: 'Tailwind CSS Essentials (Udemy)', url: '#' }
            ]
          },
          {
            id: 2,
            title: 'Full Stack Engineer',
            company: 'EcoPack Manufacturing',
            salary: '$4,500 - $6,000 / mo',
            location: 'Mumbai, India',
            skills: ['React', 'Node.js', 'SQL', 'Git', 'Docker'],
            description: 'Develop REST APIs and link backends with interactive web pages. MSME packaging automation team.',
            courses: [
              { name: 'Node.js & Express Foundations', url: '#' },
              { name: 'SQL & Database Engineering (Coursera)', url: '#' }
            ]
          }
        ];
        setEmployerJobs(fallbackJobs);
      });

    // 3. Fetch current candidate profile from database
    const email = localStorage.getItem('candidateEmail');
    if (email) {
      authFetch(`${apiUrl}/candidates`)
        .then(res => res.json())
        .then(cands => {
          const found = cands.find(c => c.email.toLowerCase() === email.toLowerCase());
          if (found) {
            setCandidateSkills(found.skills);
            setCandidateName(found.name);
          }
        })
        .catch(err => console.error("Error fetching candidate profile:", err));
    }
  }, [refreshTrigger, apiUrl]);

  // Employer - Post a Job Form State
  const [newJobTitle, setNewJobTitle] = useState('');
  const newJobCompany = 'EcoPack Manufacturing';
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobLocation, setNewJobLocation] = useState('');
  const [newJobSkills, setNewJobSkills] = useState('');
  const [newJobDesc, setNewJobDesc] = useState('');

  const [editingJob, setEditingJob] = useState(null);

  // Available Skills database
  const availableSkillsList = [
    'HTML', 'CSS', 'React', 'Git', 'Tailwind', 'Node.js', 'SQL', 'Docker', 'Python', 'Excel', 'SEO', 'Copywriting', 'AdWords'
  ];

  // Mini-Quiz Assessment data
  const quizQuestions = [
    {
      q: "Which React hook is commonly used to store states and trigger re-renders?",
      options: ["useEffect", "useState", "useRef", "useReducer"],
      answer: "useState"
    },
    {
      q: "What git command combines commits from another branch into your active branch?",
      options: ["git commit", "git push", "git merge", "git init"],
      answer: "git merge"
    },
    {
      q: "In Tailwind CSS, which class defines a flexbox layout container?",
      options: ["block", "flex", "grid", "inline"],
      answer: "flex"
    }
  ];

  // Candidate: Add/Remove Skill
  const toggleSkill = (skill) => {
    let nextSkills;
    if (candidateSkills.includes(skill)) {
      nextSkills = candidateSkills.filter(s => s !== skill);
    } else {
      nextSkills = [...candidateSkills, skill];
    }
    setCandidateSkills(nextSkills);
    
    // Save to database via upsert candidate endpoint
    const email = candidateEmail || localStorage.getItem('candidateEmail');
    if (email) {
      const name = candidateName || localStorage.getItem('candidateName') || 'Candidate';
      authFetch(`${apiUrl}/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, skills: nextSkills })
      })
      .then(res => res.json())
      .then(() => triggerRefresh())
      .catch(err => console.error("Error saving candidate skills:", err));
    }
  };

  // Skill Match Calculation
  const getMatchStats = (jobSkills) => {
    const matched = jobSkills.filter(s => candidateSkills.includes(s));
    const missing = jobSkills.filter(s => !candidateSkills.includes(s));
    const percentage = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 0;
    return { matched, missing, percentage };
  };

  // Employer: Publish Job
  const handlePostJob = (e) => {
    e.preventDefault();
    if (!newJobTitle || !newJobSkills || !newJobSalary) {
      setToast({ message: 'Please fill in job title, salary and skills.', type: 'warning' });
      return;
    }
    const skillsArray = newJobSkills.split(',').map(s => s.trim()).filter(Boolean);
    const newJob = {
      title: newJobTitle,
      company: newJobCompany,
      salary: newJobSalary,
      location: newJobLocation || 'Remote',
      skills: skillsArray,
      description: newJobDesc || 'No description provided.'
    };

    authFetch(`${apiUrl}/jobs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob)
    })
      .then(res => {
        if (!res.ok) throw new Error("API post failed");
        return res.json();
      })
      .then(postedJob => {
        setToast({ message: `Successfully posted ${postedJob.title}!`, type: 'success' });
        triggerRefresh();
        setNewJobTitle('');
        setNewJobSalary('');
        setNewJobLocation('');
        setNewJobSkills('');
        setNewJobDesc('');
      })
      .catch(() => {
        setToast({ message: 'Failed to publish job. API connection error.', type: 'error' });
      });
  };

  // Employer: Delete Job
  const handleDeleteJob = (id) => {
    if (!window.confirm("Are you sure you want to delete this job posting? This action cannot be undone.")) return;
    
    authFetch(`${apiUrl}/jobs/${id}`, {
      method: 'DELETE'
    })
      .then(() => {
        setToast({ message: 'Job posting deleted.', type: 'info' });
        triggerRefresh();
      })
      .catch(() => {
        setToast({ message: 'Failed to delete job. API connection error.', type: 'error' });
      });
  };

  // Employer: Update Job
  const handleUpdateJob = (e) => {
    e.preventDefault();
    if (!editingJob.title || !editingJob.company || !editingJob.salary || !editingJob.skills) {
      setToast({ message: 'Title, Company, Salary, and Skills are required.', type: 'error' });
      return;
    }

    const skillsArray = typeof editingJob.skills === 'string' 
      ? editingJob.skills.split(',').map(s => s.trim()).filter(Boolean)
      : editingJob.skills;

    authFetch(`${apiUrl}/jobs/${editingJob.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editingJob.title,
        company: editingJob.company,
        salary: editingJob.salary,
        location: editingJob.location,
        skills: skillsArray,
        description: editingJob.description
      })
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to update job');
        setToast({ message: `Successfully updated ${data.title}!`, type: 'success' });
        setEditingJob(null);
        triggerRefresh();
      })
      .catch((err) => {
        setToast({ message: err.message, type: 'error' });
      });
  };

  // Candidate: Handle Quiz Submission
  const handleQuizAnswer = (qIndex, option) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [qIndex]: option
    });
  };

  const submitQuiz = () => {
    let score = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answer) {
        score++;
      }
    });
    if (score === quizQuestions.length) {
      // Award missing skills automatically
      const newSkillsToAward = ['Tailwind', 'Node.js'].filter(s => !candidateSkills.includes(s));
      if (newSkillsToAward.length > 0) {
        const nextSkills = [...candidateSkills, ...newSkillsToAward];
        setCandidateSkills(nextSkills);
        
        // Save to database
        const email = candidateEmail || localStorage.getItem('candidateEmail');
        if (email) {
          const name = candidateName || localStorage.getItem('candidateName') || 'Candidate';
          authFetch(`${apiUrl}/candidates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, skills: nextSkills })
          })
          .then(res => res.json())
          .then(() => triggerRefresh());
        }

        setToast({ 
          message: `100% Score! Awarded skills: ${newSkillsToAward.join(', ')}!`, 
          type: 'success',
          duration: 4000
        });
      } else {
        setToast({ message: '100% Score! You already have all assessed skills.', type: 'success' });
      }
    } else {
      setToast({ message: `Scored ${score}/${quizQuestions.length}. Retake quiz for perfect score to earn skills.`, type: 'error' });
    }
  };

  // Candidate: Real AI Cover Letter Builder
  const buildCoverLetter = (job) => {
    setLetterJob(job);
    setShowLetterModal(true);
    setIsGeneratingLetter(true);
    setGeneratedLetter('');

    authFetch(`${apiUrl}/ai/cover-letter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        job_title: job.title,
        job_company: job.company,
        job_description: job.description,
        candidate_skills: candidateSkills
      })
    })
      .then(async res => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to generate letter');
        setGeneratedLetter(data.generated_letter);
        setIsGeneratingLetter(false);
      })
      .catch(err => {
        setIsGeneratingLetter(false);
        setToast({ message: err.message, type: 'error' });
        setGeneratedLetter('Error generating cover letter. Please try again.');
      });
  };

  const activeTargetJob = employerJobs.find(j => j.id === targetRole) || employerJobs[0];
  const targetStats = activeTargetJob ? getMatchStats(activeTargetJob.skills) : { matched: [], missing: [], percentage: 0 };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-200">
      <Navbar />

      {/* Profile Header Block */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">Workspace Portal</h1>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">active</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">User: <span className="font-semibold text-gray-700 dark:text-gray-200">{activePortal === 'employer' ? 'Employer' : candidateName}</span> ({candidateEmail || 'Offline Mode'})</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-6 py-8">
        
        {activePortal === 'candidate' ? (
          /* ========================================================================= */
          /* CANDIDATE PORTAL VIEW                                                     */
          /* ========================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            
            {/* Left Sidebar: Profile Skills Manager */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Skill Profile Card */}
              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-500" />
                    <span>Your Skill Profile</span>
                  </h3>
                  <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded">
                    {candidateSkills.length} Skills
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                  Add or remove your competencies to instantly see how match metrics adjust across local MSME vacancies.
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {availableSkillsList.map(skill => {
                    const hasSkill = candidateSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        onClick={() => toggleSkill(skill)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                          hasSkill
                            ? 'bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 scale-102 font-bold'
                            : 'bg-white dark:bg-transparent border-gray-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        {hasSkill ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                        <span>{skill}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                  <Button 
                    variant="outline" 
                    className="w-full text-xs py-2 gap-2" 
                    onClick={() => {
                      setCandidateSkills(['HTML', 'CSS', 'React', 'Git']);
                      // Reset in DB
                      const email = candidateEmail || localStorage.getItem('candidateEmail');
                      if (email) {
                        const name = candidateName || localStorage.getItem('candidateName') || 'Candidate';
                        authFetch(`${apiUrl}/candidates`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ name, email, skills: ['HTML', 'CSS', 'React', 'Git'] })
                        })
                        .then(() => triggerRefresh());
                      }
                      setToast({ message: 'Skills profile reset successfully.', type: 'info' });
                    }}
                  >
                    Reset Skills Profile
                  </Button>
                </div>
              </div>

              {/* Assessment Panel Trigger */}
              <div className="bg-slate-900 text-white border border-slate-800 rounded-2xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
                
                <div className="space-y-4 relative z-10">
                  <div className="inline-flex items-center gap-1 bg-blue-500/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-blue-400 border border-blue-500/20">
                    <Sparkles className="w-3 h-3" />
                    <span>Quick Skill Assessment</span>
                  </div>
                  <h3 className="text-lg font-bold">Earn Tailwind & Node.js</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Complete our 3-question testing quiz to verify your frontend and dev skills. Perfect score adds both skills instantly.
                  </p>
                  
                  {showAssessment ? (
                    <div className="space-y-4 pt-2 border-t border-slate-800">
                      {quizQuestions.map((q, idx) => (
                        <div key={idx} className="space-y-1.5 text-left bg-slate-950/40 p-3 rounded-lg border border-slate-800">
                          <p className="text-xs font-semibold text-slate-350">{idx + 1}. {q.q}</p>
                          <div className="grid grid-cols-2 gap-1.5">
                            {q.options.map(opt => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleQuizAnswer(idx, opt)}
                                className={`text-[10px] px-2 py-1.5 rounded text-left transition-colors ${
                                  selectedAnswers[idx] === opt
                                    ? 'bg-blue-600 text-white font-bold'
                                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="pt-2 flex gap-2">
                        <Button size="sm" variant="secondary" onClick={() => setShowAssessment(false)} className="w-1/2">
                          Cancel
                        </Button>
                        <Button size="sm" onClick={submitQuiz} className="w-1/2">
                          Submit Answers
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button 
                      variant="primary" 
                      className="w-full text-xs font-bold bg-gradient-to-r from-blue-500 to-indigo-500 border-none"
                      onClick={() => setShowAssessment(true)}
                    >
                      Start Interactive Quiz
                    </Button>
                  )}
                </div>
              </div>

            </div>

            {/* Right Main Panel: Gap Analysis & Job Lists */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Skill Gap Analysis Board */}
              {activeTargetJob && (
                <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <BookMarked className="w-5 h-5 text-indigo-500" />
                    <span>Real-time Gap Analysis</span>
                  </h3>
                  
                  {/* Select target role for analysis */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 bg-slate-50 dark:bg-slate-850 p-4 rounded-xl border border-gray-150 dark:border-slate-800">
                    <div className="space-y-0.5 text-left">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Analyzing target role</label>
                      <div className="text-sm font-bold text-gray-800 dark:text-white">{activeTargetJob.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{activeTargetJob.company}</div>
                    </div>
                    <div className="relative">
                      <select
                        value={targetRole}
                        onChange={(e) => setTargetRole(Number(e.target.value))}
                        className="text-xs font-semibold bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 px-3 py-2 rounded-lg text-gray-700 dark:text-slate-350 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      >
                        {employerJobs.map(job => (
                          <option key={job.id} value={job.id}>{job.title}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Progress indices */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-4 flex flex-col items-center justify-center p-6 border-b md:border-b-0 md:border-r border-gray-100 dark:border-slate-800 text-center">
                      <div className="relative flex items-center justify-center mb-2">
                        {/* Circular Progress representation (HTML elements) */}
                        <div className="w-24 h-24 rounded-full border-8 border-gray-100 dark:border-slate-800 flex items-center justify-center">
                          <span className={`text-2xl font-black ${
                            targetStats.percentage >= 75 ? 'text-emerald-500' : targetStats.percentage >= 40 ? 'text-amber-500' : 'text-slate-400'
                          }`}>
                            {targetStats.percentage}%
                          </span>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-gray-700 dark:text-slate-300">Skill Compatibility</span>
                    </div>

                    <div className="md:col-span-8 space-y-4 text-left">
                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Matching Competencies</span>
                        <div className="flex flex-wrap gap-1.5">
                          {targetStats.matched && targetStats.matched.length > 0 ? (
                            targetStats.matched.map(skill => (
                              <span key={skill} className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                                {skill} Match
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400 italic">No skills match yet. Add skills on the left panel!</span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Missing Skills & Recommendations</span>
                        <div className="flex flex-wrap gap-1.5">
                          {targetStats.missing && targetStats.missing.length > 0 ? (
                            targetStats.missing.map(skill => (
                              <span key={skill} className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30">
                                {skill} Gap
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-emerald-500 font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>100% matched! Ready to apply.</span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Training / Course recommendations box */}
                  {targetStats.missing && targetStats.missing.length > 0 && activeTargetJob.courses && (
                    <div className="mt-6 pt-6 border-t border-gray-100 dark:border-slate-800 space-y-3">
                      <h4 className="text-xs font-bold text-gray-800 dark:text-white flex items-center gap-1.5">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        <span>Recommended Certifications to close gaps</span>
                      </h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {activeTargetJob.courses.map((course, idx) => (
                          <a
                            key={idx}
                            href={course.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 hover:border-slate-350 dark:hover:border-slate-700 transition-all duration-200 text-left"
                          >
                            <div className="space-y-0.5 pr-2">
                              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{course.name}</div>
                              <div className="text-[9px] text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1">
                                <span>Close gaps</span>
                                <ChevronRight className="w-3 h-3" />
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Free</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Matched Jobs Board */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-500" />
                    <span>AI Job Recommendations</span>
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{employerJobs.length} MSME jobs listed</span>
                </div>

                <div className="space-y-4">
                  {employerJobs.map(job => {
                    const stats = getMatchStats(job.skills);
                    return (
                      <div 
                        key={job.id} 
                        className={`bg-white dark:bg-slate-900 border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-6 transition-all duration-300 hover:shadow-md ${
                          targetRole === job.id ? 'border-blue-400 dark:border-blue-800 ring-1 ring-blue-400/20' : 'border-gray-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="space-y-3 flex-1 text-left">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="font-extrabold text-gray-900 dark:text-white text-base">{job.title}</h4>
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">{job.location}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold">{job.company}</p>
                          </div>

                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">{job.description}</p>
                          
                          <div className="space-y-1.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Required Profile Stack</span>
                            <div className="flex flex-wrap gap-1.5">
                              {job.skills.map(s => {
                                const hasIt = candidateSkills.includes(s);
                                return (
                                  <span key={s} className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                    hasIt 
                                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30 text-emerald-700 dark:text-emerald-400' 
                                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400'
                                  }`}>
                                    {s}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Metric index & Actions Column */}
                        <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-gray-150 dark:border-slate-800">
                          <div className="text-left md:text-right space-y-0.5">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">AI Compatibility</span>
                            <div className="flex items-center gap-2">
                              <span className={`text-xl font-black ${
                                stats.percentage >= 75 ? 'text-emerald-500' : stats.percentage >= 40 ? 'text-amber-500' : 'text-slate-400'
                              }`}>{stats.percentage}%</span>
                              <div className="w-12 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div className={`h-full ${
                                  stats.percentage >= 75 ? 'bg-emerald-500' : stats.percentage >= 40 ? 'bg-amber-500' : 'bg-slate-500'
                                }`} style={{ width: `${stats.percentage}%` }}></div>
                              </div>
                            </div>
                            <span className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold">{job.salary}</span>
                          </div>

                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="text-xs" 
                              onClick={() => {
                                setTargetRole(job.id);
                                setToast({ message: `Target focused on ${job.title} for gap analysis.`, type: 'info' });
                              }}
                            >
                              Track Gap
                            </Button>
                            <Button 
                              size="sm" 
                              onClick={() => buildCoverLetter(job)}
                              className="text-xs"
                            >
                              Apply
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

          </div>
        ) : (
          /* ========================================================================= */
          /* EMPLOYER PORTAL VIEW                                                      */
          /* ========================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            
            {/* Left Column: Post a New Job Form */}
            <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm text-left">
              <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-500" />
                <span>Post MSME Vacancy</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                Fill details and required skills. Our AI matching model will index your listing and rank potential applicants instantly.
              </p>

              <form onSubmit={handlePostJob} className="space-y-4">
                <Input 
                  label="Job Title" 
                  placeholder="e.g. Lead SQL DBA, digital marketer"
                  value={newJobTitle}
                  onChange={(e) => setNewJobTitle(e.target.value)}
                />
                
                <div className="grid grid-cols-2 gap-3">
                  <Input 
                    label="Salary Range" 
                    placeholder="e.g. $3,000 - $4,000 / mo"
                    value={newJobSalary}
                    onChange={(e) => setNewJobSalary(e.target.value)}
                  />
                  <Input 
                    label="Location" 
                    placeholder="e.g. Pune, India"
                    value={newJobLocation}
                    onChange={(e) => setNewJobLocation(e.target.value)}
                  />
                </div>

                <Input 
                  label="Required Skills (Comma separated)" 
                  placeholder="React, SQL, Docker, Python"
                  value={newJobSkills}
                  onChange={(e) => setNewJobSkills(e.target.value)}
                />

                <div className="flex flex-col gap-1 text-left">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Brief Job Description</label>
                  <textarea 
                    rows="3"
                    placeholder="Provide overview of duties and expectations..."
                    value={newJobDesc}
                    onChange={(e) => setNewJobDesc(e.target.value)}
                    className="p-3 border border-gray-300 dark:border-slate-700 bg-transparent rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary" className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 border-none">
                    Publish Opportunity
                  </Button>
                </div>
              </form>
            </div>

            {/* Right Column: Candidate Matching and Current Listings */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Employer Active Jobs list */}
              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-4">Your Posted Vacancies</h3>
                
                <div className="divide-y divide-gray-150 dark:divide-slate-800">
                  {employerJobs.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                      <Inbox className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
                      <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">No vacancies posted yet</p>
                      <p className="text-xs text-slate-400 dark:text-slate-500">Add your first job to start matching with candidates.</p>
                    </div>
                  ) : (
                    employerJobs.map(job => (
                      <div key={job.id} className="py-4 flex justify-between items-center gap-4 text-left group">
                        <div className="space-y-1 flex-1">
                          <div className="font-bold text-sm text-gray-800 dark:text-white">{job.title}</div>
                          <div className="text-[10px] text-slate-500 font-semibold">{job.salary} • {job.location}</div>
                          <div className="flex flex-wrap gap-1 pt-1">
                            {job.skills.map(s => (
                              <span key={s} className="px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 rounded text-[9px] font-semibold text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setEditingJob(job)}
                            className="text-gray-400 hover:text-blue-500 p-2 transition-colors rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/20"
                            title="Edit Job"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteJob(job.id)}
                            className="text-gray-400 hover:text-red-500 p-2 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                            title="Delete Job"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Applicant Rankings with AI Scores */}
              <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm text-left">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">Active Talent Matchmaker</h3>
                  <span className="text-xs text-slate-400">Database applicants benchmarked</span>
                </div>
                
                <div className="space-y-4">
                  {candidateList.length === 0 ? (
                    <div className="py-8 flex flex-col items-center justify-center text-center">
                      <Inbox className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-2" />
                      <p className="text-sm font-semibold text-gray-500 dark:text-slate-400">No candidates available</p>
                    </div>
                  ) : (
                    candidateList.map((cand, index) => {
                      
                      // Match details from API, or client fallback
                    const hasDetails = cand.match_details !== undefined;
                    const candPercent = hasDetails ? cand.match_details.percentage : 0;
                    const candMatched = hasDetails ? cand.match_details.matched : [];
                    const candMissing = hasDetails ? cand.match_details.missing : [];

                    return (
                      <div key={index} className="p-4 rounded-xl border border-gray-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-sm text-gray-900 dark:text-white">{cand.name}</h4>
                            <p className="text-xs text-slate-400">{cand.email}</p>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Fit score</span>
                            <span className={`text-sm font-black ${
                              candPercent >= 75 ? 'text-emerald-500' : candPercent >= 40 ? 'text-amber-500' : 'text-slate-400'
                            }`}>{candPercent}% Match</span>
                          </div>
                        </div>

                        {/* Candidate Skills status */}
                        <div className="text-xs space-y-1.5 border-t border-gray-150 dark:border-slate-850 pt-2">
                          <div>
                            <span className="text-[9px] uppercase font-bold text-slate-400">Possessed matching: </span>
                            <span className="text-slate-700 dark:text-slate-350">{candMatched.join(', ') || 'None'}</span>
                          </div>
                          {candMissing.length > 0 && (
                            <div>
                              <span className="text-[9px] uppercase font-bold text-amber-500">Missing gaps: </span>
                              <span className="text-amber-600 dark:text-amber-400 font-semibold">{candMissing.join(', ')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }) )}
                </div>
              </div>

            </div>

          </div>
        )}

      </main>

      <Footer />

      {/* Applied Cover Letter Modal */}
      <Modal
        isOpen={showLetterModal}
        onClose={() => setShowLetterModal(false)}
        title="Apply with AI Cover Letter"
      >
        {letterJob && (
          <div className="space-y-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Our AI automatically generated this cover letter based on your current skill sets and <span className="font-bold text-slate-800 dark:text-slate-200">{letterJob.title}</span> requirements.
            </p>
            {isGeneratingLetter ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-4">
                <Loader />
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 animate-pulse">Generating your personalized cover letter...</p>
              </div>
            ) : (
              <textarea
                rows="8"
                value={generatedLetter}
                onChange={(e) => setGeneratedLetter(e.target.value)}
                className="w-full p-3 border border-gray-300 dark:border-slate-700 bg-transparent rounded-lg text-xs font-mono text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setShowLetterModal(false)}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={() => {
                  setShowLetterModal(false);
                  setToast({ message: `Successfully applied to ${letterJob.company}!`, type: 'success' });
                }}
              >
                Send Application
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Employer: Edit Job Modal */}
      <Modal
        isOpen={!!editingJob}
        onClose={() => setEditingJob(null)}
        title="Edit Job Posting"
      >
        {editingJob && (
          <form onSubmit={handleUpdateJob} className="space-y-4">
            <Input 
              label="Job Title" 
              value={editingJob.title}
              onChange={(e) => setEditingJob({...editingJob, title: e.target.value})}
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Salary Range" 
                value={editingJob.salary}
                onChange={(e) => setEditingJob({...editingJob, salary: e.target.value})}
                required
              />
              <Input 
                label="Location" 
                value={editingJob.location}
                onChange={(e) => setEditingJob({...editingJob, location: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 px-1">Required Skills (Comma separated)</label>
              <input 
                type="text"
                value={typeof editingJob.skills === 'string' ? editingJob.skills : editingJob.skills.join(', ')}
                onChange={(e) => setEditingJob({...editingJob, skills: e.target.value})}
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 px-1">Brief Job Description</label>
              <textarea 
                rows="3"
                value={editingJob.description}
                onChange={(e) => setEditingJob({...editingJob, description: e.target.value})}
                className="w-full px-4 py-2 bg-white dark:bg-slate-900 border border-gray-300 dark:border-slate-700 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              ></textarea>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              <Button type="button" variant="secondary" onClick={() => setEditingJob(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Global Toast component */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type}
          duration={toast.duration}
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}