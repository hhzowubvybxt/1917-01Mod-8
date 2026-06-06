# 视觉设计规范 - MediaSoup 视频聊天系统

## 设计理念

**核心关键词**：酷炫 · 高级 · 简洁 · 沉浸式

### 设计原则
1. **深色沉浸**：采用深色主题营造专业科技感
2. **玻璃拟态**：运用毛玻璃效果增加层次与高级感
3. **微交互**：精致的动画反馈提升用户体验
4. **呼吸感**：充足的留白，让界面呼吸

---

## 1. 色彩系统

### 1.1 主色调

| 名称 | 色值 | CSS 变量 | 用途 |
|------|------|----------|------|
| 翡翠绿 | `#07C160` | `--primary` | 主要操作、成功状态 |
| 翡翠绿亮 | `#10D96A` | `--primary-light` | Hover 状态 |
| 翡翠绿暗 | `#059B4C` | `--primary-dark` | Active 状态 |

### 1.2 功能色

| 名称 | 色值 | 用途 |
|------|------|------|
| 警告红 | `#FA5151` | 挂断、错误、危险操作 |
| 警告红亮 | `#FF6B6B` | Hover 状态 |
| 琥珀黄 | `#FFC107` | 警告、忙碌状态 |
| 天际蓝 | `#1890FF` | 信息提示 |

### 1.3 中性色（深色主题）

| 名称 | 色值 | 用途 |
|------|------|------|
| 墨黑 | `#000000` | 视频通话全屏背景 |
| 深空黑 | `#0A0A0F` | 主背景 |
| 暗夜灰 | `#12121A` | 卡片背景 |
| 石墨灰 | `#1C1C28` | 次级卡片、输入框背景 |
| 云雾灰 | `#2A2A3C` | 边框、分割线 |
| 烟雾灰 | `#5C5C7A` | 占位文字 |
| 银灰 | `#8E8EA0` | 次要文字 |
| 月光白 | `#E5E5E5` | 主要文字 |
| 纯白 | `#FFFFFF` | 强调文字、图标 |

### 1.4 渐变色

```css
/* 主渐变 - 用于按钮、卡片高亮 */
--gradient-primary: linear-gradient(135deg, #07C160 0%, #10D96A 100%);

/* 背景渐变 - 页面背景 */
--gradient-bg: linear-gradient(180deg, #0A0A0F 0%, #12121A 50%, #0A0A0F 100%);

/* 玻璃渐变 - 毛玻璃卡片 */
--gradient-glass: linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%);

/* 光晕效果 */
--glow-primary: 0 0 40px rgba(7, 193, 96, 0.3);
--glow-red: 0 0 40px rgba(250, 81, 81, 0.3);
```

---

## 2. 字体系统

### 2.1 字体家族

```css
--font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', 
               Roboto, 'Helvetica Neue', Arial, 'PingFang SC', 'Microsoft YaHei', 
               sans-serif;

/* 数字专用（等宽）*/
--font-mono: 'SF Mono', 'Roboto Mono', 'Menlo', monospace;
```

### 2.2 字号规范

| 级别 | 字号 | 行高 | 字重 | 用途 |
|------|------|------|------|------|
| H1 | 32px | 1.2 | 700 | 页面大标题 |
| H2 | 24px | 1.3 | 600 | 区块标题 |
| H3 | 18px | 1.4 | 600 | 卡片标题 |
| Body | 16px | 1.5 | 400 | 正文内容 |
| Caption | 14px | 1.5 | 400 | 辅助说明 |
| Small | 12px | 1.5 | 400 | 次要信息 |
| Timer | 48px | 1.0 | 300 | 通话计时器 |

---

## 3. 间距系统

### 3.1 基础间距

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
```

### 3.2 圆角规范

| 名称 | 值 | 用途 |
|------|-----|------|
| `--radius-sm` | 8px | 小按钮、标签 |
| `--radius-md` | 12px | 输入框、小卡片 |
| `--radius-lg` | 16px | 卡片 |
| `--radius-xl` | 24px | 大卡片、模态框 |
| `--radius-2xl` | 32px | 特大圆角 |
| `--radius-full` | 9999px | 圆形按钮 |

---

## 4. 组件规范

### 4.1 按钮

#### 主按钮（Primary）
```css
.btn-primary {
  background: var(--gradient-primary);
  color: #FFFFFF;
  padding: 14px 32px;
  border-radius: var(--radius-xl);
  font-weight: 500;
  font-size: 16px;
  box-shadow: var(--glow-primary);
  transition: all 0.3s ease;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(7, 193, 96, 0.4);
}

