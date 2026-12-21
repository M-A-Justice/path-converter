// GitHub sets missing optional secrets to empty strings. electron-builder treats
// an empty certificate link as the working directory, which fails with "not a file".
for (const name of ['CSC_LINK', 'WIN_CSC_LINK']) {
  if (typeof process.env[name] === 'string' && !process.env[name].trim()) delete process.env[name];
}

const macSigning = Boolean(process.env.CSC_LINK);
const notarize = Boolean(
  process.env.APPLE_API_KEY && process.env.APPLE_API_KEY_ID && process.env.APPLE_API_ISSUER,
);

module.exports = {
  appId: 'local.pathconverter.desktop',
  productName: 'Path Converter',
  directories: { output: 'release' },
  files: [
    'desktop/**/*',
    'public/index.html',
    'public/theme.js',
    'public/theme.css',
    'public/dist/bundle.js',
    'public/dist/bundle.js.LICENSE.txt',
    'package.json',
  ],
  asar: true,
  npmRebuild: false,
  win: {
    target: ['portable'],
    artifactName: 'Path-Converter-Windows-${arch}.${ext}',
    icon: 'desktop/icon.ico',
    signExecutable: false,
  },
  mac: {
    target: ['dmg', 'zip'],
    artifactName: 'Path-Converter-macOS-${arch}.${ext}',
    category: 'public.app-category.developer-tools',
    icon: 'desktop/icon.icns',
    identity: macSigning ? undefined : '-',
    hardenedRuntime: true,
    entitlements: 'desktop/entitlements.mac.plist',
    entitlementsInherit: 'desktop/entitlements.mac.plist',
    notarize,
  },
  linux: {
    target: ['AppImage', 'tar.gz'],
    artifactName: 'Path-Converter-Linux-${arch}.${ext}',
    executableName: 'path-converter',
    category: 'Utility',
    icon: 'desktop/icon.png',
  },
};
