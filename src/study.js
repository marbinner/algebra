import { lessons } from './course.js'
import { icon } from './icons.js'
import { labs } from './labs.js'
import { practice } from './practice.js'

const unitNames = [...new Set(lessons.map((l) => l.unit))]
const byId = (id) => lessons.find((l) => l.id === id)
const destination = (id) => '#study?' + id
const titles = {
  cyclic: 'cyclic',
  dihedral: 'actions',
  permutations: 'permutations',
  rings: 'units',
  fields: 'extension',
  vectors: 'basis',
  linear: 'rank',
  modules: 'modules',
  hom: 'homomorphism',
  quotient: 'normal',
  builder: 'operations',
}
export function reading(key, from) {
  const lesson = byId(from) || byId(labs[key].example?.lesson || titles[key])
  return `<a class="reading" href="${destination(lesson.id)}">${icon('book', 17)}<span>Study guide<b>${lesson.title}</b></span></a>`
}
export function studySide(id, completed) {
  const active = byId(id)
  return `<div class="section-name">Study guide</div>
 <button data-act="page:study" ${active ? '' : 'aria-current="page"'}>${icon('library')}All lessons</button>
 <div class="side-progress"><span>${completed.length} / ${lessons.length} checks passed</span><progress value="${completed.length}" max="${lessons.length}"></progress></div>
 ${unitNames
   .map(
     (
       unit,
       i,
     ) => `<div class="unit-nav"><button data-act="unit:${i}" aria-expanded="${unit === active?.unit}">${unit} ${icon('down', 14)}</button>
 <div ${unit === active?.unit ? '' : 'hidden'}>${lessons
   .filter((l) => l.unit === unit)
   .map(
     (l) =>
       `<button class="lesson-sub" data-act="lesson:${l.id}" ${l === active ? 'aria-current="page"' : ''}>${l.title}${completed.includes(l.id) ? icon('check', 14) : ''}</button>`,
   )
   .join('')}</div></div>`,
   )
   .join('')}`
}
const progress = (l, done, marked) =>
  marked.includes(l.id)
    ? `<small class="review-tag">Review</small>`
    : done.includes(l.id)
      ? `<small class="finished">${icon('check', 15)}Passed</small>`
      : ''
export function syllabus(done, marked, filter = '') {
  const words = filter.toLowerCase().split(/\s+/)
  const list = lessons.filter((l) =>
    words.every((q) =>
      [l.unit, l.title, l.idea, l.example, l.proof].join(' ').toLowerCase().includes(q),
    ),
  )
  const groups = unitNames.map((u) => [u, list.filter((l) => l.unit === u)])
  if (!filter && marked.length)
    groups.unshift(['Review queue', lessons.filter((l) => marked.includes(l.id))])
  return (
    groups
      .filter(([, ls]) => ls.length)
      .map(
        ([unit, ls]) =>
          `<section class="course-unit"><h2>${unit}</h2>${ls.map((l) => `<a href="${destination(l.id)}"><span>${l.title}</span>${progress(l, done, marked)}</a>`).join('')}</section>`,
      )
      .join('') || '<p>No matching lessons. Try a different keyword.</p>'
  )
}
function studyHome(done, marked) {
  const next = lessons.find((l) => !done.includes(l.id)) || lessons[0]
  return `<div class="intro"><h1>Study guide</h1><p>${lessons.length} lessons with worked examples, proof ideas and practice. Start at the beginning or look up a topic.</p></div>
 <div class="course-start"><div><h2>${done.length === lessons.length ? 'Revisit the foundations' : done.length ? 'Your next lesson' : 'Start here'}</h2><a href="${destination(next.id)}">${next.title}</a></div>
 <div class="progress-label">${done.length} of ${lessons.length} checks passed <progress max="${lessons.length}" value="${done.length}"></progress></div></div>
 <div class="search-bar"><label>${icon('search')}<input id="lesson-search" type="search" placeholder="Find a lesson or concept" aria-label="Search lessons"></label></div>
 <div class="syllabus" id="lessons">${syllabus(done, marked)}</div>`
}

export function question(lesson, selected) {
  const idx = lessons.indexOf(lesson)
  const order = [0, 1, 2].sort((a, b) => Math.sin((idx + 3) * (a + 1)) - Math.sin((idx + 3) * (b + 1)))
  return `<h2>Check your understanding</h2><p>${lesson.question}</p><div class="answers">${order.map((n, i) => `<button data-act="answer:${n}" aria-pressed="${n === selected}" class="${n === selected ? (n === 0 ? 'correct' : 'incorrect') : ''}"><span>${String.fromCharCode(65 + i)}</span>${lesson.answers[n]}</button>`).join('')}</div>
 <div aria-live="polite">${selected === undefined ? '' : selected === 0 ? `<p class="feedback correct"><b>Correct.</b> ${lesson.reason}</p>` : `<p class="feedback incorrect"><b>Try again.</b> ${lesson.reason}</p>`}</div>`
}
export const reviewLabel = (marked) =>
  icon('bookmark', 16) + (marked ? 'In review queue' : 'Review later')
export function studyPage(id, done, marked) {
  const l = byId(id)
  if (!l) return studyHome(done, marked)
  const i = lessons.indexOf(l)
  const [problem, hint, solution] = practice[id]
  const example = labs[l.lab.split('?')[0]]
  const more = Object.values(labs).filter((e) => e.example?.lesson === l.id && e !== example)
  const neighbors = [
    [lessons[i - 1], 'Previous'],
    [lessons[i + 1], 'Next'],
  ]
  return `<div class="lesson-heading"><a href="#study">Study guide</a><span>/</span>${l.unit}</div>
 <div class="lesson-columns"><article class="lesson">
 <h1>${l.title}</h1><p class="lead">${l.idea}</p>
 <h2>Worked example</h2><p>${l.example}</p>
 <h2>Proof idea</h2><p>${l.proof}</p>
 <div class="exercise"><h2>${icon('lab', 18)} Try it in the playground</h2><p>${l.task}</p>
 <a class="btn outlined" href="#${l.lab}">${icon(example.icon, 17)}${example.name}</a></div>
 <section id="question">${question(l)}</section>
 <section class="practice">
 <h2>Work it out</h2><p>${problem}</p>
 <details><summary>Hint</summary><p>${hint}</p></details>
 <details><summary>Worked solution</summary><p>${solution}</p></details>
 </section>
 <div class="lesson-nav">${neighbors.map(([n, label]) => (n ? `<a href="${destination(n.id)}"><small>${label}</small>${n.title}</a>` : '<a href="#study">All lessons</a>')).join('')}</div>
 </article>
 <aside class="lesson-margin">
 <div class="lesson-position">Lesson ${i + 1} / ${lessons.length}</div>
 <button class="btn outlined" id="review" data-act="review" aria-pressed="${marked.includes(id)}">${reviewLabel(marked.includes(id))}</button>
 <button class="btn outlined" data-act="glossary">${icon('book', 16)}Glossary</button><span id="passed">${done.includes(l.id) ? 'Check passed' : ''}</span>
 ${more.length ? `<h3>Related examples</h3>${more.map((e) => `<a href="#${e.example.id}">${e.name}</a>`).join('')}` : ''}
 </aside></div>`
}
