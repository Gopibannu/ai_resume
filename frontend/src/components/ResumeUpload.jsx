import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const ResumeUpload = () => {
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  
  // Navigation States
  const [mode, setMode] = useState("upload"); // upload, choice, interview, ats, report
  
  // Interview States
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [allAnswers, setAllAnswers] = useState({});
  const [report, setReport] = useState(null);

  // ATS States
  const [atsReport, setAtsReport] = useState(null);

  const handleFileChange = (e) => {
    setResumeFile(e.target.files[0]);
  };

  // 1. Initial Upload & Text Extraction
  const handleUpload = async () => {
    if (!resumeFile) {
      toast.error("Please select a PDF file first!");
      return;
    }

    const formData = new FormData();
    formData.append("resumeFile", resumeFile);
    const toastId = toast.loading("Processing your resume...");

    try {
      setLoading(true);
      const response = await axios.post("http://localhost:5000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      setExtractedText(response.data.parsedText);
      setMode("choice"); // Move to choice screen
      toast.success("Resume Analyzed! Choose your path.", { id: toastId });
    } catch (error) {
      toast.error("Upload failed.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // 2. Start Mock Interview Logic
  const startInterview = async () => {
    const toastId = toast.loading("AI is preparing questions...");
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/generate-questions", {
        resumeText: extractedText
      });
      setQuestions(response.data.questions);
      setMode("interview");
      toast.success("Good luck! Interview started.", { id: toastId });
    } catch (error) {
      toast.error("Failed to generate questions.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  // 3. Check ATS Score Logic
  const checkAtsScore = async () => {
    const toastId = toast.loading("AI is scanning for ATS compatibility...");
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/ats-score", {
        resumeText: extractedText
      });
      setAtsReport(response.data);
      setMode("ats");
      toast.success("ATS Scan Complete!", { id: toastId });
    } catch (error) {
      toast.error("ATS Scan failed.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const handleNext = async () => {
    const updatedAnswers = { ...allAnswers, [currentIndex]: userAnswer };
    setAllAnswers(updatedAnswers);
    setUserAnswer(""); 

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      const toastId = toast.loading("AI is evaluating your performance...");
      setLoading(true);
      try {
        const interviewData = questions.map((q, idx) => ({
          question: q.question,
          answer: updatedAnswers[idx] || "No answer provided",
          concept: q.concept
        }));

        const response = await axios.post("http://localhost:5000/api/evaluate-interview", {
          interviewData,
          resumeText: extractedText
        });

        setReport(response.data);
        setMode("report");
        toast.success("Final Report Ready!", { id: toastId });
      } catch (error) {
        toast.error("Evaluation failed.", { id: toastId });
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={{ maxWidth: '750px', margin: '0 auto', paddingBottom: '50px' }}>
      
      {/* --- 1. UPLOAD SCREEN --- */}
      {mode === "upload" && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={cardStyle}>
          <h2 style={{ color: '#333' }}>📄 Step 1: Upload Resume</h2>
          <div style={uploadBoxStyle}>
            <input type="file" accept=".pdf" onChange={handleFileChange} />
          </div>
          <button onClick={handleUpload} disabled={loading} className="premium-btn">
            {loading ? "Processing..." : "Extract Resume Data "}
          </button>
        </motion.div>
      )}

      {/* --- 2. CHOICE SCREEN (ATS vs Interview) --- */}
      {mode === "choice" && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginTop: '40px' }}>
          <h2>What would you like to do next?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '30px' }}>
            <div style={choiceCardStyle} onClick={checkAtsScore}>
              <h1 style={{ fontSize: '3rem' }}>📊</h1>
              <h3>Check ATS Score</h3>
              <p>See how well your resume matches industry standards.</p>
            </div>
            <div style={choiceCardStyle} onClick={startInterview}>
              <h1 style={{ fontSize: '3rem' }}></h1>
              <h3>Start Mock Interview</h3>
              <p>AI will ask technical questions based on your skills.</p>
            </div>
          </div>
          <button onClick={() => setMode("upload")} style={backBtnStyle}>← Upload Different File</button>
        </motion.div>
      )}

      {/* --- 3. ATS REPORT SCREEN --- */}
      {mode === "ats" && atsReport && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={cardStyle}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '4rem', color: atsReport.score > 70 ? '#28a745' : '#d9534f' }}>{atsReport.score}%</h1>
            <p><strong>Summary:</strong> {atsReport.summary}</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '20px' }}>
             <div style={{ background: '#f0fff4', padding: '15px', borderRadius: '10px' }}>
                <h4 style={{ color: '#28a745' }}> Strengths</h4>
                <ul>{atsReport.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
             </div>
             <div style={{ background: '#fff5f5', padding: '15px', borderRadius: '10px' }}>
                <h4 style={{ color: '#d9534f' }}> Missing Keywords</h4>
                <ul>{atsReport.missingKeywords.map((k, i) => <li key={i}>{k}</li>)}</ul>
             </div>
          </div>
          <button onClick={() => setMode("choice")} className="premium-btn" style={{ marginTop: '20px' }}>Back to Options</button>
        </motion.div>
      )}

      {/* --- 4. INTERVIEW INTERFACE --- */}
      <AnimatePresence mode="wait">
        {mode === "interview" && questions.length > 0 && (
          <motion.div key={currentIndex} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} style={cardStyle}>
            <div style={progressBarStyle}>
              <motion.div animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} style={progressFillStyle} />
            </div>
            <span className="concept-tag">{questions[currentIndex].concept}</span>
            <h3 style={{ fontSize: '1.4rem', color: '#111' }}>{questions[currentIndex].question}</h3>
            <textarea rows="5" placeholder="Explain your answer clearly..." value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} className="answer-input" />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
              <p style={{ color: '#888' }}>Question {currentIndex + 1} of {questions.length}</p>
              <button onClick={handleNext} disabled={loading} className="next-btn">
                {loading ? "Evaluating..." : (currentIndex === questions.length - 1 ? "Finish Interview " : "Save & Next ")}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- 5. FINAL EVALUATION REPORT --- */}
      {mode === "report" && report && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} style={cardStyle}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 style={{ fontSize: '2.5rem' }}>{report.overallScore}/10</h2>
            <p>Overall Score | <strong>Verdict: {report.verdict}</strong></p>
          </div>
          {report.detailedAnalysis.map((item, index) => (
            <div key={index} style={reportItemStyle}>
              <h4>Q: {item.question}</h4>
              <p style={{ color: '#0066ff', fontWeight: 'bold' }}>Score: {item.score}/10</p>
              <p><strong>Feedback:</strong> {item.feedback}</p>
              <div style={improvedAnswerBox}>
                 <p>💡 <strong>Improved Answer:</strong> {item.improvedAnswer}</p>
              </div>
            </div>
          ))}
          <button onClick={() => window.location.reload()} className="premium-btn" style={{ background: '#111' }}>Try New Session</button>
        </motion.div>
      )}

      {/* Inline Styles */}
      <style>{`
        .premium-btn { width: 100%; padding: 14px; background: #0066ff; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; transition: 0.3s; }
        .premium-btn:hover { background: #0052cc; }
        .concept-tag { background: #e6f0ff; color: #0066ff; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: bold; text-transform: uppercase; }
        .answer-input { width: 100%; padding: 15px; margin-top: 20px; border-radius: 10px; border: 1px solid #ddd; font-size: 1rem; font-family: inherit; resize: none; }
        .next-btn { background: #111; color: white; padding: 10px 25px; border-radius: 8px; border: none; cursor: pointer; font-weight: 600; }
      `}</style>
    </div>
  );
};

// Styles Objects
const cardStyle = { padding: '30px', background: '#fff', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', border: '1px solid #eaeaea', marginTop: '20px' };
const uploadBoxStyle = { border: '2px dashed #ccc', padding: '30px', borderRadius: '12px', textAlign: 'center', background: '#fafafa', marginBottom: '20px' };
const choiceCardStyle = { padding: '30px', background: '#fff', borderRadius: '16px', cursor: 'pointer', border: '1px solid #eee', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', transition: '0.3s' };
const backBtnStyle = { marginTop: '30px', background: 'none', border: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' };
const progressBarStyle = { width: '100%', height: '6px', background: '#eee', borderRadius: '10px', marginBottom: '20px' };
const progressFillStyle = { height: '100%', background: '#0066ff', borderRadius: '10px' };
const reportItemStyle = { marginBottom: '25px', padding: '15px', borderBottom: '1px solid #f0f0f0' };
const improvedAnswerBox = { background: '#f0f7ff', padding: '15px', borderRadius: '10px', marginTop: '10px', borderLeft: '4px solid #0066ff' };

export default ResumeUpload;