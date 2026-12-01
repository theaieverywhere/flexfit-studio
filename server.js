// ═══════════════════════════════════════════════════════════════
//  SERVER — where the LLM API integration lives
// ═══════════════════════════════════════════════════════════════
//
//    Browser (chat.js)  ──►  THIS SERVER (/api/chat)  ──►  Gemini API
//    Browser (chat.js)  ◄──  THIS SERVER              ◄──  Gemini API
//
//  The API key is a SECRET. It stays here on the server, loaded
//  from the .env file — never in the browser, never in git.
//
// ═══════════════════════════════════════════════════════════════

// ── STEP 1: Load the secret API key from the .env file ──────────
import "dotenv/config";

import express from "express";
import { GoogleGenAI } from "@google/genai";

// 📝 STUDENT TASK: when you rename agent.js, update this import!
import { SYSTEM_PROMPT } from "./agent.js";

// ── STEP 2: Create the Gemini API client ────────────────────────
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "no-key-yet" });

// ── STEP 3: Create the web server ───────────────────────────────
const app = express();
app.use(express.json());
app.use(express.static("public"));

// ── STEP 4: The chat endpoint — ONE request to the LLM ──────────
app.post("/api/chat", async (req, res) => {
  // 4a. Friendly error if the key hasn't been added yet
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "paste-your-key-here") {
    return res.status(503).json({
      error: "No API key configured yet. Copy .env.example to .env, add your free key from aistudio.google.com/apikey, and restart the server.",
    });
  }

  // 4b. Validate the input coming from the browser (never trust it!)
  const { messages } = req.body ?? {};
  const isValid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m) =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length > 0 &&
        m.content.length <= 4000
    );
  if (!isValid) {
    return res.status(400).json({ error: "Invalid request body." });
  }

  // 4c. Translate OUR format into GEMINI's format
  //     (Gemini says "model" instead of "assistant", and wraps text in "parts")
  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    // 4d. ★ THE API CALL ★ with a fallback chain:
    //     if a model is overloaded (503), we try the next one.
    const MODELS = [...new Set([
      ...(process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL.trim()] : []),
      "gemini-4-hydrogen",
      "gemini-3.8-flash",
      "gemini-3.5-flash-lite",
    ])];

    let response;
    let modelUsed;
    for (const model of MODELS) {
      try {
        response = await ai.models.generateContent({
          model: model,
          contents: contents,
          config: {
            systemInstruction: SYSTEM_PROMPT,
            maxOutputTokens: 1000,
          },
        });
        modelUsed = model;
        break;
      } catch (err) {
        const s = err?.status ?? err?.code;
        const isLastModel = model === MODELS[MODELS.length - 1];
        if (s === 503 && !isLastModel) {
          console.warn(`[bot] ${model} is overloaded (503) → falling back…`);
          continue;
        }
        throw err;
      }
    }

    // 4e. Read the answer out of the response
    const reply = response.text;
    if (!reply) {
      return res.json({ reply: "Hmm, I can't help with that one — ask me something else!" });
    }

    const usage = response.usageMetadata;
    if (usage) {
      console.log(`[bot] model: ${modelUsed} | tokens in: ${usage.promptTokenCount}, out: ${usage.candidatesTokenCount}`);
    }

    res.json({ reply });
  } catch (error) {
    // 4f. Error handling — the API reports errors with HTTP status codes
    const status = error?.status ?? error?.code;
    if (status === 400 || status === 401 || status === 403) {
      console.error("❌ The API key is invalid or not authorized.");
      res.status(503).json({ error: "The API key is invalid — check your .env file." });
    } else if (status === 429) {
      res.status(429).json({ error: "Free-tier limit reached — wait a moment and try again." });
    } else if (status === 503) {
      res.status(503).json({ error: "All models are overloaded right now — try again in a minute." });
    } else {
      console.error("API error:", error);
      res.status(500).json({ error: "Something went wrong talking to the AI." });
    }
  }
});

// ── STEP 5: Start the server ────────────────────────────────────
const PORT = process.env.PORT || 3000;
const keyLoaded =
  process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "paste-your-key-here";

app.listen(PORT, () => {
  console.log(`
  🚀  Server is running!
  🌍  Website:  http://localhost:${PORT}
  💬  Chat API: POST http://localhost:${PORT}/api/chat
  🔑  API key:  ${keyLoaded ? "loaded ✅" : "NOT SET yet — chat will show a hint ⚠️"}
  🧠  Model:    ${process.env.GEMINI_MODEL ? process.env.GEMINI_MODEL + " (from .env, with fallbacks)" : "gemini-4-hydrogen (default, with fallbacks)"}
  `);
});
