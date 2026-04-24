const express = require('express');
const pool = require('./db');
const cors = require('cors');
const multer = require('multer');
const html_to_pdf = require('html-pdf-node');

// 🚀 FIX: Nuvvu pampina V2 IMPORT prakaram
const { PDFParse } = require('pdf-parse'); 

// ==========================================
// 1. SUPABASE CLIENT SETUP
// ==========================================
const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = 'https://zivjviqblzybwmkevviv.supabase.co'; 
const supabaseKey = 'sb_secret_Jr-OmhGC_ieDk-UuW-HVWw_oeHF3TLy'; 
const supabase = createClient(supabaseUrl, supabaseKey);

// ==========================================
// 2. EXPRESS APP & MIDDLEWARE SETUP
// ==========================================
const app = express();
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Gemini Setup
const geminiApiKey = "AIzaSyCOuk-9v_GpGbLVMkbAltiGhVSr4fbqFF0"; 
const genAI = new GoogleGenerativeAI(geminiApiKey);
// Manam latest Gemini 1.5 Flash model vadutham (Fast & Smart)
// 'gemini-flash-latest' vadithe eppatiki error radu!
const aiModel = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// 3. MULTER MEMORY STORAGE
// ==========================================
const storage = multer.memoryStorage(); 
const upload = multer({ storage });

// ==========================================
// 📥 4. UPLOAD & PARSE API 
// ==========================================
app.post("/upload", upload.single("resumeFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }

    const file = req.file;
    const fileName = `${Date.now()}-${file.originalname}`;

    // ==========================================
    // 🧠 STEP A: READ PDF TEXT (V2 API METHOD)
    // ==========================================
    let parsedText = "";
    try {
      console.log("⏳ Starting PDF Parsing with V2 API...");
      
      // Kotha V2 syntax: Object create chesi daaniki mana file buffer isthunnam
      const parser = new PDFParse({ data: file.buffer });
      const result = await parser.getText(); 
      parsedText = result.text;
      
      console.log("\n✅ [SUCCESS] PDF Parsed! Extracted Text Preview:");
      console.log(parsedText.substring(0, 200).replace(/\n/g, ' ') + "...\n"); 
    } catch (parseError) {
      console.error("❌ [ERROR] PDF Parsing failed:", parseError);
      return res.status(400).json({ error: "Could not read text from this PDF." });
    }

    // ==========================================
    // ☁️ STEP B: UPLOAD TO SUPABASE CLOUD
    // ==========================================
    const { data, error } = await supabase.storage
      .from('resumes')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) {
      console.error("Supabase Upload Error:", error);
      throw error;
    }

    // ==========================================
    // 🔗 STEP C: GET CLOUD URL & SAVE TO DB
    // ==========================================
    const { data: publicUrlData } = supabase.storage
      .from('resumes')
      .getPublicUrl(fileName);

    const fileUrl = publicUrlData.publicUrl;

    await pool.query(
      "INSERT INTO resumes (filename, filepath) VALUES ($1, $2)",
      [fileName, fileUrl] 
    );

    // ==========================================
    // 📤 STEP D: SEND RESPONSE
    // ==========================================
    res.json({ 
        message: "File Uploaded & Parsed Successfully! 🔥",
        url: fileUrl,
        parsedText: parsedText 
    });

  } catch (err) {
    console.error("Error occurred:", err);
    res.status(500).send("Internal Server Error");
  }
});
// ==========================================
// 🤖 6. AI MOCK INTERVIEW GENERATOR API
// ==========================================
app.post("/api/generate-questions", async (req, res) => {
  try {
    // Frontend nunchi parsedText theeskuntunnam
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({ error: "Resume text is missing!" });
    }

    console.log("🤖 Asking Gemini to generate questions...");

    // 🚀 THE PROMPT ENGINEERING (Crucial Step)
    // AI ki manam elanti questions kavalo clear ga cheppali
    const prompt = `
      You are an expert Technical Interviewer. 
      I will provide you with a candidate's resume text. 
      Based on their skills, projects, and experience, generate 5 tough technical interview questions.
      
      Resume Text:
      """
      ${resumeText}
      """

      Rules for output:
      - Only ask technical questions based on the exact skills mentioned in the resume.
      - Provide the output exactly in the following JSON array format, nothing else:
      [
        { "question": "...", "concept": "..." },
        { "question": "...", "concept": "..." }
      ]
    `;

    // Send to Gemini AI
    const result = await aiModel.generateContent(prompt);
    let aiResponse = result.response.text();

    // Clean up the response (konni sarlu AI ```json ani isthundi, adhi theeseyali)
    aiResponse = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();

    // String laaga unna JSON ni actual Array ga marusthunnam
    const questionsArray = JSON.parse(aiResponse);

    console.log("✅ Questions Generated Successfully!");
    
    // Send back to frontend
    res.json({ questions: questionsArray });

  } catch (error) {
    console.error("❌ AI Generation Error:", error);
    res.status(500).json({ error: "Failed to generate interview questions" });
  }
});

