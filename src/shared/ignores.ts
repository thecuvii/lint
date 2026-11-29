// Shared ignore patterns across lint and format layers so individual repos do not hand-maintain them.
export const sharedIgnorePatterns: string[] = [
  // Oxlint only skips node_modules automatically when listed in .gitignore; always ignore explicitly.
  '**/node_modules/**',
  // Build and bundle outputs across Vite, Nitro, TanStack Start, Next.js, OpenNext, Cloudflare, and Turborepo.
  '**/dist/**',
  '**/dist-ssr/**',
  '**/build/**',
  '**/out/**',
  '**/.output/**',
  '**/.vite/**',
  '**/.next/**',
  '**/.open-next/**',
  '**/.nitro/**',
  '**/.tanstack/**',
  '**/.wrangler/**',
  '**/.turbo/**',
  '**/.vercel/**',
  // Codegen outputs (Panda CSS, Paraglide i18n, TanStack Router, Next.js, Wrangler, Drizzle).
  '**/styled-system/**',
  '**/src/i18n/paraglide/**',
  '**/routeTree.gen.ts',
  '**/worker-configuration.d.ts',
  '**/next-env.d.ts',
  '**/drizzle/meta/**',
  // Test reports, coverage, and lockfiles.
  '**/coverage/**',
  '**/playwright-report/**',
  '**/test-results/**',
  '**/pnpm-lock.yaml',
  '**/package-lock.json',
  '**/yarn.lock',
  '**/bun.lock',
]
