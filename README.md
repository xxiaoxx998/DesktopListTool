# 日程清单 - 桌面待办工具

类似 QQ 的桌面日程清单应用，可最小化到系统托盘，支持截止日期提醒、邮箱/剪贴板关键词监听。

## 功能

- **日程管理**：添加、删除、完成日程
- **截止提醒**：到期前一天 9:00 系统通知
- **系统托盘**：最小化/关闭后挂在托盘，双击或右键恢复
- **邮箱监听**：IMAP 拉取包含关键词的邮件，自动添加日程
- **剪贴板监听**：复制含关键词文本时自动添加（适合 QQ/微信中复制消息）
- **可扩展**：`scripts/` 目录可添加自定义监听脚本

## 安装与运行

```bash
# 安装依赖
npm install

# 开发模式（Vite + Electron 热重载）
npm run electron:dev

# 构建并运行
npm run start

# 打包为安装包
npm run dist
```

## 使用说明

### 日程
- 在主界面输入标题、可选截止日期，点击「添加」
- 勾选表示完成，点击 × 删除
- 明天到期的日程会显示「即将到期」标记

### 监听
- **邮箱**：在「监听」页配置 IMAP（QQ 邮箱 `imap.qq.com`、163 `imap.163.com` 等），填写授权码（非登录密码），设置关键词
- **剪贴板**：设置关键词后，在 QQ/微信等应用中复制包含这些词的文本，会自动添加日程

### QQ/微信
QQ 和微信的聊天记录存储在加密数据库中，无法直接读取。推荐使用**剪贴板监听**：在聊天中复制包含「待办」「截止」等关键词的消息即可自动添加。

## 技术栈

- Electron + Vue 3 + Vite
- SQLite（better-sqlite3）
- node-schedule（定时提醒）
- ImapFlow（邮箱监听）
- node-notifier（系统通知）

## 数据存储

- 日程数据：`%APPDATA%/desktop-schedule-tool/schedules.db`
- 监听配置：`%APPDATA%/desktop-schedule-tool/monitor-config.json`
