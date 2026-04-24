# 🚀 AI Resume Architect & Mock Interviewer

A high-performance, full-stack application that leverages **Google Gemini AI** to bridge the gap between job applications and successful interviews. This tool allows users to generate 90+ ATS-score resumes and practice technical interviews with real-time AI feedback.

---

## 🌟 Key Features

### 1. **AI Resume Builder**
* **ATS Optimization:** Generates resumes specifically designed to pass through Applicant Tracking Systems.
* **Professional Polishing:** Uses AI to rewrite raw work experience into high-impact, action-oriented bullet points.
* **PDF Generation:** Instant download of clean, professional PDF templates.

### 2. **AI Mock Interviewer**
* **Context-Aware Questions:** Parses your uploaded PDF and generates technical questions based on your specific skills.
* **Real-time Interaction:** One-question-at-a-time interface with progress tracking.
* **Speech-to-Text:** Support for voice-based answers using the Web Speech API.

### 3. **AI Evaluation Report**
* **Scoring System:** Get a score from 1-10 for each answer.
* **Feedback Loops:** Detailed AI feedback on how to improve your answers.
* **Overall Verdict:** A final summary of your interview performance.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js (Vite), Framer Motion, Axios, React Hot Toast |
| **Backend** | Node.js, Express.js |
| **AI Engine** | Google Gemini 1.5 Flash / 2.0 Flash |
| **Database** | Supabase (PostgreSQL) |
| **Cloud Storage** | Supabase Storage (for PDF Hosting) |
| **PDF Parsing** | pdf-parse |

---

## ⚙️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Gopibannu/ai_resume.git
cd ai_resume
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` folder:
```env
PORT=5000
GEMINI_API_KEY=your_google_ai_key
SUPABASE_URL=your_project_url
SUPABASE_KEY=your_anon_key
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

---

## 🚀 Running the Project

1.  **Start Backend:**
    ```bash
    cd backend
    node server.js
    ```
2.  **Start Frontend:**
    ```bash
    cd frontend
    npm run dev
    ```

---

## 📂 Project Structure

```text
/
├── backend/
│   ├── server.js         # API Endpoints (Upload, Generate, Evaluate)
│   ├── db.js             # Supabase Configuration
│   └── .env              # Private Environment Variables
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ResumeUpload.jsx # Main Interview & Upload Logic
│   │   │   ├── ResumeForm.jsx   # Manual ATS Resume Builder
│   │   │   └── ResumeList.jsx   # History and Deletion
│   │   └── App.jsx       # Routing and Layout
└── .gitignore            # Crucial: Prevents node_modules from being tracked
```

---



## 🤝 Contributing
Feel free to fork this project and submit pull requests for any features or bug fixes.

---

### 💡 Note on `.gitignore`
Make sure to never push your `node_modules` or `.env` file. This repository is optimized for fast cloning and deployment. Simply run `npm install` after cloning to get started!
