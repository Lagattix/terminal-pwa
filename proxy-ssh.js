// proxy-ssh.js - Node.js script to run on Windows PC
// This creates a WebSocket server that proxies SSH sessions
// The PWA connects to this WebSocket instead of directly to SSH

const ssh = require('ssh2');
const WebSocket = require('ws');
const net = require('net');

// Configuration
const WS_PORT = 9999;  // WebSocket port PWA connects to
const SSH_PORT = 22;   // SSH server port (must match your OpenSSH config)
const HOST = 'localhost';

// Create WebSocket server
const wss = new WebSocket.Server({ port: WS_PORT });

console.log(`🖥️ SSH Proxy Server avviato`);
console.log(`   WebSocket listening on port ${WS_PORT}`);
console.log(`   SSH Server targeting port ${SSH_PORT}`);
console.log(`   Connetti la PWA all'indirizzo: ws://${HOST}:${WS_PORT}`);
console.log('');

// Handle WebSocket connections from PWA
wss.on('connection', function connection(ws) {
  console.log('📱 PWA connected');

  // Create SSH connection to local OpenSSH server
  const conn = new ssh.Client({
    host: HOST,
    port: SSH_PORT,
    username: process.env.SSH_USER || 'laggi', // Your Windows username
    // password: process.env.SSH_PASS, // Optional: set env var for password auth
    // For password-less: make sure ssh-keygen + ssh-copy-id localhost is done
  });

  conn.on('ready', function() {
    console.log('✅ SSH connection established');
    ws.write('SSH READY\r\n');
  }).on('error', function(err) {
    console.error('❌ SSH error:', err.message);
    ws.write(`SSH ERROR: ${err.message}\r\n`);
    ws.end();
  }).on('end', function() {
    console.log('🔚 SSH connection ended');
    ws.end();
  });

  // Handle input from PWA -> SSH
  ws.on('message', function(data) {
    if (typeof data === 'string') {
      conn.write(data);
    }
  });

  // Handle SSH output -> PWA
  conn.on('data', function(data) {
    ws.send(data);
  });

  // Clean up
  ws.on('close', function() {
    console.log('📴 PWA disconnected');
    conn.end();
  });
});

wss.on('error', function(err) {
  console.error('WebSocket error:', err);
});

process.on('SIGINT', function() {
  console.log('\n🛑 Shutting down...');
  wss.close();
  process.exit(0);
});