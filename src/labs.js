import {
  range,
  mod,
  stepCycles,
  gcd,
  degree,
  divisors,
  cycles,
  motion,
  permutationOrder,
  fourProduct,
  classify,
  kernel,
  image,
  units,
  isHom,
  determinant,
} from './math.js'
import { hue, symbol, setText, zed, clock, grid, mapping, polygon, plane, svg, text } from './draw.js'
import { icon } from './icons.js'
import { catalog } from './catalog.js'
import { exampleLab } from './examples.js'
import { infiniteLab } from './infinite.js'

const plot = ['cycle', 'Cycle graph'],
  table = ['table', 'Table'],
  map = ['hom', 'Mapping']
const path = (p) => p.join(' <span class="to">→</span> ')
const pill = (name, act, cls = '', mark = '') =>
  `<button class="btn ${cls}" data-act="${act}">${mark ? icon(mark, 17) : ''}${name}</button>`
const actions = (...buttons) => `<div class="actions">${buttons.join('')}</div>`
const choice = (title, key, idx, opts) =>
  `<div class="param"><div class="param-head">${title}</div><div class="choices">${opts.map((name, i) => `<button data-act="set:${key}:${i}" aria-pressed="${idx === i}">${name}</button>`).join('')}</div></div>`
function slider(title, key, val, min, max) {
  return `<div class="param">
    <div class="param-head"><label for="s-${key}">${title}</label>
      <div class="stepper">
        <button data-act="adjust:${key}:-1" aria-label="Decrease ${title.replace(/<[^>]*>/g, '')}" ${val === min ? 'disabled' : ''}>${icon('minus', 16)}</button>
        <output for="s-${key}">${val}</output>
        <button data-act="adjust:${key}:1" aria-label="Increase ${title.replace(/<[^>]*>/g, '')}" ${val === max ? 'disabled' : ''}>${icon('plus', 16)}</button>
      </div>
    </div>
    <input type="range" id="s-${key}" data-key="${key}" value="${val}" min="${min}" max="${max}" style="--pct:${((val - min) / (max - min)) * 100}%">
    <div class="ends"><span>${min}</span><span>${max}</span></div>
  </div>`
}
const pair = (name, x, i, y, j) =>
  `<div class="pair"><span>${name}</span>${[
    [x, i],
    [y, j],
  ]
    .map(
      ([key, v]) =>
        `<div class="stepper"><button data-act="adjust:${key}:-1" aria-label="Decrease ${key}" ${v <= -4 ? 'disabled' : ''}>${icon('minus', 15)}</button><output>${v}</output><button data-act="adjust:${key}:1" aria-label="Increase ${key}" ${v >= 4 ? 'disabled' : ''}>${icon('plus', 15)}</button></div>`,
    )
    .join('')}</div>`
const heading = (name, detail = '') =>
  `<div class="scene-note"><strong>${name}</strong>${detail ? `<small>${detail}</small>` : ''}</div>`
const status = (pass) => (pass ? 'Yes' : 'No')
const count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's')
const set = (items) => `<span class="set">${setText(items)}</span>`
const modLabel = 'Modulus <i>n</i>'
const sizeLabel = 'Group size <i>n</i>'