.btn-primary:active {
  transform: translateY(0);
}
```

#### 控制按钮（视频通话）
```css
.btn-control {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  color: #FFFFFF;
  transition: all 0.2s ease;
}

.btn-control:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.05);
}

.btn-control.active {
  background: #FFFFFF;
  color: #1C1C28;
}

/* 挂断按钮 */
.btn-hangup {
  background: var(--danger);
  box-shadow: var(--glow-red);
}
```

#### 按钮尺寸
| 尺寸 | 高度 | 内边距 | 圆角 |
|------|------|--------|------|
| Small | 36px | 12px 20px | 12px |
| Medium | 44px | 14px 28px | 16px |
| Large | 52px | 16px 36px | 24px |
| Control | 56px | - | 50% |
| Control (MD) | 64px | - | 50% |

### 4.2 输入框

```css
.input {
  width: 100%;
  padding: 16px 20px;
  background: rgba(28, 28, 40, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  color: var(--text-primary);
  font-size: 16px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.input::placeholder {
  color: var(--text-muted);
}

.input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px rgba(7, 193, 96, 0.15);
}

.input:hover:not(:focus) {
  border-color: rgba(255, 255, 255, 0.2);
}
```

### 4.3 卡片

#### 玻璃态卡片
```css
.card-glass {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0%,
    rgba(255, 255, 255, 0.03) 100%
  );
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-xl);
  padding: var(--space-6);
  transition: all 0.3s ease;
}

.card-glass:hover {
  border-color: rgba(7, 193, 96, 0.3);
  transform: translateY(-4px);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}
```

#### 房间卡片
```css
.room-card {
  position: relative;
  overflow: hidden;
  background: linear-gradient(
    145deg,
    rgba(28, 28, 40, 0.8) 0%,
    rgba(18, 18, 26, 0.9) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-2xl);
  padding: var(--space-6);
  cursor: pointer;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.room-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
  background: var(--gradient-primary);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.room-card:hover {
  border-color: rgba(7, 193, 96, 0.4);
  transform: translateY(-8px) scale(1.02);
  box-shadow: 
    0 30px 60px rgba(0, 0, 0, 0.4),
    0 0 60px rgba(7, 193, 96, 0.1);
}

.room-card:hover::before {
  opacity: 1;
}
```

### 4.4 状态标签

```css
/* 空闲状态 */
.status-idle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: rgba(7, 193, 96, 0.15);
  color: #10D96A;
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
}

