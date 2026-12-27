// Exact finite operations. No DOM or rendering dependencies.
export const range = (n) => Array.from({ length: n }, (_, i) => i)
export const mod = (x, n) => ((x % n) + n) % n
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a))
export const lcm = (a, b) => (a * b) / gcd(a, b)
export const orbit = (first, next) => {
  const path = []
  let x = first
  while (!path.includes(x)) {
    path.push(x)
    x = next(x)
  }
  return path
}
export function cycles(n, f) {
  const seen = new Set(),
    out = []
  for (const i of range(n))
    if (!seen.has(i)) {
      const c = orbit(i, f)
      c.forEach((x) => seen.add(x))
      out.push(c)
    }
  return out
}
export const stepCycles = (n, k) => cycles(n, (x) => (x + k) % n)
export const units = (n) => range(n).filter((x) => gcd(x, n) === 1)
export const image = (n, f) => [...new Set(range(n).map(f))].sort((a, b) => a - b)
export const kernel = (n, f) => range(n).filter((x) => f(x) === 0)
export const isHom = (n, m, a) => (a * n) % m === 0
export const determinant = (a, b, c, d) => a * d - b * c
export const divisors = (n) =>
  range(n)
    .map((i) => i + 1)
    .filter((i) => n % i === 0)
export const degree = (n, k) => n / gcd(n, k)
export const permutationOrder = (p) =>
  cycles(p.length, (i) => p[i]).reduce((v, c) => lcm(v, c.length), 1)
export function swap(p, i, j) {
  const a = p.slice()
  ;[a[i], a[j]] = [a[j], a[i]]
  return a
}
// A motion acts on vertex i by i ↦ sign * i + rotation mod n.
// Compose on the left so buttons correspond to fixed axes on screen.
export function motion(n, word) {
  return [...word].reduce(([r, s], op) => (op === 'f' ? [mod(-r, n), -s] : [(r + 1) % n, s]), [0, 1])
}
// Bits are coefficients in the basis (1,a) over F₂. Reduce a² to q.
export function fourProduct(x, y, q) {
  const c = (x & 1) * (y & 1)
  const l = ((x & 1) * (y >> 1)) ^ ((y & 1) * (x >> 1))
  return c ^ (l << 1) ^ (x & y & 2 ? q : 0)
}
export function classify(n, t) {
  const elements = range(n)
  const op = (x, y) => t[x * n + y]
  const identity = elements.find((e) => elements.every((x) => op(e, x) === x && op(x, e) === x))
  const missing =
    identity === undefined
      ? null
      : elements.find((x) => !elements.some((y) => op(x, y) === identity && op(y, x) === identity))
  let assoc, comm
  for (const x of elements)
    for (const y of elements) {
      if (!comm && op(x, y) !== op(y, x)) comm = [x, y]
      for (const z of elements) if (!assoc && op(op(x, y), z) !== op(x, op(y, z))) assoc = [x, y, z]
    }
  const name = assoc
    ? 'Magma'
    : identity === undefined
      ? 'Semigroup'
      : missing !== undefined
        ? 'Monoid'
        : comm
          ? 'Group'
          : 'Abelian group'
  return { name, identity, missing, assoc, comm, op }
}
