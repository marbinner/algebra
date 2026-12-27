// All icons use the same 24-unit drawing grid.
const shapes = {
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  return: '<path d="M20 5v7a3 3 0 0 1-3 3H4m6-6-6 6 6 6"/>',
  left: '<path d="M19 12H4m6 6-6-6 6-6"/>',
  lab: '<path d="M9 3h6m-5 0v6L4 19a1.4 1.4 0 0 0 1.3 2h13.4a1.4 1.4 0 0 0 1.3-2L14 9V3M7 14q2-1.5 5 0t5 0"/>',
  atlas:
    '<path d="M10 6 5 16m9-10 5 10m-11 2h8"/><circle cx="12" cy="5" r="2.8"/><circle cx="5" cy="18" r="2.8"/><circle cx="19" cy="18" r="2.8"/>',
  challenge: '<path d="m3 21 3-18m0 1c6-4 8 5 15 1l-1.5 10c-7 4-9-5-15-1"/>',
  bookmark: '<path d="M6 4.5Q6 3 8 3h8q2 0 2 1.5V21l-6-4-6 4Z"/>',
  share:
    '<path d="m8 10 8-4M8 14l8 4"/><circle cx="5.5" cy="12" r="2.8"/><circle cx="18" cy="5" r="2.8"/><circle cx="18" cy="19" r="2.8"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 1 1 4 2.2c-1.3.7-1.5 1.2-1.5 2.3M12 17h.01"/>',
  cycle:
    '<circle cx="12" cy="4" r="2.2"/><circle cx="5" cy="16" r="2.2"/><circle cx="19" cy="16" r="2.2"/><path d="M4 14a8 8 0 0 1 6-9.6M14 4.4a8 8 0 0 1 6 9.6m-2 4a8.1 8.1 0 0 1-12 0"/>',
  symmetry: '<path d="M12 2 22 9 18 21H6L2 9Z"/><path d="M12 2V22" stroke-dasharray="2 3"/>',
  permutation:
    '<path d="M3 6h2c5 0 8 12 14 12h2m-4-4 4 4-4 4M3 18h2q2 0 5-4m4-5q3-3 5-3h2m-4-4 4 4-4 4"/>',
  ring: '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-32 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(32 12 12)"/>',
  field: '<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5m-9 5L3 7m9 5v10M7.5 4.5l9 5v10"/>',
  vectors: '<path d="M4 3v17h17M4 20 19 5m-6 0h6v6M4 12h2m6 6v2"/>',
  linear: '<path d="m3 19 5-14h13l-5 14ZM5.5 12h13M14.5 5l-5 14"/>',
  module: '<path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  hom: '<circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 6c5 0 5 6 10 6M7 18c5 0 5-6 10-6"/>',
  quotient: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M9 3v18m6-18v18M3 12h18"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 3v18m6-12v12M3 15h18"/>',
  graph:
    '<path d="m5 17 4-11 10 5-3 8Z M9 6l7 13"/><g fill="currentColor"><circle cx="5" cy="17" r="2"/><circle cx="9" cy="6" r="2"/><circle cx="19" cy="11" r="2"/><circle cx="16" cy="19" r="2"/></g>',
  book: '<path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15"/>',
  reset: '<path d="M3 5v6h6M3.5 10a8.5 8.5 0 1 1 2 8"/>',
  sliders:
    '<path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
  idea: '<path d="M9 17h6c0-3 4-4 4-9a7 7 0 0 0-14 0c0 5 4 6 4 9Zm1 4h4"/>',
  expand: '<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  play: '<path fill="currentColor" d="M6 4.6Q6 3 7.5 3.9l12 7.2q1.5.9 0 1.8l-12 7.2Q6 21 6 19.4Z"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  step: '<path d="M5 5l10 7-10 7Zm14 0v14"/>',
  back: '<path d="M19 5 9 12l10 7ZM5 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  x: '<path d="m6 6 12 12M6 18 18 6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5q0-2-2-2H5Q3 3 3 5v9q0 2 2 2"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7"/>',
  map: '<path d="M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Zm0 0V3m6 3v15"/>',
  orbit: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  observe: '<path d="M2 12q4-7 10-7t10 7q-4 7-10 7T2 12Z"/><circle cx="12" cy="12" r="3"/>',
  library: '<path d="M4 4v16m5-16v16M14 4l5 16"/>',
  search: '<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
}
export function icon(key, size = 19) {
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${shapes[key] || ''}</svg>`
}
