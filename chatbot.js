// ------------------------------
// CHATBOT INITIAL SETUP
// ------------------------------
document.addEventListener("DOMContentLoaded", () => {

  const chatBtn = document.getElementById("chatbotButton");
  const chatWindow = document.getElementById("chatbotWindow");
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");
  const badge = document.getElementById("chatbotBadge");

  // Show welcome message when chatbot opens FIRST time
  let welcomeShown = false;

  // Toggle chatbot open/close
  chatBtn.addEventListener("click", () => {
    
    // Remove badge when user opens the chat
    if (badge) badge.style.display = "none";

    // Show chat window
    chatWindow.style.display =
      chatWindow.style.display === "block" ? "none" : "block";

    // Show welcome message (only first time)
    if (!welcomeShown && chatWindow.style.display === "block") {
      addBotMessage(
        "Hello there! I'm your friendly AI financial assistant, here to help Indian MSMEs with loans, credit score, financial planning and more. How can I assist you today?"
      );
      welcomeShown = true;
    }
  });

  // Press Enter to send message
  chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") sendChat();
  });
});

// ------------------------------
// SEND CHAT MESSAGE
// ------------------------------
async function sendChat() {
  const input = document.getElementById("chatInput");
  const messages = document.getElementById("chatMessages");

  const userText = input.value.trim();
  if (userText === "") return;

  // Show user message
  addUserMessage(userText);
  input.value = "";

  // Show typing bubble
  const typing = addTypingBubble();

  try {
    // Send message to N8N webhook
    const response = await fetch("https://rampraveencse.app.n8n.cloud/webhook/Chatbot", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({ message: userText })
    });

    if (!response.ok) throw new Error("Network issue");

    const data = await response.json();

    // Remove typing bubble
    typing.remove();

    // Get AI reply (safe fallback)
    const botReply =
      data?.output ??
      data?.reply ??
      data?.[0]?.json?.output ??
      "⚠️ No reply received from server.";

    addBotMessage(botReply);

  } catch (err) {
    console.error("Chatbot Error:", err);
    typing.remove();
    addBotMessage("⚠️ Something went wrong. Please try again.");
  }
}

// ------------------------------
// UI MESSAGE HELPERS
// ------------------------------
function addUserMessage(text) {
  const messages = document.getElementById("chatMessages");
  messages.innerHTML += `
    <div class="user-msg" style="
      background:#4f46e5;
      color:white;
      padding:10px 14px;
      border-radius:10px;
      margin-bottom:10px;
      max-width:80%;
      margin-left:auto;
      width:fit-content;
    ">
      ${escapeHtml(text)}
    </div>
  `;
  messages.scrollTop = messages.scrollHeight;
}

function addBotMessage(text) {
  const messages = document.getElementById("chatMessages");
  messages.innerHTML += `
    <div class="bot-msg" style="
      background:#f3f4f6;
      color:#111827;
      padding:10px 14px;
      border-radius:10px;
      margin-bottom:10px;
      max-width:80%;
      width:fit-content;
    ">
      ${escapeHtml(text)}
    </div>
  `;
  messages.scrollTop = messages.scrollHeight;
}

function addTypingBubble() {
  const messages = document.getElementById("chatMessages");
  const bubble = document.createElement("div");
  bubble.id = "typingBubble";
  bubble.style = `
    background:#f3f4f6;
    padding:10px 14px;
    border-radius:10px;
    width:fit-content;
    margin-bottom:10px;
    font-style:italic;
    opacity:0.7;
  `;
  bubble.textContent = "AI is typing...";
  messages.appendChild(bubble);
  messages.scrollTop = messages.scrollHeight;
  return bubble;
}

// ------------------------------
// SAFE HTML ESCAPE
// ------------------------------
function escapeHtml(unsafe) {
  return unsafe
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
