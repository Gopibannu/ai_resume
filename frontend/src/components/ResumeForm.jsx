import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const ResumeForm = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', linkedin: '',
    summary: '', experience: '', achievements: '', 
    education: '', projects: '', skills: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    // Basic Validation
    if (!formData.name || !formData.email) {
      toast.error("At least Name and Email are required!");
      return;
    }

    const toastId = toast.loading("AI is architecting your 90+ ATS resume...");
    setIsGenerating(true);

    try {
      const response = await axios.post("http://localhost:5000/api/generate-resume", {
        personalInfo: { 
            name: formData.name, 
            email: formData.email, 
            phone: formData.phone,
            linkedin: formData.linkedin 
        },
        summary: formData.summary,
        experience: formData.experience,
        achievements: formData.achievements,
        projects: formData.projects,
        skills: formData.skills,
        education: formData.education
      }, { responseType: 'blob' });

      // 📥 Professional Download Logic
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${formData.name.replace(/\s+/g, '_')}_Resume_ATS.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success("ATS Resume Generated Successfully! 📄", { id: toastId });
    } catch (error) {
      console.error(error);
      toast.error("Generation failed. Check your backend server.", { id: toastId });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      style={containerStyle}
    >
      <div style={headerStyle}>
        <h2 style={{ margin: 0, color: '#111' }}>🛠️ Smart Resume Architect</h2>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>Fill in your details, AI will handle the professional polishing & ATS optimization.</p>
      </div>

      <div style={formGridStyle}>
        {/* Section 1: Personal Info */}
        <div style={sectionStyle}>
          <h4 style={sectionTitleStyle}>1. Personal Information</h4>
          <div style={inputGroupStyle}>
            <input name="name" placeholder="Full Name" onChange={handleChange} style={inputStyle} />
            <input name="email" placeholder="Email Address" onChange={handleChange} style={inputStyle} />
            <input name="phone" placeholder="Phone Number" onChange={handleChange} style={inputStyle} />
            <input name="linkedin" placeholder="LinkedIn URL (Optional)" onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        {/* Section 2: Summary */}
        <div style={sectionStyle}>
          <h4 style={sectionTitleStyle}>2. Professional Summary</h4>
          <textarea name="summary" placeholder="Briefly describe your career goals (or let AI write it)..." onChange={handleChange} rows="3" style={textareaStyle} />
        </div>

        {/* Section 3: Skills & Education */}
        <div style={sectionStyle}>
          <h4 style={sectionTitleStyle}>3. Skills & Education</h4>
          <div style={inputGroupStyle}>
            <input name="skills" placeholder="Skills (e.g. React, Node.js, AWS, Python)" onChange={handleChange} style={inputStyle} />
            <input name="education" placeholder="Education (e.g. B.Tech in CSE, IIT Bombay, 2024)" onChange={handleChange} style={inputStyle} />
          </div>
        </div>

        {/* Section 4: Work Experience */}
        <div style={sectionStyle}>
          <h4 style={sectionTitleStyle}>4. Work Experience</h4>
          <textarea name="experience" placeholder="Describe your roles (e.g. Worked as SDE at Google, handled scalability...)" onChange={handleChange} rows="4" style={textareaStyle} />
        </div>

        {/* Section 5: Projects & Achievements */}
        <div style={sectionStyle}>
          <h4 style={sectionTitleStyle}>5. Projects & Achievements</h4>
          <div style={inputGroupStyle}>
            <textarea name="projects" placeholder="Notable Projects (AI will make them sound technical)" onChange={handleChange} rows="3" style={textareaStyle} />
            <textarea name="achievements" placeholder="Key Achievements (e.g. Won Hackathon, 5-star on CodeChef)" onChange={handleChange} rows="3" style={textareaStyle} />
          </div>
        </div>
      </div>

      <button 
        onClick={handleSubmit} 
        disabled={isGenerating} 
        style={isGenerating ? { ...submitBtnStyle, background: '#a5c8ff', cursor: 'not-allowed' } : submitBtnStyle}
      >
        {isGenerating ? "AI is writing..." : "Build ATS-Optimized Resume ✨"}
      </button>
    </motion.div>
  );
};

// --- Styles ---
const containerStyle = {
  padding: '40px',
  background: '#fff',
  borderRadius: '24px',
  boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
  maxWidth: '900px',
  margin: '40px auto',
  border: '1px solid #f0f0f0'
};

const headerStyle = {
  borderBottom: '2px solid #f9f9f9',
  paddingBottom: '20px',
  marginBottom: '30px',
  textAlign: 'left'
};

const formGridStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '25px'
};

const sectionStyle = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px'
};

const sectionTitleStyle = {
  margin: '0 0 10px 0',
  fontSize: '1rem',
  color: '#0066ff',
  textTransform: 'uppercase',
  letterSpacing: '1px'
};

const inputGroupStyle = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '15px'
};

const inputStyle = {
  padding: '12px 15px',
  borderRadius: '10px',
  border: '1px solid #ddd',
  fontSize: '0.95rem',
  outline: 'none',
  transition: 'border 0.3s',
  fontFamily: 'inherit'
};

const textareaStyle = {
  padding: '15px',
  borderRadius: '10px',
  border: '1px solid #ddd',
  fontSize: '0.95rem',
  outline: 'none',
  resize: 'vertical',
  fontFamily: 'inherit'
};

const submitBtnStyle = {
  marginTop: '40px',
  width: '100%',
  padding: '16px',
  fontSize: '1.1rem',
  fontWeight: 'bold',
  color: '#fff',
  background: '#0066ff',
  border: 'none',
  borderRadius: '12px',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  boxShadow: '0 10px 20px rgba(0,102,255,0.2)'
};

export default ResumeForm;