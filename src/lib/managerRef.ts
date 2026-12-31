// The Telegram manager adds a personal code to the anketa link
// (https://tarjumanedu.com/apply?m=CODE). We keep it in the browser and send it
// back with the form, so the manager knows whose application it is.

const KEY = 'tarjuman_manager_ref'
const MAX_AGE = 14 * 24 * 60 * 60 * 1000
export const MANAGER_REF_RE = /^[A-Za-z0-9_-]{8,40}$/

export function saveManagerRef(search: string) {
  try {
    const code = new URLSearchParams(search).get('m')
    if (code && MANAGER_REF_RE.test(code)) {
      localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() }))
    }
  } catch {}
}

export function getManagerRef(): string | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved && Date.now() - saved.at < MAX_AGE && MANAGER_REF_RE.test(saved.code)) return saved.code
  } catch {}
  return undefined
}
