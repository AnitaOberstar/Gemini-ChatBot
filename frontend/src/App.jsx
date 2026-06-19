import { useEffect, useRef, useState } from "react";
import "./App.css";

export default function App() {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [totalTimeMs, setTotalTimeMs] = useState(0);

  const formatMs = (ms) => {
    const s = Math.floor(ms / 1000);
    const rest = ms % 1000;
    return `${s}.${String(rest).padStart(3, "0")}s`;
  };

  useEffect(() => {
    // connect once
    const sock = new WebSocket("ws:gemini-chatbot-lvsv.onrender.com/");

    sock.onopen = () => {
      console.log("ws open");
      setConnected(true);
    };

    sock.onclose = () => {
      console.log("ws closed");
      setConnected(false);
    };

    sock.onmessage = (e) => {
      let data;
      try {
        data = JSON.parse(e.data);
      } catch (e) {
        console.log("weird msg:", e.data);
        return;
      }

      if (data.type === "ANSWER") {
        const { question, answer, durationMs } = data.payload;

        setMessages((old) => [
          ...old,
          { role: "user", text: question },
          { role: "bot", text: answer, durationMs }
        ]);

        setTotalTimeMs((t) => t + durationMs);
      }

      if (data.type === "ERROR") {
        setMessages((old) => [...old, { role: "bot", text: "Server broke" }]);
      }
    };

    wsRef.current = sock;

    return () => sock.close();
  }, []);

  const sendMessage = () => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const q = input.trim();
    if (!q) return;

    setInput("");

    ws.send(JSON.stringify({
      type: "QUESTION",
      payload: { question: q }
    }));
  };

  return (
    <div className="app">
      <h1>Gemini Chat</h1>

      <div className="timer">
        <b>Total time:</b> {formatMs(totalTimeMs)}
      </div>

      <div className="chat-box">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="msg-role">{m.role === "user" ? "You" : "Bot"}</div>
            <div className="msg-text">{m.text}</div>
            {m.durationMs && (
              <div className="msg-meta">
                Took: {formatMs(m.durationMs)}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="input-area">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type something..."
        />
        <button onClick={sendMessage} disabled={!connected}>
          Send
        </button>
      </div>
    </div>
  );
}
