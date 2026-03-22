const Database = require('better-sqlite3')
const path = require('path')
const { app } = require('electron')

class ScheduleDatabase {
  constructor() {
    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'schedules.db')
    this.db = new Database(dbPath)
    this.init()
  }

  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        deadline TEXT,
        done INTEGER DEFAULT 0,
        source TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `)
    this.db.exec(`CREATE INDEX IF NOT EXISTS idx_deadline ON schedules(deadline)`)
  }

  getAllSchedules() {
    const stmt = this.db.prepare(`
      SELECT * FROM schedules 
      ORDER BY done ASC, 
        CASE WHEN deadline IS NULL THEN 1 ELSE 0 END,
        deadline ASC
    `)
    return stmt.all()
  }

  addSchedule({ title, description = '', deadline = null, source = 'manual' }) {
    const stmt = this.db.prepare(`
      INSERT INTO schedules (title, description, deadline, source)
      VALUES (?, ?, ?, ?)
    `)
    const result = stmt.run(title, description, deadline, source)
    return result.lastInsertRowid
  }

  updateSchedule(id, { title, description, deadline }) {
    const stmt = this.db.prepare(`
      UPDATE schedules 
      SET title = ?, description = ?, deadline = ?
      WHERE id = ?
    `)
    return stmt.run(title ?? '', description ?? '', deadline ?? null, id)
  }

  deleteSchedule(id) {
    const stmt = this.db.prepare('DELETE FROM schedules WHERE id = ?')
    return stmt.run(id)
  }

  toggleDone(id) {
    const stmt = this.db.prepare(`
      UPDATE schedules SET done = NOT done WHERE id = ?
    `)
    return stmt.run(id)
  }

  getSchedulesWithDeadlineIn(days) {
    const stmt = this.db.prepare(`
      SELECT * FROM schedules 
      WHERE done = 0 AND deadline IS NOT NULL
      AND date(deadline) = date('now', '+' || ? || ' days')
    `)
    return stmt.all(days)
  }

  close() {
    this.db.close()
  }
}

module.exports = ScheduleDatabase
