import { buildIndex, search, matcher } from './search.js'
import { labs, addTable } from './labs.js'
import { icon } from './icons.js'
import { range, mod, degree, swap } from './math.js'
import { normalize, encode, decode } from './state.js'
import { animateStep } from './draw.js'
import { related, exampleConnection } from './connect.js'
import {
  challenges,
  topics,
  glossary,
  libraryPage,
  atlasPage,
  topicSlug,
  diagramFor,
  diagramLink,
} from './learn.js'
import { catalog } from './catalog.js'
import { families, exampleList, catalogPage } from './examples.js'
import { lessons } from './course.js'
import { reading, studyPage, studySide, syllabus, question, reviewLabel } from './study.js'

const $ = (sel) => document.querySelector(sel)
const main = $('#main'),
  topbar = $('#top'),
  side = $('#library'),
  dialog = $('#dialog')
const safe = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const button = (action, ico, label, cls = '', only = false) =>
  `<button data-act="${action}" class="btn ${cls} ${only ? 'icon-btn' : ''}" aria-label="${label}" ${only ? `title="${label}"` : ''}>${icon(ico)}${only ? '' : `<span>${label}</span>`}</button>`
const index = buildIndex(labs, lessons, glossary)
const menuTrigger = () => topbar.querySelector('[data-act="menu"]')
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'
let page = 'lab',
  key = 'cyclic',
  s,
  model,
  quest,
  playing = false,
  speed = 1,
  timer,
  expanded = false,
  more = false,
  drag,
  topic = 1,
  diagram = 0,
  showHint = false
let toastId
function toast(msg) {
  const box = $('#toast')
  box.textContent = msg
  box.classList.add('visible')
  clearTimeout(toastId)
  toastId = setTimeout(() => box.classList.remove('visible'), 2600)
}
const read = (k) => {
  try {
    const a = JSON.parse(localStorage.getItem('algebra:' + k))
    return Array.isArray(a) ? a : []
  } catch {
    return []
  }
}
function store(k, data) {
  try {
    localStorage.setItem('algebra:' + k, JSON.stringify(data))
    return true
  } catch {
    toast('Browser storage unavailable. Copy a link to keep this experiment.')
    return false
  }
}
let done = read('done')
const validLessons = (storageKey) => {
  const ids = new Set(read(storageKey))
  return lessons.filter((l) => ids.has(l.id)).map((l) => l.id)
}
let completed = validLessons('completed'),
  review = validLessons('review')
let lessonId,
  family = '',
  previousLab = '#cyclic',
  fromLesson
