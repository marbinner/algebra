import { matcher } from './search.js'
import { range, classify, image } from './math.js'
import { catalog } from './catalog.js'
import { icon } from './icons.js'
import { hue, text, svg } from './draw.js'

function fmt(sign, a, b) {
  if (sign === ',') return `[${a}, ${b}]`
  const operand = (value) => (value.includes('+') && !value.startsWith('(') ? '(' + value + ')' : value)
  return `${operand(a)} ${sign} ${operand(b)}`
}
const indices = (arr, fn) => arr.map(fn).join('')
const data = (key, i) => `data-act="set:${key}:${i}"`
function picker(id, label, options, value) {
  return `<label class="pick">${label}<span><select data-select="${id}">${indices(options, (name, i) => `<option value="${i}" ${i === value ? 'selected' : ''}>${name}</option>`)}</select>${icon('down', 16)}</span></label>`
}

// Keep the domain and codomain fixed. Repeated outputs share a color.
// Only the active arrow is drawn in the foreground.
function actionMap(names, fn, y, caption) {
  const gap = Math.min(65, Math.max(34, 370 / names.length)),
    h = Math.max(360, gap * names.length + 94)
  const cy = (i) => h / 2 + gap * (i - (names.length - 1) / 2) + 9
  const width = Math.max(54, Math.max(...names.map((n) => n.length)) * 10 + 22)
  const x1 = 118 + width / 2 + 6,
    x2 = 422 - width / 2 - 8
  const outputs = names.map((_, i) => fn(i))
  const line = (i, active) => {
    const color = hue(fn(i))
    return `<path fill="none" stroke="${color}" stroke-width="${active ? 2.6 : 1.5}" opacity="${active ? 1 : 0.38}" d="M${x1} ${cy(i)} C270 ${cy(i)} 270 ${cy(fn(i))} ${x2} ${cy(fn(i))}"/><path d="M${x2 - 7} ${cy(fn(i)) - 4}l9 4-9 4z" fill="${color}" opacity="${active ? 1 : 0.55}"/>`
  }
  const boxes = indices(names, (label, i) => {
    const reached = outputs.includes(i),
      color = hue(i)
    return `<g class="map-input" role="button" tabindex="0" aria-label="Choose ${label} as the right input" ${data('y', i)}>
      <rect x="${118 - width / 2}" y="${cy(i) - 14}" height="28" width="${width}" rx="5" fill="${i === y ? hue(fn(i)) : 'white'}" stroke="${hue(fn(i))}"/>
      ${text(118, cy(i), label, 15, i === y ? 'white' : '#182945')}</g>
      <rect x="${422 - width / 2}" y="${cy(i) - 14}" width="${width}" height="28" rx="5" fill="${i === fn(y) ? color : 'white'}" stroke="${reached ? color : '#adb8c8'}" stroke-dasharray="${reached ? 'none' : '3 4'}"/>
      ${text(422, cy(i), label, 15, i === fn(y) ? 'white' : reached ? '#182945' : '#727e8b')}`
  })
  return svg(
    caption + ' • ' + names.map((a, i) => a + ' goes to ' + names[fn(i)]).join(', '),
    text(270, cy(0) - 50, caption, 18, '#25364e', 'font-weight="530"') +
      indices(names, (_, i) => (i === y ? '' : line(i, false))) +
      line(y, true) +
      boxes,
    440,
    h,
    50,
  ).replace(
    'class="drawing"',
    `class="drawing output-map" style="--map-height:${Math.round(h * 0.87)}px"`,
  )
}
function hasse(e, x, y, out) {
  const levels = e.levels,
    meet = e.ops[0].fn,
    pos = []
  for (const [l, row] of levels.entries())
    row.forEach((i, j) => {
      pos[i] = [270 + (j - (row.length - 1) / 2) * 153, 390 - (l * 320) / (levels.length - 1)]
    })
  let body = ''
  for (const [i, [a, b]] of pos.entries())
    for (const [j, [c, d]] of pos.entries()) {
      if (i === j || meet(i, j) !== i) continue
      if (pos.some((_, k) => k !== i && k !== j && meet(i, k) === i && meet(k, j) === k)) continue
      body += `<path d="M${a} ${b}L${c} ${d}" stroke="#9bacbe" stroke-width="1.7" fill="none"/>`
    }
  return svg(
    'Upward edges show the covering relation. Select the second input.',
    body +
      indices(e.names, (label, i) => {
        const [a, b] = pos[i],
          selected = i === out
        return `<g class="map-input" role="button" tabindex="0" aria-label="Choose ${label}" ${data('y', i)}>
    <circle cx="${a}" cy="${b}" r="28" stroke="${i === x || i === y ? hue(1) : selected ? hue(0) : '#aab6c5'}" stroke-width="${i === x || i === y ? 3 : 1.5}" fill="${selected ? hue(0) : 'white'}"/>
    ${text(a, b, label, 17, selected ? 'white' : '#182945')}</g>`
      }),
  )
}
function table(left, names, op, x, y) {
  const w = Math.max(...left.concat(names).map((n) => n.length))
  const side = Math.max(Math.min(64, Math.floor(450 / (names.length + 1))), w * 9 + 13)
  return `<div class="grid-scroll"><div class="op-grid example-grid" style="--cols:${names.length + 1};--cell:${side}px">
    <b>${op.sign === ',' ? '[ , ]' : op.sign}</b>${indices(names, (label, i) => `<button ${data('y', i)} class="${i === y ? 'active' : ''}">${label}</button>`)}
    ${indices(
      left,
      (a, i) =>
        `<button ${data('x', i)} class="${i === x ? 'active' : ''}">${a}</button>` +
        indices(names, (b, j) => {
          const r = op.fn(i, j)
          return `<button class="value ${i === x ? 'row-selected' : ''} ${i === x && j === y ? 'marked' : ''}" style="--cell-color:${hue(r)}" aria-label="${fmt(op.sign, a, b)} equals ${names[r]}" data-act="cell:${i}:${j}">${names[r]}</button>`
        }),
    )}</div></div>`
}
// Test the interaction between operations, including cases that the
// individual tables alone cannot establish (e.g. the diamond lattice).
function combinedLaws(e, op, row) {
  const values = range(e.names.length)
  const triples = (predicate) => {
    for (const a of values)
      for (const b of values) for (const c of values) if (!predicate(a, b, c)) return [a, b, c]
  }
  const binary = (title, outer, inner) => {
    const f = outer.fn,
      g = inner.fn
    const failure = triples(
      (a, b, c) => f(a, g(b, c)) === g(f(a, b), f(a, c)) && f(g(b, c), a) === g(f(b, a), f(c, a)),
    )
    if (!failure)
      return row(title, true, `The rule works on both sides for all ${values.length ** 3} triples.`)
    const [a, b, c] = failure
    const [x, y, z] = failure.map((i) => e.names[i])
    const left = f(a, g(b, c)) !== g(f(a, b), f(a, c))
    const mul = (u, v) => (left ? fmt(outer.sign, u, v) : fmt(outer.sign, v, u))
    return row(
      title,
      false,
      `${mul(x, '(' + fmt(inner.sign, y, z) + ')')} = ${e.names[left ? f(a, g(b, c)) : f(g(b, c), a)]}, but ${fmt(inner.sign, '(' + mul(x, y) + ')', '(' + mul(x, z) + ')')} = ${e.names[left ? g(f(a, b), f(a, c)) : g(f(b, a), f(c, a))]}.`,
    )
  }
  if (e.levels && op !== e.ops[2]) {
    const other = e.ops[op === e.ops[0] ? 1 : 0]
    const absorbed = values.every((a) => values.every((b) => op.fn(a, other.fn(a, b)) === a))
    return (
      row('Absorption', absorbed, `x ${op.sign} (x ${other.sign} y) = x for every pair.`) +
      binary(op.name + ' distributes over ' + other.name.toLowerCase(), op, other)
    )
  }
  if (e.id === 'lie' && op.name === 'Bracket') {
    const f = op.fn,
      g = e.ops[1].fn
    const jacobi = triples((a, b, c) => g(f(a, f(b, c)), g(f(b, f(c, a)), f(c, f(a, b)))) === 0)
    return (
      row(
        'Alternating',
        values.every((a) => f(a, a) === 0),
        'Every diagonal entry [x,x] is zero.',
      ) +
      row('Jacobi identity', !jacobi, '[x,[y,z]] + [y,[z,x]] + [z,[x,y]] vanishes for every triple.') +
      binary('Bracket distributes over addition', op, e.ops[1])
    )
  }
  if (e.family === 'Semirings' && op === e.ops[1])
    return binary('Distributes over ' + e.ops[0].name.toLowerCase(), op, e.ops[0])
  if (op.name === 'Multiply' && e.ops[1]?.name === 'Add')
    return binary('Distributes over addition', op, e.ops[1])
  if (e.id === 'quandle')
    return row(
      'Left self-distributivity',
      !triples((a, b, c) => op.fn(a, op.fn(b, c)) === op.fn(op.fn(a, b), op.fn(a, c))),
      'a ∗ (b ∗ c) = (a ∗ b) ∗ (a ∗ c) for all choices.',
    )
  return ''
}

