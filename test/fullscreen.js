// Loaded by e2e.mjs before the app: full screen as it is on Windows, where kiosk mode is the same thing (Electron's
// native_window_views.cc), but only pretended. For real it would take over the screen of whoever is at this computer,
// and macOS doesn't do it at all while that is locked.
const { BrowserWindow } = require('electron')
const full = new WeakSet()
BrowserWindow.prototype.isFullScreen = function () { return full.has(this) }
BrowserWindow.prototype.setFullScreen = BrowserWindow.prototype.setKiosk = function (on) {
  if (on === full.has(this)) return
  full[on ? 'add' : 'delete'](this)
  this.emit(on ? 'enter-full-screen' : 'leave-full-screen')
}
