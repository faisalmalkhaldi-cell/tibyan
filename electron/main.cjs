// نافذة سطح المكتب (ويندوز) — تحمّل نسخة الويب المبنية dist/
const { app, BrowserWindow, Menu, shell } = require('electron')
const path = require('path')

function createWindow() {
  Menu.setApplicationMenu(null)
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 380,
    minHeight: 600,
    backgroundColor: '#0f3b2c',
    title: 'تبيان',
    icon: path.join(__dirname, '..', 'public', 'icon-512.png'),
    autoHideMenuBar: true,
  })
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' } })
}

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow())
})
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