// ==========================================
// 📋 5. GET ALL RESUMES API 
// ==========================================
app.get("/api/resumes", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM resumes ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching resumes:", err);
    res.status(500).json({ error: "Failed to fetch resumes" });
  }
});
// ==========================================
// 📊 7. INTERVIEW EVALUATION API
// ==========================================
app.post("/api/evaluate-interview", async (req, res) => {
  try {
    const { interviewData, resumeText } = req.body; 
    // interviewData = [{question: "...", answer: "...", concept: "..."}]

    console.log("📊 AI is evaluating the full interview...");

    const prompt = `
      You are a Senior Technical Interviewer. Evaluate the following interview.
      
      Candidate Resume: "${resumeText}"
      
      Interview Rounds Data: ${JSON.stringify(interviewData)}

      Instructions:
      1. For each answer, give a score from 1-10.
      2. Provide "Feedback" on what was good and what was missing.
      3. Provide a "Perfect Answer" version for the candidate to learn.
      4. Calculate an "Overall Score" and a "Verdict" (Hired/Rejected/Strong Hire).

      Output ONLY as a valid JSON object in this format:
      {
        "overallScore": 8.5,
        "verdict": "Strong Hire",
        "detailedAnalysis": [
          {
            "question": "...",
            "score": 7,
            "feedback": "...",
            "improvedAnswer": "..."
          }
        ]
      }
    `;

    const result = await aiModel.generateContent(prompt);
    let aiResponse = result.response.text();
    
    // Cleaning JSON markers
    aiResponse = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();
    
    const evaluationReport = JSON.parse(aiResponse);
    res.json(evaluationReport);

  } catch (error) {
    console.error("❌ Evaluation Error:", error);
    res.status(500).json({ error: "Failed to evaluate interview" });
  }
});

// ==========================================
// 🗑️ 8. DELETE RESUME API
// ==========================================
app.delete("/api/resumes/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Get filename from DB first to delete from Supabase
    const result = await pool.query("SELECT filename FROM resumes WHERE id = $1", [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Resume not found" });
    }

    const fileName = result.rows[0].filename;

    // 2. Delete from Supabase Storage
    const { error: storageError } = await supabase.storage
      .from('resumes')
      .remove([fileName]);

    if (storageError) {
      console.error("Supabase Storage Delete Error:", storageError);
      // We continue anyway to clean the DB, or you can throw error
    }

    // 3. Delete from Database
    await pool.query("DELETE FROM resumes WHERE id = $1", [id]);

    res.json({ message: "Resume deleted successfully! 🗑️" });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ error: "Failed to delete resume" });
  }
});


