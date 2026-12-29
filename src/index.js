import { create, defineProperty, getPrototypeOf, setPrototypeOf, SEPARATOR, EMPTY_STRING } from './constants.js';
import { hexToRgb, rgbToAnsi256, ansi256To16 } from './color-math.js';
import { getLevel } from './color-support.js';
import { LEVEL_BW, LEVEL_16COLORS, LEVEL_256COLORS } from './color-levels.js';

let visible = { open: EMPTY_STRING, close: EMPTY_STRING };
let closeCode = 39;
let bgCloseCode = 49;
let bgOffset = 10;
let LF = '\n';

/**
 * @typedef {(...args:any[]) => string} FormatterFn
 * @typedef {{ open: string, close: string, f?: FormatterFn }} StyleFormatter
 * @typedef {(...args:any[]) => { open: string, close: string }} StyleFactory
 */

/**
 * @typedef {Object} AnsisProps
 * @property {string} open
 * @property {string} close
 * @property {string?} o The open stack.
 * @property {string?} c The close stack.
 * @property {null | AnsisProps} p The properties.
 */

/**
 * Creates a style function that applies ANSI escape sequences to a string.
 * @param {AnsisProps} parent
 * @param {StyleFormatter} style
 * @return {Ansis}
 */
let createStyle = (parent, { open = EMPTY_STRING, close = EMPTY_STRING, f: formatter }) => {
  let openStack = (parent.open || EMPTY_STRING) + open;
  let closeStack = close + (parent.close || EMPTY_STRING);

  /**
   * Decorates a string with ANSI escape sequences.
   * @param {unknown} arg The input value, can be any or a template string.
   * @param {array} values The values of the template string.
   * @return {string}
   */
  let styleFn = (arg, ...values) => {
    // null == arg || '' === arg
    // `false`, `0` and `NaN` are stringified below
    if ((arg ?? EMPTY_STRING) === EMPTY_STRING) {
      // The style `reset` has no closing code and returns the reset code.
      // Other styles return an empty string.
      return close ? EMPTY_STRING : open;
    }

    // Render string
    let output = formatter
      ? formatter(arg, ...values) // extension formatter is expected to return a string
      : arg.raw // template strings
        ? String.raw({ raw: arg }, ...values) // concatenate the "cooked" (escaped string value) strings, see https://github.com/tc39/proposal-string-cooked
        : EMPTY_STRING + arg; // stringify the argument

    // Restore nested styles by walking the chain
    let node = styleFn;
    let pos;
    // Note: on Node.js >= 22, includes() is a tick faster than ~indexOf()
    if (output.includes('')) {
      while ((node = node.p)) {
        // This implementation runs ~30% faster than String.replaceAll()
        // output = output.replaceAll(node.close, node.open);
        // -- begin replaceAll
        let { _open: replacement, _close: search } = node;
        let searchLength = search.length;
        let result = EMPTY_STRING;
        let lastPos = 0;

        // the `visible` style has empty open/close properties
        if (searchLength) {
          for (; ~(pos = output.indexOf(search, lastPos)); lastPos = pos + searchLength) {
            result += output.slice(lastPos, pos) + replacement;
          }
        }
        output = result + output.slice(lastPos);
        // -- end replaceAll
      }
    }

    return (
      openStack +
      // Wraps line breaks with close/open ANSI escape sequences so multiline output keeps the current style correctly on each rendered line.
      (output.includes(LF) ? output.replace(/(\r?\n)/g, closeStack + '$1' + openStack) : output) +
      closeStack
    );
  };

  // Style function anatomy
  // styleFn        style function (returned by the getter)
  //   ├─ .open     public API: full cumulative open sequence
  //   ├─ .close    public API: full cumulative close sequence
  //   └─ .p        internal linked-list node
  //        ├─ ._open  raw open code of the current style  <- mangled with terser
  //        ├─ ._close raw close code of the current style <- mangled with terser
  //        └─ .p   parent node, or null at the root

  // Set the prototype first, then add own properties.
  // Changing it after props exist drops styleFn into V8 slow (dictionary) mode and breaks the shared shape, ~30% slower.
  // Optimisation: setPrototypeOf returns styleFn, so `.p` is assigned right after the prototype is set.
  setPrototypeOf(styleFn, getPrototypeOf(parent)).p = { _open: open, _close: close, p: parent.p };
  styleFn.open = openStack;
  styleFn.close = closeStack;

  return styleFn;
};

