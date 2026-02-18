# FitScore: Context-Aware Resume Analysis and Job Matching System

A modern web application that analyzes resumes and matches them with job descriptions using AI-powered scoring algorithms.

## Features

- **Resume Analysis**: Upload and analyze PDF resumes for skill extraction and experience matching
- **Job Matching**: Compare resumes against job descriptions with detailed fit scoring
- **Skill Assessment**: Identify matched and missing skills with recommendations
- **Modern UI**: Built with React, Tailwind CSS, and Lucide icons

## Tech Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- Lucide React Icons

### Backend
- FastAPI
- Python
- PyPDF2 for resume parsing
- Pydantic for data validation

## Project Structure

```
fitscore/
├── backend/
│   ├── main.py          # FastAPI application
│   └── requirements.txt # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx      # Main React component
│   │   ├── main.jsx     # React entry point
│   │   └── index.css    # Global styles
│   ├── package.json     # Node.js dependencies
│   └── vite.config.js   # Vite configuration
└── README.md           # This file
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- Python (v3.8 or higher)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fitscore
   ```

2. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   python main.py
   ```
   The API will be available at `http://localhost:8000`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

## API Endpoints

- `GET /api/jobs` - Get available job listings
- `POST /api/analyze` - Analyze uploaded resume
- `POST /api/match` - Match resume against jobs

## Usage

1. Upload a PDF resume
2. View the analysis results with skill matching
3. Browse available job positions
4. See compatibility scores and recommendations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.
