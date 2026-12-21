// Native Electron smoke test used by every platform's release job.
const { app, BrowserWindow, clipboard } = require('electron');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'path-converter-smoke-')));
app.commandLine.appendSwitch('headless');
app.disableHardwareAcceleration();
const loaded = new Promise((resolve) => {
  app.once('browser-window-created', (_event, window) => {
    window.webContents.on('console-message', (details) => {
      if (details.level === 'error') console.error(details.message);
    });
    window.webContents.once('did-finish-load', () => resolve(window));
  });
});
const timeout = setTimeout(() => {
  console.error('Desktop smoke test timed out');
  app.exit(1);
}, 30000);
require('../desktop/main.cjs');

async function waitForRenderer(contents, condition) {
  for (let attempt = 0; attempt < 250; attempt++) {
    if (await contents.executeJavaScript(condition)) return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Renderer did not become ready: ${condition}`);
}

(async () => {
  let previousClipboard;
  let code = 0;
  try {
    const window = await loaded;
    const contents = window.webContents;
    contents.debugger.attach('1.3');
    await contents.debugger.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
    assert.equal(contents.getURL(), 'path-converter://app/');
    assert.equal(contents.getLastWebPreferences().sandbox, true);
    assert.equal(await contents.executeJavaScript('typeof window.require'), 'undefined');
    await waitForRenderer(contents, "Boolean(document.getElementById('source-path'))");
    previousClipboard = await clipboard.readText();
    await contents.executeJavaScript(`
      const input = document.getElementById('source-path');
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(input, 'C:\\\\Smoke\\\\check.txt');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    `);
    // React's concurrent root commits the input before the next user action.
    await waitForRenderer(
      contents,
      "document.querySelector('.input-label span')?.textContent === 'Windows path'",
    );
    await contents.executeJavaScript('document.querySelector(\'button[type="submit"]\').click()');
    await waitForRenderer(contents, "Boolean(document.querySelector('.output'))");
    assert.equal(
      await contents.executeJavaScript("document.querySelector('.output').textContent"),
      '/mnt/c/Smoke/check.txt',
    );
    await contents.executeJavaScript("document.querySelector('.copy-button').click()", true);
    for (
      let attempt = 0;
      (await clipboard.readText()) !== '/mnt/c/Smoke/check.txt' && attempt < 20;
      attempt++
    ) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    assert.equal(
      (await clipboard.readText()) === '/mnt/c/Smoke/check.txt',
      true,
      'The desktop copy control must write the converted path',
    );
    await contents.executeJavaScript("window.pathConverterTheme.setPreference('dark')");
    assert.equal(
      await contents.executeJavaScript('document.documentElement.dataset.theme'),
      'dark',
    );
    assert.equal(
      await contents.executeJavaScript(
        "JSON.parse(localStorage.getItem('path-converter.history.v1')).length",
      ),
      1,
    );
    await new Promise((resolve) => {
      contents.once('did-finish-load', resolve);
      contents.reload();
    });
    await waitForRenderer(contents, "document.querySelectorAll('.history-row').length === 1");
    assert.equal(
      await contents.executeJavaScript('document.documentElement.dataset.theme'),
      'dark',
    );
    assert.equal(
      await contents.executeJavaScript("document.querySelectorAll('.history-row').length"),
      1,
    );
    assert.equal(BrowserWindow.getAllWindows().length, 1);
    console.log(`Desktop smoke test passed on ${process.platform}/${process.arch}`);
  } catch (error) {
    console.error(error);
    code = 1;
  } finally {
    clearTimeout(timeout);
    if (previousClipboard !== undefined) await clipboard.writeText(previousClipboard);
  }
  app.exit(code);
})();
