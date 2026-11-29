const IGNORED_PATH_PATTERNS = [
  /\.d\.[cm]?ts$/,
  /\.(?:test|spec)\.[cm]?[jt]sx?$/,
  /\.stories\.[cm]?[jt]sx?$/,
  /\.config\.[cm]?[jt]sx?$/,
  /\.styles?\.[cm]?[jt]sx?$/,
  /(?:^|\/)index\.[cm]?[jt]sx?$/,
]

// Normalizes path separators and checks whether a file is exempt from module-structure rules.
export function isIgnoredFile(filename: string): boolean {
  const normalized = filename.replaceAll('\\', '/')
  return IGNORED_PATH_PATTERNS.some((pattern) => pattern.test(normalized))
}
