from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import PyPDF2
import io
import re
from datetime import datetime
import uvicorn

app = FastAPI(title="FitScore API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class JobDescription(BaseModel):
    title: str
    company: str
    description: str
    requirements: List[str]
    skills: List[str]
    experience: Optional[str] = None

class AnalysisResult(BaseModel):
    score: float
    matched_skills: List[str]
    missing_skills: List[str]
    recommendations: List[str]
    experience_match: bool
    keyword_density: dict
    sections_found: dict

class JobMatch(BaseModel):
    job_id: str
    job_title: str
    company: str
    score: float
    matched_skills: List[str]
    fit_summary: str

# In-memory storage (replace with database in production)
jobs_db = [
    {
        "id": "1",
        "title": "Senior Full Stack Developer",
        "company": "TechCorp Inc.",
        "description": "We are looking for an experienced full stack developer...",
        "requirements": ["5+ years experience", "React", "Node.js", "Python", "AWS"],
        "skills": ["React", "Node.js", "Python", "FastAPI", "AWS", "Docker", "MongoDB"],
        "experience": "5+ years"
    },
    {
        "id": "2",
        "title": "Frontend Developer",
        "company": "StartupXYZ",
        "description": "Join our team as a frontend developer...",
        "requirements": ["3+ years experience", "React", "TypeScript", "CSS"],
        "skills": ["React", "TypeScript", "JavaScript", "CSS", "Tailwind", "Next.js"],
        "experience": "3+ years"
    },
    {
        "id": "3",
        "title": "Data Scientist",
        "company": "DataAnalytics Co.",
        "description": "Seeking a data scientist with ML expertise...",
        "requirements": ["Machine Learning", "Python", "TensorFlow", "Statistics"],
        "skills": ["Python", "TensorFlow", "PyTorch", "Pandas", "NumPy", "SQL", "Scikit-learn"],
        "experience": "2+ years"
    },
    {
        "id": "4",
        "title": "DevOps Engineer",
        "company": "CloudTech Solutions",
        "description": "Looking for a DevOps engineer to manage our infrastructure...",
        "requirements": ["Kubernetes", "Docker", "CI/CD", "AWS or Azure"],
        "skills": ["Kubernetes", "Docker", "Jenkins", "AWS", "Terraform", "Linux", "Python"],
        "experience": "4+ years"
    }
]

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_file = io.BytesIO(file_content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text()
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")

def analyze_resume(resume_text: str, job: dict) -> dict:
    """Analyze resume against job requirements"""
    resume_lower = resume_text.lower()
    
    # Extract skills from resume
    matched_skills = []
    missing_skills = []
    
    for skill in job["skills"]:
        if skill.lower() in resume_lower:
            matched_skills.append(skill)
        else:
            missing_skills.append(skill)
    
    # Calculate base score
    skills_score = (len(matched_skills) / len(job["skills"])) * 100 if job["skills"] else 0
    
    # Check for common resume sections
    sections_found = {
        "experience": bool(re.search(r'(experience|work history|employment)', resume_lower)),
        "education": bool(re.search(r'(education|degree|university|college)', resume_lower)),
        "skills": bool(re.search(r'(skills|technologies|technical skills)', resume_lower)),
        "projects": bool(re.search(r'(projects|portfolio)', resume_lower))
    }
    
    # Calculate keyword density
    keywords = job["requirements"] + job["skills"]
    keyword_density = {}
    for keyword in keywords:
        count = len(re.findall(r'\b' + re.escape(keyword.lower()) + r'\b', resume_lower))
        if count > 0:
            keyword_density[keyword] = count
    
    # Experience matching (simple heuristic)
    experience_match = True
    if job.get("experience"):
        years_match = re.search(r'(\d+)\+?\s*years?', job["experience"])
        if years_match:
            required_years = int(years_match.group(1))
            # Look for years in resume
            resume_years = re.findall(r'(\d+)\+?\s*years?', resume_lower)
            if resume_years:
                max_years = max([int(re.search(r'(\d+)', y).group(1)) for y in resume_years])
                experience_match = max_years >= required_years
            else:
                experience_match = False
    
    # Adjust score based on various factors
    final_score = skills_score
    if sections_found["experience"]:
        final_score += 5
    if sections_found["education"]:
        final_score += 5
    if experience_match:
        final_score += 10
    
    # Cap at 100
    final_score = min(final_score, 100)
    
    # Generate recommendations
    recommendations = []
    if missing_skills:
        recommendations.append(f"Consider adding these skills to strengthen your profile: {', '.join(missing_skills[:3])}")
    if not sections_found["projects"]:
        recommendations.append("Add a projects section to showcase your practical experience")
    if len(keyword_density) < len(keywords) * 0.5:
        recommendations.append("Include more relevant keywords from the job description in your resume")
    if not experience_match:
        recommendations.append("Highlight your relevant experience more prominently")
    
    return {
        "score": round(final_score, 2),
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "recommendations": recommendations,
        "experience_match": experience_match,
        "keyword_density": keyword_density,
        "sections_found": sections_found
    }

@app.get("/")
def read_root():
    return {"message": "FitScore API is running", "version": "1.0.0"}

@app.post("/api/analyze", response_model=AnalysisResult)
async def analyze_resume_endpoint(
    file: UploadFile = File(...),
    job_id: Optional[str] = None
):
    """Analyze resume against a specific job or general analysis"""
    
    # Read file
    content = await file.read()
    
    # Extract text based on file type
    if file.filename.endswith('.pdf'):
        resume_text = extract_text_from_pdf(content)
    elif file.filename.endswith('.txt'):
        resume_text = content.decode('utf-8')
    else:
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported")
    
    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")
    
    # Get job or use default analysis
    if job_id:
        job = next((j for j in jobs_db if j["id"] == job_id), None)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
    else:
        # Use first job as default for general analysis
        job = jobs_db[0]
    
    # Analyze
    result = analyze_resume(resume_text, job)
    
    return AnalysisResult(**result)

@app.post("/api/match-jobs")
async def match_jobs_endpoint(file: UploadFile = File(...)):
    """Match resume against all available jobs"""
    
    # Read file
    content = await file.read()
    
    # Extract text
    if file.filename.endswith('.pdf'):
        resume_text = extract_text_from_pdf(content)
    elif file.filename.endswith('.txt'):
        resume_text = content.decode('utf-8')
    else:
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported")
    
    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from file")
    
    # Analyze against all jobs
    matches = []
    for job in jobs_db:
        analysis = analyze_resume(resume_text, job)
        
        # Generate fit summary
        if analysis["score"] >= 80:
            fit_summary = "Excellent match! You meet most requirements."
        elif analysis["score"] >= 60:
            fit_summary = "Good match. Consider strengthening a few areas."
        elif analysis["score"] >= 40:
            fit_summary = "Moderate match. Some skill gaps to address."
        else:
            fit_summary = "Limited match. Significant skill development needed."
        
        matches.append({
            "job_id": job["id"],
            "job_title": job["title"],
            "company": job["company"],
            "score": analysis["score"],
            "matched_skills": analysis["matched_skills"],
            "fit_summary": fit_summary
        })
    
    # Sort by score
    matches.sort(key=lambda x: x["score"], reverse=True)
    
    return {"matches": matches, "total": len(matches)}

@app.get("/api/jobs")
def get_jobs():
    """Get all available jobs"""
    return {"jobs": jobs_db, "total": len(jobs_db)}

@app.get("/api/jobs/{job_id}")
def get_job(job_id: str):
    """Get specific job details"""
    job = next((j for j in jobs_db if j["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@app.post("/api/jobs")
def create_job(job: JobDescription):
    """Create a new job posting"""
    new_job = {
        "id": str(len(jobs_db) + 1),
        "title": job.title,
        "company": job.company,
        "description": job.description,
        "requirements": job.requirements,
        "skills": job.skills,
        "experience": job.experience
    }
    jobs_db.append(new_job)
    return {"message": "Job created successfully", "job": new_job}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)