.status-idle::before {
  content: '';
  width: 6px;
  height: 6px;
  background: #10D96A;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

/* 忙碌状态 */
.status-busy {
  background: rgba(255, 193, 7, 0.15);
  color: #FFC107;
}

.status-busy::before {
  background: #FFC107;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

---

## 5. 页面设计规范

### 5.1 主播端 - 房间列表页

#### 布局结构
```
┌─────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────┐   │
│  │           🎬 主播控制台                          │   │
│  │        选择房间开始您的直播                       │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐       │
│  │  ╭──────╮  │  │  ╭──────╮  │  │  ╭──────╮  │       │
│  │  │ ICON │  │  │  │ ICON │  │  │  │ ICON │  │       │
│  │  ╰──────╯  │  │  ╰──────╯  │  │  ╰──────╯  │       │
│  │            │  │            │  │            │       │
│  │ 直播间 1   │  │ 直播间 2   │  │ 直播间 3   │       │
│  │ ID: 123456 │  │ ID: 234567 │  │ ID: 345678 │       │
│  │            │  │            │  │            │       │
│  │ ● 空闲     │  │ ● 空闲     │  │ ● 忙碌     │       │
│  └────────────┘  └────────────┘  └────────────┘       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 设计要点
- **背景**：深色渐变 + 微弱粒子/星空动效
- **标题区**：大字号，发光效果，体现高端感
- **卡片**：玻璃态设计，悬浮光晕动效
- **图标**：渐变背景的圆角矩形，内含白色图标
- **状态**：带脉冲动画的彩色圆点

### 5.2 客户端 - 房间验证页

#### 布局结构
```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│                    ╭────────────╮                       │
│                    │   🎬 LOGO  │                       │
│                    ╰────────────╯                       │
│                                                         │
│                  加入视频通话                            │
│              输入房间码和密码进入                        │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │                                                   │   │
│  │   房间码                                          │   │
│  │  ┌───────────────────────────────────────────┐   │   │
│  │  │ 请输入6位房间码                             │   │   │
│  │  └───────────────────────────────────────────┘   │   │
│  │                                                   │   │
│  │   密码                                            │   │
│  │  ┌───────────────────────────────────────────┐   │   │
│  │  │ 请输入密码                                  │   │   │
│  │  └───────────────────────────────────────────┘   │   │
│  │                                                   │   │
│  │  ┌───────────────────────────────────────────┐   │   │
│  │  │              进 入 房 间                    │   │   │
│  │  └───────────────────────────────────────────┘   │   │
│  │                                                   │   │
│  │  ─────────────────────────────────────────────   │   │
│  │  测试账号: 房间码 123456  密码 123456            │   │
│  │                                                   │   │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 设计要点
- **居中布局**：垂直水平居中，聚焦核心操作
- **Logo**：带发光效果的渐变背景图标
- **卡片**：毛玻璃效果，微妙的边框光晕
- **输入框**：大号输入框，舒适的触摸面积
- **按钮**：全宽主按钮，渐变背景 + 悬浮阴影

### 5.3 视频通话页（核心 - 仿微信）

#### 布局结构（100% 还原微信视频通话）
```
┌─────────────────────────────────────────────────────────┐
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░┌───────────┐│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│           ││
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│   LOCAL   ││
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│   VIDEO   ││
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│           ││
│░░░░░░░░░░░░░░░ REMOTE VIDEO ░░░░░░░░░░░░░░└───────────┘│
│░░░░░░░░░░░░░░░░░(FULLSCREEN)░░░░░░░░░░░░░░░░░░░░░░░░░░░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
│░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░│
│                                                         │
│                      00:05:32                           │
│                                                         │
│         ┌────┐    ┌────┐    ┌────┐    ┌────┐          │
│         │ 🎤 │    │ 📹 │    │ 🔄 │    │ 📞 │          │
│         │静音│    │视频│    │切换│    │挂断│          │
│         └────┘    └────┘    └────┘    └────┘          │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

#### 核心设计细节

**1. 远程视频区域**
```css
.remote-video {
  position: fixed;
  inset: 0;
  background: #000000;
  z-index: 0;
}

.remote-video video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 等待状态 */
.remote-video .waiting {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  background: linear-gradient(180deg, #1a1a2e 0%, #0f0f1a 100%);
}

.remote-video .avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2a2a3c 0%, #1c1c28 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}
```

**2. 本地视频小窗口（可拖拽）**
```css
.local-video {
  position: fixed;
  top: 16px;
  right: 16px;
  width: 112px;
  height: 160px;
  border-radius: 20px;
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, 0.3);
  box-shadow: 
    0 10px 40px rgba(0, 0, 0, 0.5),
    0 0 0 1px rgba(255, 255, 255, 0.1) inset;
  z-index: 100;
  cursor: grab;
  transition: box-shadow 0.3s ease;
}

.local-video:active {
  cursor: grabbing;
  box-shadow: 
    0 15px 50px rgba(0, 0, 0, 0.6),
    0 0 20px rgba(7, 193, 96, 0.3);
}

.local-video video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transform: scaleX(-1); /* 镜像 */
}

/* 平板/PC 尺寸 */
@media (min-width: 768px) {
  .local-video {
    width: 144px;
    height: 192px;
    border-radius: 24px;
  }
}
```

**3. 顶部状态栏**
```css
.call-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  padding: 16px;
  padding-top: max(16px, env(safe-area-inset-top));
  display: flex;
  align-items: center;
  z-index: 50;
  background: linear-gradient(180deg, rgba(0,0,0,0.6) 0%, transparent 100%);
}

.caller-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.caller-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.caller-name {
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 500;
}

.caller-status {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
}
```

**4. 通话计时器**
```css
.call-timer {
  text-align: center;
  margin-bottom: 32px;
}

.call-timer time {
  font-family: var(--font-mono);
  font-size: 24px;
  font-weight: 300;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 4px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
}

@media (min-width: 768px) {
  .call-timer time {
    font-size: 28px;
  }
}
```

**5. 底部控制栏**
```css
.call-controls {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 24px;
  padding-bottom: max(32px, env(safe-area-inset-bottom));
  z-index: 50;
  background: linear-gradient(0deg, rgba(0,0,0,0.7) 0%, transparent 100%);
}

.control-buttons {
  display: flex;
  justify-content: center;
  gap: 24px;
}

@media (min-width: 768px) {
  .control-buttons {
    gap: 40px;
  }
}

/* 控制按钮 */
.control-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  transform: scale(1.08);
}

.control-btn:active {
  transform: scale(0.95);
}

.control-btn.active {
  background: #FFFFFF;
  color: #1C1C28;
}

.control-btn.hangup {
  background: #FA5151;
  border-color: transparent;
  box-shadow: 0 4px 20px rgba(250, 81, 81, 0.4);
}

.control-btn.hangup:hover {
  background: #FF6B6B;
  box-shadow: 0 6px 30px rgba(250, 81, 81, 0.5);
}

