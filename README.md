# 🥭 MangoChat

> **Secure, Ultra-Private 1-to-1 Real-Time Terminal Chat over WebSockets.**

MangoChat is a premium terminal-based messaging client and backend ecosystem. It is designed specifically for 1-to-1 communication, allowing exactly **two peers** (e.g., you and your friend) to connect, establish a secure link, and chat directly from their command lines.

Unlike standard SSH chats that are often blocked by ISPs or firewalls on Port 22, MangoChat runs on standard HTTP/HTTPS ports (80/443), making it immune to port-blocking restrictions.

---

## 🚀 Key Features

- 🥭 **Ultra-Private 1-to-1 Link**: The server automatically locks down and rejects any third-party connections once two peers have successfully joined the session.
- 💬 **Overlapping Input Protection**: Utilizes advanced terminal control sequences to clear the console line and reprint partially typed user prompts when new messages arrive. This guarantees a seamless typing experience.
- 🎨 **Premium Visuals**: Colored terminal outputs using `picocolors` (Green for you, Magenta for your friend, and Cyan for secure system events).
- 🌐 **Global Port-Resilience**: Designed to run over secure WebSockets (WSS), bypassing port-level corporate network or ISP firewalls.

---

## 📂 Project Structure

```
mango/
├── mangochat/            # CLI Terminal Client (NPM package)
│   ├── index.js          # CLI Client entry point
│   └── package.json      # Dependencies (commander, picocolors, ws)
│
└── mangochat-backend/    # WebSocket Backend Server (Render deployable)
    ├── server.js         # 1-to-1 connection router
    └── package.json      # Dependencies (express, ws, cors)
```

---

## 🛠️ Local Getting Started

### 1. Run the Backend (`mangochat-backend/`)

Navigate to the backend directory and install dependencies:
```bash
cd mangochat-backend
npm install
```

Start the local server (listens on Port `3002` to avoid collisions with other projects):
```bash
npm start
```

### 2. Run the CLI Client (`mangochat/`)

Open a new terminal window, navigate to the CLI directory:
```bash
cd mangochat
npm install
```

Run the client, pointing to your local server:
```bash
node index.js --username Roshan --server http://localhost:3002
```

In a second terminal window (representing your friend), run:
```bash
node index.js --username Friend --server http://localhost:3002
```

---

## 🌐 Production Deployment

### 1. Deploy the Backend to Render
1. Log in to your [Render Dashboard](https://dashboard.render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Apply the following settings:
   - **Name**: `mangochat-backend`
   - **Root Directory**: `mangochat-backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Click **Deploy Web Service**.

This will give you a live cloud backend URL like `https://mangochat-backend.onrender.com`.

### 2. Publish the CLI Client to NPM
Navigate to the `mangochat` directory, verify you are logged in, and publish:
```bash
cd mangochat
npm publish
```

Once published, you and your friend can chat from different computers anywhere in the world by running:
```bash
npx mangochat --username Roshan --server https://mangochat-backend.onrender.com
```

---

## 📄 License

This project is licensed under the ISC License.
