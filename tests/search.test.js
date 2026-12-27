import test from 'node:test'
import assert from 'node:assert/strict'
import { buildIndex, search, matcher } from '../src/search.js'
import { labs } from '../src/labs.js'
import { lessons } from '../src/course.js'
import { glossary } from '../src/learn.js'
import { exampleList } from '../src/examples.js'
import { syllabus } from '../src/study.js'

const index = buildIndex(labs, lessons, glossary)
const first = (query) => search(index, query)[0]
test('Search opens an exact name or symbol before partial text matches', () => {
  for (const [term, target] of [
    ['F9', 'lab:f9'],
    ['𝔽₉', 'lab:f9'],
    ['C4', 'lab:c4'],
    ['Q8', 'lab:quaternion'],
    ['Klein four-group', 'lab:klein'],
    ['GL2(F2)', 'lab:gl2'],
    ['The Galois correspondence', 'lesson:galois'],
  ]) {
    assert.equal(first(term).action, target, term)
  }
  assert.equal(first('kernel').kind, 'Glossary')
  assert.equal(first('kernel').title, 'Kernel')
  assert.ok(search(index, 'Bezout').some((result) => result.action === 'lesson:divisibility'))
  assert.ok(matcher('Bezout')('Bézout’s identity'))
  assert.ok(matcher('⊗')('V ⊗ W'))
  assert.equal(search(index, '<no-such-result>').length, 0)
  assert.equal(first('  ').action, 'lesson:sets')
})
test('Search covers every experiment, lesson and glossary term', () => {
  assert.equal(index.length, Object.keys(labs).length + lessons.length + glossary.length)
  for (const e of index) {
    assert.ok(
      search(index, e.title).some((result) => result.action === e.action),
      e.title,
    )
  }
})
test('Directory and guide filters support multi-word queries and empty results', () => {
  assert.match(exampleList('order cyclic 12', 'Groups'), /href="#c12"/)
  assert.match(exampleList('F9', 'Fields'), /href="#f9"/)
  assert.match(exampleList('quaternion', 'Fields'), /clear:examples/)
  assert.match(syllabus([], [], 'irreducibility polynomial'), /#study\?polynomials/)
  assert.match(syllabus([], [], 'impossibleterm'), /clear:study/)
})
