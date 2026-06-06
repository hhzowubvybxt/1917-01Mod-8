# 需求文档 - MediaSoup 一对一视频聊天系统

## 1. 项目概述

基于 MediaSoup SFU 架构，实现一对一视频聊天系统，包含三端：
- Server（服务端）：房间管理 + 媒体转发 + 信令服务
- Anchor（主播端）：房间列表 + 视频通话（Vue3 + Vite）
- Client（客户端）：房间验证 + 视频通话（Vue3 + Vite）

## 2. 技术栈

- Server: Node.js + Express + MediaSoup + Socket.IO
- Anchor: Vue3 + Vite + Pinia + Vue Router + Socket.IO Client + TailwindCSS
- Client: Vue3 + Vite + Pinia + Vue Router + Socket.IO Client + TailwindCSS

## 3. 功能需求

### 3.1 Server（服务端）
- 房间管理：创建/销毁房间、房间列表查询、房间状态管理
- 认证控制：房间码+密码验证（默认：123456/123456）
- 媒体转发：MediaSoup Worker/Router/Transport/Producer/Consumer 完整生命周期管理
- Socket通信：信令服务

模块化设计：routes/ controllers/ services/ socket/ config/

### 3.2 Anchor（主播端）
- 房间列表页 /rooms：展示5个虚拟房间，显示状态
- 视频通话页 /room/:id：仿微信视频通话UI

模块化设计：views/ components/ router/ stores/ services/ composables/

### 3.3 Client（客户端）
- 房间验证页 /：输入房间码+密码
- 视频通话页 /room/:id：仿微信视频通话UI

## 4. UI/UX 需求

### 4.1 视频通话页面（仿微信）
- 远端视频：全屏显示背景
- 本地视频：右上角小窗 120x160px
- 挂断按钮：红色圆形 64x64px
- 顶部栏：显示通话时长
- 深色主题

### 4.2 响应式设计
- PC端：满屏自适应
- 移动端（小于768px）：全屏显示，触控友好

## 5. 房间配置
- 默认房间码：123456
- 默认密码：123456
- 虚拟房间数量：5个（room-001 ~ room-005）

## 6. 端口规划
- Server: 3000
- Anchor: 5173
- Client: 5174

## 7. 验收标准
- docker compose up 一键启动
- 主播端可查看房间列表并进入房间
- 客户端输入 123456/123456 可成功进入房间
- 双方可进行一对一视频通话
- UI符合微信视频通话设计风格
- PC/移动端响应式适配

---
