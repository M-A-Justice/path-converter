const path = require('node:path');

const APP_URL = 'path-converter://app/';
const ASSETS = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/theme.js', 'theme.js'],
  ['/theme.css', 'theme.css'],
  ['/dist/bundle.js', 'dist/bundle.js'],
  ['/dist/bundle.js.LICENSE.txt', 'dist/bundle.js.LICENSE.txt'],
]);

function assetForUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'path-converter:' || url.host !== 'app' || url.username || url.password)
      return null;
    const asset = ASSETS.get(url.pathname);
    return asset ? path.join(__dirname, '..', 'public', asset) : null;
  } catch {
    return null;
  }
}

function isAppUrl(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === 'path-converter:' && url.host === 'app' && !url.username && !url.password
    );
  } catch {
    return false;
  }
}

module.exports = { APP_URL, assetForUrl, isAppUrl };
