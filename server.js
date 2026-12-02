const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: userMessage,
      config: {
        systemInstruction:
          "You are Bunty, a friendly, smart, and helpful AI assistant. Keep your answers clear, concise, and polite. Use occasional emojis.",
      },
    });

    res.json({ reply: response.text });
  } catch (error) {
    console.error("AI Error:", error);
    res.status(500).json({ reply: "Error: " + error.message });
  }
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Bunty AI Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;