function cyclic({ n, k, start, t, view }) {
  const groups = stepCycles(n, k),
    g = groups.findIndex((c) => c.includes(start)),
    period = groups[g].length
  const curr = (start + t * k) % n
  const trace = range(Math.min(period + 1, 6)).map((i) => (start + i * k) % n)
  const trail = trace.map((i, j) => `<span class="${t % period === j ? 'now' : ''}">${i}</span>`)
  if (period === 6) trail.push(start)
  if (period > 6) trail.push(t % period > 5 ? `<span class="now">${curr}</span>` : '…', start)
  const sub = divisors(n)
    .reverse()
    .map((d) => {
      const v = d % n,
        members = stepCycles(n, v)[0]
      return `<button class="sub-row ${members.length === period ? 'on' : ''}" data-act="set:k:${v}"><strong>⟨${v}⟩</strong><span>${members.join(', ')}</span><small>Order ${members.length}</small></button>`
    })
    .join('')
  const total = count(groups.length, 'cycle')
  return {
    badge: zed(n),
    description: `Start at any number and keep adding the same step, wrapping around at ${n}.`,
    body: [
      () => clock(n, k, groups, start, t),
      () =>
        grid(n, n, (x, y) => (x + y) % n, {
          operation: '+',
          selected: k,
          act: 'addrow',
          mark: (i, j) => i === k && j === curr,
        }),
      () =>
        `<div class="sub-list">${heading('Subgroups of ' + zed(n), 'Choose a subgroup to use its smallest positive step, or 0 for {0}.')}${sub}</div>`,
    ][view](),
    foot:
      view === 0
        ? ''
        : view === 1
          ? `Select a row to change the step. <b>${k} + ${curr} ≡ ${(curr + k) % n} &nbsp;(mod ${n})</b>`
          : `There is exactly one subgroup for each divisor of ${n}.`,
    playback: view === 0 ? { period, trail: path(trail), color: hue(g) } : null,
    params: slider(sizeLabel, 'n', n, 2, 24) + slider('Step size <i>k</i>', 'k', k, 0, n - 1),
    facts: [
      ['Cycle length', period],
      ['Distinct cycles', groups.length],
    ],
    insight:
      k === 0
        ? `Adding zero leaves every number in place. Each point is a cycle of its own.`
        : groups.length === 1
          ? `A step of <b>${k}</b> reaches every number before returning to ${start}. We call ${k} a <b>generator</b> of ${zed(n)}.`
          : `A step of <b>${k}</b> splits the group into <b>${total}</b> of length <b>${period}</b>. Starting at ${start}, you can only reach ${set(groups[g])}.`,
    why: `A loop closes when the steps add up to a multiple of ${n}. The greatest common divisor, gcd(${n}, ${k}) = ${groups.length}, counts the loops. Each loop has ${n} ÷ ${groups.length} = ${period} points. The loop through 0 is a subgroup. The others are its translates, called cosets.`,
    try:
      groups.length === 1
        ? ['Split the loop', { n: 12, k: 3 }]
        : ['Make one big loop', { n, k: gcd(n, 5) === 1 && n > 5 ? 5 : n - 1 }],
  }
}
function dihedral({ n, word, view }) {
  const [r, s] = motion(n, word)
  const seq = word
    ? word
        .split('')
        .map((x) => x.toUpperCase())
        .join(' · ')
    : 'Identity'
  const reversed = motion(n, [...word].reverse().join(''))
  const same = reversed[0] === r && reversed[1] === s
  return {
    badge: 'D<sub>' + n + '</sub>',
    description: 'Rotate or flip a regular polygon. Does the order of your moves matter?',
    body: view
      ? mapping(n, n, (i) => mod(r + s * i, n), {
          names: range(n).map(symbol),
          top: 'Vertex',
          bottom: 'New position',
        })
      : polygon(n, r, s),
    foot: actions(
      pill('Rotate ' + (360 / n).toFixed(n === 7 ? 1 : 0) + '°', 'motion:r', 'primary', 'reset'),
      pill('Flip', 'motion:f', '', 'symmetry'),
      pill('Undo', 'undo', '', 'back'),
    ),
    params:
      slider('Sides <i>n</i>', 'n', n, 3, 8) +
      `<div class="word"><span>Moves, in time order</span><strong>${seq}</strong></div>` +
      actions(pill('Reverse order', 'reverse', '', 'permutation')),
    facts: [
      ['Symmetries', 2 * n],
      ['Vertex A', symbol(r)],
    ],
    insight: !word
      ? `A regular ${n}-gon has <b>${n} rotations</b> and <b>${n} reflections</b>. The dashed line is the fixed mirror. Try a rotation followed by a flip.`
      : `Your moves give a${s < 0 ? ' reflection' : r ? ' rotation' : 'n identity motion'}. Reversing their order ${same ? 'gives the same result' : 'puts vertex A at <b>' + symbol(reversed[0]) + '</b> instead of <b>' + symbol(r) + '</b>'}.`,
    why: `Label positions from 0 clockwise. Rotation adds 1. A flip sends position x to −x. Flip after rotation sends x to −x − 1, while rotation after flip gives −x + 1. This is what it means for the group to be noncommutative.`,
    try: ['Rotate, then flip', { n, word: 'rf' }],
  }
}
function permutations({ p, sel, view }) {
  const n = p.length,
    parts = cycles(n, (i) => p[i]),
    order = permutationOrder(p)
  const names = range(n).map(symbol)
  return {
    badge: 'S<sub>' + n + '</sub>',
    description:
      'Choose two inputs to swap their destinations. See how a permutation breaks into cycles.',
    body: view
      ? `<div class="sub-list">${heading('Disjoint cycles', 'Each row follows one input until it returns.')}${parts.map((part, i) => `<div class="perm-line" style="--tone:${hue(i)}">${path([...part, part[0]].map(symbol))}</div>`).join('')}</div>`
      : mapping(n, n, (i) => p[i], {
          names,
          selected: sel >= 0 ? sel : undefined,
          action: 'select',
          top: sel < 0 ? 'Choose two inputs' : 'Swap ' + names[sel] + ' with…',
          bottom: 'After one permutation',
        }),
    foot: actions(
      pill('Apply twice', 'square', '', 'module'),
      pill('Invert', 'invert', '', 'permutation'),
      pill('Identity', 'identity'),
    ),
    params:
      slider('Elements', 'size', n, 3, 8) +
      `<div class="word"><span>Cycle notation</span><strong>${parts.map((c) => '(' + c.map(symbol).join(' ') + ')').join(' ')}</strong></div>`,
    facts: [
      ['Cycles', parts.length],
      ['Order', order],
    ],
    insight: `You need <b>${count(order, 'application')}</b> of this permutation for every input to return home. The cycle lengths are ${parts.map((c) => c.length).join(', ')}.`,
    why: 'Each cycle is a separate clock. The first time they all reset is the least common multiple of their lengths. Applying the permutation twice replaces it by its square. Inverting runs every cycle backwards.',
    try: ['Swap just two letters', { p: [1, 0, 2, 3, 4], sel: -1 }],
  }
}
function ring({ n, k, view }) {
  const f = (x) => (x * k) % n,
    im = image(n, f),
    zero = kernel(n, f),
    inv = range(n).find((i) => f(i) === 1)
  return {
    badge: zed(n),
    description: 'Multiply every element by the same number. Can you undo the multiplication?',
    body: view
      ? grid(n, n, (i, j) => (i * j) % n, { selected: k, act: 'set:k' })
      : mapping(n, n, f, { top: 'Multiply by ' + k, bottom: 'Remainder modulo ' + n, action: 'set:k' }),
    foot: view
      ? 'Choose any row to change the multiplier.'
      : `${im.length === n ? 'Every output has exactly one input.' : count(n - im.length, 'output') + ' unreachable.'}`,
    params: slider(modLabel, 'n', n, 2, 12) + slider('Multiplier <i>a</i>', 'k', k, 0, n - 1),
    facts: [
      ['Outputs', im.length],
      ['Inverse', inv ?? 'None'],
    ],
    insight:
      inv !== undefined
        ? `<b>${k} × ${inv} ≡ 1</b> modulo ${n}. Multiplying by ${inv} undoes this shuffle. We call ${k} a unit.`
        : k
          ? `Both 0 and ${zero[1]} land on 0, since <b>${k} × ${zero[1]} ≡ 0</b> modulo ${n}. A collision like this makes division ambiguous.`
          : 'Multiplying by zero erases all information about the input.',
    why: `A multiplier is invertible exactly when its greatest common divisor with ${n} is 1. Here the units are ${set(units(n))}. ${units(n).length === n - 1 ? 'Every nonzero element is a unit because ' + n + ' is prime. This ring is a field.' : 'This modulus is composite, so some nonzero elements have no inverse.'}`,
    try:
      inv !== undefined
        ? ['Create a collision', { n: 6, k: 2 }]
        : ['Switch to a prime modulus', { n: 7, k: 3 }],
  }
}
function field({ q, k, view }) {
  const names = ['0', '1', 'a', 'b'],
    prod = (x, y) => fourProduct(x, y, q),
    f = (i) => prod(k, i)
  const kind = ['Dual numbers', 'Dual numbers', 'Product ring', 'Field'][q],
    inv = range(4).find((i) => f(i) === 1)
  const witness = [
    ['a', 'a'],
    ['b', 'b'],
    ['a', 'b'],
  ][q]
  return {
    badge: q === 3 ? '𝔽₄' : '𝔽₂²',
    description:
      'Keep the same four elements and the same addition. Change just one multiplication rule.',
    body:
      view === 0
        ? mapping(4, 4, f, { names, action: 'set:k', top: 'Multiply by ' + names[k], bottom: 'Product' })
        : grid(4, 4, view === 1 ? prod : (i, j) => i ^ j, {
            names,
            act: 'set:k',
            operation: view === 1 ? '×' : '+',
            selected: k,
          }),
    foot: `<span class="formula">b = 1 + a &nbsp; · &nbsp; 1 + 1 = a + a = 0</span>`,
    params:
      choice('Value of a²', 'q', q, names) + choice(view === 2 ? 'Add' : 'Multiply by', 'k', k, names),
    facts: [
      ['Structure', kind],
      [
        'Units',
        range(4)
          .filter((x) => range(4).some((y) => prod(x, y) === 1))
          .map((i) => names[i])
          .join(', '),
      ],
    ],
    insight:
      q === 3
        ? `Every nonzero element has an inverse. For example, <b>a × b = 1</b>. That makes this a field with four elements.`
        : `<b>${witness.join(' × ')} = 0</b> even though neither factor is zero. The same addition now belongs to a ring with zero divisors.`,
    why: `Write every element as a sum of 1 and a, with coefficients 0 or 1. Distributivity gives a × b = a + a². This single choice fixes every product. ${q < 2 ? 'Swapping a and b turns the a² = 0 rule into the a² = 1 rule. The two rings are isomorphic.' : q === 2 ? 'Here a and b behave like (1,0) and (0,1) with coordinatewise multiplication.' : 'Here a satisfies a² + a + 1 = 0. Neither 0 nor 1 solves that equation, so adjoining a extends the two-element field.'} ${view === 2 ? 'Addition is unchanged.' : inv !== undefined ? 'The inverse of ' + names[k] + ' is ' + names[inv] + '.' : 'The current multiplier has no inverse.'}`,
    try: q === 3 ? ['Introduce a zero divisor', { q: 2, k: 2 }] : ['Build the field', { q: 3, k: 2 }],
  }
}
function vectors(s, linear = false) {
  const { a, b, c, d, view } = s,
    det = determinant(a, b, c, d),
    dim = det ? 2 : a || b || c || d ? 1 : 0
  const addition = !linear && view === 1
  return {
    badge: 'ℝ²',
    description: linear
      ? 'Drag the images of the two basis vectors to reshape the entire grid.'
      : 'Drag the vector tips. Can their combinations reach every point in the plane?',
    body: plane({ ...s, linear, addition }),
    foot: addition
      ? `<b>u + v = (${a + c}, ${b + d})</b>`
      : `<span class="legend first">${linear ? 'e₁′' : 'u'} = (${a}, ${b})</span><span class="legend mint">${linear ? 'e₂′' : 'v'} = (${c}, ${d})</span>`,
    params:
      `<div class="pairs">${pair(linear ? 'e₁′' : 'u', 'a', a, 'b', b)}${pair(linear ? 'e₂′' : 'v', 'c', c, 'd', d)}</div>` +
      (linear
        ? actions(pill('Rotate 90°', 'rotate'), pill('Shear', 'shear'))
        : actions(pill('Swap vectors', 'swap'), pill('Align vectors', 'align'))),
    facts: [
      [linear ? 'Rank' : 'Dimension', dim],
      [linear ? 'Determinant' : 'Area', linear ? det : Math.abs(det)],
    ],
    insight:
      dim === 2
        ? linear
          ? `The unit square becomes a parallelogram with <b>${Math.abs(det)} times</b> its original area. Orientation is ${det < 0 ? 'reversed' : 'preserved'}.`
          : addition
            ? `Move by u, then by v. The orange point is the opposite corner of the parallelogram. Reversing the order lands at the same sum.`
            : 'The vectors point in independent directions. With real coefficients, their combinations fill the <b>whole plane</b>. The dots show only integer combinations.'
        : dim === 1
          ? 'The parallelogram has collapsed. Every combination lands on the <b>same line</b>. One direction is lost.'
          : 'Both vectors are zero. Only the origin is reachable.',
    why: `The signed area is ${a} × (${d}) − (${b}) × ${c} = ${det}. This determinant vanishes exactly when the vectors are dependent. ${linear ? 'A zero determinant prevents the inverse map from existing.' : 'Every vector in the plane has a unique expression as a combination of u and v precisely when this area is nonzero.'}`,
    try: det
      ? ['Collapse to a line', { a: 1, b: 1, c: 2, d: 2 }]
      : ['Restore the standard basis', { a: 1, b: 0, c: 0, d: 1 }],
  }
}
function modules({ n, k, view }) {
  const size = degree(n, k),
    multiples = range(n).map((i) => (i * k) % n)
  return {
    badge: zed(n),
    description:
      'Use integers as scalars. See how a nonzero element can vanish after repeated addition.',
    body: view
      ? grid(n, n, (i, j) => (i * j) % n, { operation: '·', act: 'set:k', selected: k })
      : clock(n, k, stepCycles(n, k), 0, 0, true, 'Choose element'),
    foot: `<span>${size} · ${k} = 0 &nbsp; in &nbsp; ${zed(n)}</span>`,
    params: slider('Module size <i>n</i>', 'n', n, 2, 12) + slider('Element <i>v</i>', 'k', k, 0, n - 1),
    facts: [
      ['Multiples', size],
      ['First zero', size + ' · v'],
    ],
    insight: `The integers act by repeated addition. The multiples of ${k} form the submodule <b>${set(multiples.slice(0, size))}</b>. ${k ? 'The nonzero scalar ' + size + ' sends this nonzero element to zero.' : 'Zero generates only the zero submodule.'}`,
    why: 'A module lets scalars come from a ring. In a vector space every nonzero scalar has an inverse, so it cannot send a nonzero vector to zero. Over the integers this can happen. The phenomenon is called torsion.',
    try: ['Generate a proper submodule', { n: 12, k: 4 }],
  }
}
function hom({ n, m, k }) {
  const f = (i) => (i * k) % m,
    valid = isHom(n, m, k),
    ker = kernel(n, f),
    im = image(n, f)
  return {
    badge: zed(n) + ' → ' + zed(m),
    description: 'Choose where 1 goes. Does the resulting map preserve addition across the wraparound?',
    body: mapping(n, m, f, { top: 'Input mod ' + n, bottom: 'Output mod ' + m }),
    foot: `<span class="formula">f(x) = ${k}x &nbsp; mod ${m}</span>`,
    params:
      slider('Source size', 'n', n, 2, 12) +
      slider('Target size', 'm', m, 2, 12) +
      slider('Value of <i>f(1)</i>', 'k', k, 0, m - 1),
    facts: [
      ['Homomorphism', status(valid)],
      ['Image size', im.length],
    ],
    insight: valid
      ? `The map respects addition. Its kernel, the inputs landing on zero, is <b>${set(ker)}</b>. Each reached output has exactly ${count(ker.length, 'input')}.`
      : `In the source, ${n - 1} + 1 = 0. But <b>f(${n - 1}) + f(1) = ${(n * k) % m}</b> in the target. The map fails to preserve addition.`,
    why: `Adding 1 exactly ${n} times brings the source back to zero. Its image must also return to zero, so ${n} × f(1) must be divisible by ${m}. This single condition guarantees that every wraparound works.`,
    try: valid
      ? ['Break the wraparound', { n: 5, m: 3, k: 1 }]
      : ['Preserve addition', { n: 8, m: 4, k: 1 }],
  }
}
function quotient({ n, idx, view }) {
  const ds = divisors(n),
    m = ds[idx],
    members = stepCycles(n, m % n)
  const buckets = () =>
    `<div class="coset-list">${members.map((xs, i) => `<div style="--tone:${hue(i)}"><span>${xs.join(', ')}</span> <span>↦</span><strong>${i}</strong></div>`).join('')}</div>`
  return {
    badge: zed(n) + ' / H',
    description: 'Group points into cosets, then treat each coset as a single point.',
    body: view
      ? n > 12
        ? buckets()
        : mapping(n, m, (i) => i % m, { top: 'Elements mod ' + n, bottom: 'Cosets mod ' + m })
      : clock(n, m % n, members, 0, 0, false, 'Show cosets including'),
    foot: `<span>H = ${set(members[0])}</span>`,
    params:
      slider(sizeLabel, 'n', n, 2, 24) +
      choice(
        'Size of subgroup H',
        'idx',
        idx,
        ds.map((d) => n / d),
      ),
    facts: [
      ['Cosets', m],
      ['Quotient', zed(m)],
    ],
    insight: `The subgroup H contains ${count(n / m, 'point')}. Each translate has the same size, leaving <b>${count(m, 'coset')}</b> after the collapse.`,
    why: `Two inputs have the same remainder modulo ${m} exactly when their difference belongs to H. Adding representatives and then taking the remainder gives the same result as adding their remainders. This makes the quotient operation well defined.`,
    try: view ? ['Show the cosets', { view: 0 }] : ['Collapse each coset', { view: 1 }],
  }
}
function builder({ n, entries }) {
  const { identity, comm, assoc, missing, name, op } = classify(n, entries)
  let detail =
    'Every triple passes associativity, every element has a two-sided inverse, and the identity is ' +
    identity +
    '.'
  if (assoc) {
    const [x, y, z] = assoc
    detail = `<b>(${x} ∗ ${y}) ∗ ${z} = ${op(op(x, y), z)}</b>, while <b>${x} ∗ (${y} ∗ ${z}) = ${op(x, op(y, z))}</b>. The parentheses change the result.`
  } else if (identity === undefined)
    detail =
      'No element leaves every input unchanged on both sides. Look for a row and column that copy the headers.'
  else if (missing !== undefined)
    detail = `The identity is ${identity}, but ${missing} has no two-sided inverse. Look for a partner that gives ${identity} in both orders.`
  return {
    badge: name,
    description: 'Click a table entry to cycle its value. Test which rules survive your edits.',
    body: grid(n, n, (x, y) => op(x, y), {
      operation: '∗',
      editable: true,
      mark: (i, j) =>
        assoc && ((i === assoc[0] && j === assoc[1]) || (i === assoc[1] && j === assoc[2])),
    }),
    foot: actions(
      pill('Addition', 'preset:add'),
      pill('Multiplication', 'preset:mul'),
      pill('Maximum', 'preset:max'),
    ),
    params: slider('Elements', 'n', n, 2, 6),
    facts: [
      ['Associative', status(!assoc)],
      ['Identity', identity ?? 'None'],
      ['Commutative', status(!comm)],
      ['Inverses', identity === undefined ? '—' : status(missing === undefined)],
    ],
    insight: detail,
    why: `The checker exhausts all ${n ** 3} triples for associativity and all ${n ** 2} ordered pairs for commutativity. ${comm ? 'Swapping ' + comm.join(' and ') + ' changes the result. ' : ''}An associative operation gives a semigroup. With an identity it gives a monoid. Two-sided inverses then make it a group.`,
    try: ['Build a different group', { n: 4, entries: range(16).map((x) => (x >> 2) ^ x % 4) }],
  }
}
export const addTable = (n) => range(n * n).map((i) => (Math.floor(i / n) + (i % n)) % n)
const lab = (name, category, icon, defaults, views, show) => ({
  name,
  category,
  icon,
  defaults: { ...defaults, view: 0 },
  views,
  show,
})
const groups = 'Groups',
  rings = 'Rings & fields',
  linear = 'Linear algebra',
  maps = 'Connections'
