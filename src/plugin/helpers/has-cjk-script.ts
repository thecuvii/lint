const CJK_SCRIPT_RE = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u

// Detects CJK prose in comments while permitting technical symbols (`—`, `→`, `×`, `π`, `Δ`, accented Latin).
export function hasCjkScript(text: string): boolean {
  return CJK_SCRIPT_RE.test(text)
}
