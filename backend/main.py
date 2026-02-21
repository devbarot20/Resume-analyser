from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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
class JobDescription:
    def __init__(self, id: str, title: str, company: str, description: str, requirements: List[str], skills: List[str], experience_level: Optional[str] = None):
        self.id = id
        self.title = title
        self.company = company
        self.description = description
        self.requirements = requirements
        self.skills = skills
        self.experience_level = experience_level

class AnalysisResult:
    def __init__(self, id: str, timestamp: datetime, overall_score: float, skill_matches: List[str], missing_skills: List[str], recommendations: List[str]):
        self.id = id
        self.timestamp = timestamp
        self.overall_score = overall_score
        self.skill_matches = skill_matches
        self.missing_skills = missing_skills
        self.recommendations = recommendations

# In-memory storage (replace with database in production)
jobs_db = [
    {
        "id": "1",
        "title": "Senior Software Engineer",
        "company": "Tech Corp",
        "description": "We are looking for a Senior Software Engineer with experience in modern web technologies...",
        "requirements": ["5+ years of experience", "Bachelor's degree in Computer Science"],
        "skills": ["Python", "JavaScript", "React", "AWS", "Docker"],
        "experience_level": "Senior"
    },
    {
        "id": "2", 
        "title": "Data Scientist",
        "company": "AI Analytics",
        "description": "Join our data science team to build cutting-edge machine learning models...",
        "requirements": ["3+ years of experience", "Master's degree in relevant field"],
        "skills": ["Python", "Machine Learning", "TensorFlow", "SQL", "Statistics"],
        "experience_level": "Mid-level"
    },
    {
        "id": "3",
        "title": "Frontend Developer",
        "company": "Web Solutions",
        "description": "Looking for a creative frontend developer to build amazing user interfaces...",
        "requirements": ["2+ years of experience", "Strong portfolio"],
        "skills": ["JavaScript", "React", "Vue", "CSS", "HTML"],
        "experience_level": "Mid-level"
    }
]

def extract_text_from_pdf(file_content: bytes) -> str:
    """Extract text from PDF file"""
    try:
        pdf_file = io.BytesIO(file_content)
        pdf_reader = PyPDF2.PdfReader(pdf_file)
        
        text_content = ""
        for page_num in range(len(pdf_reader.pages)):
            page = pdf_reader.pages[page_num]
            text_content += page.extract_text() + "\n"
        
        return text_content
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to extract text from PDF: {str(e)}")

def extract_skills_simple(text: str) -> List[str]:
    """Simple skill extraction using keyword matching"""
    # Common tech skills
    tech_skills = [
        "python", "java", "javascript", "react", "node.js", "angular", "vue",
        "django", "flask", "fastapi", "spring", ".net", "php", "ruby",
        "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible",
        "machine learning", "deep learning", "ai", "data science", "nlp",
        "git", "github", "gitlab", "jira", "confluence", "slack",
        "html", "css", "typescript", "webpack", "babel", "eslint"
    ]
    
    found_skills = []
    text_lower = text.lower()
    
    for skill in tech_skills:
        if skill in text_lower:
            found_skills.append(skill)
    
    return found_skills

def calculate_simple_score(resume_skills: List[str], job_skills: List[str]) -> float:
    """Calculate simple skill matching score"""
    if not job_skills:
        return 50.0  # Default score if no job skills specified
    
    resume_skills_lower = [skill.lower() for skill in resume_skills]
    job_skills_lower = [skill.lower() for skill in job_skills]
    
    matched_skills = set(resume_skills_lower) & set(job_skills_lower)
    score = (len(matched_skills) / len(job_skills_lower)) * 100
    
    return round(score, 2)

def generate_recommendations(resume_skills: List[str], job_skills: List[str]) -> List[str]:
    """Generate simple recommendations"""
    recommendations = []
    
    resume_skills_lower = [skill.lower() for skill in resume_skills]
    job_skills_lower = [skill.lower() for skill in job_skills]
    
    missing_skills = set(job_skills_lower) - set(resume_skills_lower)
    
    if missing_skills:
        recommendations.append(f"Consider learning: {', '.join(list(missing_skills)[:3])}")
    
    if len(resume_skills) < 5:
        recommendations.append("Add more specific technical skills to your resume")
    
    if not recommendations:
        recommendations.append("Your skills align well with the job requirements")
    
    return recommendations

