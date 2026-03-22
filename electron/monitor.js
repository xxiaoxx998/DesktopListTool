const fs = require('fs')
const path = require('path')
const { app } = require('electron')

class MonitorManager {
  constructor(db) {
    this.db = db
    this.configPath = path.join(app.getPath('userData'), 'monitor-config.json')
    this.monitors = {}
    this.config = this.loadConfig()
  }

  loadConfig() {
    try {
      const data = fs.readFileSync(this.configPath, 'utf-8')
      return JSON.parse(data)
    } catch {
      return {
        email: { enabled: false, host: '', port: 993, user: '', password: '', keywords: [], folders: ['INBOX'] },
        clipboard: { enabled: false, keywords: [], checkInterval: 5000 }
      }
    }
  }

  saveConfig(config) {
    this.config = { ...this.loadConfig(), ...config }
    fs.writeFileSync(this.configPath, JSON.stringify(this.config, null, 2))
  }

  getConfig() {
    return this.loadConfig()
  }

  getStatus() {
    return {
      email: !!this.monitors.email,
      clipboard: !!this.monitors.clipboard
    }
  }

  async start(type) {
    if (this.monitors[type]) return
    try {
      if (type === 'email') {
        await this.startEmailMonitor()
      } else if (type === 'clipboard') {
        this.startClipboardMonitor()
      }
    } catch (err) {
      console.error(`Monitor ${type} start error:`, err)
      throw err
    }
  }

  stop(type) {
    if (type === 'email' && this.monitors.email) {
      this.monitors.email.close()
      this.monitors.email = null
    } else if (type === 'clipboard' && this.monitors.clipboard) {
      clearInterval(this.monitors.clipboard)
      this.monitors.clipboard = null
    }
  }

  stopAll() {
    Object.keys(this.monitors).forEach(t => this.stop(t))
  }

  async startEmailMonitor() {
    const { ImapFlow } = require('imapflow')
    const { simpleParser } = require('mailparser')
    const cfg = this.config.email
    if (!cfg.host || !cfg.user) throw new Error('邮箱配置不完整')

    const client = new ImapFlow({
      host: cfg.host,
      port: cfg.port || 993,
      secure: true,
      auth: { user: cfg.user, pass: cfg.password }
    })
    await client.connect()
    this.monitors.email = client

    const checkMail = async () => {
      try {
        const lock = await client.getMailboxLock('INBOX')
        try {
          const list = client.fetch({ since: new Date(Date.now() - 24 * 3600 * 1000) }, { envelope: true, bodyStructure: true, source: true })
          for await (const msg of list) {
            const parsed = await simpleParser(msg.source)
            const text = `${parsed.subject || ''} ${parsed.text || ''}`
            const matched = (cfg.keywords || []).find(kw => text.includes(kw))
            if (matched) {
              const deadline = new Date()
              deadline.setDate(deadline.getDate() + 1)
              this.db.addSchedule({
                title: `[邮箱] ${parsed.subject?.slice(0, 50) || '新邮件'}`,
                description: text.slice(0, 200),
                deadline: deadline.toISOString().slice(0, 19).replace('T', ' '),
                source: 'email'
              })
            }
          }
        } finally {
          lock.release()
        }
      } catch (e) {
        console.error('Email monitor error:', e)
      }
    }
    checkMail()
    setInterval(checkMail, 60000)
  }

  startClipboardMonitor() {
    const { clipboard } = require('electron')
    const cfg = this.config.clipboard
    const keywords = cfg.keywords || []
    if (keywords.length === 0) return

    let lastText = ''
    this.monitors.clipboard = setInterval(() => {
      const text = clipboard.readText()
      if (!text || text === lastText) return
      lastText = text
      const matched = keywords.find(kw => text.includes(kw))
      if (matched) {
        const deadline = new Date()
        deadline.setDate(deadline.getDate() + 1)
        this.db.addSchedule({
          title: `[剪贴板] ${text.slice(0, 50).replace(/\n/g, ' ')}`,
          description: text.slice(0, 300),
          deadline: deadline.toISOString().slice(0, 19).replace('T', ' '),
          source: 'clipboard'
        })
      }
    }, cfg.checkInterval || 5000)
  }
}

module.exports = MonitorManager
