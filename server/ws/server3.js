// aNode.js WebSocket server for Planning Poker
const WebSocket = require('ws');
const fs = require('fs');
const wss = new WebSocket.Server({ port: 8080 });

let state = {};       // dynamic: player name -> vote
let revealed = false; // reveal status
let toastmessage = "";
// Helper function to log to console AND file
function logMessage(msg) {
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

wss.on('connection', ws => {
  // Send current state to new client
  ws.send(JSON.stringify({ type: 'state', state, revealed }));

  ws.on('message', message => {
    try {
      const msg = JSON.parse(message);
      logMessage(msg); // log to console + file

      if (msg.type === 'vote') {
        const player = msg.player.trim();
        if (player) {
          state[player] = msg.value;
          revealed = false; // hide until reveal
          broadcastState();
        }

      } else if (msg.type === 'reveal') {
        revealed = true;
        broadcastState();

      } else if (msg.type === 'reset') {
        state = {};        // clear all votes
        revealed = false;
        broadcastReset();  // notify all clients explicitly
      } else if (msg.type === 'toast') {
          toastmessage = msg.toastmessage;
          broadcastToast();
      }

    } catch (e) {
      const errorMsg = { error: 'Invalid message', details: e.message, raw: message };
      logMessage(errorMsg);
    }
  });
});

console.log('Planning Poker WebSocket server running on ws://localhost:8080');
