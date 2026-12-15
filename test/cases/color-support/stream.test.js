import path from 'path';
import { execFileSync } from 'child_process';
import { describe, expect, test } from 'vitest';
import { esc, withGlobals } from '../../utils/helpers.js';

import { getLevel } from '../../../src/color-support.js';
import { LEVEL_BW, LEVEL_16COLORS, LEVEL_256COLORS, LEVEL_TRUECOLOR } from '../../../src/color-levels.js';

describe('stream option', () => {
  test(`stream is TTY, stdout is not TTY`, () => {
    // e.g. `files=$(node app.js)`: stdout is captured, stderr is the terminal
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_16COLORS);
  });

  test(`stream is not TTY, stdout is TTY`, () => {
    // e.g. `node app.js 2> warn.log`
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: { isTTY: true } },
      stream: {},
    });
    expect(received).toEqual(LEVEL_BW);
  });

  test(`stream undefined falls back to stdout`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: { isTTY: true } },
      stream: undefined,
    });
    expect(received).toEqual(LEVEL_16COLORS);
  });

  test(`stream null falls back to stdout`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: { isTTY: true } },
      stream: null,
    });
    expect(received).toEqual(LEVEL_16COLORS);
  });

  test(`stream is TTY, TERM=xterm-256color`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm-256color' }, argv: [], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_256COLORS);
  });

  test(`stream is TTY, TERM=dumb`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'dumb' }, argv: [], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_BW);
  });

  test(`stream is not TTY, FORCE_COLOR=1`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { FORCE_COLOR: '1' }, argv: [], stdout: { isTTY: true } },
      stream: {},
    });
    expect(received).toEqual(LEVEL_16COLORS);
  });

  test(`stream is TTY, FORCE_COLOR=0`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { FORCE_COLOR: '0', TERM: 'xterm' }, argv: [], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_BW);
  });

  test(`stream is TTY, NO_COLOR=1`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { NO_COLOR: '1', TERM: 'xterm' }, argv: [], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_BW);
  });

  test(`stream is TTY, --no-color`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm' }, argv: ['--no-color'], stdout: {} },
      stream: { isTTY: true },
    });
    expect(received).toEqual(LEVEL_BW);
  });

  test(`stream is not TTY, --color`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { TERM: 'xterm-256color' }, argv: ['--color'], stdout: { isTTY: true } },
      stream: {},
    });
    expect(received).toEqual(LEVEL_256COLORS);
  });

  test(`stream is not TTY, CI`, () => {
    const received = getLevel({
      process: { platform: 'linux', env: { CI: true, GITLAB_CI: true }, argv: [], stdout: {} },
      stream: {},
    });
    expect(received).toEqual(LEVEL_16COLORS);
  });
});

describe('stream option, merge with globalThis', () => {
  test(`missing process falls back to globalThis.process`, () => {
    const received = withGlobals(
      { process: { platform: 'linux', env: { TERM: 'xterm-256color' }, argv: [], stdout: {} } },
      () => getLevel({ stream: { isTTY: true } }),
    );
    expect(received).toEqual(LEVEL_256COLORS);
  });

  test(`stream wins over stdout of globalThis.process`, () => {
    const received = withGlobals(
      { process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: { isTTY: true } } },
      () => getLevel({ stream: {} }),
    );
    expect(received).toEqual(LEVEL_BW);
  });

  test(`FORCE_COLOR of globalThis.process applies`, () => {
    const received = withGlobals(
      { process: { platform: 'linux', env: { FORCE_COLOR: '3' }, argv: [], stdout: { isTTY: true } } },
      () => getLevel({ stream: {} }),
    );
    expect(received).toEqual(LEVEL_TRUECOLOR);
  });

  test(`--no-color of globalThis.process applies`, () => {
    const received = withGlobals(
      { process: { platform: 'linux', env: { TERM: 'xterm' }, argv: ['node', 'app.js', '--no-color'], stdout: {} } },
      () => getLevel({ stream: { isTTY: true } }),
    );
    expect(received).toEqual(LEVEL_BW);
  });

  test(`custom process wins over globalThis.process`, () => {
    const received = withGlobals(
      { process: { platform: 'linux', env: { FORCE_COLOR: '3' }, argv: [], stdout: {} } },
      () => getLevel({
        process: { platform: 'linux', env: { TERM: 'xterm' }, argv: [], stdout: {} },
        stream: { isTTY: true },
      }),
    );
    expect(received).toEqual(LEVEL_16COLORS);
  });

  test(`globalThis.process undefined`, () => {
    // no env, so the level falls back to 16 colors
    const received = withGlobals({ process: undefined }, () => getLevel({ stream: { isTTY: true } }));
    expect(received).toEqual(LEVEL_16COLORS);
  });
});

// Real stdout and stderr of a child process.
// stdout is always captured by `execFileSync`, so it is not a TTY.

const cjsFile = JSON.stringify(path.resolve('./dist/node14/index.cjs'));
const isWin = process.platform === 'win32';

// minimal env, so the parent env (CI, FORCE_COLOR, NO_COLOR) does not affect the result
const env = {
  ...(isWin && { SystemRoot: process.env.SystemRoot }),
  TERM: 'xterm',
};

const run = (code) => execFileSync(process.execPath, ['-e', code], { env }).toString().replace(/\r?\n$/, '');

describe('stream option, process streams', () => {
  test(`stderr is TTY, stdout is captured`, () => {
    // e.g. `files=$(npx some-cli)` in a git hook
    const received = run(`
      process.stderr.isTTY = true;
      const { Ansis, red } = require(${cjsFile});
      const stderrColor = new Ansis({ stream: process.stderr });
      console.log(red('stdout'));
      console.log(stderrColor.red('stderr'));
    `);

    expect(esc(received)).toEqual(esc('stdout\n\x1b[31mstderr\x1b[39m'));
  });

  test(`stdout is TTY, stderr is redirected`, () => {
    // e.g. `node app.js 2> warn.log`
    const received = run(`
      process.stdout.isTTY = true;
      process.stderr.isTTY = undefined;
      const { Ansis, red } = require(${cjsFile});
      const stderrColor = new Ansis({ stream: process.stderr });
      console.log(red('stdout'));
      console.log(stderrColor.red('stderr'));
    `);

    expect(esc(received)).toEqual(esc('\x1b[31mstdout\x1b[39m\nstderr'));
  });
});
