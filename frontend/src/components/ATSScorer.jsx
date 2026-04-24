import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const ATSScorer = ({ resumeText }) => {
  const [atsData, setAtsData] = useState(null);
  const [loading, setLoading] = useState(false);

  const getATSScore = async () => {
    const toastId = toast.loading("AI is scanning your resume against industry standards...");
    setLoading(true);
    try {
      const response = await axios.post("http://localhost:5000/api/ats-score", { resumeText });
      setAtsData(response.data);
      toast.success("ATS Analysis Complete!", { id: toastId });
    } catch (error) {
      toast.error("Failed to scan resume.", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  if (!resumeText) return null;

  return (
    <div style={{ marginTop: '30px', padding: '30px', background: '#fff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', border: '1px solid #eee' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>📊 ATS Compatibility Score</h2>
      
      {!atsData ? (
        <button onClick={getATSScore} disabled={loading} className="premium-btn">
          {loading ? "Scanning..." : "Check ATS Score ✨"}
        </button>
      ) : (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ textAlign: 'center', margin: '20px 0' }}>
            <h1 style={{ fontSize: '4rem', margin: 0, color: atsData.score > 70 ? '#28a745' : '#dc3545' }}>
              {atsData.score}%
            </h1>
            <p style={{ fontWeight: 'bold', color: '#666' }}>ATS MATCH SCORE</p>
          </div>

          <p><strong>Summary:</strong> {atsData.summary}</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginTop: '20px' }}>
            <div style={{ background: '#f0fff4', padding: '15px', borderRadius: '10px' }}>
              <h4 style={{ color: '#28a745', marginTop: 0 }}>✅ Strengths</h4>
              <ul style={{ fontSize: '0.9rem' }}>{atsData.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div style={{ background: '#fff5f5', padding: '15px', borderRadius: '10px' }}>
              <h4 style={{ color: '#dc3545', marginTop: 0 }}>❌ Missing Keywords</h4>
              <ul style={{ fontSize: '0.9rem' }}>{atsData.missingKeywords.map((k, i) => <li key={i}>{k}</li>)}</ul>
            </div>
          </div>

          <div style={{ marginTop: '20px', padding: '15px', background: '#eef6ff', borderRadius: '10px' }}>
             <p>💡 <strong>Pro Tip:</strong> {atsData.improvementTips}</p>
          </div>
          
          <button onClick={() => setAtsData(null)} style={{ marginTop: '20px', background: 'none', border: 'none', color: '#0066ff', cursor: 'pointer', textDecoration: 'underline' }}>Re-scan Resume</button>
        </motion.div>
      )}
    </div>
  );
};

export default ATSScorer;