import { Server, Socket } from 'socket.io';
import { roomService } from '../services/RoomService';
import { mediasoupService } from '../services/MediasoupService';
import { types } from 'mediasoup';

type DtlsParameters = types.DtlsParameters;
type RtpCapabilities = types.RtpCapabilities;
type RtpParameters = types.RtpParameters;
type MediaKind = types.MediaKind;

interface JoinRoomData {
  roomId: string;
  role: 'anchor' | 'client';
}

interface CreateTransportData {
  roomId: string;
  direction: 'send' | 'recv';
}

interface ConnectTransportData {
  roomId: string;
  transportId: string;
  dtlsParameters: DtlsParameters;
}

interface ProduceData {
  roomId: string;
  transportId: string;
  kind: MediaKind;
  rtpParameters: RtpParameters;
}

interface ConsumeData {
  roomId: string;
  producerId: string;
  rtpCapabilities: RtpCapabilities;
}

interface ResumeConsumerData {
  roomId: string;
  consumerId: string;
}

export class SocketHandler {
  private io: Server;
  private socketRoomMap: Map<string, { roomId: string; peerId: string }> = new Map();

  constructor(io: Server) {
    this.io = io;
    this.setupEventHandlers();
  }

  private setupEventHandlers(): void {
    this.io.on('connection', (socket: Socket) => {
      console.log(`[Socket] 客户端连接: ${socket.id}`);

      socket.on('joinRoom', (data, callback) => this.handleJoinRoom(socket, data, callback));
      socket.on('leaveRoom', (data, callback) => this.handleLeaveRoom(socket, data, callback));
      socket.on('getRouterRtpCapabilities', (data, callback) => this.handleGetRtpCapabilities(socket, data, callback));
      socket.on('createTransport', (data, callback) => this.handleCreateTransport(socket, data, callback));
      socket.on('connectTransport', (data, callback) => this.handleConnectTransport(socket, data, callback));
      socket.on('produce', (data, callback) => this.handleProduce(socket, data, callback));
      socket.on('consume', (data, callback) => this.handleConsume(socket, data, callback));
      socket.on('resumeConsumer', (data, callback) => this.handleResumeConsumer(socket, data, callback));
      socket.on('disconnect', () => this.handleDisconnect(socket));
    });
  }

  private async handleJoinRoom(socket: Socket, data: JoinRoomData, callback: Function): Promise<void> {
    try {
      const { roomId, role } = data;
      const room = roomService.getRoom(roomId);

      if (!room) {
        callback({ error: '房间不存在' });
        return;
      }

      // 获取或创建 Router
      const router = await roomService.getOrCreateRouter(roomId);
      if (!router) {
        callback({ error: '创建媒体路由失败' });
        return;
      }

      // 添加 Peer
      const peer = roomService.addPeer(roomId, socket.id, role);
      if (!peer) {
        callback({ error: '加入房间失败' });
        return;
      }

      // 记录 socket 和房间的映射
      this.socketRoomMap.set(socket.id, { roomId, peerId: socket.id });

      // 加入 Socket.IO 房间
      socket.join(roomId);

      // 通知房间内其他人
      socket.to(roomId).emit('peerJoined', {
        peerId: socket.id,
        role,
      });

      // 获取房间内其他 peer 的 producers
      const otherPeers = roomService.getOtherPeers(roomId, socket.id);
      const existingProducers: { peerId: string; producerId: string; kind: MediaKind }[] = [];
      
      otherPeers.forEach((otherPeer) => {
        otherPeer.producers.forEach((producer, producerId) => {
          existingProducers.push({
            peerId: otherPeer.id,
            producerId,
            kind: producer.kind,
          });
        });
      });

      callback({
        success: true,
        rtpCapabilities: router.rtpCapabilities,
        existingProducers,
      });
    } catch (error) {
      console.error('[Socket] joinRoom 错误:', error);
      callback({ error: '加入房间失败' });
    }
  }

  private handleLeaveRoom(socket: Socket, data: { roomId: string }, callback: Function): void {
    try {
      const { roomId } = data;
      
      // 通知房间内其他人
      socket.to(roomId).emit('peerLeft', {
        peerId: socket.id,
      });

      // 移除 Peer
      roomService.removePeer(roomId, socket.id);
      
      // 离开 Socket.IO 房间
      socket.leave(roomId);

      // 清除映射
      this.socketRoomMap.delete(socket.id);

      callback({ success: true });
    } catch (error) {
      console.error('[Socket] leaveRoom 错误:', error);
      callback({ error: '离开房间失败' });
    }
  }

  private async handleGetRtpCapabilities(socket: Socket, data: { roomId: string }, callback: Function): Promise<void> {
    try {
      const { roomId } = data;
      const router = await roomService.getOrCreateRouter(roomId);
      
      if (!router) {
        callback({ error: '获取 RTP 能力失败' });
        return;
      }

      callback({
        success: true,
        rtpCapabilities: router.rtpCapabilities,
      });
    } catch (error) {
      console.error('[Socket] getRouterRtpCapabilities 错误:', error);
      callback({ error: '获取 RTP 能力失败' });
    }
  }

