const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const cheerio = require("cheerio");

const upload = multer({ dest: "uploads/" });
const app = express();

// Simple character-based chunker for text splitting
function chunkText(text, chunkSize = 2000, overlap = 200) {
  let pos = 0;
  const chunks = [];
  while (pos < text.length) {
    const end = Math.min(pos + chunkSize, text.length);
    chunks.push(text.slice(pos, end));
    pos += chunkSize - overlap;
  }
  return chunks;
}


app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("BrainBook backend running");
});

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    // FILE UPLOAD
    if (req.file) {
      // --- PDF PARSING ---
      if (req.file.mimetype === "application/pdf") {
        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdf(dataBuffer);
        fs.unlinkSync(req.file.path); // delete temp file
        const chunks = chunkText(pdfData.text, 2000, 200);
        return res.json({ message: "Parsed and chunked", chunks });
      }
      // --- DOCX PARSING ---
      else if (
        req.file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const result = await mammoth.extractRawText({ path: req.file.path });
        fs.unlinkSync(req.file.path); // delete temp file
        return res.json({ message: "DOCX parsed", text: result.value });
      } else {
        fs.unlinkSync(req.file.path);
        return res.status(415).json({ message: "Unsupported file type." });
      }
    }
    // URL UPLOAD
    else if (req.body.url) {
      try {
        const response = await fetch(req.body.url);
        if (!response.ok) {
          throw new Error(`URL fetch failed with status: ${response.status}`);
        }
        const html = await response.text();
        const $ = cheerio.load(html);
        const pageText = $("body").text();
        return res.json({ message: "URL parsed", text: pageText });
      } catch (err) {
        console.error("Error fetching URL:", err);
        return res.status(500).json({ message: "URL fetch or parse failed.", error: err.toString() });
      }
    }
    // NEITHER FILE NOR URL
    else {
      return res.status(400).json({ message: "No file or URL provided." });
    }
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Parse error or extraction failed", error: err.toString() });
  }
});

app.listen(5001, () => {
  console.log("Backend running on http://localhost:5001");
});
