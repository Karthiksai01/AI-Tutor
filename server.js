import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

app.post("/api/ask", async (req, res) => {
  try {
    const { question } = req.body;

    const prompt = `
You are a helpful technical tutor.
Format your answers in **Markdown**:
- Use clear headings (## Explanation, ## Example, ## Key Points)
- Use bullet points for lists
- Use fenced code blocks (\`\`\`) for code with proper indentation
- Keep paragraphs short and easy to read.

Now answer this question in detail:
${question}
`;

    const result = await model.generateContent(prompt);

    // Safely check response
    const output =
      result?.response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      result?.response?.text() ||
      "No response generated";

    res.json({ response: output });
  } catch (error) {
    console.error("❌ Backend Error:", error);
    res.status(500).json({ error: error.message || "Something went wrong" });
  }
});

app.listen(5000, () => console.log("🚀 Backend running on port 5000"));
