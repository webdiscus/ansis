# Changelog

## 4.6.2 (2026-12-29)

- fix(strip): remove all CSI sequences and short escape sequences completely, #63

  **Before:**
  `ansis.strip()` knew only a part of the sequences.
  It left a part of an unknown sequence in the string, or removed a part of the text.

  | Sequence | String | Before | After |
  |----------|--------|--------|-------|
  | color with colons | `\e[38:2::255:0:0mfoo` | `:2::255:0:0mfoo` | `foo` |
  | cursor shape | `\e[5 qfoo` | ` qfoo` | `foo` |
  | save cursor | `\e7foo` | `oo` | `foo` |
  | save cursor before a number | `\e72026 foo` | ` foo` | `2026 foo` |

  Colors, styles and links created by Ansis were always removed correctly.

## 4.6.1 (2026-12-26)

- fix: convert `0`, `false` and `NaN` to a string when colors are disabled, #60

  Since 4.3.1, a style function returned an empty string for these values when colors were disabled.

  | Call | Colors enabled | Before, colors disabled | After, colors disabled |
  |------|----------------|-------------------------|------------------------|
  | `red(0)` | `0` in red | `''` | `'0'` |
  | `red(false)` | `false` in red | `''` | `'false'` |
  | `red(NaN)` | `NaN` in red | `''` | `'NaN'` |

  The values `null`, `undefined` and `''` give an empty string, as before.

- fix: `reset()` and `visible()` ignored the values `0`, `false` and `NaN` when colors were enabled

  | Call | Before | After |
  |------|--------|-------|
  | `reset(0)` | `\e[0m` | `\e[0m0` |
  | `visible(0)` | `''` | `'0'` |

## 4.6.0 (2026-12-15)

- feat(color-support): add the `stream` option to detect colors for an output stream other than stdout, #55

  Auto-detection checks whether `process.stdout` is a TTY.
  CLIs often write warnings and errors to `process.stderr`.
  When only stdout or only stderr is redirected, such output got colors by the state of the wrong stream.

  ```js
  import { Ansis } from 'ansis';

  const stderrColor = new Ansis({ stream: process.stderr });

  console.error(stderrColor.yellow('Warning:'), 'file not found');
  ```

  The stream is used only to check for a TTY.
  The color level, `FORCE_COLOR`, `NO_COLOR` and CLI flags come from `process` of the runtime.

  Colors of `console.error()` output:

  | Command | stdout | stderr | Without the `stream` option | With `{ stream: process.stderr }` |
  |---------|--------|--------|-----------------------------|-----------------------------------|
  | `node app.js 2> warn.log` | terminal | file | ✅ colors | ❌ no colors |
  | `files=$(node app.js)`<br>shell command substitution | pipe | terminal | ❌ no colors | ✅ colors |

  The shell command substitution `$(...)` reads stdout through a pipe.
  `stderr` stays connected to the terminal.

## 4.5.1 (2026-12-14)

- fix(strip): removes OSC sequences terminated by BEL or ST, in any combination, #52

  **Before:**
  `ansis.strip()` removed an OSC sequence only when BEL terminated it.
  An OSC 8 hyperlink or a window title terminated by ST stayed in the string.
  When the opening sequence of a hyperlink was terminated by ST and the closing sequence by BEL,
  the text of the link was removed together with the sequences.

## 4.5.0 (2026-11-01)

- fix(color-support): prevent colors in piped or redirected output when `COLORTERM` is set, #54.

  **Before:**
  Ansis used to check `COLORTERM` before checking stdout.
  Apps can inherit `COLORTERM` from the parent terminal even when stdout goes to a pipe or file.
  This could add ANSI codes to that output.

  **After:** Ansis now checks the output environment first.
  `COLORTERM` only helps choose the color level when color output is enabled.

  Color output in supported non-TTY environments such as CI, PM2, and Next.js edge still works.

  **Auto-detection behavior changes after the fix**

  | Environment | Before | After |
  |-------------|--------|-------|
  | stdout is a TTY, `COLORTERM=truecolor` | ✅ Level 3 | ✅ Level 3 |
  | stdout to a pipe or file, `COLORTERM=truecolor` | ✅ Level 3 | ❌ Level 0 |
  | PM2 or Next.js edge, `COLORTERM=truecolor` | ✅ Level 3 | ✅ Level 3 |

  To explicitly enable colors in non-TTY environments, use `FORCE_COLOR`.

- fix(color-support): detect the color level for `FORCE_COLOR=true` and `--color` in non-TTY output.

  **Before:**
  With `FORCE_COLOR=true` or `--color`, Ansis ignored Windows and `TERM` for a pipe or file.
  Without `COLORTERM`, it used 16 colors, even on Windows or with `TERM=xterm-256color`.

  **After:** Ansis uses Windows and `TERM` for any output when colors are enabled this way.

  | Environment | Before | After |
  |-------------|--------|-------|
  | `FORCE_COLOR=true` or `--color`, pipe or file, Windows | ✅ Level 1 | ✅ Level 3 |
  | `FORCE_COLOR=true` or `--color`, pipe or file, `TERM=xterm-256color` | ✅ Level 1 | ✅ Level 2 |
  | `FORCE_COLOR=true` or `--color`, pipe or file, `COLORTERM=truecolor` | ✅ Level 3 | ✅ Level 3 |

  `FORCE_COLOR=1`, `2` and `3` set the level directly. They work as before.

