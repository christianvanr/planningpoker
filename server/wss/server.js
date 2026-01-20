// Node.js Secure WebSocket server for Planning Poker
const WebSocket = require('ws');
const https = require('https');
const fs = require('fs');

// SSL/TLS Certificate configuration
const serverOptions = {
  cert: fs.readFileSync('fullchain.pem'),
  key: fs.readFileSync('key.pem'),
  // Optional: include CA certificate if using a certificate chain
  // ca: fs.readFileSync('/path/to/your/ca_bundle.crt')
};

// Create HTTPS server
const server = https.createServer(serverOptions);

// Create WebSocket server attached to HTTPS server
const wss = new WebSocket.Server({ server });

let state = {};       // dynamic: player name -> vote
let revealed = false; // reveal status
let toastmessage = "";

// Helper function to log to console AND file
function logMessage(msg) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${JSON.stringify(msg)}\n`;
  
  console.log(logEntry.trim());
  
  // Append to log file
  fs.appendFile('planning-poker.log', logEntry, (err) => {
    if (err) console.error('Error writing to log file:', err);
  });
}

function broadcastState() {
  const message = JSON.stringify({ type: 'state', state, revealed });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

function broadcastToast() {
  const message = JSON.stringify({ type: 'toast', toastmessage });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

function broadcastReset() {
  const message = JSON.stringify({ type: 'reset' });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

wss.on('connection', (ws, req) => {
  const clientIp = req.socket.remoteAddress;
  logMessage({ event: 'connection', ip: clientIp });
  
  // Send current state to new client
  ws.send(JSON.stringify({ type: 'state', state, revealed }));

  ws.on('message', message => {
    try {
      const msg = JSON.parse(message);
      logMessage(msg);

      if (msg.type === 'vote') {
        const player = msg.player.trim();
        if (player) {
          state[player] = msg.value;
          revealed = false;
          broadcastState();
        }

      } else if (msg.type === 'reveal') {
        revealed = true;
        broadcastState();

      } else if (msg.type === 'reset') {
        state = {};
        revealed = false;
        broadcastReset();
        
      } else if (msg.type === 'toast') {
        toastmessage = msg.toastmessage;
        broadcastToast();
      }

    } catch (e) {
      const errorMsg = { error: 'Invalid message', details: e.message, raw: message };
      logMessage(errorMsg);
    }
  });

  ws.on('close', () => {
    logMessage({ event: 'disconnection', ip: clientIp });
  });

  ws.on('error', (error) => {
    logMessage({ event: 'error', ip: clientIp, error: error.message });
  });
});

// Start the HTTPS server on port 8080
server.listen(8080, () => {
  console.log('Planning Poker Secure WebSocket server running on wss://vanxxxx.nl:8080');
  logMessage({ event: 'server_start', protocol: 'wss', port: 8080 });
});

// Handle server errors
server.on('error', (error) => {
  console.error('Server error:', error);
  logMessage({ event: 'server_error', error: error.message });
});
