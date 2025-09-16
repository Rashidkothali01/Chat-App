import React, { useState, useEffect, useRef } from "react";

// Utility: generate random username + color
const randomUsername = "User" + Math.floor(Math.random() * 1000);
const avatarColors = [
  "bg-pink-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-500",
  "bg-purple-500",
];
const randomAvatarColor =
  avatarColors[Math.floor(Math.random() * avatarColors.length)];

function App() {
  const [ws, setWs] = useState(null);
  const [inputMessage, setInputMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [connectionStatus, setConnectionStatus] = useState("Connecting...");
  const [isTyping, setIsTyping] = useState(false);

  const clientId = useRef(crypto.randomUUID());
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:8080");

    socket.onopen = () => setConnectionStatus("🟢 Connected");
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      setMessages((prevMessages) => [...prevMessages, message]);
    };
    socket.onclose = () => setConnectionStatus("🔴 Disconnected");
    socket.onerror = () => setConnectionStatus("⚠️ Connection Error!");
    setWs(socket);

    return () => socket.close();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = () => {
    if (ws && ws.readyState === WebSocket.OPEN && inputMessage.trim()) {
      const messageObject = {
        senderId: clientId.current,
        username: randomUsername,
        avatarColor: randomAvatarColor,
        text: inputMessage,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      ws.send(JSON.stringify(messageObject));
      setInputMessage("");
      setIsTyping(false);
    }
  };

  const handleKeyPress = (event) => {
    if (event.key === "Enter") sendMessage();
  };

  const handleInputChange = (e) => {
    setInputMessage(e.target.value);
    setIsTyping(true);

    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => setIsTyping(false), 1500);
  };

  return (
    <div className="flex flex-col h-screen font-sans bg-gradient-to-tr from-indigo-900 via-gray-900 to-black text-white">
      {/* Header */}
      <header className="p-5 flex justify-between items-center bg-black/40 backdrop-blur-md border-b border-gray-800 shadow-lg">
        <h1 className="text-2xl font-bold tracking-wide text-indigo-400">
          ChatWave 🌊
        </h1>
        <span className="text-sm">{connectionStatus}</span>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-6 py-6 space-y-5 scrollbar-thin scrollbar-thumb-indigo-600 scrollbar-track-transparent">
        {messages.map((msg, index) => {
          const isSender = msg.senderId === clientId.current;
          return (
            <div
              key={index}
              className={`flex items-end space-x-3 ${
                isSender ? "justify-end" : "justify-start"
              }`}
            >
              {!isSender && (
                <div
                  className={`w-9 h-9 flex items-center justify-center rounded-full ${msg.avatarColor} text-white font-bold`}
                >
                  {msg.username.charAt(0)}
                </div>
              )}
              <div
                className={`flex flex-col max-w-sm px-4 py-3 rounded-2xl shadow-md ${
                  isSender
                    ? "bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-br-none"
                    : "bg-gray-800 text-gray-100 rounded-bl-none"
                }`}
              >
                {!isSender && (
                  <span className="text-xs font-semibold opacity-70">
                    {msg.username}
                  </span>
                )}
                <p className="text-sm leading-relaxed">{msg.text}</p>
                <span className="text-xs opacity-50 mt-1 self-end">
                  {msg.time}
                </span>
              </div>
              {isSender && (
                <div
                  className={`w-9 h-9 flex items-center justify-center rounded-full ${randomAvatarColor} text-white font-bold`}
                >
                  {randomUsername.charAt(0)}
                </div>
              )}
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start items-center space-x-2 text-gray-400 text-sm italic">
            <span>💬 You are typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-5 bg-black/40 backdrop-blur-md border-t border-gray-800">
        <div className="flex items-center bg-gray-800/80 rounded-full px-5 py-3 shadow-lg space-x-3">
          <input
            type="text"
            value={inputMessage}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 bg-transparent focus:outline-none text-sm"
          />
          <button
            onClick={sendMessage}
            className="bg-indigo-600 hover:bg-indigo-700 transition-all px-5 py-2 rounded-full font-medium text-sm shadow-md"
          >
            ➤
          </button>
        </div>
      </footer>
    </div>
  );
}

export default App;
