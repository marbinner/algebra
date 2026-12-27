import { labs, addTable } from './labs.js'
import { icon } from './icons.js'
import { range, mod, degree, swap } from './math.js'
import { normalize, encode, decode } from './state.js'
import { animateStep } from './draw.js'
import { related } from './connect.js'
import { challenges, topics, glossary, libraryPage, atlasPage } from './learn.js'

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
let saved = read('saved').filter(
  (e) =>
    e &&
    typeof e.name === 'string' &&
    typeof e.hash === 'string' &&
    Object.hasOwn(labs, e.hash.slice(1).split('?')[0]),
)
function nav() {
  const links = [
    ['lab', 'lab', 'Playground'],
    ['atlas', 'atlas', 'Structure map'],
    ['challenges', 'challenge', 'Challenges'],
  ]
  return links
    .map(
      ([id, ico, title]) =>
        `<button data-act="page:${id}" ${page === id ? 'aria-current="page"' : ''}>${icon(ico, 20)}${title}</button>`,
    )
    .join('')
}
function frame() {
  topbar.innerHTML = `<div class="brand-wrap">${button('menu', 'menu', 'Menu', 'mobile', true)}
    <button class="brand" data-act="home"><img src="./assets/mark.svg" width="36" height="36" alt="">Algebra Lab</button></div>
    <nav>${nav()}</nav><div class="header-buttons">
    ${button('help', 'help', 'Guide', 'help', true)}<i></i>${button('saved', 'bookmark', 'Saved', 'saved')}
    ${button('share', 'share', 'Share', 'primary share')}</div>`
  let category = ''
  side.innerHTML =
    `<div class="mobile-nav"><div class="section-name">Explore</div>${nav()}<button data-act="help">${icon('help', 20)}Guide</button></div><div class="lib-body">` +
    Object.entries(labs)
      .map(([id, lab]) => {
        const title = lab.category !== category ? `<div class="section-name">${lab.category}</div>` : ''
        category = lab.category
        return (
          title +
          `<button data-act="lab:${id}" ${page === 'lab' && key === id ? 'aria-current="page"' : ''}>${icon(lab.icon, 20)}${lab.name}</button>`
        )
      })
      .join('') +
    `</div><div class="lib-bottom"><button data-act="glossary">${icon('book', 20)}Glossary</button></div>`
}
function route() {
  stop()
  menu(false)
  if (dialog.open) dialog.close()
  expand(false)
  more = false
  showHint = false
  const hash = location.hash
  const route = hash.slice(1).split('?')[0]
  page = route === 'map' ? 'atlas' : route === 'challenges' ? 'challenges' : 'lab'
  if (page === 'lab') {
    const state = decode(hash)
    key = state.key
    s = state.s
    quest = challenges.find((q) => q.key === key && q.key === state.quest)
  }
  if (page === 'atlas')
    topic = Math.max(
      0,
      topics.findIndex(([name]) => name.toLowerCase().replaceAll(' ', '-') === hash.split('?')[1]),
    )
  frame()
  main.innerHTML = `<div class="inner"></div>`
  const inner = $('.inner')
  if (page === 'lab') {
    inner.innerHTML = `<div class="intro lab-intro"><div class="heading"><h1>${labs[key].name}</h1><span class="badge" id="badge"></span></div>
      <p id="description"></p><div class="tools">${button('reset', 'reset', 'Reset', 'reset')}${button('save', 'bookmark', 'Save', 'outlined')}</div></div>
      <div id="objective"></div>
      <div class="columns" id="experiment">
      <section class="box canvas">
        <div class="canvas-head"><div class="tabs" role="group" aria-label="Visualization"></div>
          ${button('expand', 'expand', 'Expand diagram', 'expand', true)}</div>
        <div id="scene"></div>
        <div id="transport"></div>
      </section>
      <aside class="sidepanels">
        <section class="box parameters"><h2>${icon('sliders', 20)}Parameters</h2>
          <div id="params"></div><div id="facts" aria-live="polite"></div></section>
        <section class="insight" id="insight"></section>
      </aside></div><div id="related"></div>`
    render()
  } else inner.innerHTML = page === 'atlas' ? atlasPage(topic) : libraryPage(done)
  document.title =
    (page === 'lab' ? labs[key].name : page === 'atlas' ? 'Structure map' : 'Challenges') +
    ' · Algebra Lab'
  window.scrollTo(0, 0)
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
  model = lab.show(s)
  $('#scene').innerHTML = model.body
  renderFoot()
  if (options.play) {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      animateStep($('.travel'), s, options.dir, speed)
    return
  }
  $('#related').innerHTML = related(key, s)
  $('#badge').innerHTML = model.badge
  $('#description').innerHTML = model.description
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
  $('#insight').innerHTML = `<h2>${icon('idea', 21)}What to notice</h2>
    <p>${model.insight}</p>
    ${more ? `<p class="why-text">${model.why}</p>` : ''}
    <button class="why" aria-expanded="${more}" data-act="why">Why it works ${icon('down', 16)}</button>
    <div class="try"><button data-act="try">${icon('spark', 17)}${model.try[0]}</button></div>`
  renderQuest()
  if (ref && old && !old.isConnected)
    [...main.querySelectorAll('[data-act]')]
      .find((el) => el.dataset.act === ref)
      ?.focus({ preventScroll: true })
}
function renderFoot() {
  const p = model.playback
  const foot = $('#transport')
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
function glossaryList(query = '') {
  const filtered = glossary.filter(([name]) => name.toLowerCase().includes(query.trim().toLowerCase()))
  $('#terms').innerHTML =
    filtered
      .map(
        ([name, def, id]) =>
          `<article><b>${name}</b><p>${def}</p><button class="link" data-act="lab:${id}">Explore ${labs[id].name.toLowerCase()}</button></article>`,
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
      go(
        x === 'lab'
          ? encode(key, s || normalize(key), quest?.key)
          : x === 'atlas'
            ? '#map'
            : '#challenges',
      )
      break
    case 'lab':
      go('#' + x)
      break
    case 'topic':
      topic = n
      $('.inner').innerHTML = atlasPage(n)
      history.replaceState(null, '', '#map?' + topics[n][0].toLowerCase().replaceAll(' ', '-'))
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
    case 'help':
      modal(
        'Using Algebra Lab',
        `<div class="guide">
      <h3>Change one thing</h3><p>Pick an experiment in the library. Change a parameter or select a point in a diagram to see what moves and what stays fixed.</p>
      <h3>Follow a pattern</h3><p>On the cycle graph, choose a starting point and press Play. Each color traces a different loop in the default example. The arrows show the next step. Try step 5, then 6.</p>
      <h3>Connect the ideas</h3><p>Look under “Why it works” for the reasoning, or use the structure map to explore related examples.</p>
      <h3>Keep an experiment</h3><p>Save keeps settings in your browser. Share copies a link that restores them. Press Escape to leave an expanded view.</p>
      ${button('glossary', 'book', 'Open glossary', 'outlined')}</div>`,
      )
      break
    case 'glossary':
      menu(false)
      modal(
        'Glossary',
        '<input id="search" type="search" aria-label="Search terms" placeholder="Search terms…"><div id="terms"></div>',
      )
      glossaryList()
      $('#search').focus()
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
window.addEventListener('hashchange', route)
route()