## 4.4.0 (2026-09-13)

- fix(color-support): treat `TERM=dumb` as no color before applying `COLORTERM`, #49.

  `COLORTERM` is a color level hint.
  When `TERM=dumb`, Ansis now disables ANSI color output even if color environment variables such as `COLORTERM=truecolor` were inherited from a parent process (e.g. in Emacs M-x compile).

  `FORCE_COLOR` keeps the highest priority and can still explicitly enable colors.

  **Auto-detection behavior changes after the fix**

  | Use case | v4.3.1 | v4.4.0 | Notes |
  |----------|-------|--------------|-------|
  | `TERM=dumb` | ✅ may allow colors * | ❌ no color | `TERM=dumb` now has higher priority in `autoDetectLevel`. |
  | `TERM=dumb` + `COLORTERM=truecolor` | ✅ allow colors | ❌ no color | `COLORTERM` no longer overrides `TERM=dumb`. |
  | `TERM=dumb` + CI | ✅ allow colors | ❌ no color | CI detection runs after `TERM=dumb`. |
  | `TERM=dumb` + PM2 | ✅ may allow colors * | ❌ no color | PM2 detection runs after `TERM=dumb`. |
  | `TERM=dumb` + Next.js runtime | ✅ may allow colors * | ❌ no color | Next.js detection runs after `TERM=dumb`. |
  | `COLORTERM` without `TERM=dumb` | ✅ allow colors | ✅ allow colors | Unchanged. |
  | CI without `TERM=dumb` | ✅ allow colors | ✅ allow colors | Unchanged. |
  | PM2 without `TERM=dumb` | ✅ allow colors | ✅ allow colors | Unchanged. |
  | Next.js without `TERM=dumb` | ✅ allow colors | ✅ allow colors | Unchanged. |

  `*` - Depends on additional conditions.


- test(color-support): add regression coverage for `TERM=dumb` with inherited `COLORTERM=truecolor`

  The tests also cover PM2 and Next.js edge behavior where `stdout.isTTY` is not exposed.

- test: add a manual color support checker

  Run `npm run color-checker` to print the environment values used by color detection and visually inspect ANSI 16, ANSI 256, and Truecolor rendering.

- test(deno): run CI against Deno 2.3+ and the current LTS

  Deno 2.0-2.2 are no longer tested in the CI matrix because they cannot use the same `deno.lock` v5 format as Deno 2.3+.
  Runtime compatibility with Deno 2.0-2.2 remains supported.

## 4.3.1 (2026-05-31)

- fix: remove closing `reset` ANSI sequence

  `reset` is now treated as a single SGR command, not as a paired style.
  This means `ansis.reset(value)` prepends `\x1b[0m` and does not append a closing reset sequence.

  Before:

  ```js
  ansis.reset('foo');
  // "\x1b[0mfoo\x1b[0m"
  ```

  Now:

  ```js
  ansis.reset('foo');
  // "\x1b[0mfoo"
  ```

  If a trailing reset is needed, add it explicitly:

  ```js
  ansis.reset`foo ${ansis.red('bar')} baz` + ansis.reset();
  // "\x1b[0mfoo \x1b[31mbar\x1b[39m baz\x1b[0m"
  ```

  The fix removes extra reset sequences in chained, nested, template literal, and multiline style compositions
  where treating `reset` as a paired style gave wrong output.

- fix: `strip()` now removes OSC 8 hyperlink sequences generated by `link()`
  `ansis.strip(ansis.link(url, text))` now returns plain text

- fix: prevent silent style leakage between Ansis instances created with different color levels

- fix: `.extend()` on one Ansis instance no longer overrides styles created on other instances with different color levels

- refactor: micro-optimisations to reduce code size

## 4.3.0 (2026-05-11)

