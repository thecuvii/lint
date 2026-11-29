import packageJson from '../../package.json' with { type: 'json' }
import type { LintPlugin } from './ast-types.ts'
import { englishCommentsRule } from './english-comments.ts'
import { filenameMatchesExportRule } from './filename-matches-export.ts'
import { oneFunctionPerFileRule } from './one-function-per-file.ts'
import { preferObjectParamsRule } from './prefer-object-params.ts'
import { requireDisableReasonRule } from './require-disable-reason.ts'

const plugin: LintPlugin = {
  meta: {
    name: 'cuvii',
    version: packageJson.version,
  },
  rules: {
    'english-comments': englishCommentsRule,
    'filename-matches-export': filenameMatchesExportRule,
    'one-function-per-file': oneFunctionPerFileRule,
    'prefer-object-params': preferObjectParamsRule,
    'require-disable-reason': requireDisableReasonRule,
  },
}

// oxlint-disable-next-line import/no-default-export -- oxlint JS plugins require a default export
export default plugin
