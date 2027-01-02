import { describe, expect, test } from 'vitest';

import '../../env/truecolor.js';

import ansis from 'ansis';

describe('strip colors and styles', () => {
  test(`ansis.strip() red`, () => {
    const received = ansis.strip('Hello \x1b[31mWorld\x1b[0m!');
    const expected = 'Hello World!';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() red.bold.underline`, () => {
    //const str = ansis.red.bold.underline('red.bold.underline');
    const str = '\x1b[31m\x1b[1m\x1b[4mred.bold.underline\x1b[24m\x1b[22m\x1b[39m';
    const received = ansis.strip(str);
    const expected = 'red.bold.underline';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() foo red bar bold baz`, () => {
    //const str = `foo ${ansis.red`red`} bar ${ansis.bold`bold`} baz`;
    const str = 'foo \x1b[31mred\x1b[39m bar \x1b[1mbold\x1b[22m baz';
    const received = ansis.strip(str);
    const expected = 'foo red bar bold baz';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() color with colons`, () => {
    const received = ansis.strip('\x1b[38:2::255:0:0mfoo\x1b[0m');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() underline style with colons`, () => {
    const received = ansis.strip('\x1b[4:3mfoo\x1b[24m');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() underline color with colons`, () => {
    const received = ansis.strip('\x1b[58:2::255:0:0mfoo\x1b[59m');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });
});

describe('strip CSI, cursor', () => {
  test(`ansis.strip() cursor move`, () => {
    const received = ansis.strip('\x1b[2Afoo\x1b[3D');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() cursor position`, () => {
    const received = ansis.strip('\x1b[1;1Hfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() cursor save and restore as CSI`, () => {
    const received = ansis.strip('\x1b[sfoo\x1b[u');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() cursor hide and show`, () => {
    const received = ansis.strip('\x1b[?25lfoo\x1b[?25h');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() cursor shape`, () => {
    const received = ansis.strip('\x1b[5 qfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });
});

describe('strip CSI, screen', () => {
  test(`ansis.strip() clear screen`, () => {
    const received = ansis.strip('\x1b[2Jfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() clear line`, () => {
    const received = ansis.strip('\x1b[Kfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() scroll up and down`, () => {
    const received = ansis.strip('\x1b[2Sfoo\x1b[2T');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() window size`, () => {
    const received = ansis.strip('\x1b[8;24;80tfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });
});

describe('strip CSI, input modes', () => {
  test(`ansis.strip() bracketed paste mode`, () => {
    const received = ansis.strip('\x1b[?2004hfoo\x1b[?2004l');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() xterm keyboard mode`, () => {
    const received = ansis.strip('\x1b[>4;2mfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() kitty keyboard mode`, () => {
    const received = ansis.strip('\x1b[=5ufoo\x1b[<u');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });
});

describe('strip CSI, full standard', () => {
  test(`ansis.strip() CSI with every final byte`, () => {
    const failed = [];
    for (let code = 0x40; code <= 0x7e; code++) {
      const char = String.fromCharCode(code);
      if (ansis.strip(`\x1b[1;2${char}foo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() CSI with every parameter byte`, () => {
    const failed = [];
    for (let code = 0x30; code <= 0x3f; code++) {
      const char = String.fromCharCode(code);
      if (ansis.strip(`\x1b[${char}mfoo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() CSI with every intermediate byte`, () => {
    const failed = [];
    for (let code = 0x20; code <= 0x2f; code++) {
      const char = String.fromCharCode(code);
      if (ansis.strip(`\x1b[1${char}qfoo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() CSI as C1 character with every final byte`, () => {
    const failed = [];
    for (let code = 0x40; code <= 0x7e; code++) {
      const char = String.fromCharCode(code);
      if (ansis.strip(`\x9b1;2${char}foo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() unterminated CSI at the end`, () => {
    const received = ansis.strip('foo\x1b[1;31');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() text like CSI without ESC`, () => {
    const received = ansis.strip('[31mfoo[0m');
    const expected = '[31mfoo[0m';
    expect(received).toEqual(expected);
  });
});

describe('strip short escape sequences', () => {
  test(`ansis.strip() ESC with every final byte`, () => {
    const failed = [];
    for (let code = 0x30; code <= 0x7e; code++) {
      const char = String.fromCharCode(code);
      if ('[]PX^_\\'.includes(char)) continue;
      if (ansis.strip(`\x1b${char}foo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() ESC with every intermediate byte`, () => {
    const failed = [];
    for (let code = 0x20; code <= 0x2f; code++) {
      const char = String.fromCharCode(code);
      if (ansis.strip(`\x1b${char}Bfoo`) !== 'foo') failed.push(char);
    }
    expect(failed).toEqual([]);
  });

  test(`ansis.strip() cursor save and restore as ESC`, () => {
    const received = ansis.strip('\x1b7foo\x1b8');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() terminal reset`, () => {
    const received = ansis.strip('\x1bcfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() line down and line up`, () => {
    const received = ansis.strip('\x1bDfoo\x1bM');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() keypad mode`, () => {
    const received = ansis.strip('\x1b=foo\x1b>');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() charset G0 and G1`, () => {
    const received = ansis.strip('\x1b(Bfoo\x1b)0');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() charset G2 and G3`, () => {
    const received = ansis.strip('\x1b*Bfoo\x1b+B');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() charset UTF-8`, () => {
    const received = ansis.strip('\x1b%Gfoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() double height line`, () => {
    const received = ansis.strip('\x1b#3foo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() 7-bit control mode`, () => {
    const received = ansis.strip('\x1b Ffoo');
    const expected = 'foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() digits after cursor save`, () => {
    const received = ansis.strip('\x1b72026 foo');
    const expected = '2026 foo';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() digits after charset`, () => {
    const received = ansis.strip('\x1b(015 foo');
    const expected = '15 foo';
    expect(received).toEqual(expected);
  });
});

describe('strip OSC, hyperlink', () => {
  test(`ansis.strip() OSC 8 hyperlink from ansis.link() terminated with BEL`, () => {
    const str = ansis.link('https://example.com', 'Click here');
    const received = ansis.strip(str);
    const expected = 'Click here';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() styled OSC 8 hyperlink from ansis.link() terminated with BEL`, () => {
    const str = ansis.blue.link('https://example.com', 'Click here');
    const received = ansis.strip(str);
    const expected = 'Click here';
    expect(received).toEqual(expected);
  });

  test(`ansis.strip() OSC 8 hyperlink without BEL or ST`, () => {
    const str = 'Before \x1b]8;;https://example.com';
    expect(ansis.strip(str)).toEqual(str);
  });

  test(`ansis.strip() OSC 8 hyperlink terminated with BEL`, () => {
    const str = '\x1b[34mBefore \x1b]8;id=docs;https://example.com\x07Click here\x1b]8;;\x07 after\x1b[39m';
    expect(ansis.strip(str)).toEqual('Before Click here after');
  });

  test(`ansis.strip() OSC 8 hyperlink terminated with ST`, () => {
    const str = '\x1b[34mBefore \x1b]8;id=docs;https://example.com\x1b\\Click here\x1b]8;;\x1b\\ after\x1b[39m';
    expect(ansis.strip(str)).toEqual('Before Click here after');
  });

  test(`ansis.strip() OSC 8 hyperlink opened with ST and closed with BEL`, () => {
    const str = '\x1b[34mBefore \x1b]8;id=docs;https://example.com\x1b\\Click here\x1b]8;;\x07 after\x1b[39m';
    expect(ansis.strip(str)).toEqual('Before Click here after');
  });

  test(`ansis.strip() OSC 8 hyperlink opened with BEL and closed with ST`, () => {
    const str = '\x1b[34mBefore \x1b]8;id=docs;https://example.com\x07Click here\x1b]8;;\x1b\\ after\x1b[39m';
    expect(ansis.strip(str)).toEqual('Before Click here after');
  });

  test(`ansis.strip() adjacent OSC 8 hyperlinks terminated with ST and BEL`, () => {
    const str = '\x1b]8;;https://example.com/one\x1b\\One\x1b]8;;\x1b\\ / \x1b]8;;https://example.com/two\x07Two\x1b]8;;\x07';
    expect(ansis.strip(str)).toEqual('One / Two');
  });

  test(`ansis.strip() OSC 8 hyperlink with styled text terminated with BEL`, () => {
    const str = '\x1b]8;;https://example.com\x07\x1b[31mClick here\x1b[39m\x1b]8;;\x07';
    expect(ansis.strip(str)).toEqual('Click here');
  });

  test(`ansis.strip() OSC 8 hyperlink with query and fragment terminated with ST`, () => {
    const str = '\x1b]8;;https://example.com/?a=1&b=2;c#top\x1b\\Click here\x1b]8;;\x1b\\';
    expect(ansis.strip(str)).toEqual('Click here');
  });

  test(`ansis.strip() OSC 8 closing sequence terminated with BEL`, () => {
    const str = 'Before \x1b]8;;\x07after';
    expect(ansis.strip(str)).toEqual('Before after');
  });

  test(`ansis.strip() OSC 8 hyperlink terminated with BEL without closing sequence`, () => {
    const str = 'Before \x1b]8;;https://example.com\x07Click here';
    expect(ansis.strip(str)).toEqual('Before Click here');
  });
});

describe('strip OSC, window title', () => {
  test(`ansis.strip() window title terminated with ST`, () => {
    const str = 'Before \x1b]0;Window title\x1b\\after';
    expect(ansis.strip(str)).toEqual('Before after');
  });

  test(`ansis.strip() window title terminated with BEL`, () => {
    const str = 'Before \x1b]0;Window title\x07after';
    expect(ansis.strip(str)).toEqual('Before after');
  });

  test(`ansis.strip() window title with backslash terminated with ST`, () => {
    const str = 'Before \x1b]0;C:\\path\x1b\\after';
    expect(ansis.strip(str)).toEqual('Before after');
  });
});

describe('strip string sequences (DCS, APC, PM, SOS)', () => {
  test(`ansis.strip() DCS sequence terminated with ST`, () => {
    const str = 'Before \x1bPz$rg\x1b\\after';
    expect(ansis.strip(str)).toEqual('Before after');
  });

  test(`ansis.strip() APC sequence (kitty graphics) terminated with ST`, () => {
    const str = 'Before \x1b_Gi=1;abc\x1b\\after';
    expect(ansis.strip(str)).toEqual('Before after');
  });

  test(`ansis.strip() PM and SOS sequences terminated with ST`, () => {
    expect(ansis.strip('Before \x1b^pm\x1b\\after')).toEqual('Before after');
    expect(ansis.strip('Before \x1bXsos\x1b\\after')).toEqual('Before after');
  });

  test(`ansis.strip() unterminated string sequence is kept`, () => {
    const str = 'Before \x1b_Gi=1;abc';
    expect(ansis.strip(str)).toEqual(str);
  });
});