- feat: add `link(url, text?)` for OSC 8 hyperlinks, supported by [many terminal emulators](https://github.com/Alhadis/OSC8-Adoption/)
- feat: add constructor overload to pass a mock `globalThis` object for controlled color auto-detection
  ```js
  import { Ansis } from 'ansis';

  const color = new Ansis({
    process: {
      env: { FORCE_COLOR: '1' },
      argv: ['node', 'app.js'],
      stdout: { isTTY: false },
      platform: 'linux',
    },
  });

  console.log(color.level); // 1
  ```
- fix(color-support): correctly handle edge cases using ENV variables and CLI flags

| Fixed edge case                   | Old behavior (bug) | New behavior (correct)                                                                           |
|:----------------------------------|--------------------|--------------------------------------------------------------------------------------------------|
| `FORCE_COLOR=1`, `NO_COLOR=1`     | disable color      | enable color ([`FORCE_COLOR`](https://force-color.org) takes precedence over `NO_COLOR`) |
| `NO_COLOR=1`, `--color`           | disable color      | enable color (CLI color flags take precedence over `NO_COLOR`)                           |
| `FORCE_COLOR=1`, `--no-color`     | disable color      | enable color (`FORCE_COLOR` has the highest priority)                                    |
| `--no-color --color`              | disable color      | enable color (last flag wins)                                                            |
| `--color` with no detected colors | truecolor          | 16 colors (auto-detect fallback uses the minimum color level, not truecolor)             |


## 4.2.0 (2025-09-20)

- feat: add support named truecolor via `ansis.extend()`.
  Foreground methods are created from the provided color names, and matching background methods `bg*` are generated automatically.
  Example:
  ```js
  import ansis from 'ansis';
  import colorNames from 'css-color-names';

  const color = ansis.extend(colorNames);

  console.log(color.orange('Orange foreground'));
  console.log(color.bgOrange('Orange background')); // auto-generated from "orange"
  ```
  This release removes the last barrier for projects migrating from Chalk v4 that used named truecolor, e.g.
  `chalk.keyword('orange')('text')`. Ansis now provides this feature with a simpler, more intuitive API.

## 4.1.0 (2025-05-28)

- feat: add readonly `level` property to get the detected color support level:
  - 0 - no colors,
  - 1 - 16 colors,
  - 2 - 256 colors,
  - 3 - truecolor.

## 4.0.0 (2025-05-08)

Release v4.

## Pre release note: ✨ Ansis v4 - Smaller package, and cleaner API

Ansis v4 drops legacy baggage and unused artifacts.
This release brings a stable and more compact ANSI library.
v4.0.0 is 12.4% smaller than v3.17.0.

## 4.0.0-beta.21 (2025-04-24)

### ⚠️ BREAKING CHANGE

- feat: drop support for Deno 1.x (EOL - 9 Oct 2024) and add support for Deno 2.0+, #37
  Backported from 3.18.0-beta.0

## 4.0.0-beta.20 (2025-04-21)

### ⚠️ BREAKING CHANGE

Removed unused and rarely used aliases for `gray` and `bgGray`:

- `grey`, `bgGrey` - British spelling, uncommon, redundant aliases for `gray` and `bgGray`
- `blackBright`, `bgBlackBright` - Spec-style names for "bright black", less intuitive, rarely used, and awkward in practice

Supporting three separate names for the same color is too much and introduces ambiguity into the API.

#### Migrating

Replace deprecated aliases with the preferred standard names:

```diff
- ansis.grey('text')
- ansis.blackBright('text')
+ ansis.gray('text')

- ansis.bgGrey('text')
- ansis.bgBlackBright('text')
+ ansis.bgGray('text')
```

## 4.0.0-beta.19 (2025-04-20)

### ⚠️ BREAKING CHANGE

The unused `AnsiColorsExtend` type has been removed.

This type was intended to support extended theme colors, but it was never used in other projects.
If you relied on it in your own code (e.g. for typing custom styles), you can easily define it yourself.

#### Migrating

If you previously used the `AnsiColorsExtend` type, you’ll now need to define a custom utility type.
Here's an example how to update your code:

```diff
- import ansis, { AnsiColorsExtend } from 'ansis';
+ import ansis, { AnsiColors } from 'ansis';

+ type AnsiColorsExtend<T extends string> = AnsiColors | (T & Record<never, never>);

const myTheme = {
  orange: '#FFAB40',
};

// Extend ansis with custom colors
const colors = ansis.extend(myTheme);

// Custom logger supporting both built-in and extended styles
const log = (style: AnsiColorsExtend<keyof typeof myTheme>, message: string) => {
  console.log(colors[style](message));
}

log('orange', 'message'); // extended color
```

This change ensures compatibility with the latest version of Ansis, where `AnsiColorsExtend` is no longer available.

## 4.0.0-beta.18 (2025-04-18)

### ⚠️ BREAKING CHANGE (if using 256-color functions)

The following legacy method aliases have been removed:

| ❌ Removed Method  | ✅ Use Instead |
|-------------------|---------------|
| `ansi256(code)`   | `fg(code)`    |
| `bgAnsi256(code)` | `bg(code)`    |

These aliases were originally added for compatibility with Chalk.
Starting with this release, Ansis focuses on a cleaner and compact API, free from duplicated methods and legacy layers.

#### Why `fg()` and `bg()` are better than `ansi256()` and `bgAnsi256()`

Ansis has grown beyond being a Chalk-compatible alternative - it's now a modern and compact ANSI library with its own identity.

**Clear and expressive API**

- `ansis.fg(code)` and `ansis.bg(code)` are shorter more elegant than `ansis.ansi256(code)` and `ansis.bgAnsi256(code)`
- `fg` and `bg` clearly describe their purpose: setting **foreground** and **background** colors
- These method names align with conventions used by many other color libraries
- Introduced in 2021-12-29, `fg()` and `bg()` are already being used in GitHub projects
- Removing duplicates makes the API cleaner and more compact

#### Migrating

Updating from a previous version is simple:

```diff
import ansis from 'ansis';

- ansis.ansi256(196)('Error')
+ ansis.fg(196)('Error')

- ansis.bgAnsi256(21)('Info')
+ ansis.bg(21)('Info')
```

Alternatively, to keep compatibility with existing code:

```diff
- import { ansi256, bgAnsi256 } from 'ansis';
+ import { fg as ansi256, bg as bgAnsi256 } from 'ansis';

ansi256(196)('Error')
bgAnsi256(21)('Info')
```

No other changes are required - everything else remains fully compatible.

## 4.0.0-beta.17 (2025-04-18)

- feat: refactor .d.ts and reduce the package size

## 4.0.0-beta.16 (2025-04-16)

### ⚠️ BREAKING CHANGE: Improved `extend()` method

The `extend()` method has been redesigned for better TypeScript support and flexibility.

#### Old behavior:
```ts
extend<U extends string>(colors: Record<U, string | P>): asserts this is Ansis & Record<U, Ansis>;
```
- Modifies the current instance in-place.
- Returns `void`.
- ✅ Worked with default instance:
  ```ts
  import ansis from 'ansis';

  ansis.extend({ pink: '#FF75D1' });
  console.log(ansis.pink('foo'));
  ```
- ❌ **Limitation** - Did not work with newly created instances:
  ```ts
  import { Ansis } from 'ansis';

  const ansis = new Ansis();
  ansis.extend({ pink: '#FF75D1' });
  console.log(ansis.pink('Hello')); // TS2339: Property 'pink' does not exist
  ```

#### New behavior:

```ts
extend<U extends string>(colors: Record<U, string | P>): Ansis & Record<U, Ansis>;
```
- Returns a new extended instance with full type support.
- ✅ Works with both `ansis` and `new Ansis()`:
  ```ts
  import ansis, { Ansis } from 'ansis';

  const colors = ansis.extend({ pink: '#FF75D1' });
  console.log(colors.pink('foo'));

  const custom = new Ansis().extend({ apple: '#4FA83D' });
  console.log(custom.apple('bar'));
  ```

#### Why this change?

TypeScript cannot widen the type of an existing variable when using `asserts`.
This means the old approach only worked for top-level constants like `ansis`, not new instances.
By returning the extended instance, the new approach enables full type inference in all scenarios.

Summary:

- `asserts` version removed
- `extend()` now returns a new instance with extended types
- Cleaner, safer, and fully compatible with all usage patterns

#### Migrating

The new `extend()` method now returns an extended instance instead of modifying the original in-place.
To migrate, assign the result of `extend()` to a new variable (**avoid reassigning the original instance**):


```diff
import ansis from 'ansis';

- ansis.extend({ pink: '#FF75D1' });
+ const theme = ansis.extend({ pink: '#FF75D1' });

- console.log(ansis.pink('foo'));
+ console.log(theme.pink('foo'));
```
Or
```diff
import { Ansis } from 'ansis';

- ansis.extend({ pink: '#FF75D1' });
+ const ansis = new Ansis().extend({ pink: '#FF75D1' });

console.log(ansis.pink('foo'));
```

### Features

#### Manually set the color level

Ansis automatically detects color support, but you can manually set the color level.
You can create a new instance of `Ansis` with the desired color level.

Disable colors:
```ts
import { Ansis } from 'ansis';

const custom = new Ansis(0);
console.log(custom.red`foo`); // Output: plain string, no ANSI codes
```

Use only basic colors:
```ts
import { Ansis } from 'ansis';

const custom = new Ansis(1);
console.log(custom.hex('#FFAB40')`Orange`); // Output: fallback to yellowBright
```

## 4.0.0-beta.14 (2025-04-13)

- feat: reduce size of index.d.ts file

## 4.0.0-beta.13 (2025-04-12)

- feat: reduce the package size

## 4.0.0-beta.9 (2025-03-13)

- feat: slightly improve performance for hex function

## 4.0.0-beta.4 (2025-03-08)

### Features

#### Dropped `xterm-direct` terminfo check for truecolor support (not a breaking change)

The `xterm-direct` detection logic (introduced in `v3.5.0`) has been removed, as it's unnecessary for identifying truecolor-capable terminals.

> **Note**
>
> No terminal emulator sets `TERM=xterm-direct` by default.
> Modern terminals, including KDE Konsole, typically use `TERM=xterm-256color` along with `COLORTERM=truecolor`
> to indicate truecolor support.

## 4.0.0-beta.2 (2025-03-07)

### Fixes

#### Defaults to 16 colors when terminal color support is unknown

Ansis now defaults uses 16 colors if it cannot detect support for 256 colors or truecolor.

- **Old behavior:** Unknown terminal → used truecolor (could result in incorrect colors)
- **New behavior:** Unknown terminal → uses only 16 colors (ensures broad compatibility)

> **Note**
>
> This is not a breaking change. Ansis gracefully interpolates higher color depths (truecolor and 256 colors)
> down to 16 colors when using `fg()`, `hex()` or `rgb()`.
> To explicitly enable truecolor, set the environment variable `COLORTERM=24bit` or `FORCE_COLOR=3`.


## 4.0.0-beta.1 (2025-03-03)

### BREAKING CHANGE (very unlikely impact): Removed non-standard `strike` style (alias for `strikethrough`)

The legacy `strike` alias has been removed to clean up the API and stay consistent with ANSI style conventions.

- The `strike` style was rarely (if ever) used and added unnecessary redundancy.
- No usage of `ansis.strike()` was found in public GitHub repositories.
- Other ANSI libraries use the standard `strikethrough` name exclusively.

#### Migrating

If you're using `strike` style, replace it with `strikethrough`.

---

### Features

#### Support escape sequences in tagged template literals

Ansis now treats tagged template literals the same way as normal strings,
returning the same result as the standard function call.

Example with `\n` (newline, unescaped):
```js
red('prev\nnext')
red`prev\nnext`
```

Output:
```text
prev
next
```

Example with escaped backslash:
```js
red('prev\\next')
red`prev\\next`
```

Output:
```
prev\next
```

## 4.0.0-beta.0 (2025-03-02)

Deprecated.

---

## 3.18.0-beta.0 (2025-04-22)

- feat: drop support for Deno 1.x (EOL - 9 Oct 2024) and add support for Deno 2.0+, #37
- test: add Deno tests on GitHub

## 3.17.0 (2025-03-02)

- feat: add support for `typescript` < `5.6` to fix TS2526 error:
  ```
  A 'this' type is available only in a non-static member of a class or interface.
  ```
  NOTE: If you are already using TypeScript >= 5.6, this update is not required.

## 3.16.0 (2025-02-21)

- chore: after testing bump version to release version 3.16.0

## 3.16.0-beta.3 (2025-02-21)

- chore: revert the full text of ISC license from https://opensource.org/license/isc-license-txt

## 3.16.0-beta.0 (2025-02-19)

- refactor: micro optimisations for named exports to slight reduce the package size by ~40 bytes.

## 3.15.0 (2025-02-16)

- feat: reduce the package size by ~200 bytes.
- refactor: invisible micro optimisations.
- chore: after testing in many projects bump v3.15.0-beta.2 to release v3.15.0.
- chore: update dev dependencies.
- test: add tests for `tsup` bundler.

## 3.15.0-beta.2 (2025-02-15)

- refactor: slight reduce the package size

## 3.15.0-beta.1 (2025-02-15)

- feat: remove "main" from package.json, since Ansis is a dual package using "exports".\
  Note:
  - requires Node >= v12.7.0 to support "exports".
  - npm does not require "main" for publishing a package.
  - Node.js prioritizes "exports" over "main" when resolving modules.
  - Modern bundlers and tools (like Webpack, Rollup, and TypeScript) also use "exports".
- docs: add to README the Compatibility Check for tools and browsers.

## 3.15.0-beta.0 (2025-02-14)

- feat: reduce the package size by ~100 bytes
- refactor: invisible micro optimisations

## 3.14.0 (2025-02-13)

- feat: add support for chromium-based browsers.\
  Now you can use truecolor in the consoles of Chrome, Edge, Brave, and other Chromium-based browsers.
  Browsers that do not support ANSI codes will display black and white text.
- refactor: slight reduce the package size by ~40 bytes.

## 3.13.0 (2025-02-13)

Skip this version number.

## 3.12.0 (2025-02-11)

- feat: add support for `\n` as a newline in template literals, e.g.: ``` green`Hello\nWorld` ``` renders:
  ```
  Hello
  World
  ```

## 3.11.0 (2025-02-09)

- feat: add support for legacy Node.js v14 (in package.json for npm was changed the `engines` to `"node": ">=14"`)
- test: add test in GitHub workflow for legacy Node.js versions: 14, 16
- chore: update dev dependencies

## 3.10.0 (2025-01-27)

- feat: `ansis.reset()` returns the reset escape code `\e[0m`
- feat: micro optimisations for slight performance improvements
- chore: code cleanup
- docs: update readme

## 3.9.1 (2025-01-15)

- refactor: invisible code improvements
- chore: add benchmark for long text
- docs: improve readme

## 3.9.0 (2025-01-13)

- feat: revert handling of `null` and `undefined` values to empty string as before `v3.7.0`, #25

## 3.8.1 (2025-01-10)

- refactor: optimize package size

## 3.8.0 (2025-01-09)

- feat: enforce a specific color support by a `FORCE_COLOR` value:
  - false - Disables colors
  -    0 - Disables colors
  - true (or unset) - Auto detects the supported colors (if no color detected, enforce truecolor)
  -    1 - Enables 16 colors
  -    2 - Enables 256 colors
  -    3 - Enables truecolor

- fix: if the function argument is an empty string should be returned an empty string w/o escape codes:
  ```js
  ansis.red('') => '', // returns empty string w/o escape codes
  ```
- refactor: optimize code by size

## 3.7.0 (2025-01-07)

- fix: cast falsy values `false`, `null`, `undefined`, `NaN` to a string.
  In previous versions, the empty string `''` was returned for falsy values.
- fix: functions with argument `0` , e.g. `ansis.red(0)`, returning empty string `''`, now return colored value `'0'`
- test: add tests for function arguments with various types

## 3.6.0 (2025-01-04)

- feat: remove **undocumented** pointless dummy function `ansis(any)`
> [!WARNING]
> This is not a BREAKING CHANGE because it was never officially documented!
> ```js
> import ansis from 'ansis';
> ansis('text'); // <= now will occur the ERROR TS2349: This expression is not callable.
> ```
> This warning applies only to projects where Chalk was replaced with Ansis and something like `chalk('text')` was used.
>
> Just replace `ansis('text')` with `'text'`.
>
> The `ansis('text')` function was a dummy and did nothing except return the same input string.

- chore: update license to current date

## 3.5.2 (2024-12-28)

- fix: TS2339: Property 'strip' does not exist on type when the TS compiler option `module` is `node16`
- refactor: optimize index.d.ts to reduce package size from 7.3 kB to 7.0 kB

## 3.5.1 (2024-12-26)

- refactor: invisible code optimisation

## 3.5.0 (2024-12-26) release

- refactor: optimise npm package to reduce size by 3 kB, from 10.3 kB to 7.3 kB
- feat: add support the `COLORTERM` variable for values: `truecolor`, `24bit`, `ansi256`, `ansi` (16 colors)
- feat: add support the `xterm-direct` terminal to detect the truecolor
- fix: remove detection environment variable `GPG_TTY` introduced in `3.5.0-beta.0` version, because it make no sense
- fix: default import in TypeScript, compiled with `tsc`:
  `import ansis from 'ansis'` now works so well as `import * as ansis from 'ansis'`

## 3.5.0-beta.6 (2024-12-25)

- refactor: optimise npm package to reduce the size
- chore: update benchmarks with newest version
- test: add more use cases

## 3.5.0-beta.5 (2024-12-24)

- feat: detect `xterm-direct` terminal as supported the truecolor
- feat: add support the `COLORTERM` variable for values: `truecolor`, `24bit`, `ansi256`, `ansi` (16 colors)
- docs: update readme for using `COLORTERM` with examples

## 3.5.0-beta.4 (2024-12-23)

- docs: remove badges in readme for npm package to reduce package size

## 3.5.0-beta.3 (2024-12-23)

- docs: fix badge urls in readme for npm package

## 3.5.0-beta.2 (2024-12-23)

- refactor: optimise npm package to reduce the size by ~0.5 kB, from 8.0 kB to 7.5 kB
- test: fix swc configuration for compiling into CJS
- test: fix handling line endings on windows

## 3.5.0-beta.1 (2024-12-23)

- refactor: optimise npm package to reduce the size by ~1 kB, from 8.9 kB to 8.0 kB

## 3.5.0-beta.0 (2024-12-21)

- feat: add support environment variable `GPG_TTY` to detect it as `isTTY`.
  NOTE: in release v3.5.1 was removed as needles.
- fix: default import in TypeScript, compiled with `tsc`:
  `import ansis from 'ansis'` now works so well as `import * as ansis from 'ansis'`
- refactor: optimise npm package to reduce size by ~1.3 kB, from 10.3 kB to 8.9 kB
- refactor: optimize index.d.ts, remove insignificant spaces and words, use the `type` with dynamic properties instead of the `interface`
- test: add integration tests to execute compiled TypeScript and compare outputs with expected strings
- test: add tests for `tsc`, `swc` and `esbuild` compilers

## 3.4.0 (2024-12-14)

- refactor: optimise npm package to reduce size by ~1 KB, from 11.3 kB to 10.3 kB

## 3.4.0-beta.1 (2024-12-12)

- fix: url to GitHub in readme for npm package

## 3.4.0-beta.0 (2024-12-12)

- refactor: invisible code optimisations
- refactor: optimize readme for npm package to save ~400 bytes
- refactor: optimize index.d.ts for npm package to save ~500 bytes
- test: refactor benchmark tests
- test: add new representative benchmark tests for using 1, 2, 3 and 4 styles
- test: add picocolors complex benchmark test
- docs: update readme

## 3.3.2 (2024-07-23)

- fix: correct detect TTY on Windows platform
- chore: optimize code to reduce the size by ~50 bytes
- chore: add benchmarks for `kolorist` package
- test: add test matrix for windows on GitHub
- docs: add compare the size of most popular packages

## 3.3.1 (2024-07-18)

- chore: optimize code to reduce the size by ~600 bytes,
- chore: minify `index.d.ts` to reduce the size by ~200 bytes,
- chore: increase performance, e.g. using chained styles, 70.000.000 -> 80.000.000 ops/sec

## 3.3.0 (2024-07-14)

- feat(BREAKING CHANGE): remove `old` named import DEPRECATED in `v2.0.0` (2023-11-03).
  If you update the package from `v1.x` to `v3.3.0` then check your code:\
  ESM
  ```diff
  - import { red } from 'ansis/colors';
  + import { red } from 'ansis';
  ```
  CJS
  ```diff
  - const { red } = require('ansis/colors');
  + const { red } = require('ansis');
  ```
- chore: cleanup/optimize `package.json` for npm package

## 3.2.1 (2024-07-12)

- chore: reduce unpacked size by ~ 1 KB
- docs: optimize README for NPM

## 3.2.0 (2024-04-24)

- feat: add `ansis.isSupported()` method to detect color support

## 3.1.1 (2024-04-15)

- fix: interpret FORCE_COLOR=false or FORCE_COLOR=0 as force disable colors\
  others values, e.g., FORCE_COLOR=true or FORCE_COLOR=1 - force enable colors.\
  See https://force-color.org.

## 3.1.0 (2024-04-10)

- feat: add detection of color support when using PM2 process manager

## 3.0.3 (2024-04-09)

- chore: add rollup-plugin-cleanup to remove comments from d.ts file for dist, that save yet 3 KB
- chore: update license year

## 3.0.2 (2024-04-08)

- chore: create mini version of README for NPM to minify package size
- docs: update readme

## 3.0.1 (2024-04-01)

- refactor: improve code
- chore: reduce code bundle size from 3.8 KB to 3.4 KB
- chore: update benchmark
- chore: update compare tests
- test: add more tests
- docs: improve readme

<a id="v3-0-0" name="v3-0-0"></a>

## 3.0.0 (2024-03-29)

- feat: add detection of color levels support: TrueColor, 256 colors, 16 colors, no color
- feat: add fallback for supported color space: truecolor —> 256 colors —> 16 colors —> no colors
- perform: improve performance for `hex()` function
- chore: size increased from 3.2 KB to 3.8 KB as new features were added
- test: switch from jest to vitest
- test: add tests for new features
- docs: update readme for color levels support

### BREAKING CHANGE

In the new major version `3.x` are removed unused styles and methods.

> ⚠️ Warning
>
> Before update, please check your code whether is used deleted styles and methods.

### Support Node.js

Drop supports for Node <= `14`. Minimal supported version is `15.0.0` (Released 2020-10-20).
In the theory the `v3` can works with Node`12`, but we can't test it.

### Deleted DEPRECATED named import syntax (since `v3.3.0`)

ESM

```diff
- import { red } from 'ansis/colors';
+ import { red } from 'ansis';
```

CJS

```diff
- const { red } = require('ansis/colors');
+ const { red } = require('ansis');
```

### Deleted styles

The `not widely supported` styles are deleted:

- `faint` (alias for dim), replace in your code with `dim`
- `doubleUnderline`, replace in your code with `underline`
- `frame`, replace in your code with `underline`
- `encircle`, replace in your code with `underline`
- `overline`, replace in your code with `underline`

### Deleted methods

The methods are deleted:

- `ansi`, replace in your code with `fg`
- `bgAnsi`, replace in your code with `bg`

### Deleted clamp in functions

The clamp (0, 255) for the ANSI 256 codes and RGB values is removed, because is unused.
You should self check the function arguments.

The affected functions:

- `fg` - expected a code in the range `0 - 255`
- `bg` - expected a code in the range`0 - 255`
- `rgb` - expected r, g, b values in the range `0 - 255`
- `bgRgb` - expected r, g, b values in the range `0 - 255`

## 2.3.0 (2024-02-15)

- feat: add detection of additional terminals, thanks @dse, [colors.js:issue #42](https://github.com/DABH/colors.js/issues/42)
- test: add test to detect various terminals

## 2.2.0 (2024-02-03)

- feat: add supports the argument as `number`
- test: add tests for new feature
- chore: add features compare of different libs, just run: `npm run compare`
- chore: add compare example on [stackblitz](https://stackblitz.com/edit/compare-colorize-libraries?file=index.js)
- docs: update readme

## 2.1.0 (2024-01-30)

- feat: add `bgGrey` and `bgGray` aliases for `bgBlackBright`
- refactor: optimize source code
- test: refactor tests
- docs: update readme

## 2.0.3 (2023-12-14)

- fix(index.d.ts): use function overload to make the tagged template have the correct type, #16

## 2.0.2 (2023-11-14)

- fix: could not find a declaration file for module 'ansis'

## 2.0.1 (2023-11-03)

- fix: missing exports of ansis.strip() and ansis.export() functions (issue was introduced in v2.0.0)
- refactor: optimize code to reduce distributed size
- test: add test for generated npm package in CJS and ESM mode
- test: add test for env variables and CLI flags
- test: add test to detect Deno
- test: add test to detect Next.js runtime
- docs: update readme

## 2.0.0 (2023-11-03)

- feat: add supports the Deno
- feat: add supports the Next.js `edge` runtime
- feat(CHANGE): add named import for `ansis`:\
  NEW named import: `import { red } from 'ansis'`.\
  If you use `TypeScript` and your IDE show the error: `TS2307: Cannot find module ansis/colors`,\
  then you should use the new syntax,
  update you code: `import { red } from 'ansis/colors'` --> `import { red } from 'ansis'`.
- feat(DEPRECATE): OLD named import `import { red } from 'ansis/colors'` is deprecated, use the NEW named import
- feat(DEPRECATE): instead of the `ansi` use `fg`
- feat(DEPRECATE): instead of the `bgAnsi` use `bg`
- feat: optimize named export
- feat: reduce the size of dist/ directory
- chore: update dev dependencies, new jest requires node.js >= 14

## 1.6.0-beta.0 (2023-11-01)

- feat: add supports the Deno
- feat: add supports the Next.js `edge` runtime
- test: add tests for isSupported() function
- chore: update dev dependencies

## 1.5.6 (2023-09-21)

- chore: update dev dependencies
- chore: add SECURITY.md
- chore: add PULL_REQUEST_TEMPLATE.md
- chore: update ISSUE_TEMPLATE
- docs: update readme

## 1.5.5 (2022-09-22)

- refactor: optimize code to reduce size by 120 bytes
- test: add test for isSupported() function
- docs: update readme, add example screenshots

## 1.5.4 (2022-09-14)

- fix: visible style with nested template strings

## 1.5.3 (2022-09-14)

- fix: set correct aliases for bgAnsi and fg methods by named export
- chore: refactor examples
- docs: update readme

## 1.5.2 (2022-09-10)

- fix: regard the value of the environment variable FORCE_COLOR=0 to force disable colors
- test: add tests for FORCE_COLOR
- docs: update readme

## 1.5.1 (2022-09-08)

- fix: add missing export for CJS mode in package.json
- test: add manual tests for CJS and ESM mode

## 1.5.0 (2022-09-08)

- DEPRECATE v1.5.0, because missing exports main for CJS mode, fixed in v1.5.1

## 1.5.0 (2022-09-08)

- feat: add supports the nested template literal syntax:
  ```js
  console.log(red`red ${yellow`yellow ${green`green`} yellow`} red`)
  ```
- feat: add named export of colors with supports for chained syntax:
  ```js
  import { red, green, yellow } from 'ansis/colors';
  console.log(red.bold.underline`text`);
  ```
- feat: add extending of base colors with named custom truecolor
  ```js
  import ansis from 'ansis';
  ansis.extend({ orange: '#FFAB40' });
  console.log(ansis.orange.bold('text'));
  ```
- fix: corrected declarations in `index.d.ts`
- chore: add `AnsiStyles`, `AnsiColors` and AnsiColorsExtend types in `index.d.ts`
- refactor: optimize size of distributed bundle from 3.7KB to 3.1KB
- docs: add usage in CLI

## 1.4.0 (2022-07-02)

- feat: add method strip() to remove all ANSI codes from string

## 1.3.6 (2022-04-27)

- build: properly generated distribution package, bump to last stable version 1.3.6
- chore: update dev packages

## 1.3.5 (2022-04-27)

- DEPRECATED: this version is broken

## 1.3.4 (2022-01-30)

- feat: optimize distributed code size to smaller than `4 KB`

## 1.3.3 (2022-01-24)

- feat: add UK spelling alias `grey` for `gray`
- chore: update dev dependencies
- docs: update readme

## 1.3.2 (2021-12-30)

- feat: add bundle generation for ESM
- build: auto generate bundles for ESM and CommonJS at npm publish

## 1.3.1 (2021-12-29)

- fix: usage for CommonJS: `const ansis = require('ansis').default;` --> `const ansis = require('ansis');`

## 1.3.0 (2021-12-29)

- feat: add support CommonJS (now supported ESM and CommonJS)
- feat: add aliases: `.fg()` for `.ansi256()` and `.bg()` for `.bgAnsi256()` methods.
  DEPRECATED methods: `ansi`, `ansi256`, `bgAnsi`,`bgAnsi256` - use `fg` and `bg` instead.
- fix: some inner param types
- chore: remove examples from NPM package (it can be cloned und run local)

## 1.2.2 (2021-12-28)

- fix: the path of examples in package.json

## 1.2.1 (2021-12-28)

- chore: add demo examples of all features
- docs: update readme

## 1.2.0 (2021-12-27)

- feat: add supports the environment variables `NO_COLOR` `FORCE_COLOR` and flags `--no-color` `--color`
- feat: add aliases `ansi` for `ansi256` and `bgAnsi` for `bgAnsi256`
- docs: add to readme the compare of most popular ANSI libraries

## 1.1.1 (2021-12-27)

- feat: add the class Ansis to create more independent instances to increase the performance by benchmark
- feat: improve performance
- refactor: code refactoring
- docs: update readme

## 1.1.0 (2021-12-25)

- feat: add supports the use of `open` and `close` properties for each style
- fix: codes for methods ansi256() and bgAnsi256()
- chore: added demo to npm package
- chore: update package.json
- docs: update readme

## 1.0.0 (2021-12-24)

First release