import { basename } from 'node:path'

const ROUTE_DIR_RE = /(?:^|\/)(?:routes|pages)\//
const NEXT_APP_SPECIAL_NAMES = new Set([
  'default',
  'error',
  'forbidden',
  'global-error',
  'icon',
  'instrumentation',
  'layout',
  'loading',
  'middleware',
  'not-found',
  'opengraph-image',
  'page',
  'proxy',
  'robots',
  'route',
  'sitemap',
  'template',
  'twitter-image',
  'unauthorized',
])

// Identifies file-based router entries whose filenames are dictated by framework conventions.
export function isRouteFile(filename: string): boolean {
  const normalized = filename.replaceAll('\\', '/')
  if (ROUTE_DIR_RE.test(normalized)) return true

  const file = basename(normalized)
  const stem = file.replace(/\.[cm]?[jt]sx?$/, '')
  if (NEXT_APP_SPECIAL_NAMES.has(stem)) return true
  if (stem.startsWith('+') || stem.startsWith('_') || stem.startsWith('$')) return true
  if (stem.includes('[') && stem.includes(']')) return true

  return false
}
