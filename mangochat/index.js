#!/usr/bin/env node

const WebSocket = require('ws');
const readline = require('readline');
const { program } = require('commander');
const pc = require('picocolors');

program
  .name('mangochat')
  .description('Secure 1-to-1 Real-time Terminal Chat')
  .version('1.0.0')
  .option('-u, --username <name>', 'Your chat username')
  .option('-s, --server <url>', 'MangoChat Server URL', 'https://mangochat-backend.onrender.com')
  .parse(process.argv);

const options = program.opts();
let username = options.username ? options.username.trim() : null;
let serverUrl = options.server.trim();

// Normalize server URL (handle ws://, wss://, http://, https:// conversions)
if (serverUrl.startsWith('http://')) {
  serverUrl = serverUrl.replace('http://', 'ws://');
} else if (serverUrl.startsWith('https://')) {
  serverUrl = serverUrl.replace('https://', 'wss://');
} else if (!serverUrl.startsWith('ws://') && !serverUrl.startsWith('wss://')) {
  serverUrl = 'wss://' + serverUrl;
}

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: pc.yellow('You > ')
});

// Helper function to print logs cleanly without overwriting the user's current input line
function printMessage(message) {
  // Move cursor to beginning of line, clear everything to the right, print, then redraw prompt
  readline.clearLine(process.stdout, 0);
  readline.cursorTo(process.stdout, 0);
  console.log(message);
  rl.prompt(true); // Redraws the prompt and any partial text the user already typed!
}

async function start() {
  // 1. Get Username if missing
  if (!username) {
    console.log(pc.bold(pc.yellow('\n🥭 Welcome to MangoChat! 🥭')));
    await new Promise((resolve) => {
      rl.question(pc.bold('Enter your username: '), (answer) => {
        username = answer.trim() || `User_${Math.floor(Math.random() * 1000)}`;
        resolve();
      });
    });
  }

  console.log(pc.cyan(`\n🔌 Connecting to MangoChat Server at ${serverUrl}...`));

  // 2. Connect to WebSocket Server
  const ws = new WebSocket(serverUrl);

  ws.on('open', () => {
    printMessage(pc.green('✅ Connected successfully! Joining private room...'));
    
    // Join private 1-to-1 session
    ws.send(JSON.stringify({
      type: 'join',
      username: username
    }));

    // Start prompt loop
    rl.prompt();
  });

  ws.on('message', (dataBuffer) => {
    try {
      const data = JSON.parse(dataBuffer.toString());

      if (data.type === 'system') {
        printMessage(pc.italic(pc.cyan(data.message)));
        return;
      }

      if (data.type === 'chat') {
        printMessage(`${pc.bold(pc.magenta(data.username))} > ${data.text}`);
        return;
      }

    } catch (e) {
      printMessage(pc.red('⚠️ Received malformed message from server.'));
    }
  });

  ws.on('close', (code, reason) => {
    printMessage(pc.bold(pc.red('\n🔌 Disconnected from server.')) + (reason ? pc.red(` Reason: ${reason.toString()}`) : ''));
    process.exit(0);
  });

  ws.on('error', (err) => {
    printMessage(pc.bold(pc.red(`❌ Connection Error: ${err.message}`)));
    process.exit(1);
  });

  // Handle user inputs
  rl.on('line', (line) => {
    const text = line.trim();
    if (!text) {
      rl.prompt();
      return;
    }

    // Local commands check
    if (text === '/exit' || text === '/quit') {
      ws.close();
      process.exit(0);
    }

    if (text === '/help') {
      printMessage(pc.italic(pc.yellow('Commands: /exit or /quit to disconnect.')));
      rl.prompt();
      return;
    }

    // Send chat event to the server
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'chat',
        text: text
      }));
    } else {
      printMessage(pc.red('❌ Cannot send: Connection is offline.'));
    }

    rl.prompt();
  });
}

start();
