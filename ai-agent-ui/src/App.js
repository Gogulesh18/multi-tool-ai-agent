import { useState, useRef, useEffect } from "react";

// Typing animation
function TypingText({ text }) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i));
      i++;
      if (i > text.length) clearInterval(interval);
    }, 15);

    return () => clearInterval(interval);
  }, [text]);

  return <span>{displayed}</span>;
}

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input) return;

    setHistory((prev) => [input, ...prev]);

    const userMsg = { type: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);

    setLoading(true);

    try {
      const response = await fetch("https://ai-agent-backend-fm1o.onrender.com/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: input }),
      });

      const data = await response.json();

      const botMsg = { type: "bot", text: data.response };
      setMessages((prev) => [...prev, botMsg]);

    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { type: "bot", text: "⚠️ Backend error" },
      ]);
    }

    setLoading(false);
    setInput("");
  };

  return (
    <div className="h-screen flex bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* 🔥 Sidebar */}
      <div className="w-64 bg-gray-900/80 backdrop-blur-xl border-r border-gray-800 p-4 flex flex-col">

        {/* Title */}
        <div className="text-lg font-bold mb-4 text-center">
          💬 Chats
        </div>

        {/* New Chat Button */}
        <button
          onClick={() => setMessages([])}
          className="mb-4 p-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition"
        >
          + New Chat
        </button>

        {/* History */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {history.map((item, index) => (
            <div
              key={index}
              className="p-2 bg-gray-800 rounded-lg text-sm cursor-pointer hover:bg-gray-700 transition truncate"
            >
              {item}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-xs text-gray-400 mt-4 text-center">
          AI Agent v1 🚀
        </div>
      </div>

      {/* 🔥 Main Chat */}
      <div className="flex-1 flex flex-col">

        {/* Header */}
        <div className="p-4 text-center text-xl font-bold border-b border-gray-800 backdrop-blur-md bg-black/40">
          🤖 Multi-Tool AI Agent
        </div>

        {/* Chat Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`max-w-xl p-4 rounded-2xl shadow-lg ${
                msg.type === "user"
                  ? "bg-blue-600 ml-auto"
                  : "bg-gray-800"
              }`}
            >
              {msg.type === "bot" ? (
                <TypingText text={msg.text} />
              ) : (
                msg.text
              )}
            </div>
          ))}

          {loading && (
            <div className="text-gray-400 animate-pulse">
              🤖 Thinking...
            </div>
          )}

          <div ref={bottomRef}></div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-800 flex gap-3 backdrop-blur-md bg-black/40">
          <input
            className="flex-1 p-3 bg-gray-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything..."
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />

          <button
            onClick={sendMessage}
            className="bg-blue-600 px-5 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Send 🚀
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;