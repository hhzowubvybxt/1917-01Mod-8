import type { RoomInfo } from '@/types';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

export async function fetchRooms(): Promise<RoomInfo[]> {
  const response = await fetch(`${SERVER_URL}/api/rooms`);
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.message || '获取房间列表失败');
  }
  
  return data.data;
}

export async function fetchRoom(roomId: string): Promise<RoomInfo> {
  const response = await fetch(`${SERVER_URL}/api/rooms/${roomId}`);
  const data = await response.json();
  
  if (!data.success) {
    throw new Error(data.message || '获取房间信息失败');
  }
  
  return data.data;
}
