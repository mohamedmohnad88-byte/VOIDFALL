# VOIDFALL

A tactical multiplayer FPS prototype that runs in the browser. The client is Three.js; the server is Node.js with Socket.IO and keeps authoritative game state.

## Run it

```bash
cd server
npm install
node server.js
```

Then open http://localhost:3000 in your browser.

To play with someone on the same network, open `http://<your-ip>:3000` from the other device. The server listens on all interfaces and prints its URL on startup.

## Layout

- `public/` - client: `index.html`, `main.js`, `player.js`, `weapons.js`, `arena.js`, `style.css`
- `server/` - authoritative server: `server.js`, `match.js`
- `AUDIT_REPORT.md` - audit notes on features, bugs and performance

## Requirements

Node.js 18 or newer (20 recommended).

## Controls

Desktop: WASD to move, mouse to look, left click to shoot, number keys to switch weapons. Mobile: on-screen joystick and fire button.
