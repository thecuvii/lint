export const DEFAULT_MAX_PARAMS = 2

export const DEFAULT_IGNORE_WRAPPERS = [
  'cache',
  'memo',
  'forwardRef',
  'useImperativeHandle',
  'useSyncExternalStore',
  'useCallback',
  'createEffect',
  'createMemo',
]

export interface ParsedPreferObjectParamsOptions {
  maxParams: number
  ignoreWrappers: Set<string>
  ignoreNames: Set<string>
}

// Parses runtime options for `cuvii/prefer-object-params` without type assertions.
export function readPreferObjectParamsOptions(raw: unknown): ParsedPreferObjectParamsOptions {
  if (!raw || typeof raw !== 'object') {
    return {
      maxParams: DEFAULT_MAX_PARAMS,
      ignoreWrappers: new Set(DEFAULT_IGNORE_WRAPPERS),
      ignoreNames: new Set(),
    }
  }

  const maxRaw = 'maxParams' in raw ? raw.maxParams : undefined
  const wrappersRaw = 'ignoreWrappers' in raw ? raw.ignoreWrappers : undefined
  const namesRaw = 'ignoreNames' in raw ? raw.ignoreNames : undefined

  const maxParams = typeof maxRaw === 'number' ? maxRaw : DEFAULT_MAX_PARAMS
  const ignoreWrappers = new Set(
    Array.isArray(wrappersRaw)
      ? wrappersRaw.filter((item): item is string => typeof item === 'string')
      : DEFAULT_IGNORE_WRAPPERS,
  )
  const ignoreNames = new Set(
    Array.isArray(namesRaw)
      ? namesRaw.filter((item): item is string => typeof item === 'string')
      : [],
  )
  return { maxParams, ignoreWrappers, ignoreNames }
}
