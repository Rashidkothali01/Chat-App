// Import the WebSocket library
const WebSocket = require("ws");

// Define the port number for the server
const PORT = 8080;

// Create a new WebSocket server instance
const wss = new WebSocket.Server({ port: PORT });

// This message will be logged when the server starts successfully
console.log(`✅ WebSocket server started on ws://localhost:${PORT}`);

// The 'connection' event is fired when a new client connects to the server.
// The 'ws' object represents the individual connection to that client.
wss.on("connection", (ws) => {
  console.log("🚀 A new client has connected!");

  // The 'message' event is fired when the server receives a message from a client.
  // The 'message' parameter is the data received.
  ws.on("message", (message) => {
    console.log(`Received message: ${message}`);

    // Broadcast the received message to all connected clients.
    // We iterate over each client in the 'clients' set.
    wss.clients.forEach((client) => {
      // We check if the client's connection is still open before sending.
      if (client.readyState === WebSocket.OPEN) {
        // We use client.send() to transmit the message.
        // It's good practice to convert the message to a string.
        client.send(message.toString());
      }
    });
  });

  // The 'close' event is fired when a client disconnects.
  ws.on("close", () => {
    console.log("❌ A client has disconnected.");
  });

  // The 'error' event is fired if an error occurs on the connection.
  ws.on("error", (error) => {
    console.error("WebSocket error observed:", error);
  });
});
