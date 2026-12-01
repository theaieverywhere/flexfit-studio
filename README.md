# ⚡ FlexFit Studio — Gym Website + AI Assistant (Student Exercise)

A fitness studio has a brand-new website — and an **unconfigured AI chatbot**.
Your job: turn the placeholder bot into the gym's real assistant (memberships,
class schedule, trial sessions). All tasks and grading criteria are in
**[EXERCISE.md](EXERCISE.md)**.

## Quick start

```bash
npm install
cp .env.example .env     # then paste your free Gemini key inside
npm run dev              # → http://localhost:3000
```

Get a free API key at https://aistudio.google.com/apikey

## Project structure

```
├── public/              ← the website (browser side — no secrets!)
│   ├── index.html       ← page + chat widget markup
│   ├── css/style.css    ← styles (chat colors marked with TODO)
│   └── js/chat.js       ← chat logic + the BOT config you'll edit
├── server.js            ← backend: the only file that calls the LLM API
├── agent.js             ← the system prompt template — rename me!
├── .env.example         ← copy → .env, add your key
└── EXERCISE.md          ← your mission & grading
```

⚠️ Never commit your `.env` — the `.gitignore` protects you, don't fight it.
