const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } = require('electron')
const path = require('path')
const Database = require('./database')
const ReminderScheduler = require('./reminder')
const MonitorManager = require('./monitor')

let mainWindow
let tray
let db
let reminderScheduler
let monitorManager
let isQuitting = false

const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 560,
    minWidth: 360,
    minHeight: 400,
    frame: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    icon: path.join(__dirname, '../public/icon.png')
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => mainWindow.show())

  // 最小化到托盘
  mainWindow.on('minimize', (e) => {
    e.preventDefault()
    mainWindow.hide()
  })

  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault()
      mainWindow.hide()
    }
  })

  mainWindow.setSkipTaskbar(true)
}

function createTray() {
  const iconPath = path.join(__dirname, '../public/tray-icon.png')
  let icon = nativeImage.createFromPath(iconPath)
  if (icon.isEmpty()) {
    // 内置 16x16 占位图标（浅色小方块）
    icon = nativeImage.createFromDataURL('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAOklEQVR42mNgGAXDGjAyMjL8Z2BgYPj//z8DAwMDAwMjEMPIyPifyMTE9J+RkfE/IyPjf0ZGRkYAQegHESM6O8oAAAAASUVORK5CYII=')
  }
  tray = new Tray(icon.resize({ width: 16, height: 16 }))
  tray.setToolTip('日程清单')
  
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示主窗口', click: () => mainWindow?.show() },
    { type: 'separator' },
    { label: '退出', click: () => {
      isQuitting = true
      app.quit()
    }}
  ])
  tray.setContextMenu(contextMenu)
  tray.on('double-click', () => mainWindow?.show())
}

function setupIpc() {
  // 日程 CRUD
  ipcMain.handle('schedule:getAll', () => db.getAllSchedules())
  ipcMain.handle('schedule:add', (_, schedule) => db.addSchedule(schedule))
  ipcMain.handle('schedule:update', (_, id, schedule) => db.updateSchedule(id, schedule))
  ipcMain.handle('schedule:delete', (_, id) => db.deleteSchedule(id))
  ipcMain.handle('schedule:toggleDone', (_, id) => db.toggleDone(id))

  // 提醒
  ipcMain.handle('reminder:check', () => reminderScheduler.checkNow())

  // 监听器配置
  ipcMain.handle('monitor:getConfig', () => monitorManager.getConfig())
  ipcMain.handle('monitor:saveConfig', (_, config) => monitorManager.saveConfig(config))
  ipcMain.handle('monitor:start', (_, type) => monitorManager.start(type))
  ipcMain.handle('monitor:stop', (_, type) => monitorManager.stop(type))
  ipcMain.handle('monitor:getStatus', () => monitorManager.getStatus())
}

app.whenReady().then(() => {
  db = new Database()
  reminderScheduler = new ReminderScheduler(db, mainWindow)
  monitorManager = new MonitorManager(db)

  createWindow()
  createTray()
  setupIpc()
  reminderScheduler.start()
})

app.on('before-quit', () => {
  isQuitting = true
  reminderScheduler?.stop()
  monitorManager?.stopAll()
  db?.close()
})