function lawView(e, op, check) {
  const { names } = e,
    n = names.length,
    f = op.fn,
    s = op.sign
  const row = (title, ok, msg) =>
    `<div class="law"><strong>${title}</strong><span class="${ok ? 'holds' : 'fails'}">${icon(ok ? 'check' : 'x', 16)}${ok ? 'Yes' : 'No'}</span><p>${msg}</p></div>`
  const pair = (a, b) => fmt(s, names[a], names[b])
  let out = ''
  if (!op.left) {
    const { comm, assoc, identity, missing } = check
    const [a, b] = comm || [],
      [i, j, k] = assoc || []
    out += row(
      'Commutative',
      !comm,
      comm
        ? `${pair(a, b)} = ${names[f(a, b)]}, but ${pair(b, a)} = ${names[f(b, a)]}.`
        : `Swapping inputs preserves all ${n * n} results.`,
    )
    out += row(
      'Associative',
      !assoc,
      assoc
        ? `${fmt(s, '(' + pair(i, j) + ')', names[k])} = ${names[f(f(i, j), k)]}, but ${fmt(s, names[i], '(' + pair(j, k) + ')')} = ${names[f(i, f(j, k))]}.`
        : `All ${n ** 3} triples give equal answers under both ways of grouping.`,
    )
    out += row(
      'Two-sided identity',
      identity !== undefined,
      identity === undefined
        ? 'No element copies every input on both the left and right.'
        : `${names[identity]} leaves every input unchanged on either side.`,
    )
    if (op.name === 'Multiply' && e.ops.some((o) => o.name === 'Add') && identity !== undefined) {
      const bad = range(n).find(
        (i) => i !== 0 && !range(n).some((j) => f(i, j) === identity && f(j, i) === identity),
      )
      out += row(
        'Nonzero elements invertible',
        bad === undefined,
        bad === undefined
          ? 'Every nonzero factor has a multiplicative inverse.'
          : `${names[bad]} has no multiplicative inverse.`,
      )
    } else if (identity !== undefined)
      out += row(
        'Every element invertible',
        missing === undefined,
        missing === undefined
          ? 'Each element has a partner giving the identity in both orders.'
          : `${names[missing]} has no two-sided inverse for this operation.`,
      )
    out += combinedLaws(e, op, row)
    const latin = range(n).every(
      (a) => image(n, (b) => f(a, b)).length === n && image(n, (b) => f(b, a)).length === n,
    )
    out += row(
      'Latin square',
      latin,
      latin
        ? 'Every output occurs exactly once in each row and each column.'
        : 'At least one row or column repeats an output.',
    )
  } else {
    const plus = e.ops.find((o) => o.name === 'Add').fn
    const ring = op.left.length
    const tests = [
      ['Identity scalar', (i, j, a) => f(1, a) === a, 'Scaling by 1 fixes every vector.'],
      [
        'Products of scalars',
        (i, j, a) => f((i * j) % ring, a) === f(i, f(j, a)),
        'Two scalings compose by multiplying their scalars.',
      ],
      [
        'Sums of scalars',
        (i, j, a) => f((i + j) % ring, a) === plus(f(i, a), f(j, a)),
        'A sum of scalars acts as the sum of their actions.',
      ],
    ]
    for (const [title, test, detail] of tests)
      out += row(
        title,
        range(ring).every((i) => range(ring).every((j) => range(n).every((a) => test(i, j, a)))),
        detail,
      )
    out += row(
      'Vector sums',
      range(ring).every((i) =>
        range(n).every((a) => range(n).every((b) => f(i, plus(a, b)) === plus(f(i, a), f(i, b)))),
      ),
      'Scaling distributes over vector addition.',
    )
  }
  return `<div class="laws"><h2>${op.name} · exhaustive checks</h2>${out}</div>`
}
export function exampleLab(e) {
  const { names, ops } = e,
    n = names.length
  const checks = ops.map((o) =>
    o.left
      ? null
      : classify(
          n,
          names.flatMap((_, a) => names.map((_, b) => o.fn(a, b))),
        ),
  )
  return {
    name: e.title,
    category: e.family,
    icon: e.icon,
    example: e,
    defaults: { x: e.xy[0], y: e.xy[1], op: 0, view: 0 },
    views: [
      [e.levels ? 'atlas' : 'hom', e.levels ? 'Order' : 'Action'],
      ['table', 'Table'],
      ['check', 'Laws'],
    ],
    show({ x, y, op, view }) {
      const rule = ops[op],
        f = rule.fn,
        left = rule.left || names,
        sign = rule.sign
      const out = f(x, y),
        check = checks[op],
        distinct = image(n, (b) => f(x, b)).length
      const expr = fmt(sign, left[x], names[y])
      const caption = fmt(sign, left[x], 't')
      const control = `<div class="example-picks">
        ${ops.length < 2 ? '' : `<div class="choices">${indices(ops, (o, i) => `<button ${data('op', i)} aria-pressed="${op === i}">${o.name}</button>`)}</div>`}
        ${picker('x', rule.left ? 'Scalar' : 'Left input', left, x)}${picker('y', rule.left ? 'Vector' : 'Right input', names, y)}</div>`
      const inverse =
        check?.identity === undefined
          ? undefined
          : range(n).find((i) => f(x, i) === check.identity && f(i, x) === check.identity)
      const period =
        check?.name === 'Abelian group' || check?.name === 'Group'
          ? cycleSize(f, x, check.identity)
          : null
      let detail
      if (e.levels && view === 0)
        detail =
          'Green outlines mark your inputs. The blue node is the result. Select a point to change the right input.'
      else if (view === 2)
        detail = rule.left
          ? 'The tests cover all scalars and vectors in this example.'
          : 'These checks use every element of the set. For a failed law, try the counterexample in the table.'
      else if (!rule.left && out !== f(y, x))
        detail = `Order matters here. Reverse the inputs and the result changes from <b>${names[out]}</b> to <b>${names[f(y, x)]}</b>.`
      else if (period)
        detail = `Repeatedly combining with ${names[x]} returns to the identity in <b>${period}</b> step${period === 1 ? '' : 's'}. Each input has its own output.`
      else if (distinct < n) {
        const a = range(n).find((i) => range(i).some((j) => f(x, i) === f(x, j)))
        const b = range(a).find((j) => f(x, a) === f(x, j))
        detail = `Both <b>${names[b]}</b> and <b>${names[a]}</b> land on ${names[f(x, a)]}. Knowing the result cannot tell you which input you started with.`
      } else
        detail = `With ${left[x]} fixed, each output occurs once. You can recover the right input from the result.`
      const fact = e.levels
        ? [rule.name, names[out]]
        : period
          ? ['Order of ' + names[x], period]
          : check?.identity !== undefined
            ? ['Inverse of ' + names[x], inverse === undefined ? 'None' : names[inverse]]
            : ['Outputs', distinct]
      return {
        badge: e.symbol,
        description: e.description,
        params: control,
        body:
          view === 2
            ? lawView(e, rule, check)
            : view === 1
              ? table(left, names, rule, x, y)
              : e.levels
                ? hasse(e, x, y, out)
                : actionMap(names, (i) => f(x, i), y, 't  ↦  ' + caption),
        foot: `<strong class="equation">${expr} = ${names[out]}</strong>
          ${rule.left ? '' : `<button class="btn outlined" data-act="exchange">${icon('permutation', 15)}Swap</button>`}
          <button class="btn outlined" data-act="repeat" title="Use the result as the next right input">Repeat</button>`,
        repeat: out,
        facts: [['Elements', n], fact],
        insight: detail,
        why: e.why,
        try: view === 2 ? ['Explore the example', { view: 0 }] : ['Check the laws', { view: 2 }],
      }
    },
  }
}
function cycleSize(f, x, identity) {
  let v = f(x, identity),
    order = 1
  while (v !== identity) {
    v = f(x, v)
    order++
  }
  return order
}
export const families = [...new Set(catalog.map((e) => e.family))]
export function exampleList(query = '', family = '') {
  const matches = matcher(query)
  const results = catalog.filter(
    (e) =>
      (!family || e.family === family) && matches(e.title, e.symbol, e.family, e.description, e.why),
  )
  if (!results.length)
    return '<div class="empty"><b>No matching examples</b><p>Try another term or search across all families.</p><button class="btn outlined" data-act="clear:examples">Clear filters</button></div>'
  return indices(families, (f) => {
    const group = results.filter((e) => e.family === f)
    if (!group.length) return ''
    return `<section class="catalog-section"><h2>${f}<small>${group.length}</small></h2><div class="example-links">${indices(group, (e) => `<a href="#${e.id}"><span class="symbol">${e.symbol}</span><div><b>${e.title}</b><p>${e.description}</p></div>${icon('right', 16)}</a>`)}</div></section>`
  })
}
export function catalogPage(family) {
  return `<div class="intro"><h1>Examples</h1><p>${catalog.length} structures across ${families.length} families. Choose one to explore its operations.</p></div>
 <div class="search-bar"><label>${icon('search')}<input type="search" placeholder="Search name, symbol or property" aria-label="Search examples" id="example-search"></label>
 ${picker('family', 'Family', ['All families', ...families], families.indexOf(family) + 1)}</div>
 <div id="example-list">${exampleList('', family)}</div>`
}
