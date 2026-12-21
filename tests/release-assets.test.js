const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { expectedAssets, prepareReleaseAssets } = require('../scripts/release-assets.cjs');

async function temporaryDirectory(t) {
  const prefix = path.join(os.tmpdir(), 'path-converter-release-test-');
  const directory = await fs.mkdtemp(prefix);
  t.after(async () => {
    assert(path.resolve(directory).startsWith(path.resolve(prefix)));
    await fs.rm(directory, { recursive: true, force: true });
  });
  return directory;
}

test('release preparation requires both CPU architectures for every supported OS', async (t) => {
  const directory = await temporaryDirectory(t);
  assert.equal(expectedAssets.length, 10);
  for (const arch of ['x64', 'arm64']) {
    assert(expectedAssets.includes(`Path-Converter-Windows-${arch}.exe`));
    assert(expectedAssets.includes(`Path-Converter-macOS-${arch}.dmg`));
    assert(expectedAssets.includes(`Path-Converter-Linux-${arch}.AppImage`));
  }
  await assert.rejects(prepareReleaseAssets(directory), /Missing or empty release asset/);
  await assert.rejects(fs.access(path.join(directory, 'SHA256SUMS.txt')));
});

test('release preparation rejects zero-byte downloads and directories', async (t) => {
  const directory = await temporaryDirectory(t);
  for (const name of expectedAssets) await fs.writeFile(path.join(directory, name), 'abc');
  await fs.writeFile(path.join(directory, expectedAssets[0]), '');
  await assert.rejects(prepareReleaseAssets(directory), /Missing or empty/);
  await fs.unlink(path.join(directory, expectedAssets[0]));
  await fs.mkdir(path.join(directory, expectedAssets[0]));
  await assert.rejects(prepareReleaseAssets(directory), /Missing or empty/);
});

test('release checksums cover exactly the complete download set in deterministic order', async (t) => {
  const directory = await temporaryDirectory(t);
  for (const name of expectedAssets) await fs.writeFile(path.join(directory, name), 'abc');
  const files = await prepareReleaseAssets(directory);
  assert.deepEqual(files, [...expectedAssets, 'SHA256SUMS.txt']);
  const checksum = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  const expected = expectedAssets.map((name) => `${checksum}  ${name}`).join('\n') + '\n';
  assert.equal(await fs.readFile(path.join(directory, 'SHA256SUMS.txt'), 'utf8'), expected);
});
