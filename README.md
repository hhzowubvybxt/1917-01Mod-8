# MediaSoup 一对一视频聊天系统

基于 MediaSoup 构建的一对一视频聊天系统，包含服务端、主播端和客户端三个独立模块。

## 系统架构

```
┌──────────┐      ┌──────────────┐      ┌──────────┐
│  Anchor  │◄────►│    Server    │◄────►│  Client  │
│  主播端   │      │    服务端     │      │  客户端   │
│ Vue3+Vite│      │Node.js+Media │      │ Vue3+Vite│
│ :5174    │      │soup :3000    │      │ :5173    │
└──────────┘      └──────────────┘      └──────────┘
```

## 快速开始

### Docker 方式（推荐）

```bash
# 一键启动所有服务
docker compose up --build

# 后台运行
docker compose up -d --build

# 查看日志
docker compose logs -f

# 停止服务
docker compose down
```

**启动成功后访问：**

| 服务 | 地址 |
|------|------|
| 🎬 **主播端** | http://localhost:5174 |
| 👤 **客户端** | http://localhost:5173 |
| 🔌 **服务端 API** | http://localhost:9999 |

> **注意**：容器内部日志显示的端口是内部端口（如 3000），实际从主机访问请使用上表中的地址。

### 开发模式

#### 1. 启动服务端
```bash
cd Server
npm install
npm run dev
```

#### 2. 启动主播端
```bash
cd Anchor
npm install
npm run dev
```

#### 3. 启动客户端
```bash
cd Client
npm install
npm run dev
```

## 测试账号

| 项目 | 值 |
|------|-----|
| 房间码 | `123456` |
| 密码 | `123456` |

## 使用流程

### 主播端
1. 访问 http://localhost:5174
2. 从房间列表选择一个房间
3. 点击进入，等待用户加入
4. 开始视频通话

### 客户端
1. 访问 http://localhost:5173
2. 输入房间码 `123456`
3. 输入密码 `123456`
4. 点击"进入房间"
5. 与主播进行视频通话

## 功能特性

### 核心功能
- ✅ 一对一实时视频通话
- ✅ 基于 MediaSoup SFU 架构
- ✅ WebRTC 音视频传输

### 通话控制
- ✅ 静音/取消静音
- ✅ 开关摄像头
- ✅ 切换前后摄像头
- ✅ 通话时长显示
- ✅ 挂断通话

### UI/UX
- ✅ 仿微信视频通话界面
- ✅ 可拖拽的本地视频小窗口
- ✅ PC端满屏自适应
- ✅ 移动端兼容显示
- ✅ 酷炫深色主题
- ✅ 玻璃态设计风格

## 功能实现说明

- ✅ 服务端房间模拟控制
- ✅ 客户端验证逻辑
- ✅ 微信视频通话页面仿造
- ✅ 手机端兼容显示
- ✅ 模块化设计

## 技术栈

### 服务端
- Node.js 18+
- Express 4.x
- MediaSoup 3.x
- Socket.IO 4.x
- TypeScript 5.x

### 前端
- Vue 3.4+
- Vite 5.x
- TypeScript 5.x
- Pinia 2.x
- Vue Router 4.x
- Socket.IO Client 4.x
- Tailwind CSS 3.x
- mediasoup-client 3.x

## 目录结构

```
.
├── Server/                 # 服务端
│   ├── src/
│   │   ├── config/        # 配置
│   │   ├── controllers/   # 控制器
│   │   ├── models/        # 数据模型
│   │   ├── routes/        # 路由
│   │   ├── services/      # 服务层
│   │   ├── socket/        # Socket处理
│   │   └── index.ts       # 入口
│   └── Dockerfile
│
├── Anchor/                 # 主播端
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── composables/   # 组合式函数
│   │   ├── router/        # 路由
│   │   ├── services/      # 服务
│   │   ├── stores/        # 状态管理
│   │   ├── types/         # 类型定义
│   │   └── views/         # 页面
│   └── Dockerfile
│
├── Client/                 # 客户端
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── composables/   # 组合式函数
│   │   ├── router/        # 路由
│   │   ├── services/      # 服务
│   │   ├── stores/        # 状态管理
│   │   ├── types/         # 类型定义
│   │   └── views/         # 页面
│   └── Dockerfile
│
├── docs/                   # 文档
│   ├── Requirements.md    # 需求文档
│   ├── Roadmap.md         # 开发路线图
│   └── DesignSpec.md      # 设计规范
│
└── docker-compose.yml     # Docker编排
```

## 端口说明

| 服务 | 端口 | 说明 |
|------|------|------|
| Server | 3000 | API + WebSocket |
| Server | 40000-40100 | RTC UDP/TCP 端口 |
| Anchor | 5174 | 主播端前端 |
| Client | 5173 | 客户端前端 |

## 注意事项

1. **HTTPS 要求**：生产环境需要 HTTPS 才能访问摄像头（localhost 除外）
2. **浏览器支持**：Chrome/Firefox/Safari/Edge 最新版
3. **网络要求**：确保防火墙允许 UDP 40000-40100 端口
4. **Docker**：需要 Docker 和 Docker Compose

## 环境变量

### Server
| 变量 | 默认值 | 说明 |
|------|--------|------|
| PORT | 3000 | 服务端口 |
| MEDIASOUP_MIN_PORT | 40000 | RTC最小端口 |
| MEDIASOUP_MAX_PORT | 40100 | RTC最大端口 |
| MEDIASOUP_LISTEN_IP | 0.0.0.0 | 监听IP |
| MEDIASOUP_ANNOUNCED_IP | - | 公网IP |

### Frontend
| 变量 | 默认值 | 说明 |
|------|--------|------|
| VITE_SERVER_URL | http://localhost:3000 | 服务端地址 |

## 生产环境部署

### 1. 设置公网 IP

MediaSoup 需要知道服务器的公网 IP 才能正确建立 WebRTC 连接：

```bash
# 设置环境变量（替换为你的服务器公网 IP）
export ANNOUNCED_IP=your.server.ip.address

# 然后启动
docker compose up -d --build
```

或者在 `.env` 文件中配置：

```env
ANNOUNCED_IP=your.server.ip.address
```

### 2. HTTPS 配置

生产环境必须使用 HTTPS 才能访问摄像头和麦克风。建议使用反向代理（如 Nginx）配置 SSL 证书。

### 3. 防火墙配置

确保以下端口开放：
- TCP 9999：服务端 API
- TCP 5173：客户端前端
- TCP 5174：主播端前端
- UDP/TCP 40000-40100：WebRTC 媒体端口

### 4. 健康检查

所有服务都配置了 Docker 健康检查：

```bash
# 查看服务健康状态
docker compose ps

# 查看详细健康检查日志
docker inspect --format='{{json .State.Health}}' videochat-server
```

## 故障排除

### 视频无法显示
1. 确认浏览器已授权摄像头和麦克风权限
2. 检查是否使用 HTTPS（localhost 除外）
3. 查看浏览器控制台错误信息

### 连接失败
1. 检查防火墙是否开放 UDP 40000-40100 端口
2. 确认 `ANNOUNCED_IP` 配置正确
3. 查看服务端日志：`docker compose logs server`

### 容器启动失败
1. 确保 Docker 和 Docker Compose 已正确安装
2. 检查端口是否被占用
3. 清理并重新构建：`docker compose down && docker compose up --build`

## License

MIT
