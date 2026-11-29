# `@thecuvii/lint`

This repository dogfoods its own lint and formatting presets.

- Run `vp run ci` (`vp run build && vp run check && vp run test`) after edits.
- Keep one top-level function per file, kebab-case filenames aligned with exports, English comments, single quotes, no semicolons, inline `import { type ... }` for mixed imports, and options objects when a named function takes more than 2 positional parameters.
- Document every rule decision (why enabled or why intentionally excluded) inline in the preset module.
