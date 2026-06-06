import { Room, RoomInfo, Peer, virtualRooms } from '../models/Room';
import { mediasoupService } from './MediasoupService';
import { types } from 'mediasoup';

type Router = types.Router;

class RoomService {
  private rooms: Map<string, Room> = new Map();

  constructor() {
    // 初始化虚拟房间
    virtualRooms.forEach((room) => {
      this.rooms.set(room.id, { ...room, peers: new Map() });
    });
  }

  getRoomList(): RoomInfo[] {
    return Array.from(this.rooms.values()).map((room) => ({
      id: room.id,
      name: room.name,
      code: room.code,
      status: room.status,
    }));
  }

  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  getRoomByCode(code: string): Room | undefined {
    return Array.from(this.rooms.values()).find((room) => room.code === code);
  }

  verifyRoom(code: string, password: string): { success: boolean; roomId?: string; message?: string } {
    const room = this.getRoomByCode(code);
    
    if (!room) {
      return { success: false, message: '房间不存在' };
    }

    if (room.password !== password) {
      return { success: false, message: '密码错误' };
    }

    return { success: true, roomId: room.id };
  }

  async getOrCreateRouter(roomId: string): Promise<Router | null> {
    const room = this.rooms.get(roomId);
    if (!room) return null;

    if (!room.router) {
      room.router = await mediasoupService.createRouter();
    }

    return room.router;
  }

  addPeer(roomId: string, peerId: string, role: 'anchor' | 'client'): Peer | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;

    const peer: Peer = {
      id: peerId,
      role,
      producers: new Map(),
      consumers: new Map(),
    };

    room.peers.set(peerId, peer);
    
    // 更新房间状态
    if (room.peers.size > 0) {
      room.status = 'busy';
    }

    console.log(`[Room] Peer ${peerId} (${role}) 加入房间 ${roomId}`);
    return peer;
  }

  getPeer(roomId: string, peerId: string): Peer | undefined {
    const room = this.rooms.get(roomId);
    return room?.peers.get(peerId);
  }

  getOtherPeers(roomId: string, excludePeerId: string): Peer[] {
    const room = this.rooms.get(roomId);
    if (!room) return [];

    return Array.from(room.peers.values()).filter((peer) => peer.id !== excludePeerId);
  }

  removePeer(roomId: string, peerId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;

    const peer = room.peers.get(peerId);
    if (peer) {
      // 关闭所有 transports
      if (peer.transport?.send) {
        peer.transport.send.close();
      }
      if (peer.transport?.recv) {
        peer.transport.recv.close();
      }

      room.peers.delete(peerId);
      console.log(`[Room] Peer ${peerId} 离开房间 ${roomId}`);
    }

    // 更新房间状态
    if (room.peers.size === 0) {
      room.status = 'idle';
      // 关闭 router
      if (room.router) {
        room.router.close();
        room.router = undefined;
      }
    }
  }
}

export const roomService = new RoomService();
