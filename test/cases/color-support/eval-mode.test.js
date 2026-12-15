import path from 'path';
import { pathToFileURL } from 'url';
import { execFileSync } from 'child_process';
import { describe, expect, test } from 'vitest';
import { esc } from '../../utils/helpers.js';

// In Node.js `-e` and `-p` modes, built-in modules are globals, e.g. `globalThis.stream` is `node:stream`.
// These tests run the `ansis` package in these modes to check that such globals do not affect color detection.

// Load the built package by absolute path.
// `require('ansis')` in `node -e` from the repo root resolves to `src` via package self-reference.
const cjsFile = JSON.stringify(path.resolve('./dist/node14/index.cjs'));
const esmFile = JSON.stringify(pathToFileURL(path.resolve('./dist/node14/index.mjs')).href);

const isWin = process.platform === 'win32';

// minimal env, so the parent env (CI, FORCE_COLOR, NO_COLOR) does not affect the result
const env = {
  ...(isWin && { SystemRoot: process.env.SystemRoot }),
  TERM: 'xterm',
};

const run = (args) => execFileSync(process.execPath, args, { env }).toString().replace(/\r?\n$/, '');

describe('eval mode: node -e, node -p', () => {
  test(`CommonJS, node -e`, () => {
    const code = `
      process.stdout.isTTY = true;
      console.log(typeof stream);
      const { red } = require(${cjsFile});
      console.log(red('foo'));
    `;
    const received = run(['-e', code]);

    expect(esc(received)).toEqual(esc('function\n\x1b[31mfoo\x1b[39m'));
  });

  test(`ESM, node --input-type=module -e`, () => {
    const code = `
      process.stdout.isTTY = true;
      console.log(typeof stream);
      const { red } = await import(${esmFile});
      console.log(red('foo'));
    `;
    const received = run(['--input-type=module', '-e', code]);

    expect(esc(received)).toEqual(esc('function\n\x1b[31mfoo\x1b[39m'));
  });

  test(`CommonJS, node -p`, () => {
    const code = `
      process.stdout.isTTY = true;
      typeof stream + '\\n' + require(${cjsFile}).red('foo');
    `;
    const received = run(['-p', code]);

    expect(esc(received)).toEqual(esc('function\n\x1b[31mfoo\x1b[39m'));
  });
});
