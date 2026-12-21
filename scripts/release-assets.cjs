const fs = require('node:fs/promises');
const path = require('node:path');
const { createReadStream } = require('node:fs');
const { createHash } = require('node:crypto');

const expectedAssets = ['x64', 'arm64']
  .flatMap((arch) => [
    `Path-Converter-Windows-${arch}.exe`,
    `Path-Converter-macOS-${arch}.dmg`,
    `Path-Converter-macOS-${arch}.zip`,
    `Path-Converter-Linux-${arch}.AppImage`,
    `Path-Converter-Linux-${arch}.tar.gz`,
  ])
  .sort();

async function prepareReleaseAssets(directory) {
  // Validate every target before writing checksums or touching a GitHub release.
  for (const name of expectedAssets) {
    const file = await fs.stat(path.join(directory, name)).catch(() => null);
    if (!file || !file.isFile() || !file.size)
      throw new Error(`Missing or empty release asset: ${name}`);
  }
  const checksums = [];
  for (const name of expectedAssets) {
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(path.join(directory, name))) hash.update(chunk);
    checksums.push(`${hash.digest('hex')}  ${name}`);
  }
  await fs.writeFile(path.join(directory, 'SHA256SUMS.txt'), checksums.join('\n') + '\n');
  return [...expectedAssets, 'SHA256SUMS.txt'];
}

module.exports = { expectedAssets, prepareReleaseAssets };
