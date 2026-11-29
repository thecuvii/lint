import type { OxlintConfig } from 'oxlint'

// Next.js layer (extend after `react`): mirrors core-web-vitals rules and allows Next route exports.
export const next: OxlintConfig = {
  plugins: ['nextjs'],
  settings: {
    next: {
      rootDir: '.',
    },
  },
  rules: {
    'nextjs/google-font-display': 'error',
    'nextjs/google-font-preconnect': 'error',
    'nextjs/inline-script-id': 'error',
    'nextjs/next-script-for-ga': 'error',
    'nextjs/no-assign-module-variable': 'error',
    'nextjs/no-async-client-component': 'error',
    'nextjs/no-before-interactive-script-outside-document': 'error',
    'nextjs/no-css-tags': 'error',
    'nextjs/no-document-import-in-page': 'error',
    'nextjs/no-duplicate-head': 'error',
    // App Router root layouts may legitimately inject a blocking boot script in <head>.
    'nextjs/no-head-element': 'off',
    'nextjs/no-head-import-in-document': 'error',
    'nextjs/no-html-link-for-pages': 'error',
    // Keep next/image opt-in for projects that serve static or unoptimized images.
    'nextjs/no-img-element': 'off',
    'nextjs/no-page-custom-font': 'error',
    'nextjs/no-script-component-in-head': 'error',
    'nextjs/no-styled-jsx-in-document': 'error',
    'nextjs/no-sync-scripts': 'error',
    'nextjs/no-title-in-document-head': 'error',
    'nextjs/no-typos': 'error',
    'nextjs/no-unwanted-polyfillio': 'error',
    'react/only-export-components': [
      'error',
      {
        allowConstantExport: true,
        allowExportNames: [
          'dynamic',
          'dynamicParams',
          'fetchCache',
          'generateMetadata',
          'generateStaticParams',
          'generateViewport',
          'maxDuration',
          'metadata',
          'preferredRegion',
          'revalidate',
          'runtime',
          'viewport',
        ],
      },
    ],
  },
}

// oxlint-disable-next-line import/no-default-export -- subpath preset ergonomics
export default next
