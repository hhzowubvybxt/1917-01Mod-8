import { types } from 'mediasoup';

type Router = types.Router;
type Transport = types.Transport;
type Producer = types.Producer;
type Consumer = types.Consumer;

export interface Peer {
  id: string;
  role: 'anchor' | 'client';
  transport?: {
    send?: Transport;
    recv?: Transport;
  };
  producers: Map<string, Producer>;
  consumers: Map<string, Consumer>;
}

export interface Room {
  id: string;
  name: string;
  code: string;
  password: string;
  status: 'idle' | 'busy';
  router?: Router;
  peers: Map<string, Peer>;
  createdAt: Date;
}

export interface RoomInfo {
  id: string;
  name: string;
  code: string;
  status: 'idle' | 'busy';
}

// 虚拟房间数据
export const virtualRooms: Room[] = [
  {
    id: '1',
    name: '直播间 1',
    code: '123456',
    password: '123456',
    status: 'idle',
    peers: new Map(),
    createdAt: new Date(),
  },
  {
    id: '2',
    name: '直播间 2',
    code: '234567',
    password: '234567',
    status: 'idle',
    peers: new Map(),
    createdAt: new Date(),
  },
  {
    id: '3',
    name: '直播间 3',
    code: '345678',
    password: '345678',
    status: 'idle',
    peers: new Map(),
    createdAt: new Date(),
  },
];
