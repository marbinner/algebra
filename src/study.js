import { matcher } from './search.js'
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
 <div class="side-progress" ${active ? '' : 'hidden'}><span>${completed.length} / ${lessons.length} checks passed</span><progress aria-label="Study progress" value="${completed.length}" max="${lessons.length}"></progress></div>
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
  const match = matcher(filter)
  const list = lessons.filter((l) => match(l.title, l.unit, l.idea, l.proof, l.example, l.task))
  const groups = unitNames.map((u) => [u, list.filter((l) => l.unit === u)])
  if (!filter && marked.length)
    groups.unshift(['Review queue', lessons.filter((l) => marked.includes(l.id))])
  return (
    groups
      .filter(([, ls]) => ls.length)
      .map(
        ([unit, ls]) =>
          `<section class="course-unit"><h2>${unit}${unitNames.includes(unit) ? `<small>${ls.length}</small>` : icon('bookmark', 16)}</h2>${ls.map((l) => `<a href="${destination(l.id)}"><span class="lesson-number">${String(lessons.indexOf(l) + 1).padStart(2, '0')}</span><span>${l.title}</span>${progress(l, done, marked) || icon('right', 16)}</a>`).join('')}</section>`,
      )
      .join('') ||
    '<div class="empty"><b>No matching lessons</b><p>Try another topic or return to the full guide.</p><button data-act="clear:study" class="btn outlined">Show all lessons</button></div>'
  )
}
function studyHome(done, marked) {
  const next = lessons.find((l) => !done.includes(l.id)) || lessons[0]
  return `<div class="intro"><h1>Study guide</h1><p>${lessons.length} lessons across ${unitNames.length} units. Work through the course or look up a topic.</p></div>
 <div class="course-start"><div class="course-prompt"><span>${icon('book', 22)}</span><div><h2>${done.length === lessons.length ? 'Revisit the foundations' : done.length ? 'Your next lesson' : 'Start here'}</h2><a href="${destination(next.id)}">${next.title}${icon('arrow', 18)}</a></div></div>
 <div class="progress-label">${done.length} of ${lessons.length} checks passed <progress aria-label="Study progress" max="${lessons.length}" value="${done.length}"></progress></div></div>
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
  return `<div class="lesson-heading"><a href="#study">Study guide</a>${icon('right', 13)}<span>${l.unit}</span></div>
 <div class="lesson-columns"><article class="lesson">
 <h1>${l.title}</h1><p class="lead">${l.idea}</p>
 <h2 id="worked">Worked example</h2><p>${l.example}</p>
 <h2 id="proof">Proof idea</h2><p>${l.proof}</p>
 <div id="experiment-link" class="exercise"><h2>${icon('lab', 18)} Try it in the playground</h2><p>${l.task}</p>
 <a class="btn outlined" href="#${l.lab}">${icon(example.icon, 17)}${example.name}</a></div>
 <section id="question">${question(l)}</section>
 <section id="practice" class="practice">
 <h2>Work it out</h2><p>${problem}</p>
 <details><summary>Hint${icon('down', 17)}</summary><p>${hint}</p></details>
 <details><summary>Worked solution${icon('down', 17)}</summary><p>${solution}</p></details>
 </section>
 <div class="lesson-nav">${neighbors.map(([n, label]) => (n ? `<a href="${destination(n.id)}"><small>${label === 'Previous' ? icon('left', 15) : ''}${label}${label === 'Next' ? icon('arrow', 15) : ''}</small>${n.title}</a>` : '<a href="#study">All lessons</a>')).join('')}</div>
 </article>
 <aside class="lesson-margin">
 <div class="lesson-position">Lesson ${i + 1} / ${lessons.length}</div>
 <div class="lesson-jump">${[
   ['worked', 'Worked example'],
   ['proof', 'Proof idea'],
   ['experiment-link', 'Experiment'],
   ['question', 'Quick check'],
   ['practice', 'Practice'],
 ]
   .map(([id, title]) => `<button data-act="jump:${id}">${title}</button>`)
   .join('')}</div>
 <button class="btn outlined" id="review" data-act="review" aria-pressed="${marked.includes(id)}">${reviewLabel(marked.includes(id))}</button>
 <button class="btn outlined" data-act="glossary">${icon('book', 16)}Glossary</button><span id="passed">${done.includes(l.id) ? 'Check passed' : ''}</span>
 ${more.length ? `<h3>Related examples</h3>${more.map((e) => `<a href="#${e.example.id}">${e.name}</a>`).join('')}` : ''}
 </aside></div>`
}
