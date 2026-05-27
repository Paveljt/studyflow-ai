import { useState } from "react";
import API from "../services/api";

function ChatTutorPage() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I’m your AI study tutor. Ask me to explain a concept, quiz you, or help you make a study plan.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!input.trim()) return;

    const userText = input;

    const userMessage = {
      sender: "user",
      text: userText,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await API.post("/ai/chat", {
        message: userText,
      });

      const botMessage = {
        sender: "bot",
        text: res.data.reply,
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "Sorry, I could not respond right now.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>AI Chat Tutor</h1>
      <p className="page-subtitle">
        Ask questions, get explanations, and practice study topics.
      </p>

      <div className="chat-card">
        <div className="chat-messages">
          {messages.map((message, index) => (
            <div
              key={index}
              className={
                message.sender === "user"
                  ? "chat-message user-message"
                  : "chat-message bot-message"
              }
            >
              {message.text}
            </div>
          ))}

          {loading && <div className="chat-message bot-message">Thinking...</div>}
        </div>

        <form className="chat-form" onSubmit={sendMessage}>
          <input
            type="text"
            placeholder="Ask your tutor..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          <button type="submit">{loading ? "Sending..." : "Send"}</button>
        </form>
      </div>
    </div>
  );
}

export default ChatTutorPage;