export const labs = {
  cyclic: lab(
    'Cyclic groups',
    groups,
    'cycle',
    { n: 12, k: 3, start: 0, t: 0 },
    [plot, ['table', 'Table'], ['atlas', 'Subgroups']],
    cyclic,
  ),
  dihedral: lab(
    'Dihedral groups',
    groups,
    'symmetry',
    { n: 5, word: '' },
    [['symmetry', 'Polygon'], map],
    dihedral,
  ),
  permutations: lab(
    'Permutations',
    groups,
    'permutation',
    { p: [1, 2, 0, 4, 3], sel: -1 },
    [map, ['cycle', 'Cycles']],
    permutations,
  ),
  rings: lab('Modular rings', rings, 'ring', { n: 6, k: 2 }, [map, table], ring),
  fields: lab(
    'Finite fields',
    rings,
    'field',
    { q: 3, k: 2 },
    [map, ['table', 'Products'], ['plus', 'Sums']],
    field,
  ),
  vectors: lab(
    'Vector spaces',
    linear,
    'vectors',
    { a: 3, b: 1, c: -1, d: 3 },
    [
      ['vectors', 'Span'],
      ['plus', 'Addition'],
    ],
    vectors,
  ),
  linear: lab(
    'Linear maps',
    linear,
    'linear',
    { a: 2, b: 1, c: 1, d: 2 },
    [['linear', 'Transformation']],
    (s) => vectors(s, true),
  ),
  modules: lab('Modules', linear, 'module', { n: 8, k: 2 }, [['cycle', 'Multiples'], table], modules),
  hom: lab('Homomorphisms', maps, 'hom', { n: 8, m: 4, k: 1 }, [map], hom),
  quotient: lab(
    'Quotient groups',
    maps,
    'quotient',
    { n: 12, idx: 2 },
    [
      ['cycle', 'Cosets'],
      ['hom', 'Quotient map'],
    ],
    quotient,
  ),
  builder: lab(
    'Table builder',
    'Tools',
    'table',
    { n: 4, entries: addTable(4) },
    [['table', 'Operation table']],
    builder,
  ),
  ...Object.fromEntries(
    catalog.map((entry) => [entry.id, entry.initial ? infiniteLab(entry) : exampleLab(entry)]),
  ),
}
