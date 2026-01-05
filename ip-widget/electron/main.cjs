const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const os = require('os');
const { exec } = require('child_process');

function createWindow() {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    width: 320,
    height: 200,
    x: screenWidth - 320,
    y: 40,
    transparent: true,
    frame: false,
    resizable: false,
    hasShadow: false,
    skipTaskbar: true,
    alwaysOnTop: false, // Set to true if you want it over other windows, but widgets usually aren't
    // type: 'desktop', // Removed to prevent potential Z-order issues on macOS
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // On macOS, to make it behave more like a desktop widget:
  if (process.platform === 'darwin') {
    app.dock.hide();
    win.setVisibleOnAllWorkspaces(true);
    // win.setLevel('desktop'); // This might put it BEHIND icons. 'normal' is safer for now.
  }

  const isDev = !app.isPackaged;
  const startUrl = isDev 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, '../dist/index.html')}`;

  win.loadURL(startUrl);
}

function getIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    // Filter for common Wifi interface names
    // macOS: en0, Windows: Wi-Fi, Linux: wlan0
    // But we just want the first non-internal IPv4
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        // Simple heuristic: if it's Wi-Fi like name, prioritize it?
        // Or just return the first valid external IP
        return iface.address;
      }
    }
  }
  return 'Not Connected';
}

app.whenReady().then(() => {
  createWindow();

  ipcMain.handle('get-ip', () => {
    return getIpAddress();
  });

  ipcMain.handle('toggle-mute', async () => {
    return new Promise((resolve) => {
      if (process.platform === 'darwin') {
        exec('osascript -e "set volume output muted not (output muted of (get volume settings))"', (err) => resolve(!err));
      } else if (process.platform === 'linux') {
        exec('amixer set Master toggle', (err) => resolve(!err));
      } else if (process.platform === 'win32') {
         const cmd = 'powershell -c "(New-Object -ComObject WScript.Shell).SendKeys([char]173)"';
         exec(cmd, (err) => resolve(!err));
      } else {
        resolve(false);
      }
    });
  });

  ipcMain.handle('toggle-wifi', async () => {
    return new Promise((resolve) => {
      if (process.platform === 'darwin') {
        // Assume en0 for simplicity, or find it.
        exec('networksetup -getairportpower en0', (err, stdout) => {
          if (err) return resolve(false);
          const isOff = stdout.includes(': Off');
          const newState = isOff ? 'on' : 'off';
          exec(`networksetup -setairportpower en0 ${newState}`, (err) => resolve(!err));
        });
      } else {
        // Windows/Linux require admin usually
        resolve(false);
      }
    });
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
