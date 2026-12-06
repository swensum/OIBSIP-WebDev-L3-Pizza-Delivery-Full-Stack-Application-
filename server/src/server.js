import http from 'http';
import { Server as SocketServer } from 'socket.io';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';

async function main() {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  // Socket.IO is attached now; auth and rooms are added in the realtime phase.
  const io = new SocketServer(server, { cors: { origin: env.clientUrl, credentials: true } });
  app.set('io', io);

  server.listen(env.port, () => {
    console.log(`Forno API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
