FROM node:18-bullseye

WORKDIR /app

# 安装 mediasoup 编译依赖和 curl（健康检查用）
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    build-essential \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 复制依赖文件
COPY package*.json ./

# 安装依赖
RUN npm install --legacy-peer-deps

# 复制源码
COPY . .

# 构建
RUN npm run build

# 暴露端口
EXPOSE 3000
EXPOSE 40000-40100/udp
EXPOSE 40000-40100/tcp

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# 启动服务
CMD ["npm", "start"]
