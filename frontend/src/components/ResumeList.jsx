import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion'; // Smooth transitions kosam

const ResumeList = () => {
  const [resumes, setResumes] = useState([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null); // Track which item is in "confirm" state

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/resumes");
      setResumes(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const handleDelete = async (id) => {
    const toastId = toast.loading("Removing resume...");
    try {
      await axios.delete(`http://localhost:5000/api/resumes/${id}`);
      setResumes(resumes.filter((r) => r.id !== id));
      setConfirmDeleteId(null); // Reset confirm state
      toast.success("Deleted successfully! ", { id: toastId });
    } catch (error) {
      toast.error("Delete failed.", { id: toastId });
    }
  };

  return (
    <div style={{ marginTop: '50px', padding: '20px', borderTop: '1px solid #eee' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '25px', color: '#111' }}> Upload History</h2>
      
      {resumes.length === 0 ? (
        <p style={{ color: '#888' }}>No resumes uploaded yet.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <AnimatePresence>
            {resumes.map((resume) => (
              <motion.div 
                key={resume.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  padding: '16px 20px', 
                  background: '#fff', 
                  borderRadius: '12px', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                  border: '1px solid #f0f0f0'
                }}
              >
                <div>
                  <strong style={{ display: 'block', fontSize: '1.05rem', color: '#222' }}>{resume.filename}</strong>
                  <a href={resume.filepath} target="_blank" rel="noopener noreferrer" style={{ color: '#0066ff', textDecoration: 'none', fontSize: '0.85rem', fontWeight: '500' }}>
                    View PDF ↗
                  </a>
                </div>

                {/* 🚀 INLINE DELETE LOGIC */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  {confirmDeleteId === resume.id ? (
                    <>
                      <button 
                        onClick={() => handleDelete(resume.id)}
                        style={{ background: '#ff4d4d', color: '#fff', border: 'none', marginLeft : '10px', padding: '8px 15px', borderRadius: '6px', fontSize: '0.85rem', fontWeight: 'bold', cursor: 'pointer' }}
                      >
                        Confirm 
                      </button>
                      <button 
                        onClick={() => setConfirmDeleteId(null)}
                        style={{ background: '#eee', color: '#333', border: 'none', padding: '8px 15px', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer' }}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => setConfirmDeleteId(resume.id)}
                      style={{ 
                        background: 'transparent', 
                        color: '#ff4d4d', 
                        border: '1px solid #ffeded', 
                        padding: '8px 15px', 
                        borderRadius: '6px', 
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                        transition: '0.2s'
                      }}
                      onMouseOver={(e) => e.target.style.background = '#fff5f5'}
                      onMouseOut={(e) => e.target.style.background = 'transparent'}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};

export default ResumeList;