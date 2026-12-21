const { spawn } = require('node:child_process');
const { setTimeout: sleep } = require('node:timers/promises');

function runInstaller() {
  return new Promise((resolve, reject) => {
    // Use Electron's installer so its embedded checksums and platform extraction stay intact.
    const child = spawn(
      process.execPath,
      ['--dns-result-order=ipv4first', require.resolve('electron/install.js')],
      { stdio: 'inherit', windowsHide: true, timeout: 180000 },
    );
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`Electron installer exited with ${signal || code}`));
    });
  });
}

async function installElectron({ install = runInstaller, pause = sleep, log = console.warn } = {}) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await install();
      return;
    } catch (error) {
      if (attempt === 3) {
        throw new Error('Electron runtime installation failed after 3 attempts.', { cause: error });
      }
      const delay = attempt * 2000;
      log(`Electron installation attempt ${attempt}/3 failed; retrying in ${delay / 1000}s.`);
      await pause(delay);
    }
  }
}

if (require.main === module) {
  installElectron().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

module.exports = { installElectron };
