import { Request, Response } from 'express';
import { roomService } from '../services/RoomService';

export class RoomController {
  // 获取房间列表
  getRooms(req: Request, res: Response): void {
    const rooms = roomService.getRoomList();
    res.json({
      success: true,
      data: rooms,
    });
  }

  // 获取房间详情
  getRoom(req: Request, res: Response): void {
    const { id } = req.params;
    const room = roomService.getRoom(id);

    if (!room) {
      res.status(404).json({
        success: false,
        message: '房间不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: {
        id: room.id,
        name: room.name,
        code: room.code,
        status: room.status,
      },
    });
  }

  // 验证房间
  verifyRoom(req: Request, res: Response): void {
    const { code, password } = req.body;

    if (!code || !password) {
      res.status(400).json({
        success: false,
        message: '请输入房间码和密码',
      });
      return;
    }

    const result = roomService.verifyRoom(code, password);

    if (!result.success) {
      res.status(401).json({
        success: false,
        message: result.message,
      });
      return;
    }

    res.json({
      success: true,
      data: {
        roomId: result.roomId,
      },
    });
  }
}

export const roomController = new RoomController();
