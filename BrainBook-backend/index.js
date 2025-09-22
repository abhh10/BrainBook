const express = require("express");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const pdf = require("pdf-parse");
const mammoth = require("mammoth");
const cheerio = require("cheerio");
require("dotenv").config();

const vectorStore = []; // store embeddings in memory for simplicity

const upload = multer({ dest: "uploads/" });
const app = express();

const OpenAI = require("openai").default;
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function cosineSimilarity(vecA, vecB) {
  const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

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
    let text;

    if (req.file) {
      if (req.file.mimetype === "application/pdf") {
        const dataBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdf(dataBuffer);
        text = pdfData.text;
        fs.unlinkSync(req.file.path);
      } else if (
        req.file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      ) {
        const result = await mammoth.extractRawText({ path: req.file.path });
        text = result.value;
        fs.unlinkSync(req.file.path);
      } else {
        fs.unlinkSync(req.file.path);
        return res.status(415).json({ message: "Unsupported file type." });
      }
    } else if (req.body.url) {
      try {
        const response = await fetch(req.body.url);
        if (!response.ok) {
          throw new Error(`URL fetch failed with status: ${response.status}`);
        }
        const html = await response.text();
        const $ = cheerio.load(html);
        text = $("body").text();
      } catch (err) {
        console.error("Error fetching URL:", err);
        return res.status(500).json({ message: "URL fetch or parse failed.", error: err.toString() });
      }
    } else {
      return res.status(400).json({ message: "No file or URL provided." });
    }

    const chunks = chunkText(text, 2000, 200);

    // Generate embeddings for all chunks
    const embeddedChunks = await Promise.all(
      chunks.map(async (chunk) => {
        const response = await openai.embeddings.create({
          model: "text-embedding-3-small",
          input: chunk,
        });
        return {
          chunk,
          embedding: response.data[0].embedding,
        };
      })
    );

    // Clear old data to keep store fresh for demo
    vectorStore.length = 0;

    // Store embedded chunks in memory
    embeddedChunks.forEach((item, idx) => {
      vectorStore.push({
        id: `${Date.now()}_${idx}`,
        chunk: item.chunk,
        embedding: item.embedding,
      });
    });

    return res.json({ message: "Parsed, chunked & embedded", data: embeddedChunks });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Parse or embedding error", error: err.toString() });
  }
});

app.post("/query", async (req, res) => {
  try {
    const { question, topK = 5 } = req.body;
    if (!question) return res.status(400).json({ message: "No question provided" });

    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: question,
    });
    const queryEmbedding = response.data[0].embedding;

    // Compute similarity with all stored chunks
    const similarities = vectorStore.map((item) => {
      return {
        id: item.id,
        chunk: item.chunk,
        score: cosineSimilarity(queryEmbedding, item.embedding),
      };
    });

    similarities.sort((a, b) => b.score - a.score);
    const topResults = similarities.slice(0, topK);

    return res.json({ question, results: topResults });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Query failed", error: err.toString() });
  }
});

app.listen(5001, () => {
  console.log("Backend running on http://localhost:5001");
});
