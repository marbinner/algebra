import { range, mod, gcd } from './math.js'
export const colors = [
  '#255dde',
  '#008879',
  '#da602a',
  '#805bbf',
  '#b44874',
  '#759430',
  '#a25cbc',
  '#357589',
]
export const hue = (i) => colors[mod(i, colors.length)]
export const symbol = (i) => String.fromCharCode(65 + i)
export const setText = (xs) => '{' + xs.join(', ') + '}'
export const zed = (n) => 'ℤ<sub>' + n + '</sub>'
const attrs = (act, label) =>
  act ? `role="button" tabindex="0" aria-label="${label}" data-act="${act}"` : ''
export const svg = (label, body, width = 540, height = 460, left = 0) =>
  `<svg class="drawing" viewBox="${left} 0 ${width} ${height}" role="group" aria-label="${label}">${body}</svg>`
const line = (a, b, stroke, width = 2, extra = '') =>
  `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`
export const text = (x, y, label, size = 17, color = '#1c2839', other = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}" dy=".35em" ${other}>${label}</text>`
const circle = (p, r, fill, rest = '') =>
  `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}" ${rest}/>`
const polar = (i, n, r = 183) => [
  270 + r * Math.sin((2 * Math.PI * i) / n),
  230 - r * Math.cos((2 * Math.PI * i) / n),
]
const chevron = (x, y, degrees, color, s = 1) =>
  `<path transform="translate(${x} ${y}) rotate(${degrees}) scale(${s})" d="M-6.5 -4.5 5 0 -6.5 4.5 -4.5 0Z" stroke="${color}" fill="${color}" stroke-width="1.3" stroke-linejoin="round"/>`
