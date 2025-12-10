# Realtime Updates Demo

A comprehensive demonstration of 5 different real-time communication methods, comparing their behavior, efficiency, and use cases. 
Using vibe coding to build with **Go (Gin)** for the backend and **React** for the frontend

![Go](https://img.shields.io/badge/Go-1.24+-00ADD8?style=flat&logo=go)
![React](https://img.shields.io/badge/React-18+-61DAFB?style=flat&logo=react)

## 🚀 Features

This demo showcases **5 real-time communication methods**:

1. **⏱️ Short Polling** - Client polls server every 1 second
2. **⏳ Long Polling** - Server holds connection until message arrives (up to 30s)
3. **📡 Server-Sent Events (SSE)** - One-way server push over persistent HTTP
4. **🔌 WebSocket** - Full-duplex bidirectional communication
5. **🌐 WebRTC** - Peer-to-peer data channel with ultra-low latency

Each method displays:
- ✅ Real-time connection status
- 📊 Message counter to track updates
- 📝 Explanation of how it works
- 🎨 Beautiful, modern UI with smooth animations

## 📁 Project Structure

```
realtime-updates-demo/
├── backend/                    # Go backend (Gin framework)
│   ├── main.go                # Server entry point, routes setup
│   ├── broadcaster/           # Message broadcasting system
│   │   └── broadcaster.go     # Manages subscriptions & broadcasts
│   └── handlers/              # Protocol-specific handlers
│       ├── polling.go         # Short polling (immediate response)
│       ├── longpolling.go     # Long polling (blocks until message)
│       ├── sse.go             # Server-Sent Events
│       ├── websocket.go       # WebSocket handler
│       └── webrtc.go          # WebRTC signaling & DataChannel
│
├── frontend/                  # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx           # Main application layout
│   │   ├── index.css         # Global styles & theme
│   │   └── components/       # React components
│   │       ├── ControlPanel.jsx    # Broadcast message sender
│   │       ├── ShortPolling.jsx    # Short polling client
│   │       ├── LongPolling.jsx     # Long polling client
│   │       ├── SSE.jsx             # SSE client
│   │       ├── WebSocket.jsx       # WebSocket client
│   │       ├── WebRTC.jsx          # WebRTC client
│   │       └── MessageList.jsx     # Message display component
│   ├── package.json
│   └── vite.config.js
│
└── README.md                  # This file
```

## 🛠️ Tech Stack

### Backend
- **Go 1.24+** - High-performance backend language
- **Gin** - Fast HTTP web framework with middleware support
- **gorilla/websocket** - WebSocket implementation
- **pion/webrtc** - WebRTC library for Go
- **CORS** enabled for local development

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool and dev server
- **Ant Design** - Beautiful component library
- **Native WebSocket API** - Browser WebSocket support
- **EventSource API** - Browser SSE support
- **WebRTC API** - Browser peer-to-peer support

## 🏃 How to Run

### Prerequisites

- **Go 1.24+** - [Download Go](https://golang.org/dl/)
- **Node.js 18+** - [Download Node.js](https://nodejs.org/)
- **npm** or **yarn**

### 1. Start project

Start backend

```bash
cd backend
go mod tidy          # Install dependencies
go run main.go       # Start server on :8080
```

The backend will start on `http://localhost:8080` with the following endpoints:
- `GET /polling` - Short polling endpoint
- `GET /longpolling` - Long polling endpoint
- `GET /sse` - Server-Sent Events endpoint
- `GET /websocket` - WebSocket upgrade endpoint
- `POST /webrtc` - WebRTC signaling endpoint
- `POST /broadcast` - Broadcast message to all clients

Start Frontend

```bash
cd frontend
npm install          # Install dependencies
npm run dev          # Start dev server on :5173
```

Or use Makefile
```bash
make start
```

The frontend will be available at `http://localhost:5173`

### 3. Test the Demo

1. Open your browser to `http://localhost:5173`
2. You should see 5 cards, each representing a different real-time method
3. All methods should show "Connected" status (except Short Polling shows "Polling")
4. Type a message in the **Control Panel** and click **Send Broadcast**
5. Watch all 5 methods receive the message simultaneously
6. Observe the message counter badge on each card

## 🎯 How Each Method Works

### Short Polling
```javascript
// Client polls every 1 second
setInterval(() => {
  fetch('/polling').then(res => res.json())
}, 1000);
```
- ❌ **Inefficient** - Constant requests even when no updates
- ✅ **Simple** - Easy to implement
- ⚠️ **Latency** - Up to 1 second delay

### Long Polling
```javascript
// Client waits for server response
async function poll() {
  const res = await fetch('/longpolling'); // Blocks up to 30s
  const data = await res.json();
  poll(); // Immediately reconnect
}
```
- ✅ **More efficient** - Server holds connection until message
- ✅ **Lower latency** - Immediate response when message arrives
- ⚠️ **Still polling** - Client must reconnect after each message

### Server-Sent Events (SSE)
```javascript
const eventSource = new EventSource('/sse');
eventSource.onmessage = (event) => {
  console.log(event.data);
};
```
- ✅ **Persistent connection** - No reconnection needed
- ✅ **Built-in browser support** - Native EventSource API
- ✅ **Auto-reconnect** - Browser handles reconnection
- ❌ **One-way only** - Server → Client only

### WebSocket
```javascript
const ws = new WebSocket('ws://localhost:8080/websocket');
ws.onmessage = (event) => {
  console.log(JSON.parse(event.data));
};
```
- ✅ **Full-duplex** - Bidirectional communication
- ✅ **Low latency** - Real-time updates
- ✅ **Efficient** - Single persistent connection
- ✅ **Most popular** - Industry standard for real-time apps

### WebRTC
```javascript
const pc = new RTCPeerConnection();
const dc = pc.createDataChannel('updates');
dc.onmessage = (event) => {
  console.log(JSON.parse(event.data));
};
```
- ✅ **Peer-to-peer** - Direct connection (after signaling)
- ✅ **Ultra-low latency** - Fastest option
- ✅ **NAT traversal** - Works behind firewalls (with STUN/TURN)
- ⚠️ **Complex** - Requires signaling server for setup

## 🏗️ Architecture

### Backend Broadcasting System

The backend uses a **centralized broadcaster** that manages subscriptions:

```go
type Broadcaster struct {
    subscribers map[chan Message]bool
    mu          sync.Mutex
}
```

When a message is broadcast:
1. All protocol handlers subscribe to the broadcaster
2. Broadcaster sends message to all subscriber channels
3. Each handler delivers the message using its protocol

### Scalability

The architecture is designed to be **easily extensible**:

1. **Add new protocols**: Create a new handler in `/backend/handlers/`
2. **Subscribe to broadcaster**: Use `b.Subscribe()` and `b.Unsubscribe()`
3. **Register route**: Add route in `main.go`
4. **Create React component**: Add component in `/frontend/src/components/`

## 📊 Comparison Table

| Method | Latency | Efficiency | Complexity | Bidirectional | Browser Support |
|--------|---------|------------|------------|---------------|-----------------|
| Short Polling | High (1s) | ❌ Low | ✅ Simple | ❌ No | ✅ 100% |
| Long Polling | Medium | ⚠️ Medium | ✅ Simple | ❌ No | ✅ 100% |
| SSE | Low | ✅ High | ✅ Simple | ❌ No | ✅ 97%+ |
| WebSocket | Very Low | ✅ High | ⚠️ Medium | ✅ Yes | ✅ 98%+ |
| WebRTC | Ultra Low | ✅ High | ❌ Complex | ✅ Yes | ✅ 95%+ |

## 🎨 UI Features

- **Modern Design** - Clean, professional light theme
- **Smooth Animations** - Cards fade in, messages slide in
- **Status Indicators** - Real-time connection status with icons
- **Message Counters** - Badge showing number of messages received
- **Responsive Layout** - Works on desktop, tablet, and mobile
- **Explanatory Text** - Each method includes "How it works" description

## 🔧 Development

### Build for Production

**Backend:**
```bash
cd backend
go build -o server
./server
```

**Frontend:**
```bash
cd frontend
npm run build
# Serve the 'dist' folder with any static server
```

### Environment Variables

Backend uses default port `:8080`. To change:
```go
r.Run(":8080") // Change in main.go
```

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and use this project to learn about real-time communication methods!

## 📚 Learn More

- [WebSocket RFC 6455](https://tools.ietf.org/html/rfc6455)
- [Server-Sent Events Spec](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [WebRTC Documentation](https://webrtc.org/)
- [Gin Framework](https://gin-gonic.com/)
- [React Documentation](https://react.dev/)

---

**Built with ❤️ using Go + React + WebRTC**
