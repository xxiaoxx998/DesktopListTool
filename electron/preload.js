const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('scheduleApi', {
  getAll: () => ipcRenderer.invoke('schedule:getAll'),
  add: (schedule) => ipcRenderer.invoke('schedule:add', schedule),
  update: (id, schedule) => ipcRenderer.invoke('schedule:update', id, schedule),
  delete: (id) => ipcRenderer.invoke('schedule:delete', id),
  toggleDone: (id) => ipcRenderer.invoke('schedule:toggleDone', id),
  checkReminder: () => ipcRenderer.invoke('reminder:check')
})

contextBridge.exposeInMainWorld('monitorApi', {
  getConfig: () => ipcRenderer.invoke('monitor:getConfig'),
  saveConfig: (config) => ipcRenderer.invoke('monitor:saveConfig', config),
  start: (type) => ipcRenderer.invoke('monitor:start', type),
  stop: (type) => ipcRenderer.invoke('monitor:stop', type),
  getStatus: () => ipcRenderer.invoke('monitor:getStatus')
})
