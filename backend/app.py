import os
import bcrypt
import jwt
import datetime
from functools import wraps
import requests
import google.generativeai as genai
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from models import db, Job, Candidate, User
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

# Load environment configurations
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable Cross-Origin Resource Sharing for frontend

# Database configuration: fallback to local SQLite database if DATABASE_URL is not set
database_url = os.getenv('DATABASE_URL', 'sqlite:///msme_jobs.db')
if database_url.startswith("postgres://"):
    # Fix for legacy postgres scheme (SQLAlchemy requires postgresql://)
    database_url = database_url.replace("postgres://", "postgresql://", 1)

app.config['SQLALCHEMY_DATABASE_URI'] = database_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET'] = os.getenv('JWT_SECRET', 'super-secret-jwt-key')

# Configure Google Gemini AI
genai.configure(api_key=os.getenv('GEMINI_API_KEY'))

limiter = Limiter(
    get_remote_address,
    app=app,
    default_limits=["200 per day", "50 per hour"]
)

db.init_app(app)

# Helper function to seed initial data if database is empty
def seed_data():
    if Job.query.first() is None:
        default_jobs = [
            Job(
                title='React Frontend Developer',
                company='Spark Digital Solutions',
                salary='$3,500 - $4,800 / mo',
                location='New Delhi, India',
                skills=['HTML', 'CSS', 'React', 'Git', 'Tailwind'],
                description='Responsible for translating design wires to code. Must be proficient in React Hooks and Git workflows.'
            ),
            Job(
                title='Full Stack Engineer',
                company='EcoPack Manufacturing',
                salary='$4,500 - $6,000 / mo',
                location='Mumbai, India',
                skills=['React', 'Node.js', 'SQL', 'Git', 'Docker'],
                description='Develop REST APIs and link backends with interactive web pages. MSME packaging automation team.'
            ),
            Job(
                title='Digital Marketing Lead',
                company='Heritage Handicrafts',
                salary='$2,000 - $2,800 / mo',
                location='Jaipur, India',
                skills=['SEO', 'Copywriting', 'Excel', 'AdWords'],
                description='Scale our digital e-commerce storefront. Design ads, track inventory metrics in Excel sheets.'
            )
        ]
        db.session.bulk_save_objects(default_jobs)
        db.session.commit()
        print("Database seeded with default jobs!")

    if Candidate.query.first() is None:
        default_candidates = [
            Candidate(name='Amit Sharma', email='amit@gmail.com', skills=['HTML', 'CSS', 'React', 'Git', 'Tailwind']),
            Candidate(name='Priya Verma', email='priya@gmail.com', skills=['SEO', 'Copywriting', 'Excel', 'HTML']),
            Candidate(name='Rohan Sen', email='rohan@gmail.com', skills=['SQL', 'Git', 'Docker', 'Python']),
            Candidate(name='Ishita Chauhan', email='ishita@gmail.com', skills=['HTML', 'CSS', 'React', 'Git', 'SQL', 'Node.js'])
        ]
        db.session.bulk_save_objects(default_candidates)
        db.session.commit()
        print("Database seeded with default candidates!")

# Initialize database tables on startup
with app.app_context():
    db.create_all()
    seed_data()

# ----------------- ERROR HANDLERS -----------------

@app.errorhandler(400)
def bad_request(error):
    return jsonify({'error': 'Bad Request', 'message': str(error.description)}), 400

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not Found', 'message': 'The requested resource could not be found.'}), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({'error': 'Method Not Allowed', 'message': 'The method is not allowed for this resource.'}), 405

@app.errorhandler(500)
def internal_server_error(error):
    return jsonify({'error': 'Internal Server Error', 'message': 'An unexpected error occurred on the server.'}), 500

# ----------------- JWT MIDDLEWARE -----------------
def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Unauthorized', 'message': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        try:
            payload = jwt.decode(token, app.config['JWT_SECRET'], algorithms=['HS256'])
            request.user_id = payload['user_id']
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Unauthorized', 'message': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Unauthorized', 'message': 'Invalid token'}), 401
            
        return f(*args, **kwargs)
    return decorated

# ----------------- AUTH ENDPOINTS -----------------

@app.route('/api/auth/register', methods=['POST'])
@limiter.limit("5 per 15 minute")
def register():
    data = request.get_json() or {}
    if 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Validation Error', 'message': 'Email and password required'}), 400
        
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Conflict', 'message': 'Email already registered'}), 400
        
    hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
    new_user = User(email=data['email'], password_hash=hashed.decode('utf-8'))
    db.session.add(new_user)
    db.session.commit()
    
    return jsonify({'message': 'User registered successfully'}), 201