function Ansis (option = globalThis) {
  // Number option is a strict color level.
  // Object option is used in place of globalThis for color detection, see `getLevel()`.
  // E.g. `{ stream: process.stderr }` detects colors for stderr.
  let level = typeof option == 'number' ? option : getLevel(option);

  let styles = {};

  let self = {
    // Named export of the function to create new instance
    Ansis,

    /**
     * Color support level.
     * Automatically detected by default.
     *
     * Levels:
     * 0 – No color (black & white)
     * 1 – Basic ANSI (16 colors)
     * 2 – Extended ANSI (256 colors)
     * 3 – Truecolor (24-bit RGB)
     *
     * @type {number}
     * @readonly
     */
    level: level,

    /**
     * Checks if ANSI colors are supported in the output.
     *
     * @return {boolean}
     */
    isSupported: () => hasColors,

    /**
     * Removes ANSI escape sequences from a string.
     *
     * RegExp parts:
     *
     * - ][^]*(?:|\\) - OSC sequence terminated by BEL or ST (e.g. OSC 8 hyperlink),
     *                                 the text of the sequence excludes ESC, so the match ends at the first ST
     * - \u001b\[[0-?]*[ -/]*(?:[@-~]|$) - CSI sequence: parameter bytes (0x30-0x3F, digits and
     *                        `:;<=>?`, e.g. colon sub-parameters in `38:2::255:0:0` or the `>` in
     *                        `>4;2`), intermediate bytes (0x20-0x2F, e.g. the space in `5 q`),
     *                        and a final byte (0x40-0x7E); an unterminated sequence at the end
     *                        of the string is removed as well
     * - \u001b[[()#;?]*[\dA-ORZcf-nqry=><] - other escape sequences, e.g. charset selection
     *                        (`\u001b(B`), save/restore cursor (`\u001b7`, `\u001b8`), reset (`\u001bc`)
     * - \u009b[0-?]*[ -/]*(?:[@-~]|$) - CSI sequence introduced by the C1 control character
     *
     * @param {string} str
     * @return {string}
     */
    strip: (str) => str.replace(/\u001b][^\u0007\u001b]*(?:\u0007|\u001b\\)|\u001b(?:\[[0-?]*[ -/]*(?:[@-~]|$)|[[()#;?]*[\dA-ORZcf-nqry=><])|\u009b[0-?]*[ -/]*(?:[@-~]|$)/g, EMPTY_STRING),

    /**
     * Extends the current instance with custom styles.
     *
     * The `extensions` object maps a style name to one of the supported extension types:
     *
     * - **Hex color** (`string`)
     *   The value is treated as a hex color (`#RRGGBB` or `#RGB`).
     *   Creates both foreground and background variants: `name` and `bgName`.
     *
     * - **ANSI open/close addColor** (`{ open, close }`)
     *   Plain { open, close } extensions create only the named style.
     *
     * - **Built-in dynamic style factory** (`function`, core extensions only)
     *   Internal form used by Ansis built-ins functions (e.g. `rgb`, `hex`, `fg`, `bg`),
     *   where the function returns `{ open, close }`.
     *
     * @param {Object.<name:string, value:string|{open:string, close:string}>} extensions The object with key as color name
     *  and value as hex code of custom color or the object with 'open' and 'close' codes.
     * @return {Ansis}
     */
    extend(extensions) {
      for (let name in extensions) {
        let value = extensions[name];
        // can be: s - string, f - function, o - object
        let type = (typeof value)[0];

        if (type === 's') {
          // strings are always treated as hex colors,
          // from this hex color both `fg` and `bg` variants are created: `name` and `bgName`

          // create background color
          createMethod(getBgName(name), bgRgb(...hexToRgb(value)));
          // prepare the value for foreground color
          value = rgb(...hexToRgb(value));
        }

        // create foreground color or a function like hex() or bgHex()
        createMethod(name, value);
      }

      // snapshot style getters into a prototype for this instance,
      // chained styles inherit it via getPrototypeOf(parent) in createStyle
      return setPrototypeOf(self, create({}, styles));
    },
  };

  /**
   * Create dynamically lazy getter for a style.
   *
   * @param {string} name The style name.
   * @param { StyleFormatter | ?StyleFactory } extension
   * @return {{get(): Ansis}}
   */
  let createMethod = (name, extension) => {
    styles[name] = {
      // Lazy getter: compute once, then memoize as an own data property for direct subsequent access (speed up to 5x).
      // Optimisation: defineProperty returns the object `this`, so reading [name] returns memorized getter.
      get() {
        return defineProperty(this, name, {
          value: extension.call ? (...args) => createStyle(this, extension(...args)) : createStyle(this, extension),
        })[name];
      },
    };
  };

  // Generate ANSI escape sequences by color level

  // true  - the native ANSI 256-color sequence can be used (BW too, because `esc` returns a plain value)
  // false - only for the 16-color level, which falls back through `ansi256To16`
  let has256Colors = level ^ LEVEL_16COLORS; // shorter and faster than `level !== LEVEL_16COLORS`
  let hasTruecolor = level > LEVEL_256COLORS;
  let hasColors = level > LEVEL_BW;

  // Note: reset hasn't closing code
  let esc = (open, close) => (hasColors ? { open: `[${open}m`, close: close ? `[${close}m` : EMPTY_STRING } : visible);

  // Build background method name, e.g. "pink" -> "bgPink"
  let getBgName = (name) => 'bg' + name[0].toUpperCase() + name.slice(1);

  let createHexFn = (fn) => (hex) => fn(...hexToRgb(hex));
  let createRgbFn = (open, close) => (r, g, b) => esc(`${open}8;2;${r};${g};${b}`, close);
  let createRgbFallbackFn = (fn) => (r, g, b) => fn(rgbToAnsi256(r, g, b));

  // native 256-color code, or fall back to 16 colors, for BW, `esc` drops the code and returns a plain value
  let ansi256 = (code) => esc(has256Colors ? '38;5;' + code : ansi256To16(code), closeCode);
  let bgAnsi256 = (code) => esc(has256Colors ? '48;5;' + code : ansi256To16(code) + bgOffset, bgCloseCode);

  let rgb = hasTruecolor
    ? createRgbFn(3, closeCode) // native truecolor
    : createRgbFallbackFn(ansi256); // fallback to 256 or 16

  let bgRgb = hasTruecolor
    ? createRgbFn(4, bgCloseCode) // native truecolor
    : createRgbFallbackFn(bgAnsi256); // fallback to 256 or 16

  let styleData = {
    fg: ansi256,
    bg: bgAnsi256,
    rgb,
    bgRgb,
    hex: createHexFn(rgb),
    bgHex: createHexFn(bgRgb),

    visible,
    reset: esc(0, EMPTY_STRING),
    bold: esc(1, 22),
    dim: esc(2, 22),
    italic: esc(3, 23),
    underline: esc(4, 24),
    inverse: esc(7, 27),
    hidden: esc(8, 28),
    strikethrough: esc(9, 29),

    // OSC 8 hyperlinks
    link: {
      // zero-width spaces to prevent auto-linking while keeping copy/paste intact
      f: (url, text = url) => (hasColors ? `]8;;${url}${text}]8;;` : text != url ? text + ` (​${url}​)` : url),
    },
  };

  // Optimisation: generate base ANSI 16 color styles to reduce the code size.

  /**
   * Registers a foreground/background style pair in `styleData`.
   *
   * The background variant differs by `code + 10` and uses the `bg`-prefixed name (e.g. "red" -> "bgRed").
   * Works for both base and bright colors.
   *
   * @param {string} name Foreground style name, e.g. "red" or "redBright".
   * @param {number} code Foreground SGR code. Background uses `code + 10`.
   * @return {void}
   */
  let addColor = (name, code) => {
    styleData[name] = esc(code, closeCode);
    styleData[getBgName(name)] = esc(code + bgOffset, bgCloseCode);
  };

  // `black` has code 30, and each subsequent base color increments sequentially.
  // Optimisation: `gray` is placed first to handle its special bright-black codes with fewer operations.
  'gray,black,red,green,yellow,blue,magenta,cyan,white'.split(SEPARATOR).map((name, offset) => {
    if (offset) {
      // Optimisation: `gray` is first, so base colors start at offset 1: 89 + 1 = 90 (foreground) and 99 + 1 = 100 (background).
      addColor(name + 'Bright', 89 + offset);
    } else {
      // `gray` is the named alias for bright black.
      // Optimisation: offset 61 gives gray codes, 61 + 29 = 90 (foreground) and 61 + 39 = 100 (background).
      offset = 61;
    }
    // Since the first item is `gray`, base colors start at offset 1, so 29/39 are used instead of 30/40 to compensate this shifted index.
    addColor(name, 29 + offset);
  });

  // define base functions, colors and styles
  return self.extend(styleData);
}

const ansis = new Ansis();

// For distribution code, the export will be replaced (via @rollup/plugin-replace) with the following export:
// module.exports = ansis.default = ansis; // `default` is required for tsc

export { ansis as default, Ansis };
