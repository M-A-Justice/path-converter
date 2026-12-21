/** Convert notation only: paths are never resolved or accessed on disk. */

// Only the prefix identifies a Windows drive. Separators identify relative paths.
const WINDOWS_DRIVE = /^[a-z]:/i;
// Match one complete drive component, not /mnt/data or /mnt/c-backup.
// The boundary is a lookahead so the following slash stays in the output.
const WSL_DRIVE = /^\/mnt\/([a-z])(?=\/|$)/;
const URL_SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;
// eslint-disable-next-line no-control-regex -- Reject control characters in user input intentionally.
const CONTROL_CHARACTER = /[\x00-\x1f]/;
const WINDOWS_UNSUPPORTED = /[<>:"|?*]/;

const normalizeInput = (value) => {
  if (typeof value !== 'string') {
    throw new Error('Please enter a file or folder path.');
  }

  let input = value.trim();

  if (
    (input.startsWith('"') && input.endsWith('"')) ||
    (input.startsWith("'") && input.endsWith("'"))
  ) {
    input = input.slice(1, -1);
  }
  if (!input) {
    throw new Error('Please enter a file or folder path.');
  }
  if (CONTROL_CHARACTER.test(input)) {
    throw new Error('Enter one path at a time, without line breaks.');
  }
  if (URL_SCHEME.test(input)) {
    throw new Error('Enter a file path rather than a URL.');
  }
  return input;
};

// Check Unix-rooted paths before backslashes: backslashes can be Unix filename characters.
const detectNormalizedPath = (input) => {
  if (WINDOWS_DRIVE.test(input)) {
    return 'windows';
  }
  if (WSL_DRIVE.test(input)) {
    return 'wsl';
  }
  if (input.startsWith('/') || input.startsWith('~/')) {
    return 'unix';
  }
  if (input.includes('\\')) {
    return 'windows';
  }
  if (input.includes('/')) {
    return 'unix';
  }
  return 'relative';
};

const detectPath = (value) => detectNormalizedPath(normalizeInput(value));

const convertPath = (value, mode = 'auto') => {
  const input = normalizeInput(value);

  if (!['auto', 'unix', 'windows'].includes(mode)) {
    throw new Error('Choose a valid conversion direction.');
  }

  const source = detectNormalizedPath(input);
  const target = mode === 'auto' ? (source === 'windows' ? 'unix' : 'windows') : mode;
  let output;
  if (target === 'unix') {
    // C:folder and C: depend on the drive's working directory; do not guess.
    if (WINDOWS_DRIVE.test(input) && !['/', '\\'].includes(input[2])) {
      throw new Error('Use an absolute drive path, such as C:\\Users\\you.');
    }
    output = source === 'windows' ? input.replace(/\\/g, '/') : input;
    output = output.replace(/^([a-z]):\//i, (_, drive) => `/mnt/${drive.toLowerCase()}/`);
  } else {
    output = input.replace(WSL_DRIVE, (_, drive) => `${drive.toUpperCase()}:`).replace(/\//g, '\\');
    if (WINDOWS_DRIVE.test(output) && output.length === 2) {
      output += '\\';
    }
    if (WINDOWS_UNSUPPORTED.test(output.replace(WINDOWS_DRIVE, ''))) {
      throw new Error('This path contains characters Windows does not support: < > : " | ? *');
    }
  }
  return { output, target };
};

const validPath = (value) => {
  try {
    normalizeInput(value);
    return true;
  } catch (error) {
    return false;
  }
};

const whichPath = (value) => {
  try {
    return convertPath(value).output;
  } catch (error) {
    return error.message;
  }
};

module.exports = { convertPath, detectPath, validPath, whichPath };