.control-btn svg {
  width: 24px;
  height: 24px;
}

@media (min-width: 768px) {
  .control-btn {
    width: 64px;
    height: 64px;
  }
  
  .control-btn svg {
    width: 28px;
    height: 28px;
  }
}
```

---

## 6. 动画规范

### 6.1 过渡曲线

```css
/* 标准过渡 */
--ease-default: cubic-bezier(0.4, 0, 0.2, 1);

/* 弹性过渡 */
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);

/* 进入动画 */
--ease-out: cubic-bezier(0, 0, 0.2, 1);

/* 退出动画 */
--ease-in: cubic-bezier(0.4, 0, 1, 1);
```

### 6.2 关键动画

```css
/* 页面进入 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 脉冲呼吸 */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(0.98);
  }
}

/* 悬浮光晕 */
@keyframes glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(7, 193, 96, 0.3);
  }
  50% {
    box-shadow: 0 0 40px rgba(7, 193, 96, 0.5);
  }
}

/* 连接中动画 */
@keyframes connecting {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}

/* 按钮点击反馈 */
@keyframes btnClick {
  0% { transform: scale(1); }
  50% { transform: scale(0.92); }
  100% { transform: scale(1); }
}
```

### 6.3 微交互

| 元素 | 触发 | 动画 | 时长 |
|------|------|------|------|
| 按钮 | hover | scale(1.05) + 光晕 | 200ms |
| 按钮 | active | scale(0.95) | 100ms |
| 卡片 | hover | translateY(-8px) + 阴影 | 400ms |
| 输入框 | focus | 边框发光 | 300ms |
| 小窗口 | drag | 阴影增强 | 200ms |
| 状态点 | always | 脉冲呼吸 | 2000ms |

---

## 7. 响应式断点

### 7.1 断点定义

| 断点 | 范围 | 设备 |
|------|------|------|
| `xs` | < 375px | 小屏手机 |
| `sm` | 375px - 640px | 手机 |
| `md` | 640px - 768px | 大屏手机/小平板 |
| `lg` | 768px - 1024px | 平板 |
| `xl` | 1024px - 1280px | 小桌面 |
| `2xl` | > 1280px | 大桌面 |

### 7.2 适配策略

**移动端优先**：基础样式为移动端，向上适配桌面端

```css
/* 移动端基础 */
.container {
  padding: 16px;
}

/* 平板及以上 */
@media (min-width: 768px) {
  .container {
    padding: 24px;
    max-width: 1200px;
    margin: 0 auto;
  }
}

/* 桌面端 */
@media (min-width: 1024px) {
  .container {
    padding: 32px;
  }
}
```

### 7.3 视频通话页适配

| 元素 | 移动端 | 桌面端 |
|------|--------|--------|
| 本地视频 | 112×160px | 144×192px |
| 控制按钮 | 56×56px | 64×64px |
| 按钮间距 | 24px | 40px |
| 计时器字号 | 24px | 28px |

---

## 8. 图标规范

### 8.1 图标风格
- 线条图标为主
- 描边宽度：2px
- 圆角端点
- 24×24px / 28×28px

### 8.2 核心图标

| 功能 | 图标 | 激活态 |
|------|------|--------|
| 静音 | 麦克风 | 麦克风带斜线 |
| 视频 | 摄像机 | 摄像机带斜线 |
| 切换摄像头 | 旋转相机 | - |
| 挂断 | 电话（旋转135°）| - |
| 用户 | 用户头像 | - |
| 房间 | 视频图标 | - |

---

## 9. 暗色模式

本系统默认采用暗色模式，无需切换。所有设计基于暗色主题进行。

---

## 设计稿预览

### 主播端 - 房间列表
```
背景：深空黑渐变 + 微弱星空粒子
标题：32px 白色粗体，带微弱发光
卡片：玻璃态，悬浮时顶部绿色边框显现
图标：64×64 渐变绿背景圆角矩形
```

### 客户端 - 验证页
```
背景：深空黑渐变
Logo：80×80 渐变绿圆角方形，带发光
表单卡片：毛玻璃效果，居中显示
输入框：大号，深色背景，聚焦时绿色边框
按钮：全宽渐变绿，悬浮时发光增强
```

### 视频通话页
```
背景：纯黑全屏
远程视频：全屏覆盖
本地视频：右上角浮动，圆角卡片，可拖拽
控制栏：底部毛玻璃背景渐变
按钮：四个圆形按钮，等距排列
计时器：居中显示，等宽数字字体
```

---

**文档版本**：v1.0  
**创建日期**：2026-02-28  
**状态**：已确认
