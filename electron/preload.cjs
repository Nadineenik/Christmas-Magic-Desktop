const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopOverlay', {
  isElectron: true,
  setInteractive: (interactive) => {
    ipcRenderer.send('overlay:set-interactive', Boolean(interactive));
  },
  quit: () => {
    ipcRenderer.send('overlay:quit');
  },
});
