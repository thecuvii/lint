import { defineConfig } from 'vite-plus'
import { createVitePlusConfig } from './dist/vite-plus.mjs'
import vitest from './dist/vitest.mjs'

export default defineConfig({
  ...createVitePlusConfig({
    extends: [vitest],
  }),
  pack: {
    entry: {
      index: 'src/index.ts',
      core: 'src/core.ts',
      react: 'src/react.ts',
      solid: 'src/solid.ts',
      next: 'src/next.ts',
      imports: 'src/imports.ts',
      vitest: 'src/vitest.ts',
      playwright: 'src/playwright.ts',
      fmt: 'src/fmt.ts',
      'vite-plus': 'src/vite-plus.ts',
      plugin: 'src/plugin/index.ts',
      cli: 'src/cli/index.ts',
    },
    format: ['esm'],
    dts: true,
    clean: true,
    fixedExtension: true,
    deps: {
      neverBundle: ['eslint-plugin-solid'],
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
