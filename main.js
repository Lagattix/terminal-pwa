// main.js - Terminal PWA with SSH connection
const TERM_BASE_URL = 'https://xterm.dev/xterm-js/';

let term = null;
let socket = null;
let isConnected = false;

// Initialize xterm.js
function initTerminal() {
  const termContainer = document.getElementById('terminal');

  term = new TERM_BASE_URL.XTerm({
    cursorBlink: true,
    fontFamily: "Fira Code, Consolas, 'Courier New', monospace",
    fontSize: 13,
    theme: {
      background: '#0d0d0d',
      foreground: '#c5c8c6',
      cursor: '#5fafd7',
      selection: '#264f78',
    },
    convertEol: true,
  });

  term.open(termContainer);

  // Add fit addon
  const fitAddon = new TERM_BASE_URL.FitAddon();
  term.loadAddon(fitAddon);
  fitAddon.fit();

  // Handle resize
  window.addEventListener('resize', () => fitAddon.fit());

  // Handle input from terminal to socket
  term.onData((data) => {
    if (isConnected && socket) {
      socket.send(data);
    }
  });

  // Handle messages from socket (SSH output) back to terminal
  if (socket) {
    socket.onmessage = function(event) {
      const data = event.data;
      if (data) {
        term.writeln(data);
      }
    };
  }

  term.writeln('Benvenuto nel terminale PWA');
  term.writeln('Connessione SSH in corso...');
  term.writeln('Digita "help" per istruzioni');
}

// Connect to SSH server on PC
async function connectSSH() {
  const ipInput = document.getElementById('pc-ip');
  const ip = ipInput.value.trim();

  if (!ip) {
    term.writeln('❌ Inserisci l\'indirizzo IP del PC');
    return;
  }

  const statusEl = document.getElementById('status');
  const connectBtn = document.getElementById('connect-btn');

  // Se siamo già connessi, disconnetti prima
  if (isConnected) {
    // Chiudi la socket esistente
    if (socket) {
      socket.close();
      socket = null;
    }
    isConnected = false;
    statusEl.textContent = 'Disconnessione...';
    statusEl.style.color = '#ffb500';
    connectBtn.disabled = true;
    connectBtn.textContent = 'Disconnessione...';

    setTimeout(() => {
      riavviaConnessione();
    }, 1000);
    return;
  }

  // Mostra stato connessione
  isConnected = false;
  statusEl.textContent = 'Connessione in corso...';
  statusEl.style.color = '#ffb500';
  connectBtn.disabled = true;
  connectBtn.textContent = 'Connessione...';

  try {
    // Crea una nuova connessione WebSocket al PC
    // Il PC sta eseguendo proxy-ssh.js sulla porta 9999
    const wsUrl = 'ws://' + ip + ':9999';
    socket = new WebSocket(wsUrl);

    socket.onopen = function() {
      console.log('WebSocket connesso a', wsUrl);
      isConnected = true;
      statusEl.textContent = `Connesso a ${ip}`;
      statusEl.style.color = '#a5d600';
      connectBtn.disabled = false;
      connectBtn.textContent = 'Connetti SSH';
      term.writeln('✅ Connessione SSH stabilita');
      term.writeln('$ ');
    };

    socket.onmessage = function(event) {
      const data = event.data;
      if (data) {
        term.writeln(data);
      }
    };

    socket.onerror = function(error) {
      console.error('WebSocket error:', error);
      term.writeln('❌ Errore di connessione WebSocket');
      isConnected = false;
      statusEl.textContent = 'Errore connessione';
      statusEl.style.color = '#cc6666';
      connectBtn.disabled = false;
      connectBtn.textContent = 'Connetti SSH';
    };

    socket.onclose = function() {
      console.log('WebSocket chiuso');
      isConnected = false;
      statusEl.textContent = 'Disconnesso';
      statusEl.style.color = '#5f5f5f';
      connectBtn.disabled = false;
      connectBtn.textContent = 'Connetti SSH';
      term.writeln('🔌 Disconnessione dalla sessione SSH');
    };

  } catch (err) {
    console.error('SSH connect error:', err);
    term.writeln('❌ Errore di connessione');
    term.writeln(`Dettaglio: ${err.message}`);

    statusEl.textContent = 'Errore connessione';
    statusEl.style.color = '#cc6666';
    connectBtn.disabled = false;
    connectBtn.textContent = 'Connetti SSH';
  }
}

function riavviaConnessione() {
  // Ricarica la PWA per reimpostare tutto
  term.writeln('🔄 Riavviando la connessione...');
  // Ricarica la pagina dopo breve pausa
  setTimeout(() => {
    window.location.reload();
  }, 500);
}

// Set up event listeners
document.getElementById('connect-btn').addEventListener('click', connectSSH);

// Handle Enter key in IP input
document.getElementById('pc-ip').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    connectSSH();
  }
});

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  initTerminal();
});
