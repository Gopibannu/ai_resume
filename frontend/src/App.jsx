// frontend/src/App.jsx
import React from 'react';
import { Toaster } from 'react-hot-toast'; // 🚀 IMPORT TOASTER
import ResumeUpload from './components/ResumeUpload';
import ResumeList from './components/ResumeList';
import ResumeForm from './components/ResumeForm';

function App() {
  return (
    <div style={{ padding: '40px', fontFamily: '"Inter", sans-serif', maxWidth: '800px', margin: '0 auto', color: '#333' }}>
      
      {/* Idi add chesthe magic jaruguthundi */}
      <Toaster position="top-center" reverseOrder={false} />

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '800', color: '#fff6f6' }}>AI Resume Builder </h1>
        <p style={{ color: '#666', fontSize: '1.1rem' }}>Upload your resume to generate a personalized mock interview.</p>
      </div>
      
      <ResumeUpload /> 
      <ResumeList />
      <ResumeForm />
    </div>
  );
}

export default App;