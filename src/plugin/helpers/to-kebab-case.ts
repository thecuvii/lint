// Converts camelCase / PascalCase / acronym identifiers into kebab-case (`parseURL` -> `parse-url`).
export function toKebabCase(identifier: string): string {
  return identifier
    .replaceAll(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .replaceAll(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replaceAll('_', '-')
    .toLowerCase()
}
