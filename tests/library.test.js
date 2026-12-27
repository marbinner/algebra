import test from 'node:test'
import assert from 'node:assert/strict'
import { exampleConnection } from '../src/connect.js'
import { families } from '../src/examples.js'
import { catalog } from '../src/catalog.js'
import { lessons } from '../src/course.js'
import { practice } from '../src/practice.js'
import { reading, studyPage } from '../src/study.js'
import { glossary, topics, atlasPage } from '../src/learn.js'
import { labs } from '../src/labs.js'
import { classify, range } from '../src/math.js'
import { normalize, decode } from '../src/state.js'

const finite = catalog.filter((e) => e.ops)
const elements = (e) => range(e.names.length)
const find = (id) => catalog.find((e) => e.id === id)
function properties(e, op) {
  const values = elements(e)
  return classify(
    values.length,
    values.flatMap((a) => values.map((b) => op(a, b))),
  )
}

test('Each finite operation is closed, including every scalar action', () => {
  for (const e of finite) {
    const E = elements(e)
    assert.equal(new Set(e.names).size, E.length, e.id)
    for (const { fn, left } of e.ops)
      for (const a of left ? range(left.length) : E)
        for (const b of E) assert.ok(E.includes(fn(a, b)), e.id)
    assert.deepEqual(normalize(e.id), labs[e.id].defaults, e.id)
  }
})

test('All groups have the expected commutativity and quaternion multiplication has the correct signs', () => {
  const nonabelian = ['d4', 'd5', 'd6', 's3', 'gl2', 'quaternion']
  for (const e of finite.filter((e) => e.family === 'Groups')) {
    assert.equal(
      properties(e, e.ops[0].fn).name,
      nonabelian.includes(e.id) ? 'Group' : 'Abelian group',
      e.id,
    )
  }
  const q = find('quaternion').ops[0].fn
  assert.equal(q(1, 2), 3)
  assert.equal(q(2, 1), 7)
  assert.equal(q(1, 1), 4)
})

test('Rings, semirings and associative algebras satisfy both distributive laws and have the expected units', () => {
  for (const e of finite.filter(
    (e) => ['Rings', 'Fields', 'Algebras', 'Semirings'].includes(e.family) && e.id !== 'lie',
  )) {
    const E = elements(e)
    const semiring = e.family === 'Semirings'
    const [add, mul] = (semiring ? e.ops : [e.ops[1], e.ops[0]]).map((o) => o.fn)
    const sum = properties(e, add),
      product = properties(e, mul)
    assert.equal(sum.name, semiring ? 'Monoid' : 'Abelian group', e.id)
    assert.equal(sum.comm, undefined, e.id)
    assert.equal(product.name, 'Monoid', e.id)
    const zero = sum.identity,
      one = product.identity
    assert.notEqual(zero, one, e.id)
    for (const x of E) {
      assert.equal(mul(zero, x), zero, e.id)
      assert.equal(mul(x, zero), zero, e.id)
      for (const y of E)
        for (const z of E) {
          assert.equal(mul(x, add(y, z)), add(mul(x, y), mul(x, z)), e.id)
          assert.equal(mul(add(x, y), z), add(mul(x, z), mul(y, z)), e.id)
        }
    }
    const division = E.every((x) => x === zero || E.some((y) => mul(x, y) === one && mul(y, x) === one))
    if (!semiring)
      assert.equal(!product.comm && division, e.family === 'Fields' || e.id === 'gaussian', e.id)
  }
})

test('Scalar actions respect addition and multiplication and have a unit', () => {
  for (const e of finite) {
    const action = e.ops.find((o) => o.left)
    if (!action) continue
    const n = action.left.length,
      scale = action.fn,
      add = e.ops.find((o) => o.name === 'Add').fn
    assert.equal(properties(e, add).name, 'Abelian group', e.id)
    for (const x of elements(e)) {
      assert.equal(scale(1, x), x, e.id)
      for (const a of range(n)) {
        for (const b of range(n)) {
          assert.equal(scale((a + b) % n, x), add(scale(a, x), scale(b, x)), e.id)
          assert.equal(scale((a * b) % n, x), scale(a, scale(b, x)), e.id)
        }
        for (const y of elements(e))
          assert.equal(scale(a, add(x, y)), add(scale(a, x), scale(a, y)), e.id)
      }
    }
  }
})

test('The Heisenberg bracket is alternating and bilinear and satisfies Jacobi', () => {
  const e = find('lie'),
    E = elements(e),
    [b, add] = e.ops.map((o) => o.fn)
  assert.equal(b(1, 2), 4)
  for (const x of E) {
    assert.equal(b(x, x), 0)
    for (const y of E)
      for (const z of E) {
        assert.equal(b(x, add(y, z)), add(b(x, y), b(x, z)))
        assert.equal(b(add(x, y), z), add(b(x, z), b(y, z)))
        assert.equal(add(b(x, b(y, z)), add(b(y, b(z, x)), b(z, b(x, y)))), 0)
      }
  }
})

