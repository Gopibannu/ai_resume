const express = require('express');
const pool = require('./db');
const cors = require('cors');
const multer = require('multer');

// 1. Supabase Client Setup
const { createClient } = require('@supabase/supabase-js');
// Nee project API URL & anon key ivi. (Env variables lo pettukovadam best practice)
const supabaseUrl = 'https://zivjviqblzybwmkevviv.supabase.co'; 
const supabaseKey = 'sb_secret_Jr-OmhGC_ieDk-UuW-HVWw_oeHF3TLy';
const supabase = createClient(supabaseUrl, supabaseKey);

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 2. RAM lo store chese Kotha Guard (Memory Storage)
const storage = multer.memoryStorage(); 
const upload = multer({ storage });

app.post("/upload", upload.single("resumeFile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).send("No file uploaded.");
    }

    const file = req.file;
    // Pata padathi: File path kosam vetikevallam (file.path)
    // Kotha padathi: File motham mana chethilo undi (file.buffer)

    const fileName = `${Date.now()}-${file.originalname}`;

    // 3. Direct ga Supabase Bucket ki upload chesthunnam
    const { data, error } = await supabase.storage
      .from('resumes') // Manam create chesina bucket peru
      .upload(fileName, file.buffer, {
        contentType: file.mimetype, // PDF aa Word aa ani chepthunnam
      });

    if (error) {
      console.error("Supabase Upload Error:", error);
      throw error;
    }

    // 4. Upload ayina file yoka Public URL thechukuntunnam
    const { data: publicUrlData } = supabase.storage
      .from('resumes')
      .getPublicUrl(fileName);

    const fileUrl = publicUrlData.publicUrl;

    // 5. Ippudu aa permanent URL ni DB lo save chesthunnam
    await pool.query(
      "INSERT INTO resumes (filename, filepath) VALUES ($1, $2)",
      [fileName, fileUrl] // 'fileUrl' anedi cloud link (e.g., https://xgz...supabase.co/storage/v1/object/public/resumes/123-resume.pdf)
    );

    res.json({ 
        message: "Cloud Upload + DB save success 🔥",
        url: fileUrl // Frontend ki kuda link isthunnam chuskovadaniki
    });

  } catch (err) {
    console.error("Error occurred:", err);
    res.status(500).send("Internal Server Error");
  }
});

// Get all resumes from Database
app.get("/api/resumes", async (req, res) => {
  try {
    // Database nunchi anni resumes theeskura
    const result = await pool.query("SELECT * FROM resumes");
    
    // Frontend ki JSON format lo pampu
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching resumes:", err);
    res.status(500).json({ error: "Failed to fetch resumes" });
  }
});
// Migatha DB connect, App listen code as it is...
app.listen(5000, () => {
    console.log(`Server is running at http://localhost:5000`);
});