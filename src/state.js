import { labs, addTable } from './labs.js'
import { divisors, degree } from './math.js'

export const clamp = (v, lo, hi, def = lo) =>
  Number.isSafeInteger(v) ? Math.min(hi, Math.max(lo, v)) : def
export function normalize(key, input = {}) {
  const { defaults, views } = labs[key],
    s = { ...defaults }
  for (const name of Object.keys(s))
    if (typeof s[name] === 'number') s[name] = clamp(input[name], -100, 100, s[name])
  s.view = clamp(s.view, 0, views.length - 1)
  const example = labs[key].example
  if (example?.initial) {
    s.op = key === 'integer-steps' ? 0 : clamp(s.op, 0, 1)
    for (const k of ['a', 'b', 'c', 'd']) {
      const denom = key === 'rationals' && (k === 'b' || k === 'd')
      s[k] = clamp(s[k], denom ? 1 : -6, 6)
    }
    return s
  }
  if (example) {
    s.op = clamp(s.op, 0, example.ops.length - 1)
    s.x = clamp(s.x, 0, (example.ops[s.op].left || example.names).length - 1)
    s.y = clamp(s.y, 0, example.names.length - 1)
    return s
  }
  const bounds = { cyclic: [2, 24], dihedral: [3, 8], builder: [2, 6], quotient: [2, 24] }
  if ('n' in s) s.n = clamp(s.n, ...(bounds[key] || [2, 12]))
  if ('m' in s) s.m = clamp(s.m, 2, 12)
  if ('k' in s) s.k = clamp(s.k, 0, (s.m || s.n || 4) - 1)
  if (key === 'cyclic') {
    s.start = clamp(s.start, 0, s.n - 1)
    s.t = clamp(s.t, 0, degree(s.n, s.k) - 1)
  }
  if (key === 'dihedral')
    s.word = typeof input.word === 'string' && /^[rf]{0,32}$/.test(input.word) ? input.word : ''
  if (key === 'permutations') {
    const p = input.p
    if (
      Array.isArray(p) &&
      p.length >= 3 &&
      p.length <= 8 &&
      new Set(p).size === p.length &&
      p.every((i) => Number.isInteger(i) && i >= 0 && i < p.length)
    )
      s.p = p.slice()
    s.sel = clamp(s.sel, -1, s.p.length - 1)
  }
  if (key === 'builder') {
    const t = input.entries
    s.entries =
      Array.isArray(t) &&
      t.length === s.n * s.n &&
      t.every((i) => Number.isInteger(i) && i >= 0 && i < s.n)
        ? t.slice()
        : addTable(s.n)
  }
  if (key === 'fields') s.q = clamp(s.q, 0, 3)
  if (key === 'linear' || key === 'vectors')
    for (const k of ['a', 'b', 'c', 'd']) s[k] = clamp(s[k], -4, 4)
  if (key === 'quotient') s.idx = clamp(s.idx, 0, divisors(s.n).length - 1)
  return s
}
export function encode(key, s, quest) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(s))
    if (String(v) !== String(labs[key].defaults[k])) params.set(k, v)
  if (quest) params.set('challenge', quest)
  return '#' + key + (params.size ? '?' + params : '')
}
export function decode(hash) {
  const [route, raw] = hash.slice(1).split('?')
  const key = Object.hasOwn(labs, route) ? route : 'cyclic'
  const params = new URLSearchParams(raw)
  const s = {}
  for (const [k, v] of Object.entries(labs[key].defaults))
    if (params.has(k)) {
      const val = params.get(k)
      s[k] = Array.isArray(v) ? val.split(',').map(Number) : typeof v === 'string' ? val : Number(val)
    }
  return { key, s: normalize(key, s), quest: params.get('challenge') }
}
