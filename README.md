<a name="top"></a>
<div align="center">
  <a href="https://www.npmjs.com/package/ansis">
    <img width="322" src="https://github.com/webdiscus/ansis/raw/master/docs/img/logo2.png" alt="ansis">
  </a>
  <br>
  <i>Make terminals a little more colorful 🌈</i>
  <h1 align="center">[ANSI S]tyles</h1>
</div>

[![npm](https://img.shields.io/npm/v/ansis?logo=npm&color=brightgreen "npm package")](https://www.npmjs.com/package/ansis "download npm package")
[![Test](https://github.com/webdiscus/ansis/actions/workflows/test.yml/badge.svg)](https://github.com/webdiscus/ansis/actions/workflows/test.yml)
[![codecov](https://codecov.io/gh/webdiscus/ansis/branch/master/graph/badge.svg?token=H7SFJONX1X)](https://codecov.io/gh/webdiscus/ansis)
[![downloads](https://img.shields.io/npm/dm/ansis)](https://www.npmjs.com/package/ansis)
[![install size](https://packagephobia.com/badge?p=ansis)](https://packagephobia.com/result?p=ansis)

![Ansis demo](https://github.com/webdiscus/ansis/raw/master/docs/img/ansis-demo.png)

ANSI color library for use in terminals, CI environments, and Chromium-based browsers.\
Ansis is focused on small size and [speed](./docs/benchmarks.md) while providing rich [functionality](./docs/compare.md) and handling [edge cases](#handling-input-arguments).

```js
// Named imports - for cleaner, more readable code
import { red, cyan, bold, hex, rgb } from 'ansis';

// Clean chained syntax with template literals - no extra parentheses
console.log(bold.bgRed` FAIL `);

// Nested templates - no string concatenation needed
console.log(red`✖ Error: ${cyan`file.js`} not found`);

// Truecolor: hex and rgb
console.log(hex('#FF75D1').bold`Pink`);
console.log(rgb(224, 17, 95).italic`Ruby`);
```

## 🔗 Shortcuts

#### 🚀 [Getting Started](#getting-started) 📌 [Ansis vs `styleText()`](#ansis-vs-styleText) 🔄 [Migrating from](./docs/migrating.md) ⚖️ [Alternatives](#alternatives) ✅ [Compare features](./docs/compare.md)

#### 💻 [CLI Environment](#cli-vars-and-flags) 🧪 [CLI Testing](./docs/testing.md) ⚙️ [Compatibility](#compatibility) 🔧[Troubleshooting](./docs/troubleshooting.md)

#### 🔔 [Upgrading to v4](https://github.com/webdiscus/ansis/discussions/36#migrating-to-v4) · [New features](https://github.com/webdiscus/ansis/discussions/36#v4-features) · [Breaking changes](https://github.com/webdiscus/ansis/discussions/36)

#### ⭐️ [Star History](#star-history)

## ✨ Highlights

```
🎨 Colors - 16 · 256 · Truecolor (hex/rgb) · Named colors (orange, pink ...)
✍️ Syntax - Chained · Template literals · Nested templates
⚙️ Works  - ESM · CJS · TS · Node 10+ · Bun · Deno · CI · Chromium browsers
🧠 Smart  - Auto color detection · Fallback (truecolor → 256 → 16 → b&w) · NO_COLOR · FORCE_COLOR
📦 Tiny   - 5.8 kB · Drop-in replacement for Chalk (44 kB)
```

## ⚡ Performance

Ansis is the fastest when using 2 or more styles, which is the common real-world use case.

| Library          |          1 style |       2+ styles |
|------------------|-----------------:|----------------:|
| `ansis`          |      60M ops/sec |  🏆 60M ops/sec |
| `picocolors`     |  🏆 109M ops/sec |     58M ops/sec |
| `chalk`          |      55M ops/sec |     47M ops/sec |
| `util.styleText` |     0.5M ops/sec |    0.5M ops/sec |


[📊 Full benchmarks →](./docs/benchmarks.md)

<a name="features"></a>
## 💡 Features

**🎨 Colors & Styles**
- [ANSI styles](#styles): `dim` **`bold`** _`italic`_ <u>`underline`</u> <s>`strikethrough`</s> ...
- [ANSI 16 colors](#base-colors): `red` `redBright` `bgRed` `bgRedBright` ...
- [ANSI 256 colors](#256-colors): `fg(n)` `bg(n)`
- [Truecolor](#truecolor): `hex('#FF75D1')` `rgb(224, 17, 95)` `bgHex()` `bgRgb()`
- [Named truecolors](#extend-colors): `orange()` `bgPink()` ... - via `extend()`

**✍️ Syntax**
- [Chained styles](#chained-syntax): `red.bold.underline` - no nested calls like `red(bold(underline()))`
- [Template literals](#template-literals): `` red`text` `` - no parentheses
- [Nested templates](#nested-templates): `` red`Error: ${cyan`file.js`} not found` `` - no string concatenations

**🛠️ Utilities**
- [Strip ANSI codes](./docs/testing.md#strip-ansi-codes): `ansis.strip()` removes ANSI codes of colors, styles, cursor commands and links
- [Hyperlink](#hyperlink): `blue.link('https://...', 'Click here')`, `link('https://...')`
- Raw escape codes: `open` / `close` - `` `${red.open}Error${red.close} file not found` ``

**💻 Environment**
- [Auto color detection](#color-support) + [Fallback](#fallback): Truecolor → 256 → 16 → b&w
- [ENV variables](#cli-vars): `NO_COLOR` `FORCE_COLOR` `TERM` `COLORTERM`
- [CLI flags](#cli-flags): `--no-color` `--color`
- [CLI testing](./docs/testing.md): force [color levels](#color-levels) in tests


**⚙️ Compatibility**
- ESM · CJS · TypeScript · Bun · Deno · Next.js · CI (GitHub and others)
- [Chromium browsers](#browsers-compatibility): Chrome · Edge · Opera · Brave · Vivaldi
- [Drop-in replacement](./docs/migrating.md) for `chalk` `ansi-colors` `colorette` [and others](#alternatives)

<h1></h1>

> 🎯 **You might also like**
> - [`ansilight`](https://github.com/webdiscus/ansilight) - Truecolor syntax highlighter for the terminal with 256 `highlight.js` [themes](https://github.com/webdiscus/ansilight/blob/master/docs/theme-gallery.md)
> - [`flaget`](https://github.com/webdiscus/flaget) - CLI argument parsing. A smaller (5 kB) and faster alternative to [`yargs-parser`](https://www.npmjs.com/package/yargs-parser) (85 kB)


<a name="alternatives"></a>
## ⚖️ Alternatives

[chalk][chalk], [picocolors][picocolors], [colorette][colorette], [kleur][kleur], [ansi-colors][ansi-colors], [kolorist][kolorist], [cli-color][cli-color], [colors-cli][colors-cli], [colors.js][colors.js], [tinyrainbow][tinyrainbow]

Since Node.js 22 supports ANSI styling natively via `util.styleText()`, it is recommended for simple use cases where 16 colors are enough and top performance is not critical.
See [`styleText()` limitations](#ansis-vs-styleText).

✅ [Compare features](./docs/compare.md) 📊 [Benchmarks](./docs/benchmarks.md) 🧩 [Handling edge cases](#edge-cases)

## Install

```
npm install ansis
```

> For Node.js 10–12+ use special build `npm install ansis@node10`

<a name="getting-started"></a>
## Usage

**ESM**
```js
import ansis, { red, bold, fg, hex, rgb } from 'ansis';
```

**CJS**
```js
const ansis = require('ansis');
const { red, bold, fg, hex, rgb } = require('ansis');
```

<a name="chained-syntax"></a>

### Chained syntax

All colors, styles and functions are chainable. Each color or style can be combined in any order.

```js
import { red, bold, hex } from 'ansis';

red.bold`text`;
hex('#FF75D1').bgCyan.bold`text`;
bold.hex('#FF75D1').bgCyan`text`;
```

<a name="template-literals"></a>
<a name="nested-templates"></a>

### Template literals

Omit parentheses to keep your code clean:

```js
import { red, yellow, green } from 'ansis';

red`Error`; // no parentheses
red`Red ${yellow`Yellow ${green`Green`} Yellow`} Red`; // deep nested templates
```

Escape sequences work exactly as in regular strings:

```js
red`Hello\nWorld`; // two lines in red
red`prev\\next`;   // one line: prev\next
```

---

#### [↑ top](#top)

<a name="styles"></a>
## ANSI Styles

`dim` **`bold`** _`italic`_ <u>`underline`</u> <s>`strikethrough`</s> `inverse` `visible` `hidden` `reset`

<a name="base-colors"></a>
## ANSI 16 colors

There are 16 basic colors: 8 standard and 8 bright variants.

|              Example              | Color          | Background          |             Bright Example              | Bright Color    | Bright Background |
|:---------------------------------:|:---------------|:--------------------|:---------------------------------------:|:----------------|:------------------|
|  ![](docs/img/colors/black.png)   | `black`        | `bgBlack`           |      ![](docs/img/colors/gray.png)      | `gray`          | `bgGray`          |
|   ![](docs/img/colors/red.png)    | `red`          | `bgRed`             |   ![](docs/img/colors/redBright.png)    | `redBright`     | `bgRedBright`     |
|  ![](docs/img/colors/green.png)   | `green`        | `bgGreen`           |  ![](docs/img/colors/greenBright.png)   | `greenBright`   | `bgGreenBright`   |
|  ![](docs/img/colors/yellow.png)  | `yellow`       | `bgYellow`          |  ![](docs/img/colors/yellowBright.png)  | `yellowBright`  | `bgYellowBright`  |
|   ![](docs/img/colors/blue.png)   | `blue`         | `bgBlue`            |   ![](docs/img/colors/blueBright.png)   | `blueBright`    | `bgBlueBright`    |
| ![](docs/img/colors/magenta.png)  | `magenta`      | `bgMagenta`         | ![](docs/img/colors/magentaBright.png)  | `magentaBright` | `bgMagentaBright` |
|   ![](docs/img/colors/cyan.png)   | `cyan`         | `bgCyan`            |   ![](docs/img/colors/cyanBright.png)   | `cyanBright`    | `bgCyanBright`    |
|  ![](docs/img/colors/white.png)   | `white`        | `bgWhite`           |  ![](docs/img/colors/whiteBright.png)   | `whiteBright`   | `bgWhiteBright`   |

<a name="256-colors"></a>
## ANSI 256 colors

- **Foreground:** `fg(code)` - `chalk.ansi256(code)` equivalent
- **Background:** `bg(code)` - `chalk.bgAnsi256(code)` equivalent

```js
import { bold, fg, bg } from 'ansis';

fg(96)`Bright Cyan`;
bg(105).fg(96)`Cyan text on magenta background`;
bold.fg(96).underline`Bold underline Bright Cyan`;
```

#### 256 color codes

<div align="center">
  <a href="https://www.npmjs.com/package/ansis">
    <img width="830" src="https://github.com/webdiscus/ansis/raw/master/docs/img/ansi256.png" alt="ANSI 256 colors">
  </a>
</div>

See [ANSI color codes](https://en.wikipedia.org/wiki/ANSI_escape_code#8-bit).

#### Fallback

If a terminal supports only 16 colors then ANSI 256 colors will be interpolated into base 16 colors.

<div align="center">
  <a href="https://www.npmjs.com/package/ansis">
    <img width="830" src="https://github.com/webdiscus/ansis/raw/master/docs/img/ansi256-fallback.png" alt="Fallback ANSI 256 colors to 16 colors">
  </a>
</div>


<a name="truecolor"></a>

## Truecolor

- **Foreground:** `hex()` `rgb()`
- **Background:** `bgHex()` `bgRgb()`

```js
import { bold, hex, rgb, bgHex } from 'ansis';

hex('#E0115F').bold`Bold Ruby`;
rgb(224, 17, 95).italic`Italic Ruby`;
bold.hex('#E0115F').bgHex('#96C')`Ruby text on amethyst background`;
```

See also [named truecolors](#extend-colors).

<a name="fallback"></a>

## Fallback

Ansis automatically interpolates to the best available [color level](#color-levels).

```
Truecolor → 256 colors → 16 colors → no colors (b&w)
```

![output](https://github.com/webdiscus/ansis/raw/master/docs/img/ansis-fallback.png?raw=true "Fallback to ANSI colors")

#### [↑ top](#top)

<a name="extend-colors"></a>

## Named truecolors

Register any hex color as a named style via `extend()`.
Background methods `bg*` are generated automatically.
```js
import { Ansis } from 'ansis';

const myTheme = {
  orange: '#ffa500',
  pink:   '#ffc0cb',
};

const color = new Ansis().extend(myTheme);

color.orange.bold`orange bold`;       // extended first in chain
color.bgOrange`orange background`;    // auto-generated bg tag
color.pink`pink foreground`;
color.bgPink`pink background`;        // auto-generated bg tag
color.red`built-in red still works`;  // built-in remains intact
```

> [!WARNING]
> For extended styles, create a new `Ansis` instance and call `extend()` on it.

> [!TIP]
> For all CSS named colors use [css-color-names](https://www.npmjs.com/package/css-color-names) package.

![output](https://github.com/webdiscus/ansis/raw/master/docs/img/named-truecolors.png?raw=true "Named truecolors")

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/edit/ansi-named-truecolors?file=index.js)

**Example:** extend with [CSS color names](http://dev.w3.org/csswg/css-color/#named-colors)

```js
import { Ansis } from 'ansis';
import colorNames from 'css-color-names'; // { pink: '#ffc0cb', orange: '#ffa500', ... }

const color = new Ansis().extend(colorNames);

color.pink('Pink foreground');
color.bgPink('Pink background'); // auto-generated bg
```

> [!TIP]
> Need help picking a color name? Try the [Name that Color](https://chir.ag/projects/name-that-color/#FF681F) tool - paste a hex and get its closest color name.


<a name="hyperlink"></a>
## Hyperlink

OSC 8 hyperlinks are now supported by [many terminal emulators](https://github.com/Alhadis/OSC8-Adoption/).

Use `link(url, text?)` to create a terminal hyperlink. If `text` is omitted, the URL itself is used as the visible label.

- `link(url, text)` - link URL + optional link text
- `link(url)` - URL as both target and text

```js
import { blue, link } from 'ansis';

link('https://example.com'); //  URL and text are the same
blue.underline.link('https://example.com', 'Click here');
```

> [!IMPORTANT]
> Call `link()` last in the chain:
> ```js
> blue.underline.link(...); // ✅
> blue.link(...).underline; // ❌
> ```

> [!WARNING]
>
> In unsupported terminals text is shown without a link.

---

#### [↑ top](#top)

<a name="color-support"></a>

## Color support

Ansis automatically detects the supported color level:

<a name="color-levels"></a>

- `0` – No color
- `1` – Basic ANSI (16 colors)
- `2` – Extended ANSI (256 colors)
- `3` – Truecolor (16 million colors)

Check the detected level at runtime:

```js
import ansis from 'ansis';

console.log(ansis.level);         // 0 | 1 | 2 | 3
console.log(ansis.isSupported()); // true -> level > 0 (at least 16 colors supported)
```

Create an `Ansis` instance directly when you need to override color detection:
```ts
import { Ansis } from 'ansis';

const noColor    = new Ansis(0);  // always plain text, no ANSI codes
const basicColor = new Ansis(1);  // 16 colors; hex/rgb fall back to nearest
const autoColor  = new Ansis();   // auto-detect using globalThis

console.log(noColor.red`foo`);                  // plain text, no ANSI codes
console.log(basicColor.hex('#FFAB40')`Orange`); // falls back to yellowBright
```

The constructor also accepts a mock `globalThis` object to control auto-detection in custom runtimes:

```ts
const color = new Ansis({
  process: {
    env: { FORCE_COLOR: '1' }, // COLORTERM, TERM, CI, NO_COLOR, FORCE_COLOR
    argv: ['node', 'app.js'],  // --no-color, --color
    stdout: { isTTY: false },
    platform: 'linux',
  },
});

console.log(color.level); // 1
```

<details>
<summary><b>Example:</b> disable colors via custom CLI flag, e.g. <code>--save-to-log</code></summary>

```ts
import { Ansis } from 'ansis';

/**
 * @param  {boolean} noColors Disable colors for non-terminal output.
 * @return {Ansis} Default or custom instance
 */
function safeAnsis(noColors) {
  return noColors
    ? new Ansis(0) // disable colors
    : new Ansis(); // auto/detect color support
}

// handle a special CLI flag to disable colors
const ansis = safeAnsis(process.argv.includes('--save-to-log'))
```
</details>

<a name="output-stream"></a>
### Output stream

Auto-detection checks whether `process.stdout` is a TTY.
To detect colors for another stream, e.g. `process.stderr` for warnings and errors, pass the stream to the constructor:

```js
import ansis, { Ansis } from 'ansis';

const stderrColor = new Ansis({ stream: process.stderr });

console.log(ansis.green('Done'));
console.error(stderrColor.yellow('Warning:'), 'file not found');
```

The stream is used only to check for a TTY.
The color level, `FORCE_COLOR`, `NO_COLOR` and CLI flags come from `process` of the runtime.
An object with `process` and `stream` uses the given `process`.

Colors of the example output for different commands:

| Command                                                | stdout   | stderr   | `ansis.green('Done')` | `stderrColor.yellow('Warning:')` |
|:-------------------------------------------------------|:---------|:---------|:----------------------|:---------------------------------|
| `node app.js`                                          | terminal | terminal | colors                | colors                           |
| `node app.js 2> warn.log`                              | terminal | file     | colors                | no colors                        |
| `files=$(node app.js)`<br>shell command substitution   | pipe     | terminal | no colors             | colors                           |

The shell command substitution `$(...)` reads stdout through a pipe.
stderr stays connected to the terminal.


<a name="auto-detection"></a>
### Auto-detection

Ansis detects color support from the runtime environment in this order:

1. Chromium browser-like runtimes
   - detected first -> truecolor

2. Dumb terminal
   - `TERM=dumb` -> no colors

3. `COLORTERM`
   - `truecolor` or `24bit` -> truecolor
   - `ansi256` -> 256 colors
   - `ansi` -> 16 colors

4. CI environment (not TTY)
   - GitHub Actions -> truecolor
   - other CI environments -> 16 colors

5. Windows
   - Windows terminals since Windows 10 build 14931 (released 2016) -> truecolor

6. 256-color terminals
   - known 256-color terminals -> 256 colors

7. Fallback
   - unknown terminals -> 16 colors

Colors are enabled only for a TTY, CI, and the `PM2` and `Next.js` runtimes.
The TTY check uses `process.stdout`, see [Output stream](#output-stream) for another stream.
Output to a pipe or a file has no colors, even when `COLORTERM` is set.
To explicitly enable colors in non-TTY environments, use `FORCE_COLOR`.

<details>
<summary>Supported terminals and CI environments</summary>

| Terminal                         | ANSI 16<br>colors | ANSI 256<br>colors | True<br>Color |  env.<br>TERM   | env.<br>COLORTERM | Specifically ENV variables             |
|:---------------------------------|-------------------|:-------------------|:--------------|:---------------:|:-----------------:|:---------------------------------------|
| Azure CI                         | ✅                 | ❌                  | ❌             |                 |                   | TF_BUILD<br>AGENT_NAME                 |
| GitHub CI                        | ✅                 | ✅                  | ✅             |                 |                   | CI, GITHUB_ACTIONS                     |
| GitTea CI                        | ✅                 | ✅                  | ✅             |                 |                   | CI, GITEA_ACTIONS                      |
| GitLab CI                        | ✅                 | ❌                  | ❌             |                 |                   | CI, GITLAB_CI                          |
| Travis CI                        | ✅                 | ❌                  | ❌             |                 |                   | TRAVIS                                 |
| PM2<br>not isTTY                 | ✅[^1]             | ✅[^1]              | ✅[^1]         |                 |                   | PM2_HOME<br>pm_id                      |
| Next.js<br>edge runtime          | ✅[^1]             | ✅[^1]              | ✅[^1]         |                 |                   | NEXT_RUNTIME='edge'<br>NEXT_RUNTIME='experimental-edge' |
| JetBrains TeamCity<br>>=2020.1.1 | ✅                 | ✅                  | ❌             |                 |                   | TEAMCITY_VERSION                       |
| JetBrains IDEA                   | ✅                 | ✅                  | ✅             | xterm-256color  |                   | TERMINAL_EMULATOR='JetBrains-JediTerm' |
| VS Code                          | ✅                 | ✅                  | ✅             | xterm-256color  |     truecolor     |                                        |
| Windows<br>Terminal              | ✅                 | ✅                  | ✅[^2]         |                 |                   |                                        |
| Windows<br>PowerShell            | ✅                 | ✅                  | ✅[^2]         |                 |                   |                                        |
| macOS Terminal                   | ✅                 | ✅                  | ❌             | xterm-256color  |                   |                                        |
| iTerm                            | ✅                 | ✅                  | ✅             | xterm-256color  |     truecolor     |                                        |
| Kitty                            | ✅                 | ✅                  | ✅             |   xterm-kitty   |     truecolor     |                                        |
| KDE Konsole                      | ✅                 | ✅                  | ✅             | xterm-256color  |     truecolor     |                                        |

- ^1 Colors supported depends on actual output destination. `TERM=dumb` disables colors before PM2 and Next.js detection.
- ^2: The Windows terminal supports true color since Windows 10 revision 14931 (2016-09-21).

See also:

- [Truecolor Support in Output Devices](https://github.com/termstandard/colors#truecolor-support-in-output-devices).
- [So you want to render colors in your terminal](https://marvinh.dev/blog/terminal-colors/).

</details>

<a name="cli-vars-and-flags"></a>
## Environment & CLI options

Ansis detects color support automatically, but you can override it with environment variables and CLI flags.

> [!NOTE]
>
> Priority order, from lowest to highest:
>
> 1. [auto-detection](#auto-detection)
> 2. `NO_COLOR`
> 3. CLI color flags
> 4. `FORCE_COLOR`

<a name="cli-vars"></a>
### Environment variables

<a name="using-env-no-color"></a>
#### `NO_COLOR`

Set to any non-empty value (`1`, `true`) to disable color output (see [no-color.org](https://no-color.org/)):

```sh
NO_COLOR=1 node app.js
```

<a name="using-env-force-color"></a>
#### `FORCE_COLOR`

Force or override color support via environment variable (see [force-color.org](https://force-color.org/)).

| Value                      | Behavior                                                   |
|----------------------------|------------------------------------------------------------|
| `0` or `false`             | Disable colors (level 0)                                   |
| `1`                        | Force 16 colors (level 1)                                  |
| `2`                        | Force 256 colors (level 2)                                 |
| `3`                        | Force truecolor (level 3)                                  |
| `true` or any other string | Detect the level for any output, fallback to 16 colors     |

> [!IMPORTANT]
>
> Ansis differs from the original [force-color.org](https://force-color.org/) rule in a few cases:
>
> - **`FORCE_COLOR=0` disables colors.**\
>   This matches [Node.js](https://nodejs.org/docs/latest/api/tty.html#writestreamhascolorscount-env),
>   but the original [force-color.org](https://force-color.org/) rule enables colors when the value is a non-empty string, regardless of the actual value.
>
> - **`FORCE_COLOR=true` and an empty value enable colors.**\
>   This matches [Node.js](https://nodejs.org/api/cli.html#force_color1-2-3),
>   but the original [force-color.org](https://force-color.org/) rule ignores an empty string.

<a name="using-env-term"></a>
#### `TERM`
`TERM` identifies the current terminal type and is used during auto-detection.

| Value  | Behavior |
|--------|----------|
| `dumb` | Disable colors during auto-detection |
| `*-256color` | Enable 256 colors when no earlier auto-detection check matched |
| other known terminal names | Enable 16 colors when the output environment is supported |

Examples of `TERM` values with 256-color support: `screen-256color`, `xterm-256color`, `rxvt-256color`, `putty-256color`, `mintty-256color`, `linux-256color`, `tmux-256color`, `ansi-256color`.

`TERM=dumb` has higher priority than `COLORTERM`, CI detection, PM2, Next.js edge runtime, and platform-specific defaults.
To explicitly override auto-detection, use `FORCE_COLOR`.

<a name="using-env-colorterm"></a>
#### `COLORTERM`

`COLORTERM` hints at how many colors a terminal can show. It does not turn colors on by itself. Ansis uses it to choose the color level when color output is supported.

| Value                  |                  Level |
|------------------------|-----------------------:|
| `ansi`                 |    16 colors (level 1) |
| `ansi256`              |   256 colors (level 2) |
| `truecolor` or `24bit` |    Truecolor (level 3) |

Some terminals (iTerm, VS Code, `xterm-kitty`, KDE Konsole, and others) set `COLORTERM=truecolor` in addition to a `TERM` value that only advertises 256-color support, for example `TERM=xterm-256color`.

<a name="cli-flags"></a>

### CLI flags

Pass `--no-color` or `--color` directly to your script:

```sh
./app.js              # auto-detect
./app.js --no-color   # disable colors
./app.js --color      # enable colors (useful when piping output)
```

> [!NOTE]
> If multiple CLI color flags are present, the last one wins:
>
> - `--color --no-color` -> `--no-color`
> - `--no-color --color` -> `--color`

### Quick reference

```sh
node app.js                             # auto-detect
node app.js > log.txt                   # no colors (non-TTY)

NO_COLOR=1 node app.js                  # force off
FORCE_COLOR=0 node app.js               # force off

FORCE_COLOR=1 node app.js > log.txt     # force 16 colors
FORCE_COLOR=2 node app.js > log.txt     # force 256 colors
FORCE_COLOR=3 node app.js > log.txt     # force truecolor
FORCE_COLOR=true node app.js > log.txt  # detect the level, fallback to 16 colors

node app.js --no-color                  # disable via flag
node app.js --color > log.txt           # detect the level via flag, fallback to 16 colors
```

---

#### [↑ top](#top)

<a name="edge-cases"></a>
## Edge cases

### Break style at New Line

**Ansis** and **Chalk** add a style break at each `new line` to correctly display multi-line text.\
However, **Picocolors** doesn't handle this case.

```js
ansis.bgRed('\n ERROR \n') + ansis.cyan('The file not found!') // ✅
chalk.bgRed('\n ERROR \n') + chalk.cyan('The file not found!') // ✅
pico.bgRed('\n ERROR \n') + pico.cyan('The file not found!')   // ❌
```

![Break style at New Line](docs/img/break-line-compare.png)


### Nested template strings

Only **Ansis** handles this very useful use case.

```js
ansis.red`R ${ansis.green`G ${ansis.blue`B`} G`} R` // ✅
chalk.red`R ${chalk.green`G ${chalk.blue`B`} G`} R` // ❌
pico.red`R ${pico.green`G ${pico.blue`B`} G`} R`    // ❌
```

![Nested template strings](docs/img/nested-template-strings-compare.png)


<a name="handling-input-arguments"></a>
### Handling arguments

Compare how different libraries handle various input arguments in their functions.

```js
ansis.red()          // ✅ ''
chalk.red()          // ✅ ''
pico.red()           // ❌ \e[31mundefined\e[39m

ansis.red(undefined) // ✅ ''
chalk.red(undefined) // ❌ \e[31mundefined\e[39m
pico.red(undefined)  // ❌ \e[31mundefined\e[39m

ansis.red(null)      // ✅ ''
chalk.red(null)      // ❌ \e[31mnull\e[39m
pico.red(null)       // ❌ \e[31mnull\e[39m

ansis.red('')        // ✅ ''
chalk.red('')        // ✅ ''
pico.red('')         // ❌ \e[31m\e[39m

ansis.reset()        // ✅ \e[0m
chalk.reset()        // ❌ ''
pico.reset()         // ❌ \e[0mundefined\e[0m
```

| Library                        | `c.reset()`  | `c.red()`      | `c.red(undefined)` | `c.red(null)` | `c.red('')` |
|--------------------------------|--------------|----------------|--------------------|---------------|-------------|
| [`ansis`][ansis]               | ✅`\e[0m`     | ✅`''`          | ✅`''`              | ✅`''`         | ✅`''`       |
| [`chalk`][chalk]               | ❌`''`        | ✅`''`          | ❌`'undefined'`     | ❌`'null'`     | ✅`''`       |
| [`picocolors`][picocolors]     | ❌`undefined` | ❌`'undefined'` | ❌`'undefined'`     | ❌`'null'`     | ❌`'ESC'`    |
| [`tinyrainbow`][tinyrainbow]   | ❌`undefined` | ❌`'undefined'` | ❌`'undefined'`     | ❌`'null'`     | ❌`'ESC'`    |
| [`colorette`][colorette]       | ❌`''`        | ✅`''`          | ✅`''`              | ❌`'null'`     | ✅`''`       |
| [`kleur`][kleur]               | ❌`[object]`  | ❌`[object]`    | ❌`[object]`        | ❌`'null'`     | ❌`'ESC'`    |
| [`ansi-colors`][ansi-colors]   | ❌`''`        | ✅`''`          | ✅`''`              | ✅`''`         | ✅`''`       |
| [`kolorist`][kolorist]         | ❌`undefined` | ❌`'undefined'` | ❌`'undefined'`     | ❌`'null'`     | ❌`'ESC'`    |
| [`colors.js`][colors.js]       | ❌`''`        | ✅`''`          | ❌`'undefined'`     | ❌`'null'`     | ✅`''`       |
| [`cli-color`][cli-color]       | ❌`-`         | ❌`'ESC'`       | ❌`'ESC'`           | ❌`'ESC'`      | ❌`'ESC'`    |
| [`colors-cli`][colors-cli]     | ❌`-`         | ❌ `Error`      | ❌`'undefined'`     | ❌`'null'`     | ❌`'ESC'`    |

#### Legend:

- ✅`''` - Returns an _empty string_ without ANSI escape codes. This is the correct and expected behavior.
- ✅`\e[0m` - Returns the reset escape code.
- ❌`'ESC'` - Returns an _empty string_ **containing** ANSI escape codes, e.g., `\e[31m\e[39m`.
- ❌`'undefined'` - Returns the styled string `undefined`.
- ❌`'null'` - Returns the styled string `null`.
- ❌`[object]` - Returns an object of the library instance.
- ❌`-` - The feature is not supported.
- ❌`Error` - Causes a fatal error.

Other arguments are correctly handled by all libraries:
```js
c.red(0)       // '0' in red
c.red(false)   // 'false' in red
c.red(true)    // 'true' in red
c.red(5/'1px') // 'NaN' in red
c.red(1/0)     // 'Infinity' in red
```

#### [↑ top](#top)

<a name="ansis-vs-styleText"></a>

## Ansis vs `styleText()`

Since **Node v22**, the built-in [`util.styleText()`](https://nodejs.org/api/util.html#utilstyletextformat-text-options)
has been officially introduced, supporting [standard modifiers](https://nodejs.org/api/util.html#modifiers) - the basic 16 colors and styles.

### Where it works

**Ansis**

✅ Node v10+\
✅ Chromium-based browsers and Safari\
⚠️ Firefox DevTools don't render ANSI escape sequences

**styleText**

✅ Node v22+ (native)\
❌ No browser support (Node only)


### Performance

In practical benchmarks, `styleText()` is **100x slower** than Ansis:

```js
ansis.red('text');        // 59.646.465 ops/sec
styleText('red', 'text'); //    579.832 ops/sec
```

See [full benchmarks](./docs/benchmarks.md).

### Color support detection

**Ansis**
- Auto-detects terminal, TTY, CI and browser color support with automatic fallback
- Supports `NO_COLOR` `FORCE_COLOR` `COLORTERM` `--no-color` `--color`
- `ansis.level` returns the detected [color level](#color-support)

**styleText**
- Auto-detects terminal color support
- Supports only `NO_COLOR` `FORCE_COLOR` `NODE_DISABLE_COLORS`

### Simple styling

```js
import { green } from 'ansis';
import { styleText } from 'node:util';

green`Success!`; // ansis
styleText('green', 'Success!');

green.bold`Success!`; // ansis
styleText(['green', 'bold'], 'Success!');
```

### Nested styling

```js
import { red, cyan } from 'ansis';
import { styleText } from 'node:util';

red`Error: ${cyan.bold`file.js`} not found!`; // ansis
styleText('red', `Error: ${styleText(['cyan', 'bold'], 'file.js')} not found!`);
```

### Truecolor

**Ansis**: `hex()` `rgb()`

**styleText**: Limited to 16 ANSI colors.

---

#### [↑ top](#top)

<a name="compatibility"></a>

## Compatibility

Check the minimum version of your tool required for compatibility with the latest Ansis.

| Tool               | Version            | Compatibility | Supports |
|--------------------|--------------------|---------------|----------|
| **Node.js**        | **v14+**           | ✅ Full support | CJS, ESM |
| **Deno**           | **v2.0+**          | ✅ Full support | CJS, ESM |
| **TypeScript/tsc** | **v5.0+**          | ✅ Full support | CJS, ESM |
| **esbuild**        | **v0.8+**          | ✅ Full support | CJS, ESM |
| **swc**            | **v1.2+**          | ✅ Full support | CJS, ESM, FAUX |
| **tsup**           | **v4.0+**          | ✅ Full support | CJS, ESM, FAUX |
| **tsx**            | **v3.0+**          | ✅ Full support | CJS, ESM |
| **Rollup**         | **v2.0+**          | ✅ Full support | CJS, ESM |
| **Rolldown**       | **v1.0.0-beta.8+** | ✅ Full support | CJS, ESM |
| **Vite**           | **v2.5+**          | ✅ Full support | ESM |
| **Turbo**          | **v1.0+**          | ✅ Full support | CJS, ESM |
| **Webpack**        | **v5.0+**          | ✅ Full support | CJS, ESM |

**Supports:**
- **CJS**: CommonJS module support.
- **ESM**: ECMAScript module support.
- **FAUX**: Fake or non-standard approach to module resolution (seen in **swc**).

<a name="browsers-compatibility"></a>

### Browser Compatibility for ANSI Codes

| Browser           | Version       | Colors Supported   |
|-------------------|---------------|--------------------|
| **Chrome**        | **v20+**      | TrueColor (16M)    |
| **Safari**        | **v10+**      | TrueColor (16M)    |
| **Edge**          | **v12+**      | TrueColor (16M)    |
| **Opera**         | **v12+**      | TrueColor (16M)    |
| **Brave**         | **v1.0+**     | TrueColor (16M)    |
| **Vivaldi**       | **v1.0+**     | TrueColor (16M)    |

> [!WARNING]
> **Firefox** doesn't natively support ANSI codes in the developer console.

---

<a name="star-history"></a>
## ⭐️ Star History

If you find this useful, please ⭐️ the repo.

[![Star History Chart](https://star-history.dera.page/svg?repos=webdiscus/ansis&type=date&legend=top-left)](https://star-history.dera.page/#webdiscus/ansis&type=date&legend=top-left)

---

#### [↑ top](#top)

## License

[ISC](https://github.com/webdiscus/ansis/blob/master/LICENSE)

[colors.js]: https://github.com/DABH/colors.js

[colorette]: https://github.com/jorgebucaran/colorette

[picocolors]: https://github.com/alexeyraspopov/picocolors

[cli-color]: https://github.com/medikoo/cli-color

[colors-cli]: https://github.com/jaywcjlove/colors-cli

[ansi-colors]: https://github.com/doowb/ansi-colors

[kleur]: https://github.com/lukeed/kleur

[kolorist]: https://github.com/marvinhagemeister/kolorist

[chalk]: https://github.com/chalk/chalk

[yoctocolors]: https://github.com/sindresorhus/yoctocolors

[ansis]: https://github.com/webdiscus/ansis

[tinyrainbow]: https://github.com/tinylibs/tinyrainbow

[npm-colors.js]: https://www.npmjs.com/package/@colors/colors

[npm-colorette]: https://www.npmjs.com/package/colorette

[npm-picocolors]: https://www.npmjs.com/package/picocolors

[npm-cli-color]: https://www.npmjs.com/package/cli-color

[npm-colors-cli]: https://www.npmjs.com/package/colors-cli

[npm-ansi-colors]: https://www.npmjs.com/package/ansi-colors

[npm-kleur]: https://www.npmjs.com/package/kleur

[npm-kolorist]: https://www.npmjs.com/package/kolorist

[npm-chalk]: https://www.npmjs.com/package/chalk

[npm-ansis]: https://www.npmjs.com/package/ansis

[npm-tinyrainbow]: https://www.npmjs.com/package/tinyrainbow

[styleText]: https://nodejs.org/api/util.html#utilstyletextformat-text-options

[styleText-mods]: https://nodejs.org/api/util.html#modifiers