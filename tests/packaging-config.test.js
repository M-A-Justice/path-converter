const { test } = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

function configFor(overrides = {}) {
  const env = { ...process.env };
  for (const name of [
    'CSC_LINK',
    'WIN_CSC_LINK',
    'CSC_KEY_PASSWORD',
    'APPLE_API_KEY',
    'APPLE_API_KEY_ID',
    'APPLE_API_ISSUER',
  ])
    delete env[name];
  Object.assign(env, overrides);
  const script = `
    const config = require('./electron-builder.config.cjs');
    console.log(JSON.stringify({
      identity: config.mac.identity ?? 'auto', notarize: config.mac.notarize,
      cscLinkPresent: Object.hasOwn(process.env, 'CSC_LINK'),
      winCscLinkPresent: Object.hasOwn(process.env, 'WIN_CSC_LINK'),
      cscLink: process.env.CSC_LINK,
    }));
  `;
  return JSON.parse(
    execFileSync(process.execPath, ['-e', script], {
      cwd: path.resolve(__dirname, '..'),
      env,
      encoding: 'utf8',
    }),
  );
}

test('absent signing credentials select ad-hoc macOS signing', () => {
  const config = configFor();
  assert.equal(config.identity, '-');
  assert.equal(config.notarize, false);
});

test('empty GitHub secrets are omitted instead of becoming certificate directory paths', () => {
  const config = configFor({ CSC_LINK: '', WIN_CSC_LINK: ' \n ' });
  assert.equal(config.identity, '-');
  assert.equal(config.cscLinkPresent, false);
  assert.equal(config.winCscLinkPresent, false);
});

test('nonempty signing and notarization credentials retain certificate signing', () => {
  const config = configFor({
    CSC_LINK: 'sample-certificate.p12',
    APPLE_API_KEY: 'sample-key.p8',
    APPLE_API_KEY_ID: 'key-id',
    APPLE_API_ISSUER: 'issuer-id',
  });
  assert.equal(config.identity, 'auto');
  assert.equal(config.cscLink, 'sample-certificate.p12');
  assert.equal(config.notarize, true);
});