@app.get("/api/v1/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "timestamp": datetime.now()}

@app.get("/api/v1/jobs")
async def get_jobs():
    """Get all available job listings"""
    return {"jobs": jobs_db}

@app.get("/api/v1/jobs/{job_id}")
async def get_job(job_id: str):
    """Get specific job by ID"""
    job = next((job for job in jobs_db if job["id"] == job_id), None)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@app.post("/api/v1/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    job_id: Optional[str] = None,
    analysis_type: Optional[str] = "general"
):
    """
    Analyze uploaded resume (simplified version without AI)
    """
    try:
        # Validate file
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        if not file.filename.endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
        # Read file content
        file_content = await file.read()
        if len(file_content) > 10 * 1024 * 1024:  # 10MB limit
            raise HTTPException(status_code=400, detail="File too large (max 10MB)")
        
        # Extract text from PDF
        resume_text = extract_text_from_pdf(file_content)
        
        # Extract skills
        resume_skills = extract_skills_simple(resume_text)
        
        # Get job details if specified
        job_skills = []
        if job_id:
            job = next((job for job in jobs_db if job["id"] == job_id), None)
            if not job:
                raise HTTPException(status_code=404, detail="Job not found")
            job_skills = job["skills"]
        else:
            # Use all job skills for general analysis
            for job in jobs_db:
                job_skills.extend(job["skills"])
        
        # Calculate score
        score = calculate_simple_score(resume_skills, job_skills)
        
        # Generate recommendations
        recommendations = generate_recommendations(resume_skills, job_skills)
        
        # Find missing skills
        resume_skills_lower = [skill.lower() for skill in resume_skills]
        job_skills_lower = [skill.lower() for skill in job_skills]
        missing_skills = list(set(job_skills_lower) - set(resume_skills_lower))
        
        # Create analysis result
        analysis_result = {
            "id": f"analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}",
            "timestamp": datetime.now().isoformat(),
            "overall_score": score,
            "skill_matches": resume_skills,
            "missing_skills": missing_skills,
            "recommendations": recommendations,
            "analysis_type": analysis_type
        }
        
        return analysis_result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/api/v1/match-jobs")
async def match_resume_with_jobs(file: UploadFile = File(...)):
    """
    Match uploaded resume with all available jobs
    """
    try:
        # Extract text and skills
        file_content = await file.read()
        resume_text = extract_text_from_pdf(file_content)
        resume_skills = extract_skills_simple(resume_text)
        
        # Match with each job
        job_matches = []
        
        for job in jobs_db:
            job_skills = job["skills"]
            score = calculate_simple_score(resume_skills, job_skills)
            
            # Calculate skill match percentage
            resume_skills_lower = [skill.lower() for skill in resume_skills]
            job_skills_lower = [skill.lower() for skill in job_skills]
            matched_skills = set(resume_skills_lower) & set(job_skills_lower)
            skill_match_percentage = (len(matched_skills) / len(job_skills_lower)) * 100 if job_skills_lower else 0
            
            # Generate fit summary
            if score >= 80:
                fit_summary = f"Excellent match! Strong alignment with {len(matched_skills)} key skills."
            elif score >= 60:
                fit_summary = f"Good match with {len(matched_skills)} relevant skills. Consider highlighting more experience."
            elif score >= 40:
                fit_summary = f"Moderate match. Some skills align but could be strengthened."
            else:
                fit_summary = f"Limited match. Significant skills and experience gaps identified."
            
            job_matches.append({
                "job_id": job["id"],
                "job_title": job["title"],
                "company": job["company"],
                "score": round(score, 2),
                "skill_match_percentage": round(skill_match_percentage, 2),
                "semantic_similarity": round(score, 2),  # Using same score for simplicity
                "matched_skills": list(matched_skills),
                "fit_summary": fit_summary
            })
        
        # Sort by score (descending)
        job_matches.sort(key=lambda x: x["score"], reverse=True)
        
        return {"matches": job_matches}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Job matching failed: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