test('The two Latin squares are nonassociative and only the loop has an identity', () => {
  for (const id of ['quasigroup', 'loop']) {
    const e = find(id),
      E = elements(e),
      f = e.ops[0].fn
    const check = properties(e, f)
    assert.ok(check.assoc)
    assert.equal(check.identity, id === 'loop' ? 0 : undefined)
    for (const x of E) {
      assert.equal(new Set(E.map((y) => f(x, y))).size, E.length)
      assert.equal(new Set(E.map((y) => f(y, x))).size, E.length)
    }
  }
})

test('Meet and join obey absorption and exactly the diamond fails distributivity', () => {
  for (const e of finite.filter((e) => e.levels)) {
    const E = elements(e),
      [m, j] = e.ops.map((o) => o.fn)
    assert.deepEqual(
      e.levels.flat().sort((a, b) => a - b),
      E,
    )
    let distributes = true
    for (const a of E)
      for (const b of E) {
        assert.equal(m(a, j(a, b)), a, e.id)
        assert.equal(j(a, m(a, b)), a, e.id)
        for (const c of E) if (m(a, j(b, c)) !== j(m(a, b), m(a, c))) distributes = false
      }
    assert.equal(distributes, e.id !== 'diamond')
  }
})

test('All operation views and extreme infinite samples render valid outputs', () => {
  for (const e of catalog) {
    const lab = labs[e.id]
    for (const op of range(e.ops?.length ?? 2))
      for (const view of range(lab.views.length))
        for (const v of [-100, 100]) {
          const state = normalize(e.id, { x: v, y: v, a: v, b: v, c: v, d: v, op, view })
          const result = lab.show(state)
          assert.doesNotMatch(JSON.stringify(result), /undefined|NaN|Infinity/, e.id)
        }
  }
  assert.match(labs.rationals.show(labs.rationals.defaults).foot, /1\/2/)
  assert.match(labs.complex.show(labs.complex.defaults).foot, /−1 \+ 2i/)
  assert.match(labs.polynomial.show(labs.polynomial.defaults).foot, /X² − 1/)
})

test('Lessons, examples, glossary and map are connected to working activities', () => {
  const unique = (items) => assert.equal(new Set(items).size, items.length)
  unique(catalog.map((e) => e.id))
  unique(lessons.map((l) => l.id))
  unique(glossary.map(([term]) => term))
  assert.deepEqual(Object.keys(practice).sort(), lessons.map((l) => l.id).sort())
  for (const [id, lab] of Object.entries(labs)) {
    if (lab.example)
      assert.ok(
        lessons.some((l) => l.id === lab.example.lesson),
        id,
      )
    assert.match(reading(id), /#study\?[-a-z]+/)
  }
  for (const l of lessons) {
    const [id, params] = l.lab.split('?')
    const { key, s } = decode('#' + l.lab)
    assert.equal(key, id)
    for (const [k, v] of new URLSearchParams(params)) assert.equal(String(s[k]), v, l.id)
    assert.equal(new Set(l.answers).size, 3, l.id)
    assert.equal(practice[l.id].length, 3)
    const html = studyPage(l.id, [], [])
    assert.ok(html.includes(l.title) && html.includes('#' + l.lab))
    assert.doesNotMatch(html, /undefined|NaN/)
  }
  for (const [term, , id, lesson] of glossary) {
    assert.ok(labs[id], term)
    assert.ok(
      lessons.some((l) => l.id === lesson),
      term,
    )
  }
  for (const e of catalog) {
    const href = exampleConnection(e.id, families.indexOf(e.family)).match(/href="([^"]+)"/)[1]
    if (href.startsWith('#examples?')) continue
    const { key, s } = decode(href)
    assert.equal('#' + key, href.split('?')[0])
    for (const [k, v] of new URLSearchParams(href.split('?')[1])) assert.equal(String(s[k]), v, e.id)
  }
  for (const [i, [title]] of topics.entries()) assert.ok(atlasPage(i).includes(title))
})

test('Laws show a specific counterexample and group multi-term operands correctly', () => {
  const law = (id) => labs[id].show({ ...labs[id].defaults, view: 2 })
  assert.match(law('diamond').body, /A ∧ \(B ∨ C\) = A, but \(A ∧ B\) ∨ \(A ∧ C\) = 0/)
  assert.match(law('lie').body, /Jacobi identity/)
  assert.match(law('f9').foot, /\(1\+i\) × 1 = 1\+i/)
  const { names, ops } = find('quandle')
  const E = range(names.length),
    f = ops[0].fn
  for (const a of E) {
    assert.equal(f(a, a), a)
    for (const b of E) {
      assert.equal(f(a, f(a, b)), b)
      for (const c of E) assert.equal(f(a, f(b, c)), f(f(a, b), f(a, c)))
    }
  }
})
