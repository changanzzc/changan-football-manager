# 长安众志诚足球队管理系统（Node.js版）

## 项目简介

长安众志诚足球队管理系统是一个基于 Node.js + Express 的现代化球队管理平台，支持约 100 人并发访问，数据存储在服务器 JSON 文件中，无需登录即可使用。

## 核心功能

- **球员管理**：添加、编辑、删除球员信息
- **比赛记录**：记录每场比赛的对手、比分、进球球员
- **进球统计**：自动统计球员进球排行
- **考勤管理**：追踪球员参赛出勤情况
- **财务管理**：记录球队收支情况
- **数据管理**：支持数据导入导出、备份恢复

## 技术架构

- **后端**：Node.js + Express.js
- **前端**：纯 HTML/CSS/JavaScript（Vue 3 风格）
- **数据存储**：JSON 文件（位于 data/ 目录）
- **并发支持**：读写队列机制，支持约 100 人同时访问

## 目录结构

```
changan-team-manager-server/
├── server.js           # Express 服务器主文件
├── package.json        # 项目配置
├── data/               # 数据存储目录（自动创建）
│   ├── players.json    # 球员数据
│   ├── matches.json    # 比赛数据
│   ├── finance.json    # 财务数据
│   └── attendance.json # 考勤数据
└── public/             # 前端静态资源
    ├── index.html      # 主页面
    └── data-api.js     # API 调用模块
```

## 安装步骤

### 环境要求

- Node.js 14.0 或更高版本
- npm 或 yarn 包管理器

### 1. 进入项目目录

```bash
cd changan-team-manager-server
```

### 2. 安装依赖

```bash
npm install
```

或使用 yarn：

```bash
yarn install
```

### 3. 启动服务器

```bash
npm start
```

服务器启动后，访问地址为：**http://localhost:3000**

## 部署方案

### 方案一：本地部署（测试用）

直接运行 `npm start` 即可在本地访问。

### 方案二：云服务器部署

#### 1. 准备云服务器

推荐配置：
- CPU：1 核及以上
- 内存：512MB 及以上
- 带宽：1Mbps 及以上
- 操作系统：Ubuntu 20.04 / CentOS 7+

#### 2. 安装 Node.js

```bash
# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS/RHEL
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

#### 3. 上传项目

将 `changan-team-manager-server` 文件夹上传到服务器，可以使用：

- SCP 命令：`scp -r changan-team-manager-server user@server:/path/`
- FTP/SFTP 工具
- Git（推荐）：在服务器上克隆代码仓库

#### 4. 安装依赖并启动

```bash
cd changan-team-manager-server
npm install
npm start
```

#### 5. 使用 PM2 进程管理（推荐生产环境）

```bash
# 全局安装 PM2
sudo npm install -g pm2

# 启动应用
pm2 start server.js --name "football-manager"

# 设置开机自启
pm2 startup
pm2 save

# 查看状态
pm2 status
pm2 logs football-manager
```

### 方案三：Docker 部署

#### 1. 创建 Dockerfile

在项目根目录创建 `Dockerfile`：

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
```

#### 2. 创建 docker-compose.yml

```yaml
version: '3.8'
services:
  football-manager:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    restart: unless-stopped
```

#### 3. 启动容器

```bash
docker-compose up -d
```

### 方案四：宝塔面板部署

1. 在宝塔软件商店安装「Node.js 版本管理器」
2. 添加 Node.js 版本（推荐 18.x）
3. 在站点管理中添加新站点
4. 将项目上传到站点目录
5. 在站点设置中配置「Node 项目」，填写启动文件为 `server.js`
6. 保存并启动项目

### 方案五：使用反向代理（推荐）

使用 Nginx 作为反向代理，可实现域名访问和 HTTPS：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 使用指南

### 首次使用

1. 打开系统首页
2. 进入「数据管理」页面
3. 点击「导入数据」上传示例数据（如果有），或手动添加球员和比赛

### 添加球员

1. 进入「球员管理」页面
2. 点击「添加球员」按钮
3. 填写球员姓名和球衣号码
4. 点击「保存」

### 记录比赛

1. 进入「比赛管理」页面
2. 点击「添加比赛」按钮
3. 填写比赛日期、对手、比分
4. 选择进球球员和参赛球员
5. 点击「保存」

### 财务管理

1. 进入「财务管理」页面
2. 点击「添加记录」按钮
3. 选择日期、关联比赛（如有）
4. 填写收入和支出金额
5. 点击「保存」

### 数据备份

1. 进入「数据管理」页面
2. 点击「导出数据」按钮
3. 系统将下载 JSON 格式的备份文件
4. 妥善保存备份文件

### 数据恢复

1. 进入「数据管理」页面
2. 点击「导入数据」按钮
3. 选择之前备份的 JSON 文件
4. 系统将自动恢复数据

## API 接口文档

### 球员管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/players | 获取所有球员 |
| POST | /api/players | 添加球员 |
| PUT | /api/players/:id | 更新球员信息 |
| DELETE | /api/players/:id | 删除球员 |

### 比赛管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/matches | 获取所有比赛 |
| POST | /api/matches | 添加比赛 |
| PUT | /api/matches/:id | 更新比赛 |
| DELETE | /api/matches/:id | 删除比赛 |

### 财务管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/finance | 获取所有财务记录 |
| POST | /api/finance | 添加记录 |
| PUT | /api/finance/:id | 更新记录 |
| DELETE | /api/finance/:id | 删除记录 |

### 考勤管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/attendance | 获取考勤记录 |
| POST | /api/attendance | 添加考勤记录 |

### 数据管理

| 方法 | 端点 | 描述 |
|------|------|------|
| GET | /api/export | 导出所有数据 |
| POST | /api/import | 导入数据 |
| POST | /api/reset | 重置所有数据 |
| GET | /api/stats | 获取统计信息 |

## 常见问题

### 1. 服务器无法启动？

检查端口是否被占用：
```bash
lsof -i :3000
```

如端口被占用，可修改环境变量：
```bash
PORT=8080 npm start
```

### 2. 数据存储在哪里？

数据存储在 `data/` 目录下的 JSON 文件中：
- `data/players.json` - 球员数据
- `data/matches.json` - 比赛数据
- `data/finance.json` - 财务数据
- `data/attendance.json` - 考勤数据

### 3. 如何备份数据？

方法一：通过网页导出
1. 进入「数据管理」页面
2. 点击「导出数据」

方法二：直接复制文件
```bash
cp data/players.json players_backup.json
```

### 4. 支持多用户同时编辑吗？

系统使用读写队列机制，可以支持多人同时访问和读取数据。但多人同时写入时，后进行的写入操作会排队等待。**建议每次只有一人进行编辑操作**。

### 5. 忘记了重置数据的密码？

默认密码为：`123456`

### 6. 如何更新系统？

1. 备份数据
2. 停止服务器
3. 替换文件
4. 重新安装依赖（如果 package.json 有变化）
5. 启动服务器

### 7. 支持手机访问吗？

系统采用响应式设计，完美支持手机和平板访问。

## 生产环境建议

1. **使用 PM2**：提供进程管理、自动重启、日志记录
2. **配置 Nginx**：实现负载均衡、HTTPS 访问
3. **定期备份**：建议每日自动备份数据
4. **监控日志**：使用 PM2 logs 监控运行状态
5. **数据同步**：如需多服务器部署，可使用共享存储或数据库

## 许可证

MIT License

## 联系方式

如有问题或建议，请联系系统管理员。