@app.route('/api/auth/login', methods=['POST'])
@limiter.limit("5 per 15 minute")
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(email=data.get('email')).first()
    
    if not user or not user.password_hash:
        return jsonify({'error': 'Unauthorized', 'message': 'Invalid credentials'}), 401
        
    if bcrypt.checkpw(data.get('password', '').encode('utf-8'), user.password_hash.encode('utf-8')):
        token = jwt.encode({
            'user_id': user.id,
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
        }, app.config['JWT_SECRET'], algorithm='HS256')
        return jsonify({'token': token, 'user': user.to_dict()}), 200
        
    return jsonify({'error': 'Unauthorized', 'message': 'Invalid credentials'}), 401

@app.route('/api/auth/google', methods=['GET'])
def google_auth():
    # Simulated OAuth for demo if no real credentials provided
    return jsonify({'redirect_url': 'http://localhost:5173/login?oauth_mock=true'}), 200

@app.route('/api/auth/google/callback', methods=['POST'])
def google_callback():
    data = request.get_json() or {}
    email = data.get('email')
    google_id = data.get('google_id', 'mock-google-id')
    
    if not email:
        return jsonify({'error': 'Validation Error', 'message': 'Email required for OAuth'}), 400
        
    user = User.query.filter_by(email=email).first()
    if not user:
        user = User(email=email, google_id=google_id)
        db.session.add(user)
        db.session.commit()
        
    token = jwt.encode({
        'user_id': user.id,
        'exp': datetime.datetime.utcnow() + datetime.timedelta(days=7)
    }, app.config['JWT_SECRET'], algorithm='HS256')
    
    return jsonify({'token': token, 'user': user.to_dict()}), 200

# ----------------- AI ENDPOINTS -----------------

@app.route('/api/ai/cover-letter', methods=['POST'])
@require_auth
def generate_cover_letter():
    data = request.get_json() or {}
    job_title = data.get('job_title', 'Software Engineer')
    job_company = data.get('job_company', 'Tech Company')
    job_description = data.get('job_description', '')
    candidate_skills = data.get('candidate_skills', [])
    
    prompt = f"""
    You are an expert career coach and professional copywriter. 
    Write a compelling, concise cover letter for a candidate applying to the {job_title} position at {job_company}.
    
    Candidate's Skills: {', '.join(candidate_skills)}
    Job Description: {job_description}
    
    The cover letter should be professional, enthusiastic, and directly connect the candidate's skills to the job description. 
    Keep it under 300 words. Do not include placeholder names or addresses at the top, just start with "Dear Hiring Manager,".
    """
    
    try:
        # Check if the API key is actually set
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key or api_key.strip() == "":
            # Fallback mock response if the user hasn't provided an API key
            mock_letter = f"Dear Hiring Manager,\n\nI am writing to express my strong interest in the {job_title} position at {job_company}.\n\nAs a skilled professional, I am proficient in key requirements for this role including: {', '.join(candidate_skills)}. I am actively taking courses to bridge any gaps and bring high value to your workflows.\n\nI look forward to discussing how my skills match your requirements.\n\nSincerely,\nCandidate\n\n(Note: This is a simulated response because no GEMINI_API_KEY was found in the backend .env file.)"
            return jsonify({'generated_letter': mock_letter}), 200

        model = genai.GenerativeModel('gemini-1.5-flash')
        response = model.generate_content(prompt)
        return jsonify({'generated_letter': response.text}), 200
    except Exception as e:
        error_str = str(e)
        if "API_KEY_INVALID" in error_str or "API key not valid" in error_str or "not configured" in error_str or "No API_KEY" in error_str:
            return jsonify({'error': 'AI Service Error', 'message': 'Invalid or missing Gemini API key in backend.'}), 500
        return jsonify({'error': 'AI Service Error', 'message': f'Failed to generate cover letter. {error_str}'}), 500

# ----------------- REST ENDPOINTS -----------------

# 1. GET /api/jobs - List all jobs (supports search by title, company or required skills)
@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    search_query = request.args.get('search', '').strip()
    
    if search_query:
        # Simple case-insensitive search filter
        jobs = Job.query.filter(
            Job.title.ilike(f"%{search_query}%") | 
            Job.company.ilike(f"%{search_query}%") |
            Job.description.ilike(f"%{search_query}%")
        ).all()
    else:
        jobs = Job.query.all()
        
    return jsonify([job.to_dict() for job in jobs]), 200

# 2. GET /api/jobs/<id> - Retrieve details of a single job
@app.route('/api/jobs/<int:job_id>', methods=['GET'])
def get_job(job_id):
    job = Job.query.get_or_404(job_id)
    return jsonify(job.to_dict()), 200

