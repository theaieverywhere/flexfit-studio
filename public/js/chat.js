// ═══════════════════════════════════════════════════════════════
//  CHAT WIDGET — the frontend half of the integration
// ═══════════════════════════════════════════════════════════════
//
//  ⚠️ STUDENT TASK: configure your bot's identity here!
//  These three values control everything the visitor sees.
//
const BOT = {
  name: "Assistant",                               // TODO: give it a real name!
  avatar: "💬",                                    // TODO: pick an emoji that fits
  tagline: "not configured yet",                   // TODO: a short subtitle
  greeting: "Hello! I'm the website assistant. My developers haven't configured me yet — but you can still try to chat with me!", // TODO
};
//
//  KEY IDEAS in this file:
//  1. The browser NEVER talks to the Gemini API directly and NEVER
//     sees the API key. It only talks to OUR server at /api/chat.
//  2. The conversation history lives in a simple array and the
//     WHOLE history is sent with every message — the LLM API is
//     stateless (it has no memory between requests).
// ═══════════════════════════════════════════════════════════════

// ── The conversation history (this IS the bot's "memory") ──────
const history = [];

// ── Grab the HTML elements ──────────────────────────────────────
const toggleBtn  = document.getElementById("chat-toggle");
const panel      = document.getElementById("chat-panel");
const closeBtn   = document.getElementById("chat-close");
const messagesEl = document.getElementById("chat-messages");
const form       = document.getElementById("chat-form");
const input      = document.getElementById("chat-input");
const sendBtn    = document.getElementById("chat-send");

// ── Apply the BOT config to the UI ──────────────────────────────
document.getElementById("bot-name").textContent = BOT.name;
document.getElementById("bot-tagline").textContent = BOT.tagline;
document.getElementById("bot-avatar").textContent = BOT.avatar;
toggleBtn.textContent = BOT.avatar;
input.placeholder = `Ask ${BOT.name} anything…`;

// ── Open / close the chat panel ─────────────────────────────────
function openChat() {
  panel.classList.remove("hidden");
  input.focus();
  if (messagesEl.children.length === 0) {
    addBubble("assistant", BOT.greeting); // hardcoded greeting — no API call
  }
}
toggleBtn.addEventListener("click", () =>
  panel.classList.contains("hidden") ? openChat() : panel.classList.add("hidden")
);
closeBtn.addEventListener("click", () => panel.classList.add("hidden"));

// ── Helper: add a message bubble ────────────────────────────────
function addBubble(role, text) {
  const div = document.createElement("div");
  div.className = `msg ${role}`;
  div.textContent = text; // textContent = safe, no HTML injection
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
}

// ── The main flow: user sends a message ─────────────────────────
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  // 1. Show the user's message and remember it
  addBubble("user", text);
  history.push({ role: "user", content: text });
  input.value = "";
  sendBtn.disabled = true;

  // 2. Typing indicator while we wait
  const typing = addBubble("assistant", `${BOT.name} is thinking`);
  typing.classList.add("typing");

  try {
    // 3. ★ Send the WHOLE conversation to OUR server ★
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: history }),
    });
    const data = await res.json();
    typing.remove();

    if (!res.ok) {
      addBubble("error", data.error || "Something went wrong.");
      return;
    }

    // 4. Show the reply and remember it too — that's how the bot
    //    "remembers" the conversation on the next request.
    addBubble("assistant", data.reply);
    history.push({ role: "assistant", content: data.reply });
  } catch {
    typing.remove();
    addBubble("error", "Can't reach the server — is it running? (npm start)");
  } finally {
    sendBtn.disabled = false;
    input.focus();
  }
});
