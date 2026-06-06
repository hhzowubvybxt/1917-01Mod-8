import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { config } from './config';
import routes from './routes';
import { mediasoupService } from './services/MediasoupService';
import { SocketHandler } from './socket/SocketHandler';

async function main() {
  const app = express();
  const server = http.createServer(app);

  // 中间件
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
  }));
  app.use(express.json());

  // 路由
  app.use('/api', routes);

  // 健康检查
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 根路由
  app.get('/', (_req, res) => {
    res.json({ 
      name: 'MediaSoup Video Chat Server',
      version: '1.0.0',
      endpoints: {
        health: '/health',
        api: '/api',
        rooms: '/api/rooms',
      }
    });
  });

  // Socket.IO
  const io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  // 初始化 MediaSoup
  await mediasoupService.init();

  // 初始化 Socket 处理器
  new SocketHandler(io);

  // 启动服务器
  server.listen(config.server.port, '0.0.0.0', () => {
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log('   🎬 MediaSoup Video Chat Server');
    console.log('═══════════════════════════════════════════════');
    console.log('');
    console.log('   ✅ Startup Success');
    console.log('');
    console.log(`   🌐 Server: http://localhost:${config.server.port}`);
    console.log(`   📡 API: http://localhost:${config.server.port}/api`);
    console.log(`   🔌 WebSocket: ws://localhost:${config.server.port}`);
    console.log('');
    console.log('═══════════════════════════════════════════════');
    console.log('');
  });
}

main().catch((error) => {
  console.error('服务器启动失败:', error);
  process.exit(1);
});