# 3. POST /api/jobs - Create a new job posting
@app.route('/api/jobs', methods=['POST'])
@require_auth
def create_job():
    data = request.get_json() or {}
    required_fields = ['title', 'company', 'salary', 'skills']
    
    # Validation
    for field in required_fields:
        if field not in data or not data[field]:
            return jsonify({'error': 'Validation Error', 'message': f"'{field}' is a required field."}), 400
            
    if not isinstance(data['skills'], list):
        return jsonify({'error': 'Validation Error', 'message': "'skills' must be a list of strings."}), 400

    new_job = Job(
        title=data['title'],
        company=data['company'],
        salary=data['salary'],
        location=data.get('location', 'Remote'),
        skills=data['skills'],
        description=data.get('description', '')
    )
    
    db.session.add(new_job)
    db.session.commit()
    
    return jsonify(new_job.to_dict()), 201

# 3.5 PUT /api/jobs/<id> - Update a job posting
@app.route('/api/jobs/<int:job_id>', methods=['PUT'])
@require_auth
def update_job(job_id):
    job = db.session.get(Job, job_id)
    if not job:
        return jsonify({'error': 'Not Found', 'message': f'Job with ID {job_id} not found.'}), 404
        
    data = request.get_json() or {}
    
    # Optional validation: Only update fields provided
    if 'title' in data:
        job.title = data['title']
    if 'company' in data:
        job.company = data['company']
    if 'salary' in data:
        job.salary = data['salary']
    if 'location' in data:
        job.location = data['location']
    if 'skills' in data:
        if not isinstance(data['skills'], list):
            return jsonify({'error': 'Validation Error', 'message': "'skills' must be a list of strings."}), 400
        job.skills = data['skills']
    if 'description' in data:
        job.description = data['description']
        
    db.session.commit()
    return jsonify(job.to_dict()), 200

# 5. DELETE /api/jobs/<id> - Delete a job posting
@app.route('/api/jobs/<int:job_id>', methods=['DELETE'])
@require_auth
def delete_job(job_id):
    job = Job.query.get_or_404(job_id)
    db.session.delete(job)
    db.session.commit()
    return '', 204

# 6. GET /api/candidates - List all candidates with optional job_id matching stats
@app.route('/api/candidates', methods=['GET'])
def get_candidates():
    candidates = Candidate.query.all()
    job_id_param = request.args.get('job_id')
    
    candidate_list = []
    
    if job_id_param:
        try:
            job_id = int(job_id_param)
            job = Job.query.get(job_id)
        except ValueError:
            job = None
            
        if job:
            job_skills = set(job.skills)
            for cand in candidates:
                cand_dict = cand.to_dict()
                cand_skills = set(cand.skills)
                matched = list(job_skills.intersection(cand_skills))
                missing = list(job_skills.difference(cand_skills))
                
                # Calculate compatibility score percentage
                match_percentage = 0
                if len(job_skills) > 0:
                    match_percentage = Math_round_or_int = int(round((len(matched) / len(job_skills)) * 100))
                
                cand_dict['match_details'] = {
                    'percentage': match_percentage,
                    'matched': matched,
                    'missing': missing
                }
                candidate_list.append(cand_dict)
            
            # Sort candidates by compatibility score descending
            candidate_list.sort(key=lambda x: x['match_details']['percentage'], reverse=True)
            return jsonify(candidate_list), 200

    # Return standard list if no job_id specified
    return jsonify([cand.to_dict() for cand in candidates]), 200

# 7. POST /api/candidates - Upsert candidate profile/skills (adds or updates by email)
@app.route('/api/candidates', methods=['POST'])
@require_auth
def upsert_candidate():
    data = request.get_json() or {}
    
    if 'email' not in data or not data['email']:
        return jsonify({'error': 'Validation Error', 'message': "'email' is a required field."}), 400
        
    if 'skills' not in data or not isinstance(data['skills'], list):
        return jsonify({'error': 'Validation Error', 'message': "'skills' must be a list of strings."}), 400

    candidate = Candidate.query.filter_by(email=data['email']).first()
    
    if candidate:
        # Update existing candidate
        if 'name' in data and data['name']:
            candidate.name = data['name']
        candidate.skills = data['skills']
        db.session.commit()
        status_code = 200
    else:
        # Create new candidate
        if 'name' not in data or not data['name']:
            return jsonify({'error': 'Validation Error', 'message': "'name' is a required field for new profiles."}), 400
            
        candidate = Candidate(
            name=data['name'],
            email=data['email'],
            skills=data['skills']
        )
        db.session.add(candidate)
        db.session.commit()
        status_code = 201
        
    return jsonify(candidate.to_dict()), status_code

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)