// ==========================================
// 📝 9. RESUME BUILDER API
// ==========================================
// ==========================================
// 📊 10. ATS RESUME SCORER API
// ==========================================
app.post("/api/ats-score", async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({ error: "Resume text missing!" });
    }

    console.log("📊 Calculating ATS Score...");

    const prompt = `
      You are an expert ATS (Applicant Tracking System) Scanner. 
      Analyze the following resume text and provide a professional ATS score and feedback.
      
      Resume Text: "${resumeText}"

      Evaluation Criteria:
      - Skill keyword density (Relevant to Modern Tech Roles)
      - Experience clarity
      - Formatting and Readability

      Provide output ONLY in this JSON format:
      {
        "score": 85,
        "summary": "Short summary of the resume quality.",
        "strengths": ["...", "..."],
        "weaknesses": ["...", "..."],
        "missingKeywords": ["React Hooks", "Docker", "etc"],
        "improvementTips": "Advice to reach 95+ score."
      }
    `;

    const result = await aiModel.generateContent(prompt);
    let aiResponse = result.response.text();
    aiResponse = aiResponse.replace(/```json/g, "").replace(/```/g, "").trim();

    const atsReport = JSON.parse(aiResponse);
    res.json(atsReport);

  } catch (error) {
    console.error("❌ ATS Scorer Error:", error);
    res.status(500).json({ error: "Failed to calculate ATS score" });
  }
});
// ==========================================
// 📝 9. SMART ATS RESUME GENERATOR
// ==========================================
app.post("/api/generate-resume", async (req, res) => {
  try {
    // 🚨 FIX: Extracting ALL fields from req.body
    const { 
      personalInfo, 
      summary, 
      experience, 
      achievements, 
      projects, 
      skills, 
      education 
    } = req.body;

    // Check if personalInfo exists to avoid further errors
    if (!personalInfo) {
      return res.status(400).json({ error: "Personal Info is missing!" });
    }

    console.log(`📝 Building ATS Resume for: ${personalInfo.name}`);

    // 🚀 THE MASTER PROMPT (ATS 90+ Logic)
    const prompt = `
      You are an elite Tech Resume Writer. 
      Create a high-impact, ATS-optimized resume using these details:
      
      Name: ${personalInfo.name}
      Summary: ${summary}
      Work Experience: ${experience}
      Projects: ${projects}
      Achievements: ${achievements}
      Skills: ${skills}

      Instructions:
      1. Summary: Professional and keyword-rich.
      2. Experience: Use action verbs (Spearheaded, Optimized, Orchestrated) and include metrics (e.g., "improved X by 20%").
      3. Projects: Focus on the tech stack and the "Problem-Solution-Result" approach.
      4. Skills: List them clearly for easy ATS parsing.
      
      Output the polished content in clear sections.
    `;

    const aiResult = await aiModel.generateContent(prompt);
    const polishedText = aiResult.response.text();

    // 📝 Professional Clean HTML Template (No-Icons, Pure Text for ATS)
    const htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: 'Arial', sans-serif; padding: 40px; color: #111; line-height: 1.4; }
            .header { text-align: center; border-bottom: 1px solid #000; margin-bottom: 15px; }
            h1 { margin: 0; font-size: 22pt; text-transform: uppercase; }
            .contact { font-size: 10pt; margin-top: 5px; }
            .section-title { font-size: 12pt; font-weight: bold; text-transform: uppercase; border-bottom: 1px solid #ddd; margin-top: 15px; margin-bottom: 5px; color: #000; }
            p, li { font-size: 10.5pt; margin: 0 0 5px 0; }
            ul { padding-left: 20px; margin: 0; }
            .content-block { white-space: pre-line; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${personalInfo.name}</h1>
            <div class="contact">
              ${personalInfo.email} | ${personalInfo.phone} ${personalInfo.linkedin ? '| ' + personalInfo.linkedin : ''}
            </div>
          </div>

          <div class="section-title">Professional Summary</div>
          <p>${summary || 'Professional Developer dedicated to building scalable solutions.'}</p>

          <div class="section-title">Technical Skills</div>
          <p><strong>Relevant Skills:</strong> ${skills}</p>

          <div class="section-title">Professional Experience & Projects</div>
          <div class="content-block">${polishedText}</div>

          <div class="section-title">Education</div>
          <p>${education}</p>

          ${achievements ? `
          <div class="section-title">Key Achievements</div>
          <p>${achievements}</p>` : ''}
        </body>
      </html>
    `;

    // PDF Generation
    let options = { format: 'A4', margin: { top: '0.5in', right: '0.5in', bottom: '0.5in', left: '0.5in' } };
    let file = { content: htmlContent };

    const pdfBuffer = await html_to_pdf.generatePdf(file, options);
    
    res.contentType("application/pdf");
    res.send(pdfBuffer);

  } catch (error) {
    console.error("ATS Resume Generation Error:", error);
    res.status(500).json({ error: "AI failed to build resume. Check backend logs." });
  }
});
// ==========================================
// 🚀 6. START SERVER
// ==========================================
app.listen(5000, () => {
    console.log(`\n========================================`);
    console.log(`🚀 AI Builder Backend is LIVE`);
    console.log(`🔗 Local API: http://localhost:5000`);
    console.log(`☁️  Supabase: Connected`);
    console.log(`========================================\n`);
});