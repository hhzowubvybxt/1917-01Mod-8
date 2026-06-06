import { Router } from 'express';
import { roomController } from '../controllers/RoomController';

const router = Router();

// GET /api/rooms - 获取房间列表
router.get('/', (req, res) => roomController.getRooms(req, res));

// GET /api/rooms/:id - 获取房间详情
router.get('/:id', (req, res) => roomController.getRoom(req, res));

// POST /api/rooms/verify - 验证房间
router.post('/verify', (req, res) => roomController.verifyRoom(req, res));

export default router;