const at = (p, q, t) => p.map((v, i) => v * (1 - t) + q[i] * t)
const angle = (p, q) => (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI
function node(p, r, color, id, active, action, label, bright = true) {
  return `<g class="dot" ${attrs(action, label)}>
  ${active ? circle(p, r + 4, 'white', `stroke="${color}" stroke-width="1.5"`) : ''}
  ${circle(p, r, active ? color : bright ? 'color-mix(in srgb,' + color + ' 6%,white)' : 'white', `stroke="${color}" stroke-width="1.8"`)}
  ${text(...p, id, Math.min(18, r * 0.88), active ? '#fff' : bright ? 'color-mix(in srgb,' + color + ' 78%,black)' : '#838a96', 'font-weight="540"')}</g>`
}

export function clock(n, k, groups, start, t, focusOnly = false, action = 'Start at') {
  const r = Math.min(20, 394 / n)
  const current = (start + t * k) % n,
    activeGroup = groups.findIndex((c) => c.includes(start))
  let bg = circle([270, 230], 183, 'none', 'stroke="#c7d0dc" stroke-dasharray="3 5" stroke-width="1.2"')
  let edges = '',
    nodes = ''
  for (const [j, g] of groups.entries()) {
    const color = hue(j)
    if (g.length > 2 && groups.length > 1)
      bg += `<polygon points="${g.map((i) => polar(i, n)).join(' ')}" fill="${color}" fill-opacity=".014"/>`
    for (const i of g) {
      const p = polar(i, n),
        q = polar(i + k, n),
        mid = at(p, q, 0.5)
      const a = angle(p, q)
      const dim = focusOnly && j !== activeGroup
      let edge
      if (g.length === 1) {
        edge = `<g transform="translate(${p}) rotate(${(360 * i) / n})"><path d="M-11 16 C-50 82 50 82 11 16" fill="none" stroke="${color}" stroke-width="2.1"/>${chevron(11, 58, -30, color, 0.75)}</g>`
      } else if (g.length === 2) {
        edge = `<g transform="translate(${mid}) rotate(${a})"><path d="M-183 0Q0 -95 183 0" fill="none" stroke="${color}" stroke-width="2.1"/>${chevron(0, -47.5, 0, color)}</g>`
      } else {
        edge =
          line(p, q, color, 2.1) +
          chevron(...mid, a, color, n > 16 && (k === 1 || k === n - 1) ? 0.65 : 1)
      }
      edges += `<g opacity="${dim ? 0.09 : 1}">${edge}</g>`
      nodes += `<g opacity="${dim ? 0.42 : 1}">${node(p, r, color, i, i === current, 'start:' + i, action + ' ' + i)}</g>`
    }
  }
  const space = 183 * Math.abs(Math.cos((Math.PI * k) / n))
  const label =
    space > 68 && k !== 0
      ? `${circle([270, 230], 43, '#ffffff', 'opacity=".72"')}
    ${text(270, 218, '+' + k, 31, '#172238', 'class="number" font-weight="500"')}
    ${text(270, 249, 'mod ' + n, 15, '#596879', 'class="number"')}`
      : ''
  return svg('Addition by ' + k + ' modulo ' + n, bg + edges + label + '<g class="travel"></g>' + nodes)
}

// Return the actual path between two nodes, including self loops and pairs.
export function animateStep(el, { n, k, start, t }, direction, speed) {
  const i = mod(start + (t - direction) * k, n),
    p = polar(i, n),
    q = polar(i + direction * k, n)
  const two = k * 2 === n,
    mid = at(p, q, 0.5)
  const path =
    k === 0
      ? 'M-11 16 C-50 82 50 82 11 16'
      : two
        ? 'M-183 0Q0 ' + -95 * direction + ' 183 0'
        : 'M' + p + 'L' + q
  const tr =
    k === 0
      ? 'translate(' + p + ') rotate(' + (360 * i) / n + ')'
      : two
        ? 'translate(' + mid + ') rotate(' + angle(p, q) + ')'
        : ''
  el.innerHTML = `<g transform="${tr}"><circle r="7.5" fill="${hue(start % gcd(n, k))}" stroke="white" stroke-width="2.5"><animateMotion dur="${0.58 / speed}s" path="${path}" fill="freeze"/></circle></g>`
  el.querySelector('animateMotion').beginElement()
}

export function polygon(n, rotation, sign) {
  const p = (i) => polar(i, n, 164)
  const shape = range(n)
    .map((i) => p(i))
    .join(' ')
  let s = `<g class="moving"><polygon points="${shape}" fill="#eff5ff" stroke="#346bde" stroke-width="2.1"/>`,
    labels = ''
  for (const i of range(n)) {
    const pos = mod(rotation + sign * i, n)
    s += line([270, 230], p(pos), '#a0bbf8', 1.6)
    labels += text(...polar(i, n, 211), symbol(i), 16, '#717386')
  }
  s += line([270, 230], p(rotation), hue(0), 4)
  for (const i of range(n)) s += node(p(rotation + sign * i), 24, hue(i), symbol(i))
  return svg(
    'Polygon with vertex A at position ' +
      symbol(rotation) +
      (sign === 1 ? ', clockwise order' : ', reflected order'),
    s + '</g>' + line([270, 80], [270, 386], '#64748b', 1.6, 'stroke-dasharray="6 6"') + labels,
  )
}

export function mapping(n, m, f, opts = {}) {
  const { names, selected, action, top = 'Input', bottom = 'Output', colorByInput = false } = opts
  const max = Math.max(n, m),
    radius = Math.min(24, 220 / max)
  const pos = (i, count) => 270 + (i - (count - 1) / 2) * Math.min(92, 494 / count)
  let s =
    text(270, 54, top, 18, '#435064', 'font-weight="550"') +
    text(270, 406, bottom, 18, '#435064', 'font-weight="550"')
  for (const i of range(n)) {
    const x = pos(i, n),
      y = pos(f(i), m),
      color = hue(colorByInput ? i : f(i))
    const active = selected === undefined || selected === i
    s += `<g opacity="${active ? 1 : 0.35}"><path d="M${x} 120C${x} 222 ${y} 238 ${y} 340" stroke="${color}" fill="none" stroke-width="${active ? 2.3 : 1.8}"/>${chevron(y, 330 - radius, 90, color)}</g>`
  }
  for (const i of range(n))
    s += node(
      [pos(i, n), 120],
      radius,
      hue(colorByInput ? i : f(i)),
      names?.[i] ?? i,
      i === selected,
      action ? action + ':' + i : '',
      'Select ' + (names?.[i] ?? i),
    )
  for (const j of range(m)) {
    const hit = range(n).some((i) => f(i) === j)
    s += node(
      [pos(j, m), 340],
      radius,
      hit ? hue(j) : '#a8a8bf',
      names?.[j] ?? j,
      false,
      null,
      null,
      hit,
    )
  }
  return svg(
    'Mapping. ' +
      range(n)
        .map((i) => (names?.[i] ?? i) + ' goes to ' + (names?.[f(i)] ?? f(i)))
        .join(', '),
    s,
  )
}
export function grid(
  rows,
  cols,
  fn,
  { names, operation = '×', selected, act, editable, mark, compact = false } = {},
) {
  const name = (i) => names?.[i] ?? i
  return `<div class="grid-scroll"><div class="op-grid ${compact ? 'compact' : ''}" style="--cols:${cols + 1};--cell:${Math.min(64, Math.floor(425 / (rows + 1)))}px">
  <b>${operation}</b>${range(cols)
    .map((x) => `<b>${name(x)}</b>`)
    .join('')}
  ${range(rows)
    .map((i) => {
      const row = selected === i ? 'row-selected' : ''
      const label = act
        ? `<button class="row-selector ${row}" data-act="${act}:${i}" aria-label="Select row ${name(i)}">${name(i)}</button>`
        : `<b>${name(i)}</b>`
      return (
        label +
        range(cols)
          .map((j) => {
            const v = fn(i, j)
            const tag = act || editable ? 'button' : 'span'
            const action = editable ? 'edit:' + (i * cols + j) : act + ':' + i
            const aria = `${name(i)} ${operation} ${name(j)} equals ${name(v)}`
            return `<${tag} class="value ${row} ${mark?.(i, j) ? 'marked' : ''}" style="--cell-color:${hue(v)}" ${tag === 'button' ? `data-act="${action}" aria-label="${aria}"` : ''}>${name(v)}</${tag}>`
          })
          .join('')
      )
    })
    .join('')}</div></div>`
}

export function plane({ a, b, c, d, linear = false, addition = false }) {
  const u = [a, b],
    v = [c, d]
  const l = linear ? 26 : addition ? 25 : 40,
    pos = ([x, y]) => [270 + x * l, 230 - y * l]
  const arrow = (to, color, id, label) => {
    const p = [270, 230],
      q = pos(to),
      ang = angle(p, q),
      θ = (ang * Math.PI) / 180
    return `<g data-drag="${id}" class="handle">${line(p, q, color, 4)}
      ${to.some((x) => x !== 0) ? chevron(q[0] - 9 * Math.cos(θ), q[1] - 9 * Math.sin(θ), ang, color, 1.25) : ''}
      ${circle(q, 14, 'transparent')}
      ${circle(q, 5, 'white', `stroke="${color}" stroke-width="2.1"`)}
      ${text(q[0] + (to[0] > 0 ? 14 : -14), q[1] + (to[1] < 0 ? 13 : -13), label, 22, color, 'font-weight="650" font-style="italic"')}</g>`
  }
  const sum = (i, j) => [i * a + j * c, i * b + j * d]
  let bg = '',
    fg = ''
  for (let i = -14; i <= 14; i++) {
    const tint = i ? '#e2e4ee' : '#9396a8'
    bg +=
      line(pos([i, -14]), pos([i, 14]), tint, i ? 1 : 1.7) +
      line(pos([-14, i]), pos([14, i]), tint, i ? 1 : 1.7)
    if (i && Math.abs(i) <= 5)
      fg +=
        text(...at(pos([i, 0]), pos([i, -1]), 0.45), i, 13, '#76788e') +
        text(...at(pos([0, i]), pos([-1, i]), 0.47), i, 13, '#76788e')
    if (linear && a * d !== b * c) {
      bg += line(pos(sum(i, -32)), pos(sum(i, 32)), hue(0), 1.3, 'opacity=".28"')
      bg += line(pos(sum(-32, i)), pos(sum(32, i)), hue(1), 1.3, 'opacity=".28"')
    }
  }
  if (!linear && !addition) {
    // Integer combinations, a sample of the real span.
    const seen = new Set()
    for (let i = -48; i <= 48; i++)
      for (let j = -48; j <= 48; j++) {
        const t = sum(i, j)
        if (Math.abs(t[0]) <= 6 && Math.abs(t[1]) <= 5 && !seen.has(t.join())) {
          bg += circle(pos(t), 3.5, '#84a8e1')
          seen.add(t.join())
        }
      }
  }
  const points = [[0, 0], u, sum(1, 1), v].map(pos)
  bg += `<polygon points="${points.join(' ')}" fill="#386bdb" fill-opacity=".105" stroke="#799dd8" stroke-width="2" stroke-dasharray="6 5"/>`
  if (addition) fg += line([270, 230], points[2], hue(2), 3) + circle(points[2], 6, hue(2))
  else if (a * d === b * c && (a || b || c || d)) {
    const w = a || b ? u : v
    fg += line(pos(w.map((x) => -10 * x)), pos(w.map((x) => 10 * x)), hue(0), 3, 'opacity=".4"')
  }
  const body =
    bg + fg + arrow(u, hue(0), 'a', linear ? 'e₁′' : 'u') + arrow(v, hue(1), 'c', linear ? 'e₂′' : 'v')
  return svg('Coordinate plane with vectors ' + u.join(', ') + ' and ' + v.join(', '), body)
}
