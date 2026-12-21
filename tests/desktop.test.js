const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const { APP_URL, assetForUrl, isAppUrl } = require('../desktop/assets.cjs');

test('desktop resolves only bundled renderer assets', () => {
  for (const [url, filename] of [
    ['', 'index.html'],
    ['index.html', 'index.html'],
    ['theme.js', 'theme.js'],
    ['theme.css', 'theme.css'],
    ['dist/bundle.js', 'dist/bundle.js'],
    ['dist/bundle.js.LICENSE.txt', 'dist/bundle.js.LICENSE.txt'],
  ]) {
    assert.equal(assetForUrl(APP_URL + url), path.resolve(__dirname, '../public', filename));
  }
  for (const url of [
    'https://app/index.html',
    'file:///etc/passwd',
    'path-converter://evil/index.html',
    'path-converter://app/package.json',
    'path-converter://app/desktop/main.cjs',
    'path-converter://app/%2f..%2fpackage.json',
    'path-converter://user@app/',
    'path-converter://app:123/',
    'invalid',
  ])
    assert.equal(assetForUrl(url), null, url);
});

test('desktop origin checks reject external hosts, schemes, credentials and malformed URLs', () => {
  assert.equal(isAppUrl(APP_URL), true);
  assert.equal(isAppUrl(APP_URL + 'index.html'), true);
  for (const url of [
    'https://app/',
    'path-converter://app.evil/',
    'path-converter://user@app/',
    'file:///index.html',
    'invalid',
  ])
    assert.equal(isAppUrl(url), false);
});

async function launchMock(platform = process.platform) {
  let menu;
  const windows = [];
  const app = new EventEmitter();
  app.whenReady = () => Promise.resolve();
  app.commandLine = { hasSwitch: () => false };
  app.setAppUserModelId = (value) => {
    app.id = value;
  };
  app.quit = () => {
    app.quitCalled = true;
  };
  class BrowserWindow extends EventEmitter {
    constructor(options) {
      super();
      this.options = options;
      this.webContents = new EventEmitter();
      this.webContents.setWindowOpenHandler = (handler) => {
        this.openHandler = handler;
      };
      this.webContents.getURL = () => APP_URL;
      windows.push(this);
    }
    close() {
      this.closed = true;
      this.emit('closed');
    }
    async loadURL(url) {
      this.url = url;
    }
    show() {
      this.shown = true;
    }
    static getAllWindows() {
      return windows.filter((window) => !window.closed);
    }
  }
  const protocol = {
    registerSchemesAsPrivileged: (value) => {
      protocol.schemes = value;
    },
    handle: (name, handler) => {
      protocol.name = name;
      protocol.handler = handler;
    },
  };
  const session = new EventEmitter();
  session.setPermissionRequestHandler = (handler) => {
    session.requestPermission = handler;
  };
  session.setPermissionCheckHandler = (handler) => {
    session.checkPermission = handler;
  };
  const electron = {
    app,
    BrowserWindow,
    protocol,
    nativeTheme: { shouldUseDarkColors: true },
    net: { fetch: (url) => ({ url }) },
    session: { defaultSession: session },
    Menu: {
      setApplicationMenu(value) {
        menu = value;
      },
      buildFromTemplate(template) {
        return template;
      },
    },
    dialog: {
      showErrorBox: (title, message) => {
        throw new Error(title + message);
      },
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../desktop/main.cjs'), 'utf8'), {
    require: (name) =>
      name === 'electron'
        ? electron
        : name === './assets.cjs'
          ? require('../desktop/assets.cjs')
          : require(name),
    process: { platform },
    __dirname: path.resolve(__dirname, '../desktop'),
    Response,
  });
  await new Promise(setImmediate);
  return { app, windows, protocol, session, menu };
}

test('desktop opens the local UI with a sandboxed renderer and no Node integration', async () => {
  const { windows, protocol } = await launchMock();
  assert.equal(windows.length, 1);
  assert.equal(windows[0].url, APP_URL);
  assert.equal(windows[0].options.show, false);
  assert.equal(windows[0].options.backgroundColor, '#101722');
  assert.equal(windows[0].options.webPreferences.nodeIntegration, false);
  assert.equal(windows[0].options.webPreferences.contextIsolation, true);
  assert.equal(windows[0].options.webPreferences.sandbox, true);
  assert.equal(protocol.schemes[0].privileges.secure, true);
  windows[0].emit('ready-to-show');
  assert.equal(windows[0].shown, true);
});

test('desktop protocol rejects non-GET requests and resources outside its allowlist', async () => {
  const { protocol } = await launchMock();
  assert.equal(protocol.name, 'path-converter');
  assert(protocol.handler({ method: 'GET', url: APP_URL + 'theme.js' }).url.startsWith('file:'));
  assert.equal(protocol.handler({ method: 'POST', url: APP_URL }).status, 404);
  assert.equal(protocol.handler({ method: 'GET', url: APP_URL + 'package.json' }).status, 404);
});

test('desktop blocks external navigation and popups while allowing local navigation', async () => {
  const { windows } = await launchMock();
  const window = windows[0];
  assert.equal(window.openHandler().action, 'deny');
  let blocked = 0;
  const event = {
    preventDefault() {
      blocked += 1;
    },
  };
  window.webContents.emit('will-navigate', event, 'https://example.com');
  assert.equal(blocked, 1);
  window.webContents.emit('will-navigate', event, APP_URL);
  assert.equal(blocked, 1);
  window.webContents.emit('will-attach-webview', event);
  assert.equal(blocked, 2);
});

test('desktop grants only local clipboard writes and denies other permissions and downloads', async () => {
  const { windows, session } = await launchMock();
  const contents = windows[0].webContents;
  let allowed;
  session.requestPermission(contents, 'clipboard-sanitized-write', (result) => {
    allowed = result;
  });
  assert.equal(allowed, true);
  session.requestPermission(contents, 'media', (result) => {
    allowed = result;
  });
  assert.equal(allowed, false);
  assert.equal(session.checkPermission(contents, 'clipboard-sanitized-write', APP_URL), true);
  assert.equal(session.checkPermission(contents, 'clipboard-read', APP_URL), false);
  assert.equal(
    session.checkPermission(contents, 'clipboard-sanitized-write', 'https://example.com'),
    false,
  );
  let blocked = false;
  session.emit('will-download', {
    preventDefault() {
      blocked = true;
    },
  });
  assert.equal(blocked, true);
});

test('macOS has native application, edit, view and window menus', async () => {
  const { menu, app } = await launchMock('darwin');
  assert.equal(app.id, undefined);
  assert.deepEqual(
    Array.from(menu, (item) => item.role),
    ['appMenu', 'editMenu', 'viewMenu', 'windowMenu'],
  );
});

test('macOS recreates its window when activated after closing it', async () => {
  const { app, windows } = await launchMock('darwin');
  windows[0].close();
  app.emit('window-all-closed');
  assert.equal(app.quitCalled, undefined);
  app.emit('activate');
  await new Promise(setImmediate);
  assert.equal(windows.length, 2);
  assert.equal(windows[1].url, APP_URL);
});

test('Windows and Linux quit after all windows close', async () => {
  for (const platform of ['win32', 'linux']) {
    const { app, menu } = await launchMock(platform);
    assert.equal(app.id, platform === 'win32' ? 'local.pathconverter.desktop' : undefined);
    assert.equal(menu, null);
    app.emit('window-all-closed');
    assert.equal(app.quitCalled, true);
  }
});
