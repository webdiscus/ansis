// Type check of the exported types of `ansis`.
// Compiled with `strict: true` by `npm run test:dts`.
// A line with `@ts-expect-error` must be a type error, otherwise the compilation fails.

import ansis, { Ansis, AnsiColors, AnsiStyles, fg, rgb, hex } from 'ansis';

type AnsiColorsExtend<T extends string> = AnsiColors | (T & Record<never, never>);

// return types
const isSupported: boolean = ansis.isSupported();
const plainText: string = ansis.strip('text');
const fgStyle: Ansis = fg(255);
const rgbStyle: Ansis = rgb(255, 0, 0);
const hexStyle: Ansis = hex('#ff0000');

// AnsiColors
const color: AnsiColors = 'red';
// @ts-expect-error unknown color is a type error
const unknownColor: AnsiColors = 'orange';

// AnsiStyles
const styles: AnsiStyles[] = [
  'reset', 'inverse', 'hidden', 'visible', 'bold', 'dim', 'italic', 'underline', 'strikethrough',
];
// @ts-expect-error unknown style is a type error
const unknownStyle: AnsiStyles = 'strike';

// AnsiColorsExtend
const baseColor: AnsiColorsExtend<'orange'> = 'red';
const customColor: AnsiColorsExtend<'orange'> = 'orange';
// @ts-expect-error number is a type error
const invalidColor: AnsiColorsExtend<'orange'> = 123;

// extend() with a generic record of colors
const extendColors = <T extends string>(colors: Record<string, T>) => ansis.extend(colors);
const purple: Ansis = extendColors({ purple: '#800080' }).purple;
