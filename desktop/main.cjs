const {
  app,
  BrowserWindow,
  dialog,
  Menu,
  nativeTheme,
  net,
  protocol,
  session,
} = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { APP_URL, assetForUrl, isAppUrl } = require('./assets.cjs');

protocol.registerSchemesAsPrivileged([
  { scheme: 'path-converter', privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

if (process.platform === 'win32') app.setAppUserModelId('local.pathconverter.desktop');
let mainWindow;

async function createWindow() {
  mainWindow = new BrowserWindow({
    title: 'Path Converter',
    icon: path.join(__dirname, 'icon.png'),
    width: 1120,
    height: 1000,
    minWidth: 390,
    minHeight: 600,
    show: false,
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#101722' : '#f7f8fa',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
    },
  });
  const window = mainWindow;
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault();
  });
  window.webContents.on('will-attach-webview', (event) => event.preventDefault());
  window.once('ready-to-show', () => {
    if (!app.commandLine.hasSwitch('headless')) window.show();
  });
  window.on('closed', () => {
    if (mainWindow === window) mainWindow = null;
  });
  await window.loadURL(APP_URL);
}

app
  .whenReady()
  .then(async () => {
    protocol.handle('path-converter', (request) => {
      const file = request.method === 'GET' ? assetForUrl(request.url) : null;
      return file
        ? net.fetch(pathToFileURL(file).toString())
        : new Response('Not found', { status: 404 });
    });
    // The app needs clipboard writes only; no camera, microphone, or file permissions.
    session.defaultSession.setPermissionRequestHandler((contents, permission, callback) => {
      callback(isAppUrl(contents.getURL()) && permission === 'clipboard-sanitized-write');
    });
    session.defaultSession.setPermissionCheckHandler((contents, permission, origin) =>
      Boolean(
        contents &&
        isAppUrl(contents.getURL()) &&
        isAppUrl(origin) &&
        permission === 'clipboard-sanitized-write',
      ),
    );
    session.defaultSession.on('will-download', (event) => event.preventDefault());
    Menu.setApplicationMenu(
      process.platform === 'darwin'
        ? Menu.buildFromTemplate([
            { role: 'appMenu' },
            { role: 'editMenu' },
            { role: 'viewMenu' },
            { role: 'windowMenu' },
          ])
        : null,
    );
    await createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow().catch(handleStartupError);
    });
  })
  .catch(handleStartupError);

function handleStartupError(error) {
  dialog.showErrorBox('Path Converter could not start', error.message);
  app.quit();
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
