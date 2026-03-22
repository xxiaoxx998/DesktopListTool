const schedule = require('node-schedule')
const notifier = require('node-notifier')
const path = require('path')

class ReminderScheduler {
  constructor(db, mainWindow) {
    this.db = db
    this.mainWindow = mainWindow
    this.job = null
  }

  start() {
    // 每天 9:00 检查明天到期的日程
    this.job = schedule.scheduleJob('0 9 * * *', () => this.checkAndNotify(1))
    // 启动时立即检查一次
    this.checkAndNotify(1)
  }

  stop() {
    if (this.job) {
      this.job.cancel()
      this.job = null
    }
  }

  checkAndNotify(daysAhead = 1) {
    const items = this.db.getSchedulesWithDeadlineIn(daysAhead)
    if (items.length === 0) return

    items.forEach(item => {
      notifier.notify({
        title: '📅 日程提醒',
        message: `"${item.title}" 将在 ${daysAhead === 1 ? '明天' : daysAhead + '天后'} 到期`,
        icon: path.join(__dirname, '../public/icon.png'),
        sound: true,
        wait: true
      }, () => {
        if (this.mainWindow && !this.mainWindow.isDestroyed()) {
          this.mainWindow.show()
          this.mainWindow.focus()
        }
      })
    })
  }

  checkNow() {
    return this.db.getSchedulesWithDeadlineIn(1)
  }
}

module.exports = ReminderScheduler
