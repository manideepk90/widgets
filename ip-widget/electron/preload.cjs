const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  getIp: () => ipcRenderer.invoke('get-ip'),
  toggleMute: () => ipcRenderer.invoke('toggle-mute'),
  toggleWifi: () => ipcRenderer.invoke('toggle-wifi')
});
