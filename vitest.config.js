import path from 'path';

// The root package.json has the name `ansis`, so `import 'ansis'` in a test resolves to `src`.
// The alias resolves it to the built package.
// The coverage report requires the source code, so a run with `--coverage` has no alias.
const isCoverage = process.argv.includes('--coverage');

export default {
  resolve: {
    alias: isCoverage ? {} : { ansis: path.resolve('./dist/node14/index.mjs') },
  },
  test: {
    include: [
      'test/cases/**/*.test.js',
      'test/cases/**/*.test.ts',
    ],
    coverage: {
      include: [
        'src/**/*',
      ],
    },
    server: {
      deps: {
        inline: [
          'AssertionError: ts',
        ],
      },
    },

    // increase timeout for CI runners
    testTimeout: process.env.CI ? 20000 : 5000,
    hookTimeout: process.env.CI ? 10000 : 5000,
  },
};