let saved = read('saved').filter(
  (e) =>
    e &&
    typeof e.name === 'string' &&
    typeof e.hash === 'string' &&
    Object.hasOwn(labs, e.hash.slice(1).split('?')[0]),
)
function nav() {
  const current = page === 'lab' && labs[key].example ? 'examples' : page
  const links = [
    ['lab', 'lab', 'Playground'],
    ['examples', 'library', 'Examples'],
    ['study', 'book', 'Study guide'],
    ['atlas', 'atlas', 'Structure map'],
    ['challenges', 'challenge', 'Challenges'],
  ]
  return links
    .map(
      ([id, ico, title]) =>
        `<button data-act="page:${id}" ${current === id ? 'aria-current="page"' : ''}>${icon(ico, 20)}${title}</button>`,
    )
    .join('')
}
function library() {
  if (page === 'study') return studySide(lessonId, completed, review)
  if (page === 'examples' || (page === 'lab' && labs[key].example)) {
    const group = page === 'examples' ? family : labs[key].category
    const familyLinks = families
      .map((name, i) => {
        const entries = catalog.filter((e) => e.family === name)
        return `<button data-act="family:${i + 1}" ${name === group && page === 'examples' ? 'aria-current="page"' : ''}>${icon(entries[0].icon)}${name}<small>${entries.length}</small></button>`
      })
      .join('')
    const siblings = catalog.filter((e) => e.family === group)
    const secondary =
      page === 'lab'
        ? `<div class="section-name">${group}</div>` +
          siblings
            .map(
              (e) =>
                `<button data-act="lab:${e.id}" ${key === e.id ? 'aria-current="page"' : ''}>${e.title}</button>`,
            )
            .join('')
        : ''
    return `<div class="section-name">Library</div><button data-act="family:0" ${!group ? 'aria-current="page"' : ''}>${icon('library')}All examples<small>${catalog.length}</small></button>${secondary}<div class="section-name">Families</div>${familyLinks}`
  }
  let category = ''
  return Object.entries(labs)
    .filter(([, lab]) => !lab.example)
    .map(([id, lab]) => {
      const title = lab.category !== category ? `<div class="section-name">${lab.category}</div>` : ''
      category = lab.category
      return (
        title +
        `<button data-act="lab:${id}" ${page === 'lab' && key === id ? 'aria-current="page"' : ''}>${icon(lab.icon, 20)}${lab.name}</button>`
      )
    })
    .join('')
}
function frame() {
  topbar.innerHTML = `<div class="brand-wrap">${button('menu', 'menu', 'Menu', 'mobile', true)}
    <button class="brand" data-act="home"><img src="./assets/mark.svg" width="36" height="36" alt="">Algebra Lab</button></div>
    <nav aria-label="Main">${nav()}</nav><div class="header-buttons">
    <button class="btn quick-trigger" data-act="find" aria-label="Search Algebra Lab" title="Search Algebra Lab (${shortcut})">${icon('search', 17)}<span>Search</span><kbd>${shortcut}</kbd></button>
    ${button('help', 'help', 'Guide', 'help', true)}<i></i>${button('saved', 'bookmark', 'Saved', 'saved')}
    ${button('share', 'share', 'Share', 'primary share')}</div>`
  menuTrigger().setAttribute('aria-controls', 'library')
  menuTrigger().setAttribute('aria-expanded', 'false')
  side.innerHTML =
    `<div class="drawer-heading"><span>Browse</span><button aria-label="Close menu" data-act="menu">${icon('x')}</button></div><div class="mobile-nav">${nav()}<button data-act="help">${icon('help', 20)}Guide</button></div><div class="lib-body">` +
    library() +
    `</div><div class="lib-bottom"><button data-act="glossary">${icon('book', 20)}Glossary</button></div>`
}
// Keep scroll and answers attached to a history entry. Returning from
// a linked experiment should also resume that same reading position.
history.scrollRestoration = 'manual'
let currentPlace, returnPlace
const places = new Map()
function rememberPlace() {
  if (!currentPlace) return
  const active = $('.lesson [aria-pressed="true"][data-act^="answer:"]')
  const state = {
    y: scrollY,
    answer: active ? Number(active.dataset.act.split(':')[1]) : undefined,
    details: [...main.querySelectorAll('.practice details')].map((el) => el.open),
    query: main.querySelector('input[type=search]')?.value,
  }
  places.set(currentPlace, state)
  if (places.size > 80) places.delete(places.keys().next().value)
}
function restorePlace(place) {
  if (place?.query) {
    const input = main.querySelector('input[type=search]')
    if (input) {
      input.value = place.query
      filterPage(input)
    }
  }
  if (place?.answer !== undefined && $('#question')) {
    const lesson = lessons.find((l) => l.id === lessonId)
    $('#question').innerHTML = question(lesson, place.answer)
  }
  main.querySelectorAll('.practice details').forEach((el, i) => (el.open = !!place?.details?.[i]))
  window.scrollTo(0, place?.y || 0)
}
let visitId = 0
function route() {
  rememberPlace()
  const resume = fromLesson && location.hash === '#study?' + fromLesson ? places.get(returnPlace) : null
  const familyQuery =
    page === 'examples' && location.hash.split('?')[0] === '#examples' ? $('#example-search')?.value : ''
  fromLesson = page === 'study' ? lessonId : undefined
  if (fromLesson) returnPlace = currentPlace
  currentPlace = null
  if (page === 'lab' && s && !labs[key].example) previousLab = encode(key, s, quest?.key)
  stop()
  menu(false)
  if (dialog.open) dialog.close()
  expand(false)
  more = false
  showHint = false
  const hash = location.hash
  const route = hash.slice(1).split('?')[0]
  page = route === 'map' ? 'atlas' : ['challenges', 'examples', 'study'].includes(route) ? route : 'lab'
  if (page !== 'lab') {
    fromLesson = undefined
    currentPlace = history.state?.place || String(performance.timeOrigin) + '-' + ++visitId
    history.replaceState({ place: currentPlace }, '')
  }
  if (page === 'study') lessonId = hash.split('?')[1]
  if (page === 'examples') family = families[Number(hash.split('?')[1]) - 1] || ''
  if (page === 'lab') {
    const state = decode(hash)
    key = state.key
    const source = lessons.find((l) => l.id === fromLesson)
    if (source?.lab.split('?')[0] !== key && labs[key].example?.lesson !== fromLesson)
      fromLesson = undefined
    s = state.s
    quest = challenges.find((q) => q.key === key && q.key === state.quest)
  }
  if (page === 'atlas') {
    topic = Math.max(
      0,
      topics.findIndex((_, i) => topicSlug(i) === hash.split('?')[1]?.split('&')[0]),
    )
    diagram = diagramFor(topic, Number(hash.split('&')[1]))
  }
  frame()
  main.innerHTML = `<div class="inner"></div>`
  const inner = $('.inner')
  if (page === 'lab') {
    const source = lessons.find((l) => l.id === fromLesson)
    inner.innerHTML = `<div class="intro lab-intro">${source ? `<a class="return-lesson" href="#study?${source.id}">${icon('left', 16)} Back to lesson<span>${source.title}</span></a>` : ''}<div class="heading"><h1>${labs[key].name}</h1><span class="badge" id="badge"></span></div>
      <p id="description"></p><div class="tools">${button('reset', 'reset', 'Reset', 'reset')}${button('save', 'bookmark', 'Save', 'outlined')}</div></div>
      <div id="objective"></div>
      <div class="columns" id="experiment">
      <section class="box canvas">
        <div class="canvas-head"><div class="tabs" role="group" aria-label="Visualization"></div>
          ${button('expand', 'expand', 'Expand diagram', 'expand', true)}</div>
        <div id="scene"></div>
        <div id="transport" aria-live="polite"></div>
      </section>
      <aside class="sidepanels">
        <section class="box parameters"><h2>${icon('sliders', 20)}Parameters</h2>
          <div id="params"></div><div id="facts" aria-live="polite"></div></section>
        <section class="insight" id="insight"></section>
      </aside></div><div id="related"></div>`
    render()
  } else if (page === 'study') inner.innerHTML = studyPage(lessonId, completed, review)
  else if (page === 'examples') inner.innerHTML = catalogPage(family)
  else inner.innerHTML = page === 'atlas' ? atlasPage(topic, diagram) : libraryPage(done)
  document.title =
    (page === 'lab'
      ? labs[key].name
      : page === 'atlas'
        ? 'Structure map'
        : page === 'study'
          ? lessons.find((l) => l.id === lessonId)?.title || 'Study guide'
          : page === 'examples'
            ? 'Examples'
            : 'Challenges') + ' · Algebra Lab'
  if (side.clientHeight) {
    side.scrollTop = 0
    const active = side.querySelector('.lib-body [aria-current]')
    if (active && active.offsetTop + active.offsetHeight > side.clientHeight - 54)
      side.scrollTop = active.offsetTop - side.clientHeight / 2
  }
  if (main.dataset.ready) main.focus({ preventScroll: true })
  main.dataset.ready = 'true'
  restorePlace(places.get(currentPlace) || resume || { query: familyQuery })
}
function go(hash) {
  if (location.hash === hash) route()
  else location.hash = hash
}
function sync() {
  history.replaceState(null, '', encode(key, s, quest?.key))
}
function renderQuest() {
  const el = $('#objective')
  if (!quest) {
    el.innerHTML = ''
    return
  }
  const success = quest.win(s)
  if (success && !done.includes(key)) {
    done.push(key)
    store('done', done)
  }
  el.innerHTML = `<div class="objective ${success ? 'success' : ''}">${icon(success ? 'check' : 'challenge', 23)}
    <div><b>${success ? 'Solved! ' : ''}${quest.title}</b> <span>${quest.goal}</span>
    ${showHint && !success ? `<p>${quest.hint}</p>` : ''}</div>
    ${success ? button('page:challenges', 'challenge', 'Challenges', 'outlined') : button('hint', 'idea', showHint ? 'Hide hint' : 'Hint', 'outlined')}
    ${button('exitquest', 'x', 'End challenge', '', true)}</div>`
}
function render(options = {}) {
  const lab = labs[key],
    old = document.activeElement
  const ref = old?.dataset?.act
  const select = old?.dataset?.select
  model = lab.show(s)
  const priorGrid = $('#scene .grid-scroll')
  const gridPosition = priorGrid && [priorGrid.scrollLeft, priorGrid.scrollTop]
  $('#scene').innerHTML = model.body
  if (gridPosition) $('#scene .grid-scroll')?.scrollTo(...gridPosition)
  renderFoot()
  if (options.play) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      animateStep($('.travel'), s, options.dir, speed)
    return
  }
  $('#related').innerHTML =
    (lab.example ? exampleConnection(key, families.indexOf(lab.category)) : related(key, s)) +
    reading(key, fromLesson)
  $('#badge').innerHTML = model.badge
  const task = lessons.find((l) => l.id === fromLesson && l.lab.split('?')[0] === key)
  $('#description').innerHTML = task ? task.task : model.description
  $('.tabs').innerHTML =
    lab.views.length === 1
      ? `<strong>${icon(lab.views[0][0])}${lab.views[0][1]}</strong>`
      : lab.views
          .map(
            ([ico, name], i) =>
              `<button aria-pressed="${s.view === i}" data-act="view:${i}">${icon(ico, 17)}${name}</button>`,
          )
          .join('')
  const params = $('#params')
  // Keep the actual slider alive while it holds pointer capture.
  if (options.input) {
    const temp = document.createElement('div')
    temp.innerHTML = model.params
    const updates = [...temp.querySelectorAll('.param')]
    if (temp.querySelector('.word'))
      params.querySelector('.word').innerHTML = temp.querySelector('.word').innerHTML
    params.querySelectorAll('.param').forEach((p, i) => {
      const input = p.querySelector('input'),
        fresh = updates[i]?.querySelector('input')
      if (input && fresh) {
        input.max = fresh.max
        input.value = fresh.value
        input.style.cssText = fresh.style.cssText
        p.querySelector('.param-head').innerHTML = updates[i].querySelector('.param-head').innerHTML
        p.querySelector('.ends').innerHTML = updates[i].querySelector('.ends').innerHTML
      } else if (updates[i]) p.replaceWith(updates[i])
    })
  } else params.innerHTML = model.params
  $('#facts').innerHTML = model.facts
    .map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`)
    .join('')
  $('#insight').innerHTML = `<h2>${icon('observe', 18)}What to notice</h2>
    <p>${model.insight}</p>
    ${more ? `<p class="why-text">${task ? model.description + ' ' : ''}${model.why}</p>` : ''}
    <button class="why" aria-expanded="${more}" data-act="why">Why it works ${icon('down', 16)}</button>
    <div class="try"><button data-act="try">${icon(lab.example?.ops ? 'table' : 'lab', 17)}${model.try[0]}</button></div>`
  renderQuest()
  if (select && !old.isConnected)
    params.querySelector('[data-select="' + select + '"]')?.focus({ preventScroll: true })
  if (ref && old && !old.isConnected)
    [...main.querySelectorAll('[data-act]')]
      .find((el) => el.dataset.act === ref)
      ?.focus({ preventScroll: true })
}
function renderFoot() {
  const p = model.playback
  const foot = $('#transport')
  foot.setAttribute('aria-live', playing ? 'off' : 'polite')
  foot.className = p ? 'playback' : 'foot'
  if (!p) {
    foot.innerHTML = model.foot
    return
  }
  if (foot.querySelector('.trail')) {
    const trail = foot.querySelector('.trail'),
      btn = foot.querySelector('.play')
    trail.innerHTML = p.trail
    trail.style.setProperty('--color', p.color)
    btn.innerHTML = icon(playing ? 'pause' : 'play')
    btn.title = playing ? 'Pause' : 'Play'
    btn.setAttribute('aria-label', btn.title)
    $('#speed').value = String(speed)
    return
  }
  const html = `<div class="play-controls">
    ${button('back', 'back', 'Previous step', '', true)}
    ${button('play', playing ? 'pause' : 'play', playing ? 'Pause' : 'Play', 'primary play', true)}
    ${button('step', 'step', 'Next step', '', true)}</div>
    <div class="trail" style="--color:${p.color}" aria-label="Path">${p.trail}</div>
    <label class="speed"><select aria-label="Playback speed" id="speed">${[0.5, 1, 1.5, 2].map((x) => `<option value="${x}" ${speed === x ? 'selected' : ''}>${x}×</option>`).join('')}</select>${icon('down', 15)}</label>`
  foot.innerHTML = html
}
function update(change, options = {}) {
  if (!options.play) stop()
  s = normalize(key, { ...s, ...(key === 'cyclic' && !options.play ? { t: 0 } : {}), ...change })
  render(options)
  sync()
}
function tick(dir = 1) {
  update({ t: mod(s.t + dir, degree(s.n, s.k)) }, { play: true, dir })
}
function stop() {
  playing = false
  clearInterval(timer)
}
function play() {
  stop()
  playing = true
  tick()
  timer = setInterval(() => tick(), 970 / speed)
}
function menu(open) {
  document.body.classList.toggle('menu-open', open)
  $('#scrim').hidden = !open
  topbar.inert = main.inert = open
  $('.skip').inert = open
  menuTrigger()?.setAttribute('aria-expanded', String(open))
  if (open) {
    side.scrollTop = 0
    side.querySelector('[data-act="menu"]').focus()
  } else if (side.contains(document.activeElement)) menuTrigger()?.focus({ preventScroll: true })
}
function expand(on) {
  expanded = on
  document.body.classList.toggle('expanded', on)
  const btn = $('.expand')
  if (btn) {
    btn.innerHTML = icon(on ? 'shrink' : 'expand')
    btn.title = on ? 'Exit expanded view' : 'Expand diagram'
    btn.setAttribute('aria-label', btn.title)
    if (on) btn.focus()
  }
}
function modal(title, body) {
  menu(false)
  if (playing) {
    stop()
    renderFoot()
  }
  dialog.innerHTML = `<div class="dialog-head"><h2 id="dialog-title">${title}</h2>${button('close', 'x', 'Close', '', true)}</div><div class="dialog-body">${body}</div>`
  if (!dialog.open) dialog.showModal()
}
function bookmarks() {
  modal(
    'Saved experiments',
    saved.length
      ? `<p>Stored in this browser.</p>` +
          saved
            .map(
              ({ name, hash }, i) =>
                `<div class="saved-row"><button data-act="open:${i}">${icon(labs[decode(hash).key].icon, 22)}<span><b>${safe(name)}</b><small>${labs[decode(hash).key].name}</small></span></button>${button('delete:' + i, 'trash', 'Remove saved experiment', '', true)}</div>`,
            )
            .join('')
      : '<p>Choose Save in the playground to keep an experiment and its settings in this browser.</p>',
  )
}
function showSearch() {
  modal(
    'Search Algebra Lab',
    `<div class="quick-search"><label>${icon('search', 20)}<input id="quick" type="search" autocomplete="off" placeholder="Find a topic or symbol" aria-label="Search lessons, examples and terms" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="results"></label>
   <div class="result-count" role="status"></div>
   <div id="results" role="listbox" aria-label="Search results"></div>
   <div class="keys"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>Enter</kbd> Open <kbd>Esc</kbd> Close</div></div>`,
  )
  showResults('')
  $('#quick').focus()
}
function showResults(query) {
  const results = search(index, query)
  $('.result-count').textContent = query.trim()
    ? results.length + ' ' + (results.length === 1 ? 'result' : 'results')
    : 'Suggested starting points'
  $('#results').innerHTML =
    results
      .map(
        (e, i) =>
          `<div id="result-${i}" role="option" aria-selected="false" data-act="${e.action}">${icon(e.icon, 17)}<span>${e.title}${e.symbol ? ` <small>${e.symbol}</small>` : ''}</span><small>${e.kind}</small></div>`,
      )
      .join('') || '<p>No matches. Try a topic like “fields” or a symbol like “C4”.</p>'
  $('#results').scrollTop = 0
  selectResult(0)
}
function selectResult(step) {
  const input = $('#quick'),
    options = [...$('#results').querySelectorAll('[role=option]')]
  const old = $('#results [aria-selected=true]')
  if (!options.length) {
    input.removeAttribute('aria-activedescendant')
    return
  }
  const next = options[old ? mod(options.indexOf(old) + step, options.length) : 0]
  old?.setAttribute('aria-selected', 'false')
  next.setAttribute('aria-selected', 'true')
  input.setAttribute('aria-activedescendant', next.id)
  next.scrollIntoView({ block: 'nearest' })
}
function filterPage(input) {
  if (input.id === 'example-search') $('#example-list').innerHTML = exampleList(input.value, family)
  if (input.id === 'lesson-search') $('#lessons').innerHTML = syllabus(completed, review, input.value)
}
function glossaryList(query = '') {
  const match = matcher(query)
  const matches = glossary
    .filter(([name]) => match(name))
    .sort(([a], [b]) => Number(b === query) - Number(a === query))
  const filtered = matches.length ? matches : glossary.filter(([, def]) => match(def))
  $('#terms').scrollTop = 0
  $('#terms').innerHTML =
    filtered
      .map(
        ([name, def, id, lesson]) =>
          `<article><b>${name}</b><p>${def}</p><button class="link" data-act="lab:${id}">Explore ${labs[id].name}</button><button class="link" data-act="lesson:${lesson}">Read lesson</button></article>`,
      )
      .join('') || '<p>No terms match this search.</p>'
}
function change(keyName, v, opts) {
  if (keyName === 'size') update({ p: range(v), sel: -1 }, opts)
  else update({ [keyName]: v }, opts)
}
function action(code) {
  const [cmd, x, y] = code.split(':'),
    n = Number(x)
  const { a, b, c, d } = s || {}
  switch (cmd) {
    case 'home':
      go('#cyclic')
      break
    case 'page':
      if (x === 'lab' && page === 'lab' && !labs[key].example) menu(false)
      else go(x === 'lab' ? previousLab : x === 'atlas' ? '#map' : '#' + x)
      break
    case 'unit': {
      const node = $('[data-act="unit:' + n + '"]')
      node.nextElementSibling.hidden = !node.nextElementSibling.hidden
      node.setAttribute('aria-expanded', String(!node.nextElementSibling.hidden))
      break
    }
    case 'jump': {
      const el = document.getElementById(x)
      el.tabIndex = -1
      el.focus({ preventScroll: true })
      el.scrollIntoView({ block: 'start' })
      break
    }
    case 'lesson':
      go('#study?' + x)
      break
    case 'review': {
      review = review.includes(lessonId) ? review.filter((id) => id !== lessonId) : [...review, lessonId]
      store('review', review)
      $('#review').innerHTML = reviewLabel(review.includes(lessonId))
      $('#review').setAttribute('aria-pressed', review.includes(lessonId))
      break
    }
    case 'answer': {
      const l = lessons.find((l) => l.id === lessonId)
      $('#question').innerHTML = question(l, n)
      $('[data-act="answer:' + n + '"]').focus({ preventScroll: true })
      if (n === 0 && !completed.includes(l.id)) {
        completed.push(l.id)
        store('completed', completed)
        $('#passed').textContent = 'Check passed'
        $('.lib-body').innerHTML = library()
      }
      break
    }
    case 'family':
      go(n ? '#examples?' + n : '#examples')
      break
    case 'cell':
      update({ x: n, y: Number(y) })
      break
    case 'repeat':
      update({ y: model.repeat })
      break
    case 'exchange':
      update({ x: s.y, y: s.x })
      break
    case 'lab':
      go('#' + x)
      break
    case 'diagram':
      go(diagramLink(n))
      break
    case 'topic':
      topic = n
      $('.inner').innerHTML = atlasPage(n, diagram)
      $('.atlas-graph [aria-pressed=true]').focus({ preventScroll: true })
      history.replaceState(history.state, '', '#map?' + topicSlug(n) + (diagram ? '&' + diagram : ''))
      if (innerWidth < 980) $('.atlas-info').scrollIntoView({ block: 'nearest' })
      break
    case 'quest':
      go('#' + challenges[n].key + '?challenge=' + challenges[n].key)
      break
    case 'exitquest':
      quest = null
      sync()
      renderQuest()
      break
    case 'hint':
      showHint = !showHint
      renderQuest()
      break
    case 'menu':
      menu(!document.body.classList.contains('menu-open'))
      break
    case 'reset':
      stop()
      s = normalize(key)
      more = false
      speed = 1
      render()
      sync()
      break
    case 'view':
      update({ view: n })
      break
    case 'expand':
      expand(!expanded)
      break
    case 'set':
      change(x, Number(y))
      break
    case 'adjust':
      change(x, Number(y) + (x === 'size' ? s.p.length : s[x]))
      break
    case 'why':
      more = !more
      render()
      break
    case 'try':
      update({ view: 0, ...(key === 'cyclic' ? { start: 0 } : {}), ...model.try[1] })
      if (innerWidth < 800) $('#experiment').scrollIntoView({ block: 'start' })
      break
    case 'start':
      if (key === 'cyclic') update({ start: n })
      else if (key === 'modules') update({ k: n })
      else if (key === 'quotient') update({ view: 1 })
      break
    case 'addrow':
      update({ k: n })
      break
    case 'play':
      if (playing) {
        stop()
        renderFoot()
      } else play()
      break
    case 'step':
    case 'back':
      stop()
      tick(cmd === 'step' ? 1 : -1)
      break
    case 'motion': {
      if (s.word.length === 32) {
        toast('Use Undo or Reset to start a shorter sequence.')
        break
      }
      update({ word: s.word + x })
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const transform = x === 'r' ? 'rotate(' + -360 / s.n + 'deg)' : 'scaleX(-1)'
        $('.moving')?.animate([{ transform }, { transform: 'none' }], {
          duration: 470,
          easing: 'ease-in-out',
        })
      }
      break
    }
    case 'reverse':
      update({ word: [...s.word].reverse().join('') })
      break
    case 'undo':
      update({ word: s.word.slice(0, -1) })
      break
    case 'select':
      update(s.sel < 0 ? { sel: n } : { sel: -1, p: swap(s.p, s.sel, n) })
      break
    case 'square':
      update({ p: s.p.map((i) => s.p[i]), sel: -1 })
      break
    case 'invert':
      update({ p: range(s.p.length).map((i) => s.p.indexOf(i)), sel: -1 })
      break
    case 'identity':
      update({ p: range(s.p.length), sel: -1 })
      break
    case 'rotate':
      update({ a: -b, b: a, c: -d, d: c })
      break
    case 'shear':
      update({ a: 1, b: 0, c: 1, d: 1 })
      break
    case 'swap':
      update({ a: c, b: d, c: a, d: b })
      break
    case 'align':
      update({ c: -a, d: -b })
      break
    case 'edit':
      update({ entries: s.entries.map((v, i) => (i === n ? (v + 1) % s.n : v)) })
      break
    case 'preset':
      update({
        entries:
          x === 'add'
            ? addTable(s.n)
            : range(s.n * s.n).map((i) =>
                x === 'mul'
                  ? (Math.floor(i / s.n) * (i % s.n)) % s.n
                  : Math.max(Math.floor(i / s.n), i % s.n),
              ),
      })
      break
    case 'find':
      showSearch()
      break
    case 'clear': {
      const input = main.querySelector('input[type=search]')
      input.value = ''
      if (x === 'examples' && family) go('#examples')
      else {
        filterPage(input)
        input.focus()
      }
      break
    }
    case 'help':
      modal(
        'Using Algebra Lab',
        `<div class="guide">
      <h3>Study a topic</h3><p>Open the study guide for a sequence of lessons. Try each experiment and write your own solution before revealing the hint. Use Review later to keep a list of topics to revisit.</p>
      <h3>Change one thing</h3><p>Pick an experiment in the library. Change a parameter or select a point in a diagram to see what moves and what stays fixed.</p>
      <h3>Follow a pattern</h3><p>On the cycle graph, choose a starting point and press Play. Each color traces a different loop in the default example. The arrows show the next step. Try step 5, then 6.</p>
      <h3>Connect the ideas</h3><p>Look under “Why it works” for the reasoning, or use the structure map to explore related examples.</p>
      <h3>Compare examples</h3><p>In Examples, fix the left input and follow where the right inputs go. On a finite structure, open Table to see the operation or Laws to check every case.</p>
      <h3>Keep an experiment</h3><p>Save keeps settings in your browser. Share copies a link that restores them. Press Escape to leave an expanded view.</p>
      <h3>Search anywhere</h3><p>Press <kbd>${shortcut}</kbd> to find a topic or symbol. Use the arrow keys to select a result and Enter to open it.</p>
      ${button('glossary', 'book', 'Open glossary', 'outlined')}</div>`,
      )
      break
    case 'glossary':
      menu(false)
      modal(
        'Glossary',
        '<input id="search" type="search" aria-label="Search terms" placeholder="Search terms…"><div id="terms"></div>',
      )
      $('#search').value = glossary[n]?.[0] || ''
      glossaryList($('#search').value)
      $('#search').select()
      break
    case 'save':
      modal(
        'Save experiment',
        `<form id="save-form"><label for="save-name">Name</label><input id="save-name" required maxlength="80" value="${labs[key].name} · ${safe($('#badge').textContent)}"><p>Saved on this device in this browser.</p><button class="btn primary">Save experiment</button></form>`,
      )
      $('#save-name').select()
      break
    case 'saved':
      bookmarks()
      break
    case 'open':
      go(saved[n].hash)
      break
    case 'delete': {
      const next = saved.filter((_, i) => i !== n)
      if (store('saved', next)) {
        saved = next
        bookmarks()
      }
      break
    }
    case 'share':
      modal(
        'Share this view',
        `<p>This link opens the current view with your settings. Anyone opening it needs access to this site.</p><input id="url" readonly aria-label="Link" value="${safe(location.href)}">${button('copy', 'copy', 'Copy link', 'primary')}`,
      )
      $('#url').select()
      break
    case 'copy':
      navigator.clipboard
        ?.writeText($('#url').value)
        .then(() => {
          dialog.close()
          toast('Link copied')
        })
        .catch(() => {
          $('#url').select()
          toast('Copy the selected link')
        })
      if (!navigator.clipboard) {
        $('#url').select()
        toast('Copy the selected link')
      }
      break
    case 'close':
      dialog.close()
      break
  }
}
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-act]')
  if (e.target.closest('.skip')) {
    e.preventDefault()
    main.focus()
    return
  }
  if (target) action(target.dataset.act)
  if (e.target === $('#scrim')) menu(false)
  if (e.target === dialog && e.clientX !== 0 && e.target.getBoundingClientRect()) {
    const r = dialog.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close()
  }
})
document.addEventListener('submit', (e) => {
  e.preventDefault()
  const name = $('#save-name').value.trim()
  if (!name) return $('#save-name').focus()
  const next = [{ name, hash: encode(key, s, quest?.key) }, ...saved]
  if (store('saved', next)) {
    saved = next
    dialog.close()
    toast('Experiment saved')
  }
})
document.addEventListener('input', (e) => {
  const select = e.target.dataset.select
  if (select === 'family') action('family:' + e.target.value)
  else if (select) update({ [select]: Number(e.target.value) })
  if (e.target.id === 'quick') showResults(e.target.value)
  if (e.target.type === 'search') filterPage(e.target)
  if (e.target.id === 'speed') {
    speed = Number(e.target.value)
    if (playing) {
      clearInterval(timer)
      timer = setInterval(() => tick(), 970 / speed)
    }
  }
  if (e.target.dataset.key) change(e.target.dataset.key, +e.target.value, { input: true })
  if (e.target.id === 'search') glossaryList(e.target.value)
})
document.addEventListener('keydown', (e) => {
  if (e.isComposing) return
  if (document.body.classList.contains('menu-open') && e.key === 'Tab') {
    const controls = [...side.querySelectorAll('button')].filter((el) => el.offsetHeight)
    if (e.shiftKey && document.activeElement === controls[0]) {
      e.preventDefault()
      controls.at(-1).focus()
    } else if (!e.shiftKey && document.activeElement === controls.at(-1)) {
      e.preventDefault()
      controls[0].focus()
    }
    return
  }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !dialog.open && !expanded) {
    e.preventDefault()
    showSearch()
    return
  }
  if (e.target.id === 'quick') {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      selectResult(e.key === 'ArrowDown' ? 1 : -1)
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      $('#results [aria-selected=true]')?.click()
    }
  }
  if (e.key === 'Escape' && !dialog.open) {
    if (expanded) expand(false)
    menu(false)
  }
  if (e.target.matches('g[data-act]') && ['Enter', ' '].includes(e.key)) {
    e.preventDefault()
    action(e.target.dataset.act)
  }
})
main.addEventListener('pointerdown', (e) => {
  const el = e.target.closest('[data-drag]')
  if (!el) return
  const scene = $('#scene')
  scene.setPointerCapture(e.pointerId)
  drag = { key: el.dataset.drag, id: e.pointerId }
})
main.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('#scene svg').getScreenCTM().inverse())
  const scale = key === 'linear' ? 26 : s.view === 1 ? 25 : 40
  const x = Math.round((p.x - 270) / scale),
    y = Math.round((230 - p.y) / scale)
  const u = drag.key,
    v = u === 'a' ? 'b' : 'd'
  if (s[u] !== x || s[v] !== y) update({ [u]: x, [v]: y })
})
main.addEventListener('lostpointercapture', () => (drag = null))
matchMedia('(max-width:1080px)').addEventListener('change', () => menu(false))
window.addEventListener('hashchange', route)
route()
