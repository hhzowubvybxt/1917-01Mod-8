export interface RoomInfo {
  id: string;
  name: string;
  code: string;
  status: 'idle' | 'busy';
}

export interface PeerInfo {
  peerId: string;
  role: 'anchor' | 'client';
}

export interface ProducerInfo {
  peerId: string;
  producerId: string;
  kind: 'audio' | 'video';
}

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'waiting' | 'calling';
