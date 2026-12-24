const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const prompt = require('electron-prompt');
const fs = require('fs');
const path = require('path');

if (handleSquirrelEvent()) {
  return;
}

const SITE = "https://ambcalc.com/";

const createWindow = url => {
  // The link's query and hash go through unchanged, so the page reads it as the website would.
  // Pages that don't exist (/, /motor_curves) open the home page, like on the website.
  const { pathname, search, hash } = new URL(url || "", SITE);
  const page = 'src/pages/' + pathname.replace(/\/+$/, "").split("/").pop().replace(".html", "") + ".html";

  const win = new BrowserWindow({
    show: false
  });

  // Links to other sites open in the browser, not in the app
  const openOutside = target => /^(https?|mailto):/.test(target) && !!shell.openExternal(target);
  win.webContents.setWindowOpenHandler(({ url }) => ({ action: openOutside(url) ? "deny" : "allow" }));
  win.webContents.on("will-navigate", (event, target) => { if (openOutside(target)) event.preventDefault(); });

  if (fs.existsSync(path.join(__dirname, page))) {
    win.loadFile(page, { search, hash });
  } else {
    win.loadFile('src/pages/index.html');
  }

  win.maximize();

  const menu = [
    {
      label: 'File',
      submenu: [
        {
          label: "New",
          accelerator: "CmdOrCtrl+N",
          click: () => createWindow(null)
        },
        {
          label: "Open",
          accelerator: "CmdOrCtrl+O",
          click: async () => {
            prompt({
              title: "Open",
              label: "Enter the calculator URL:",
              inputAttrs: {
                type: "url"
              }
            })
            .then(url => {
              if (!url) return;
              if (URL.canParse(url, SITE)) createWindow(url);
              else dialog.showErrorBox("Open", "That isn't a valid calculator link.");
            });
          }
        },
        {role: "close"}
      ]
    },
    {
      label: 'Edit',
      submenu: [
        {role: "cut"},
        {role: "copy"},
        {role: "paste"},
        {role: "delete", accelerator: "Delete"},
        {role: "selectAll"}
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'minimize' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      role: 'help',
      submenu: [
        {
          label: "Go to Website",
          click: async () => {
            await shell.openExternal("https://ambcalc.com/");
          }
        },
        {
          label: 'Help Thread',
          click: async () => {
            await shell.openExternal('https://www.chiefdelphi.com/t/amb-robotics-calculator/414209?u=arimb');
          }
        },
        {
          label: 'Contact the Developer',
          click: async () => {
            await shell.openExternal('mailto:arimb1999@gmail.com');
          }
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(menu));

  win.show();
};

app.whenReady().then(() => {
  createWindow(null);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow(null);
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

function handleSquirrelEvent() {
  if (process.argv.length === 1) {
    return false;
  }

  const ChildProcess = require('child_process');
  const path = require('path');

  const appFolder = path.resolve(process.execPath, '..');
  const rootAtomFolder = path.resolve(appFolder, '..');
  const updateDotExe = path.resolve(path.join(rootAtomFolder, 'Update.exe'));
  const exeName = path.basename(process.execPath);

  const spawn = function(command, args) {
    let spawnedProcess, error;

    try {
      spawnedProcess = ChildProcess.spawn(command, args, {detached: true});
    } catch (error) {}

    return spawnedProcess;
  };

  const spawnUpdate = function(args) {
    return spawn(updateDotExe, args);
  };

  const squirrelEvent = process.argv[1];
  switch (squirrelEvent) {
    case '--squirrel-install':
    case '--squirrel-updated':
      // Optionally do things such as:
      // - Add your .exe to the PATH
      // - Write to the registry for things like file associations and
      //   explorer context menus

      // Install desktop and start menu shortcuts
      spawnUpdate(['--createShortcut', exeName]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-uninstall':
      // Undo anything you did in the --squirrel-install and
      // --squirrel-updated handlers

      // Remove desktop and start menu shortcuts
      spawnUpdate(['--removeShortcut', exeName]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-obsolete':
      // This is called on the outgoing version of your app before
      // we update to the new version - it's the opposite of
      // --squirrel-updated

      app.quit();
      return true;
  }
}