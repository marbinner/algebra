import { gcd, range } from './math.js'
import { icon } from './icons.js'
import { text, svg, hue } from './draw.js'

// Finite windows into infinite objects. Integer coordinates are also used
// to store half-steps so URL serialization never depends on rounding.
const records = [
  [
    'integer-steps',
    'Infinite cyclic group',
    'ℤ',
    'cyclic',
    'Choose a step on an unbounded number line. No wraparound occurs.',
    'Every nonzero integer has infinite additive order. Its multiples form a subgroup. A smallest-positive-element argument using division with remainder shows every nonzero subgroup of ℤ has this form.',
    [3, 0, 2, 0],
  ],
  [
    'integers',
    'Integer ring',
    'ℤ',
    'units',
    'Compare a shift of the integers with multiplication by an integer.',
    'The multiples of a nonzero integer form an infinite set. Multiplication by 2 is injective, yet misses every odd number. A finite injective self-map would be surjective. This is why a proof for finite domains does not apply to ℤ.',
    [2, 0, 3, 0],
  ],
  [
    'rationals',
    'Rational numbers',
    'ℚ',
    'field',
    'Vary the numerators and denominators. The result is always reduced to lowest terms.',
    'Two fractions a/b and c/d agree precisely when ad = bc. Cross multiplication explains why changing representatives leaves sums and products unchanged. A nonzero fraction a/b has inverse b/a.',
    [2, 3, 3, 4],
  ],
  [
    'reals',
    'Real numbers',
    'ℝ',
    'field',
    'Use half-step samples to see how a negative real reverses the number line.',
    'Scaling by any positive real preserves order. Scaling by a negative real reverses it. Every nonzero scaling has a reciprocal scaling that restores all points. The real field also has a completeness property absent in ℚ.',
    [-3, 0, 5, 0],
  ],
  [
    'complex',
    'Complex numbers',
    'ℂ',
    'extension',
    'Multiply by i to rotate a quarter turn. The controls sample half-integer coordinates.',
    'Write z = a+bi and w = c+di. Expanding and replacing i² by −1 gives (ac−bd)+(ad+bc)i. For nonzero factors the lengths multiply and the angles add. Conjugating a+bi changes b to −b.',
    [0, 2, 4, 2],
  ],
  [
    'gaussian-integers',
    'Gaussian integers',
    'ℤ[i]',
    'factorization',
    'Points with integer coordinates form a subring of ℂ. Find a nontrivial factorization of 2.',
    'The norm N(a+bi) = a²+b² multiplies under products. A unit therefore has norm 1, leaving just 1, −1, i and −i. The usual integer prime 2 factors as (1+i)(1−i) here.',
    [1, 1, 1, -1],
  ],
  [
    'real-dual',
    'Real dual numbers',
    'ℝ[ε]/(ε²)',
    'algebras',
    'Use a real coordinate and a tangent coordinate. Here ε² vanishes.',
    'Expanding (a+bε)(c+dε) gives ac+(ad+bc)ε. The coefficient of ε follows the product rule. For a polynomial p, the identity p(x+ε) = p(x)+p′(x)ε follows by expanding each power and using ε² = 0.',
    [3, 1, 3, 1],
  ],
  [
    'polynomial',
    'Integer polynomials',
    'ℤ[X]',
    'polynomials',
    'Combine two polynomials of degree at most one. The product may leave that input window.',
    'The graph samples real evaluations of the polynomials, while their coefficients are integers. Multiplying two nonzero polynomials over a domain adds their degrees because the product of the leading coefficients cannot vanish.',
    [-1, 1, 1, 1],
  ],
]
export const infinite = records.map(([id, title, symbol, lesson, description, why, initial]) => ({
  id,
  title,
  symbol,
  lesson,
  description,
  why,
  initial,
  family: 'Infinite structures',
  icon: 'linear',
}))
const number = (v) => String(v).replace('-', '−')
function polynomial(terms, letter) {
  let result = ''
  for (let i = terms.length - 1; i >= 0; i--) {
    const a = terms[i]
    if (!a) continue
    const sign = result ? (a < 0 ? ' − ' : ' + ') : a < 0 ? '−' : ''
    const coeff = i > 0 && Math.abs(a) === 1 ? '' : Math.abs(a)
    result += sign + coeff + (i ? letter : '') + (i === 2 ? '²' : '')
  }
  return result || '0'
}
function pairName(a, b, label) {
  return a && b
    ? number(a) + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + label
    : polynomial([a, b], label)
}
const fraction = (a, b) => {
  const g = gcd(Math.abs(a), b)
  return b === g ? number(a / g) : number(a / g) + '/' + b / g
}
const line = (x, y, u, v, c, w = 1, attr = '') =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" ${attr}/>`
const point = (x, y, c, r = 5) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="1.4"/>`
function numberLine(values, labels, id, action) {
  const r = Math.max(2, Math.ceil(Math.max(...values.map(Math.abs))))
  const project = (v) => 270 + (v * 207) / r
  let body = ''
  for (const [i, v] of values.entries()) {
    const y = 108 + i * 126
    body += text(
      270,
      y - 43,
      ['Left input', 'Right input', 'Result'][i] + '    ' + labels[i],
      17,
      hue(i),
      'font-weight="550"',
    )
    body += line(35, y, 505, y, '#a7b3c0', 1.5)
    const every = Math.max(1, Math.ceil(r / 5))
    for (let j = -r; j <= r; j++) {
      const x = project(j)
      if (j % every === 0) {
        body += line(x, y - 5, x, y + 6, '#657484') + text(x, y + 22, number(j), 13, '#667281')
      }
      if (i === 2 && id === 'integer-steps' && (!values[0] ? j === 0 : j % values[0] === 0))
        body += point(x, y, hue(2), 4)
    }
    body += line(project(0), y, project(v), y, hue(i), 3) + point(project(v), y, hue(i), 7)
  }
  return svg(action, body)
}
function axes(tickX, tickY) {
  let body = ''
  for (let i = -5; i <= 5; i++) {
    const x = 270 + i * 42
    body += line(x, 30, x, 430, i ? '#e8ebef' : '#9cabb9', i ? 1 : 1.5)
    if (i && i % 2 === 0) body += text(x, 249, number(i * tickX), 13, '#667281')
  }
  for (let i = -4; i <= 4; i++) {
    const y = 230 - i * 42
    body += line(42, y, 498, y, i ? '#e8ebef' : '#9cabb9', i ? 1 : 1.5)
    if (i && i % 2 === 0) body += text(247, y, number(i * tickY), 13, '#667281')
  }
  return body
}
function curves(values, labels, action) {
  const [a, b, c, d, u, v, w] = values
  const f = [(x) => a + b * x, (x) => c + d * x, (x) => u + v * x + w * x * x]
  const tick = Math.max(
    1,
    Math.ceil(Math.max(...f.flatMap((fn) => [-2, 0, 2].map((x) => Math.abs(fn(x))))) / 4),
  )
  let body = axes(1, tick)
  f.forEach((fn, i) => {
    const points = range(201).map((t) => [60 + t * 2.1, 230 - (42 * fn(t / 20 - 5)) / tick])
    body += `<polyline points="${points.join(' ')}" fill="none" stroke="${hue(i)}" stroke-width="${i === 2 ? 3 : 2}" stroke-dasharray="${i === 2 ? 'none' : '6 3'}"/>`
  })
  return svg(action, '<g class="plot-area">' + body + '</g>')
}
function lattice(points, action, gauss) {
  const tick = Math.max(1, Math.ceil(Math.max(...points.flat().map(Math.abs)) / 4))
  let body = axes(tick, tick)
  if (gauss && tick <= 3)
    for (let i = -4 * tick; i <= 4 * tick; i++)
      for (let j = -4 * tick; j <= 4 * tick; j++)
        body += point(270 + (i * 42) / tick, 230 - (j * 42) / tick, '#b1bfcd', 2.3)
  points.forEach(([a, b], i) => {
    const x = 270 + (a * 42) / tick,
      y = 230 - (b * 42) / tick
    body += line(270, 230, x, y, hue(i), i === 2 ? 3 : 2.2) + point(x, y, hue(i), 9 - i * 2)
  })
  return svg(action, body)
}
function step(id, value, denom = false, half = false) {
  return `<span class="stepper"><button data-act="adjust:${id}:-1" aria-label="Decrease ${id}" ${value <= (denom ? 1 : -6) ? 'disabled' : ''}>${icon('minus', 14)}</button><output>${number(half ? value / 2 : value)}</output><button data-act="adjust:${id}:1" aria-label="Increase ${id}" ${value >= 6 ? 'disabled' : ''}>${icon('plus', 14)}</button></span>`
}
export function infiniteLab(e) {
  const {
    id,
    initial: [a, b, c, d],
  } = e
  const group = id === 'integer-steps',
    poly = id === 'polynomial',
    rational = id === 'rationals',
    half = ['reals', 'complex'].includes(id)
  const single = group || id === 'integers' || id === 'reals'
  const dual = id === 'real-dual'
  const letter = dual ? 'ε' : poly ? 'X' : 'i'
  return {
    name: e.title,
    category: e.family,
    icon: e.icon,
    example: e,
    defaults: { a, b, c, d, op: 0, view: 0 },
    views: [['linear', poly ? 'Graph' : single || rational ? 'Number line' : 'Coordinates']],
    show(s) {
      const [a, b, c, d] = [s.a, s.b, s.c, s.d].map((x) => (half ? x / 2 : x))
      const plus = s.op === 1
      const u = plus ? a + c : a * c - (poly || dual ? 0 : b * d),
        v = plus ? b + d : a * d + b * c,
        w = plus ? 0 : b * d
      let labels, draw
      if (rational) {
        const top = plus ? a * d + b * c : a * c
        labels = [fraction(a, b), fraction(c, d), fraction(top, b * d)]
        draw = (eq) => numberLine([a / b, c / d, top / (b * d)], labels, id, eq)
      } else if (single) {
        const values = [a, c, plus ? a + c : a * c]
        labels = values.map(number)
        draw = (eq) => numberLine(values, labels, id, eq)
      } else if (poly) {
        labels = [
          [a, b],
          [c, d],
          [u, v, w],
        ].map((t) => polynomial(t, letter))
        draw = (eq) => curves([a, b, c, d, u, v, w], labels, eq)
      } else {
        const points = [
          [a, b],
          [c, d],
          [u, v],
        ]
        labels = points.map(([x, y]) => pairName(x, y, letter))
        draw = (eq) => lattice(points, eq, id === 'gaussian-integers')
      }
      const equation =
        '(' + labels[0] + ') ' + (plus ? '+' : group ? '·' : '×') + ' (' + labels[1] + ') = ' + labels[2]
      const controls = (title, i, j) =>
        `<div class="number-param"><label>${title}</label><div>${step(i, s[i], false, half)}${single ? '' : (rational ? '/' : '+') + step(j, s[j], rational, half) + (rational ? '' : letter)}</div></div>`
      const fact = group
        ? ['Index', a ? Math.abs(a) : '∞']
        : poly
          ? ['Result degree', w ? 2 : v ? 1 : u ? 0 : 'Undefined']
          : ['Size', 'Infinite']
      const notices = {
        'integer-steps':
          a === 0
            ? 'Every multiple of zero is zero.'
            : `The orange dots are multiples of ${a}. They continue forever in both directions. Only steps 1 and −1 generate every integer.`,
        integers:
          'The only multiplicative units here are 1 and −1. Compare with the same calculation in the rational numbers.',
        rationals:
          'Many fractions name the same point. Double a numerator and its denominator to see that the result stays put.',
        reals: plus
          ? 'Adding a fixed number translates the line and preserves order.'
          : a === 0
            ? 'Every input collapses to zero.'
            : a < 0
              ? 'Multiplication by a negative number reverses order.'
              : 'Multiplication by a positive number preserves order.',
        complex: plus
          ? 'The sum is the far corner of the parallelogram with the two inputs as sides.'
          : 'The horizontal and vertical coordinates are the real and imaginary parts. Multiplication by i rotates a point 90° counterclockwise.',
        'gaussian-integers':
          'The result always lands on a lattice point. Each input has integer real and imaginary parts.',
        'real-dual': plus
          ? 'The real and tangent coordinates add independently.'
          : 'The orange point combines a value with its rate of change. Square a + ε and the tangent coordinate becomes 2a.',
        polynomial:
          'The solid curve is the result. At every horizontal position, combine the heights of the two dashed lines. A product has a zero wherever either factor has a zero.',
      }
      return {
        badge: e.symbol,
        description: e.description,
        body: draw(equation),
        foot: `<strong class="equation">${equation}</strong>`,
        params:
          (!group
            ? `<div class="choices operation">${['Multiply', 'Add'].map((name, i) => `<button data-act="set:op:${i}" aria-pressed="${s.op === i}">${name}</button>`).join('')}</div>`
            : '') +
          controls(group ? 'Step' : 'Left input', 'a', 'b') +
          controls(group ? 'Repetitions' : 'Right input', 'c', 'd') +
          `<div class="plot-key">${labels.map((label, i) => `<span style="--tone:${hue(i)}">${label}</span>`).join('')}</div>`,
        facts: [
          [
            'Structure',
            group ? 'Group' : ['complex', 'reals', 'rationals'].includes(id) ? 'Field' : 'Ring',
          ],
          fact,
        ],
        insight: notices[id],
        why: e.why,
        try: group
          ? ['Reverse the step', { a: a ? -a : -1 }]
          : [plus ? 'Compare multiplication' : 'Compare addition', { op: plus ? 0 : 1 }],
      }
    },
  }
}
