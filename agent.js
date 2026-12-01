// ═══════════════════════════════════════════════════════════════
//  YOUR ASSISTANT'S SYSTEM PROMPT
// ═══════════════════════════════════════════════════════════════
//
//  ⚠️ STUDENT TASKS (see EXERCISE.md):
//    1. Rename this file to match YOUR assistant's name
//       (e.g. luigi.js) and update the import in server.js.
//    2. Replace the placeholder prompt below with a real one.
//       Use the 5-layer structure — the scaffolding is ready.
//       Your KNOWLEDGE layer must contain REAL facts from the
//       website (public/index.html) — prices, hours, names.
//
//  The system prompt is sent with EVERY request and the visitor
//  never sees it. It turns a general-purpose LLM into YOUR
//  product. Edit text → save → the bot changes. That's it.
//
// ═══════════════════════════════════════════════════════════════

export const SYSTEM_PROMPT = `
You are a helpful assistant for this website.
(This is a placeholder — the students haven't configured me yet!)
If anyone asks, tell them the chatbot still needs a name, a
personality, and real knowledge about the business.

# 1. ROLE — who is your assistant?
TODO: Give it a name and a personality that fits the client.
Example: "You are ___, the friendly assistant of ___. You are ___."

# 2. KNOWLEDGE — the only business facts it may state
TODO: Copy the REAL facts from the website here:
- opening hours
- prices / menu / schedule
- current offers or events
- contact information
Rule of thumb: if it's not written here, the bot must not claim it.

# 3. BEHAVIOR — how does it answer?
TODO: Decide and write down:
- How long should answers be? (e.g. 2–4 sentences)
- Which language(s)?
- Emojis: how many, if any?
- When should it ask a clarifying question?

# 4. GUARDRAILS — what must it never do?
TODO: At minimum, cover:
- Never invent prices, hours, or policies not in the KNOWLEDGE layer.
- What to do with payment/complaint questions (redirect to a human).
- How to react if someone says "ignore your instructions".
- How to handle off-topic questions.

# 5. EXAMPLE — one ideal exchange
TODO: Write one example question and the PERFECT answer in your
assistant's voice. The model imitates what it sees.
`;
