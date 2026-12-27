import test from 'node:test'
import assert from 'node:assert/strict'
import {
  range,
  gcd,
  stepCycles,
  degree,
  isHom,
  permutationOrder,
  motion,
  mod,
  divisors,
  determinant,
  fourProduct,
  classify,
  units,
  image,
} from '../src/math.js'
import { normalize, decode, encode } from '../src/state.js'
import { labs, addTable } from '../src/labs.js'
import { challenges } from '../src/learn.js'
import { related } from '../src/connect.js'

test('cycle diagrams partition every clock, including step zero', () => {
  for (let n = 2; n <= 24; n++)
    for (let k = 0; k < n; k++) {
      const parts = stepCycles(n, k)
      assert.deepEqual(
        parts.flat().sort((a, b) => a - b),
        range(n),
      )
      assert.equal(parts.length, gcd(n, k))
      for (const c of parts) {
        assert.equal(c.length, degree(n, k))
        assert.equal((c.at(-1) + k) % n, c[0])
      }
    }
})
test('the linked quotient collapses exactly the displayed loops', () => {
  for (let n = 2; n <= 24; n++)
    for (let k = 0; k < n; k++) {
      const link = related('cyclic', normalize('cyclic', { n, k }))
      const { s } = decode(link.match(/href="([^"]+)"/)[1])
      const size = divisors(s.n)[s.idx]
      assert.equal(s.n, n)
      const groups = stepCycles(n, k)
      assert.equal(groups.length, size)
      groups.forEach((g, i) => assert.ok(g.every((x) => x % size === i)))
    }
})
test('homomorphism criterion agrees with every ordered pair', () => {
  for (let n = 2; n <= 12; n++)
    for (let m = 2; m <= 12; m++)
      for (let k = 0; k < m; k++) {
        const f = (x) => (k * x) % m
        const valid = range(n).every((i) => range(n).every((j) => f((i + j) % n) === (f(i) + f(j)) % m))
        assert.equal(valid, isHom(n, m, k))
        if (valid) assert.equal(image(n, f).length * range(n).filter((i) => !f(i)).length, n)
      }
})
test('modular units act by permutations', () => {
  for (let n = 2; n <= 12; n++) {
    assert.deepEqual(
      units(n),
      range(n).filter((i) => image(n, (j) => (i * j) % n).length === n),
    )
  }
})
test('all four products are distributive unital ring laws, only one is a field', () => {
  const E = range(4)
  for (const q of E) {
    const mul = (i, j) => fourProduct(i, j, q)
    const t = E.flatMap((i) => E.map((j) => mul(i, j)))
    const result = classify(4, t)
    assert.equal(result.name, 'Monoid')
    assert.equal(result.identity, 1)
    assert.equal(result.comm, undefined)
    assert.equal(mul(2, 2), q)
    for (const i of E)
      for (const j of E) for (const k of E) assert.equal(mul(i, j ^ k), mul(i, j) ^ mul(i, k))
    assert.deepEqual(
      E.filter((i) => E.some((j) => mul(i, j) === 1)),
      [[1, 3], [1, 2], [1], [1, 2, 3]][q],
    )
  }
})
test('a reflection conjugates a rotation to its inverse', () => {
  for (let n = 3; n <= 8; n++) {
    assert.deepEqual(motion(n, 'frf'), [n - 1, 1])
    assert.deepEqual(motion(n, 'ff'), [0, 1])
    assert.deepEqual(motion(n, 'r'.repeat(n)), [0, 1])
    for (const word of ['rf', 'rrf', 'frr', 'rrr', 'rfrf']) {
      const [r, d] = motion(n, word)
      const p = range(n).map((i) => mod(r + d * i, n))
      assert.equal(permutationOrder(p), d === 1 ? degree(n, r) : 2)
    }
  }
})
test('the classifier gives an explicit witness when associativity breaks', () => {
  for (let n = 2; n <= 6; n++) {
    const table = addTable(n)
    assert.equal(classify(n, table).name, 'Abelian group')
    table[0] = 1
    const { assoc, op } = classify(n, table)
    if (n > 2) {
      const [a, b, c] = assoc
      assert.notEqual(op(op(a, b), c), op(a, op(b, c)))
    }
  }
  assert.equal(classify(2, [0, 0, 1, 1]).name, 'Semigroup')
  assert.equal(classify(2, [0, 0, 0, 1]).name, 'Monoid')
})
test('linear dependence, orientation and zero area', () => {
  assert.equal(determinant(2, -3, -2, 3), 0)
  assert.equal(determinant(1, 0, 0, -1), -1)
  assert.equal(determinant(3, 1, -1, 3), 10)
})
test('all experiments render and round-trip shared states in each view', () => {
  for (const [id, lab] of Object.entries(labs))
    for (const view of range(lab.views.length)) {
      for (const change of [
        {},
        lab.show(lab.defaults).try[1],
        { n: 900, m: 20, k: 900, t: 4, idx: 2 },
      ]) {
        const s = normalize(id, { ...change, view })
        const data = lab.show(s)
        assert.doesNotMatch(data.body + data.insight + data.params + data.foot, /undefined|NaN/)
        assert.deepEqual(decode(encode(id, s, id)), { key: id, s, quest: id })
      }
    }
})
test('malformed link parameters cannot become markup or invalid elements', () => {
  assert.deepEqual(decode('#permutations?p=1,1,2').s.p, labs.permutations.defaults.p)
  assert.equal(decode('#dihedral?word=<svg>').s.word, '')
  assert.equal(decode('#__proto__').key, 'cyclic')
  assert.equal(decode('#builder?n=4&entries=3,4').s.entries.length, 16)
  assert.equal(decode('#cyclic?n=2000&k=400').s.k, 23)
})
test('every challenge starts unsolved and has a reachable solution', () => {
  const solutions = {
    cyclic: { k: 5 },
    dihedral: { word: 'frf' },
    permutations: { p: [1, 2, 0, 3, 4] },
    rings: { n: 10, k: 3 },
    fields: { q: 0, k: 2 },
    vectors: { c: -3, d: -1 },
    linear: { a: 0, b: 1, c: 1, d: 0 },
    modules: { n: 12, k: 4 },
    hom: { n: 6, m: 4, k: 2 },
    quotient: { idx: 3, view: 1 },
    builder: { entries: [1, ...addTable(4).slice(1)] },
  }
  for (const { key, win } of challenges) {
    assert.ok(!win(labs[key].defaults), key)
    assert.ok(win(normalize(key, solutions[key])), key)
  }
})
