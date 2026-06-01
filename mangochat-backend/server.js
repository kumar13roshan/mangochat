const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

// Track connected clients
const clients = new Map(); // Maps ws -> { username, joined }

// Express HTTP endpoints for health check and root
app.get('/', (req, res) => {
  res.send('<h1>🥭 MangoChat Server is Live!</h1><p>Secure 1-to-1 real-time terminal communication.</p>');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', activeClients: clients.size });
});

// Start Express Server
const server = app.listen(PORT, () => {
  console.log(`🚀 MangoChat Server running on http://localhost:${PORT}`);
});

// Start WebSocket Server
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('🔌 New connection attempt...');

  // 1-to-1 Limit Enforcement
  if (clients.size >= 2) {
    console.log('❌ Connection rejected: Room is full (2 clients already connected).');
    ws.send(JSON.stringify({ 
      type: 'system', 
      message: 'Connection rejected: This is a private 1-to-1 chat room and is currently full.' 
    }));
    ws.close(4003, 'Room full');
    return;
  }

  // Pre-initialize client state
  clients.set(ws, { username: 'Anonymous', joined: false });

  ws.on('message', (messageBuffer) => {
    try {
      const data = JSON.parse(messageBuffer.toString());

      // 1. Join Event
      if (data.type === 'join') {
        const username = data.username ? data.username.trim() : 'Anonymous';
        clients.set(ws, { username, joined: true });

        console.log(`👤 ${username} joined the chat.`);

        // Notify the other client if they are already connected
        broadcast({ 
          type: 'system', 
          message: `💬 ${username} has joined the chat! You can now start messaging.` 
        }, ws);

        // Send a welcoming message to the new client
        ws.send(JSON.stringify({ 
          type: 'system', 
          message: `🥭 Welcome to MangoChat, ${username}! Waiting for your friend to connect...` 
        }));

        // If two clients are now connected, announce to both that the private channel is fully open!
        if (clients.size === 2) {
          const clientList = Array.from(clients.values()).map(c => c.username);
          broadcastToAll({
            type: 'system',
            message: `🔒 Secure 1-to-1 connection established between: ${clientList.join(' and ')}`
          });
        }
        return;
      }

      // 2. Chat Message Event
      if (data.type === 'chat') {
        const clientInfo = clients.get(ws);
        if (!clientInfo || !clientInfo.joined) return;

        // Forward the message to the other peer
        broadcast({
          type: 'chat',
          username: clientInfo.username,
          text: data.text
        }, ws);
        return;
      }

    } catch (error) {
      console.error('❌ Error handling message:', error.message);
    }
  });

  ws.on('close', () => {
    const clientInfo = clients.get(ws);
    if (clientInfo) {
      console.log(`🔌 Connection closed: ${clientInfo.username}`);
      clients.delete(ws);

      // Notify the remaining client
      broadcast({
        type: 'system',
        message: `⚠️ ${clientInfo.username} has left the chat.`
      }, ws);
    }
  });

  ws.on('error', (err) => {
    console.error('❌ WebSocket Client Error:', err.message);
  });
});

// Helper: Send message to the other peer (excludes sender)
function broadcast(messageObj, senderWs) {
  const payload = JSON.stringify(messageObj);
  for (const clientWs of clients.keys()) {
    if (clientWs !== senderWs && clientWs.readyState === 1) { // 1 = OPEN
      clientWs.send(payload);
    }
  }
}

// Helper: Send message to all connected peers
function broadcastToAll(messageObj) {
  const payload = JSON.stringify(messageObj);
  for (const clientWs of clients.keys()) {
    if (clientWs.readyState === 1) {
      clientWs.send(payload);
    }
  }
}
