# 自定义监听脚本

可以将自己的 Node.js 脚本放在此目录，用于监听 QQ、微信、邮箱等数据源，匹配关键词后自动添加到日程。

## 内置监听方式

应用已内置两种监听方式，无需脚本：
- **邮箱**：在「监听设置」中配置 IMAP，自动拉取包含关键词的邮件
- **剪贴板**：复制包含关键词的文本时自动添加（适用于 QQ/微信中复制消息）

## 编写自定义脚本（进阶）

如需监听 QQ/微信本地数据库等，可编写脚本并通过定时任务调用。注意：
- 微信、QQ 聊天记录存储在**加密**的 SQLite 数据库中，直接读取需解密
- 建议优先使用剪贴板监听：在 QQ/微信中复制消息即可触发

### 脚本约定

脚本应导出一个 `run(db)` 函数，`db` 为数据库实例，可调用：
- `db.addSchedule({ title, description, deadline, source })` 添加日程

### 示例：监听某文件夹中的导出的聊天记录

若你使用其他工具将 QQ/微信聊天导出为文本文件，可编写脚本监控该文件夹：

```javascript
// scripts/folder-watcher.js
const fs = require('fs')
const path = require('path')

const KEYWORDS = ['截止', '待办', '会议']
const WATCH_DIR = 'C:\\path\\to\\exported\\chats'

module.exports = {
  async run(db) {
    const files = fs.readdirSync(WATCH_DIR)
    for (const f of files) {
      const content = fs.readFileSync(path.join(WATCH_DIR, f), 'utf-8')
      const matched = KEYWORDS.find(kw => content.includes(kw))
      if (matched) {
        const deadline = new Date()
        deadline.setDate(deadline.getDate() + 1)
        db.addSchedule({
          title: `[导出] ${content.slice(0, 50)}`,
          description: content.slice(0, 200),
          deadline: deadline.toISOString().slice(0, 19).replace('T', ' '),
          source: 'script'
        })
      }
    }
  }
}
```

## 邮箱 IMAP 常用配置

| 邮箱服务商 | IMAP 服务器 | 端口 |
|-----------|-------------|------|
| QQ 邮箱   | imap.qq.com | 993  |
| 163 邮箱  | imap.163.com| 993  |
| 126 邮箱  | imap.126.com| 993  |
| Gmail     | imap.gmail.com | 993 |
| Outlook   | outlook.office365.com | 993 |

**注意**：QQ/163 等国内邮箱需在设置中开启 IMAP 并获取**授权码**，不能使用登录密码。
