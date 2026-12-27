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

// Paired investigations isolate one difference or reveal an isomorphism.
// Each destination opens on the operation being compared.
const comparisons = {
  c4: ['klein', 'Can any of its four elements generate the entire group?'],
  klein: ['c4?x=1&y=0', 'Repeat a step of 1 here. How many steps return you to zero?'],
  quaternion: [
    'd4',
    'Count elements that square to the identity. Could these two groups be isomorphic?',
  ],
  d4: ['quaternion', 'Compare how many elements undo themselves.'],
  s3: ['gl2', 'See the same six permutations represented by matrices acting on three nonzero vectors.'],
  gl2: ['s3', 'Label the nonzero binary vectors 1, 2 and 3. Each invertible matrix permutes them.'],
  units8: ['klein', 'Match 3 to a and 5 to b. Which element corresponds to 7?'],
  c6: [
    'plane23?op=1&x=3&y=0',
    'Start at zero and keep adding (1,1). Compare the period with a six-point clock.',
  ],
  z4: ['f4', 'Compare four-element arithmetic. What happens to nonzero squares?'],
  f4: ['z4', 'Can a nonzero element square to zero here?'],
  z6: ['product', 'Replace each residue with its remainders modulo 2 and 3. Where does 2 × 3 go?'],
  product: ['z6', 'Find the residues corresponding to (1,0) and (0,1). Compare their product.'],
  boolean: ['f2?op=1&x=1&y=1', 'Compare what adding two copies of 1 means in a field.'],
  f2: ['boolean', 'What changes if adding means logical OR?'],
  f8: ['truncated', 'Same eight coefficient lists, new rule for a³. Compare a × a².'],
  truncated: ['f8', 'Compare the effect of replacing a³ = 0 by a³ = a + 1.'],
  'group-algebra': ['truncated', 'What happens when a³ changes from 1 to 0?'],
  f9: ['gaussian', 'Recognize these same nine elements as Gaussian residues.'],
  gaussian: ['f9', 'See why the nine residues also form a field.'],
  dual: ['boolean-ring', 'The addition tables agree after relabeling. Compare the squares.'],
  'boolean-ring': ['dual', 'Keep addition fixed and look for a nonzero element with square zero.'],
  diamond: ['powerset?view=2', 'Does meet distribute over join for subsets?'],
  powerset: ['diamond?view=2', 'Check the same distributive law on subspaces of a plane.'],
  plane22: ['diamond', 'See the three one-dimensional subspaces ordered by inclusion.'],
  plane44: ['plane22', 'Compare the action of a nonzero scalar over a field.'],
  plane24: ['plane44', 'How many choices of coordinates does a basis give?'],
  loop: ['quasigroup', 'Compare two Latin squares. Which one has an identity?'],
  quasigroup: ['loop', 'What happens when you add an identity but still lack associativity?'],
  integers: ['rationals', 'Can you undo multiplication by 2 by staying in this number system?'],
  rationals: ['integers', 'What happens to division by 2 if you restrict to integers?'],
  complex: ['real-dual', 'Compare i² = −1 with ε² = 0. How does the product change?'],
  'real-dual': ['complex', 'Keep two coordinates and change the square of the second direction.'],
  'gaussian-integers': ['complex', 'Try two coordinates that are halfway between lattice points.'],
}
export function exampleConnection(id, familyIndex) {
  const [target, question] = comparisons[id] || []
  const display = target ? labs[target.split('?')[0]].name : labs[id].category
  const url = target || 'examples?' + (familyIndex + 1)
  return `<a class="related compare" href="#${url}"><span>${icon(target ? 'hom' : 'library', 18)}${display}</span><span>${question || 'Explore other examples in this family'}</span></a>`
}
