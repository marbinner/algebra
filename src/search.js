// Fold typographical variants so "F9" finds 𝔽₉ and "Bezout" finds Bézout.
// Preserve a literal symbol as a search term when it has no word characters.
const normalize = (text) => text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
const compact = (text) => normalize(text).replace(/[^\p{L}\p{N}]/gu, '')
export function matcher(query) {
  const words = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => compact(word) || word)
  return (...fields) => {
    const text = fields.join(' ')
    const value = compact(text)
    return words.every((word) => value.includes(word) || text.includes(word))
  }
}
export function buildIndex(labs, lessons, glossary) {
  const entries = [
    ...Object.entries(labs).map(([key, lab]) => ({
      title: lab.name,
      kind: lab.example ? 'Example' : 'Playground',
      icon: lab.icon,
      action: 'lab:' + key,
      symbol: lab.example?.symbol,
      text: [lab.category, lab.example?.description, lab.example?.why],
    })),
    ...lessons.map((l) => ({
      title: l.title,
      kind: 'Lesson',
      icon: 'book',
      action: 'lesson:' + l.id,
      text: [l.unit, l.idea, l.example, l.proof],
    })),
    ...glossary.map(([title, definition], idx) => ({
      title,
      kind: 'Glossary',
      icon: 'library',
      action: 'glossary:' + idx,
      text: [definition],
    })),
  ]
  return entries.map((e) => ({
    ...e,
    heading: compact(e.title),
    notation: compact(e.symbol || ''),
    body: compact(e.text.join(' ')),
  }))
}
export function search(index, query) {
  const q = compact(query)
  if (!query.trim())
    return ['lesson:sets', 'lab:cyclic', 'lab:quaternion', 'lab:fields', 'lesson:isomorphism']
      .map((action) => index.find((e) => e.action === action))
      .filter(Boolean)
  const matches = matcher(query)
  function score(e) {
    if (q && (q === e.heading || q === e.notation)) return 0
    if (matches(e.title, e.symbol)) return e.heading.startsWith(q) ? 1 : 2
    if (q && e.body.includes(q)) return 3
    if (matches(e.title, e.symbol, ...e.text)) return 4
    return Infinity
  }
  return index
    .map((entry) => ({ entry, rank: score(entry) }))
    .filter((r) => Number.isFinite(r.rank))
    .sort((a, b) => a.rank - b.rank || a.entry.title.length - b.entry.title.length)
    .map((r) => r.entry)
}
