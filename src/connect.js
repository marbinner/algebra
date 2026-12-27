import { divisors, gcd, motion, mod, range, fourProduct, isHom } from './math.js'
import { normalize, encode } from './state.js'
import { labs } from './labs.js'
import { icon } from './icons.js'

// Carry the mathematical data, not only the destination, across laboratories.
function connection(key, s) {
  const { n, k, m, idx } = s
  switch (key) {
    case 'cyclic':
      return [
        'quotient',
        { n, idx: divisors(n).indexOf(gcd(n, k)), view: 1 },
        'Treat each loop as one point. The loop through 0 becomes the identity.',
      ]
    case 'quotient':
      return [
        'cyclic',
        { n, k: divisors(n)[idx] % n },
        'Trace one coset at a time by adding the same step.',
      ]
    case 'modules':
      return ['cyclic', { n, k }, 'Follow the multiples of your element as a loop through 0.']
    case 'rings':
      return [
        'hom',
        { n, m: n, k },
        'Multiplication by ' + k + ' also preserves addition. See which inputs it sends to zero.',
      ]
    case 'fields':
      return [
        'builder',
        { n: 4, entries: range(16).map((i) => fourProduct(i >> 2, i % 4, s.q)) },
        'Test the multiplication law by itself. Here a is labeled 2 and b is labeled 3.',
      ]
    case 'linear':
      return ['vectors', s, 'Use the transformed basis vectors as a spanning set.']
    case 'vectors':
      return [
        'linear',
        { ...s, view: 0 },
        'See how your two vectors reshape the entire coordinate grid.',
      ]
    case 'dihedral': {
      const [r, sign] = motion(n, s.word)
      return [
        'permutations',
        { p: range(n).map((i) => mod(r + sign * i, n)) },
        'Follow the same vertex motion as a permutation of the labels.',
      ]
    }
    case 'hom': {
      if (isHom(n, m, k)) {
        const size = m / gcd(m, k)
        return [
          'quotient',
          { n, idx: divisors(n).indexOf(size), view: 1 },
          'Collapse inputs with equal outputs. Each resulting point stands for one element of the image.',
        ]
      }
      return [
        'rings',
        { n: m, k },
        'Try the same multiplier on the target ring, where it always respects addition.',
      ]
    }
    case 'builder':
      return [
        'rings',
        { n, k: 1, view: 1 },
        'Compare your table with multiplication on the same elements.',
      ]
    case 'permutations':
      return [
        'dihedral',
        { n: s.p.length },
        'Which permutations can you make using only rotations and flips of a polygon with this many vertices?',
      ]
  }
}
export function related(key, s) {
  const [id, state, explanation] = connection(key, s)
  return `<a class="related" href="${encode(id, normalize(id, state))}"><span>${icon('hom', 20)}${labs[id].name}</span><span>${explanation}</span></a>`
}
