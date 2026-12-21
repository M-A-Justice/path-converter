const { test } = require('node:test');
const assert = require('node:assert/strict');
const { installElectron } = require('../scripts/install-electron.cjs');

test('Electron installation returns immediately after success', async () => {
  let attempts = 0;
  await installElectron({
    install: async () => {
      attempts += 1;
    },
    pause: async () => assert.fail('Successful installation must not delay'),
    log: () => assert.fail('Successful installation must not warn'),
  });
  assert.equal(attempts, 1);
});

test('Electron installation retries transient failures with bounded backoff', async () => {
  let attempts = 0;
  const delays = [];
  const messages = [];
  await installElectron({
    install: async () => {
      attempts += 1;
      if (attempts < 3) throw new Error('fetch failed');
    },
    pause: async (delay) => delays.push(delay),
    log: (message) => messages.push(message),
  });
  assert.equal(attempts, 3);
  assert.deepEqual(delays, [2000, 4000]);
  assert.equal(messages.length, 2);
});

test('Electron installation fails after three attempts and retains the original error', async () => {
  let attempts = 0;
  const failure = new Error('fetch failed');
  await assert.rejects(
    installElectron({
      install: async () => {
        attempts += 1;
        throw failure;
      },
      pause: async () => {},
      log: () => {},
    }),
    (error) => error.message.includes('after 3 attempts') && error.cause === failure,
  );
  assert.equal(attempts, 3);
});
