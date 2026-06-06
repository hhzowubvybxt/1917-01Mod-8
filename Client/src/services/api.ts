import type { RoomInfo } from '@/types';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

export async function verifyRoom(code: string, password: string): Promise<{ roomId: string }> {
  const response = await fetch(`${SERVER_URL}/api/rooms/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ code, password }),
  });

  const data = await response.json();

  if (!data.success) {
    throw new Error(data.message || '验证失败');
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