  private async handleCreateTransport(socket: Socket, data: CreateTransportData, callback: Function): Promise<void> {
    try {
      const { roomId, direction } = data;
      const router = await roomService.getOrCreateRouter(roomId);
      
      if (!router) {
        callback({ error: '创建 Transport 失败' });
        return;
      }

      const peer = roomService.getPeer(roomId, socket.id);
      if (!peer) {
        callback({ error: 'Peer 不存在' });
        return;
      }

      const { transport, params } = await mediasoupService.createWebRtcTransport(router);
      
      // 存储 transport
      if (!peer.transport) {
        peer.transport = {};
      }
      
      if (direction === 'send') {
        peer.transport.send = transport;
      } else {
        peer.transport.recv = transport;
      }

      callback({
        success: true,
        params,
      });
    } catch (error) {
      console.error('[Socket] createTransport 错误:', error);
      callback({ error: '创建 Transport 失败' });
    }
  }

  private async handleConnectTransport(socket: Socket, data: ConnectTransportData, callback: Function): Promise<void> {
    try {
      const { roomId, transportId, dtlsParameters } = data;
      const peer = roomService.getPeer(roomId, socket.id);
      
      if (!peer) {
        callback({ error: 'Peer 不存在' });
        return;
      }

      const transport = peer.transport?.send?.id === transportId 
        ? peer.transport.send 
        : peer.transport?.recv;
      
      if (!transport) {
        callback({ error: 'Transport 不存在' });
        return;
      }

      await mediasoupService.connectTransport(transport, dtlsParameters);
      callback({ success: true });
    } catch (error) {
      console.error('[Socket] connectTransport 错误:', error);
      callback({ error: '连接 Transport 失败' });
    }
  }

  private async handleProduce(socket: Socket, data: ProduceData, callback: Function): Promise<void> {
    try {
      const { roomId, kind, rtpParameters } = data;
      const peer = roomService.getPeer(roomId, socket.id);
      
      if (!peer || !peer.transport?.send) {
        callback({ error: 'Transport 不存在' });
        return;
      }

      const producer = await mediasoupService.createProducer(
        peer.transport.send,
        kind,
        rtpParameters
      );

      peer.producers.set(producer.id, producer);

      producer.on('transportclose', () => {
        peer.producers.delete(producer.id);
      });

      // 通知房间内其他人有新的 producer
      socket.to(roomId).emit('newProducer', {
        peerId: socket.id,
        producerId: producer.id,
        kind,
      });

      callback({
        success: true,
        producerId: producer.id,
      });
    } catch (error) {
      console.error('[Socket] produce 错误:', error);
      callback({ error: '创建 Producer 失败' });
    }
  }

  private async handleConsume(socket: Socket, data: ConsumeData, callback: Function): Promise<void> {
    try {
      const { roomId, producerId, rtpCapabilities } = data;
      const router = await roomService.getOrCreateRouter(roomId);
      const peer = roomService.getPeer(roomId, socket.id);
      
      if (!router || !peer || !peer.transport?.recv) {
        callback({ error: 'Consumer 创建条件不满足' });
        return;
      }

      const result = await mediasoupService.createConsumer(
        router,
        peer.transport.recv,
        producerId,
        rtpCapabilities
      );

      if (!result) {
        callback({ error: '无法消费该 Producer' });
        return;
      }

      const { consumer, params } = result;
      peer.consumers.set(consumer.id, consumer);

      consumer.on('transportclose', () => {
        peer.consumers.delete(consumer.id);
      });

      consumer.on('producerclose', () => {
        peer.consumers.delete(consumer.id);
        socket.emit('producerClosed', { consumerId: consumer.id });
      });

      callback({
        success: true,
        params,
      });
    } catch (error) {
      console.error('[Socket] consume 错误:', error);
      callback({ error: '创建 Consumer 失败' });
    }
  }

  private async handleResumeConsumer(socket: Socket, data: ResumeConsumerData, callback: Function): Promise<void> {
    try {
      const { roomId, consumerId } = data;
      const peer = roomService.getPeer(roomId, socket.id);
      
      if (!peer) {
        callback({ error: 'Peer 不存在' });
        return;
      }

      const consumer = peer.consumers.get(consumerId);
      if (!consumer) {
        callback({ error: 'Consumer 不存在' });
        return;
      }

      await consumer.resume();
      callback({ success: true });
    } catch (error) {
      console.error('[Socket] resumeConsumer 错误:', error);
      callback({ error: '恢复 Consumer 失败' });
    }
  }

  private handleDisconnect(socket: Socket): void {
    console.log(`[Socket] 客户端断开: ${socket.id}`);
    
    const mapping = this.socketRoomMap.get(socket.id);
    if (mapping) {
      const { roomId } = mapping;
      
      // 通知房间内其他人
      socket.to(roomId).emit('peerLeft', {
        peerId: socket.id,
      });

      // 移除 Peer
      roomService.removePeer(roomId, socket.id);
      this.socketRoomMap.delete(socket.id);
    }
  }
}
