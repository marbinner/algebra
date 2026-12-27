import { range, mod, gcd, lcm, fourProduct } from './math.js'
import { infinite } from './infinite.js'

// Elements have short display names and stable integer indices. A scalar
// action may have a different left set. All other operations are internal.
const op = (name, sign, fn, left) => ({ name, sign, fn, left })
const sum = (fn) => op('Add', '+', fn)
const product = (fn) => op('Multiply', '×', fn)
const xor = (a, b) => a ^ b
const digits = (n) => range(n).map(String)
const pairs = (m, n, fn) => range(m * n).map((i) => fn(i % m, Math.floor(i / m)))
const coordinates = (m, n) => pairs(m, n, (a, b) => '(' + a + ',' + b + ')')
const pairSum = (m, n) => (x, y) =>
  (((x % m) + (y % m)) % m) + m * ((Math.floor(x / m) + Math.floor(y / m)) % n)
const pairMul = (m, n) => (x, y) =>
  (((x % m) * (y % m)) % m) + m * ((Math.floor(x / m) * Math.floor(y / m)) % n)
const addN = (n) => (a, b) => (a + b) % n
const mulN = (n) => (a, b) => (a * b) % n
export const catalog = []
function add(id, title, symbol, names, ops, xy, description, why, more = {}) {
  catalog.push({ id, title, symbol, names, ops, xy, description, why, ...section, ...more })
}
let section = { family: 'Groups', icon: 'cycle', lesson: 'group' }
function group(id, title, symbol, names, fn, xy, desc, why, more) {
  add(id, title, symbol, names, [op('Compose', '·', fn)], xy, desc, why, more)
}
group(
  'trivial',
  'Trivial group',
  '{e}',
  ['e'],
  () => 0,
  [0, 0],
  'What is the smallest group possible?',
  'The one element must be the identity. It is also its own inverse. Every group contains this group as the subgroup consisting of its identity alone.',
)
for (const n of [4, 6, 8, 12])
  add(
    'c' + n,
    'Cyclic group of order ' + n,
    'C' +
      String(n)
        .split('')
        .map((i) => '₀₁₂₃₄₅₆₇₈₉'[i])
        .join(''),
    digits(n),
    [sum(addN(n))],
    [2, 1],
    {
      4: 'Compare a single step with a half turn. Which one visits every point?',
      6: 'Look for two different steps of order three. Do they reach the same points?',
      8: 'Try each odd step. How many generate the entire group?',
      12: 'Compare steps of size 3 and 4. How does the step size affect the period?',
    }[n],
    'A step of 1 generates the entire group. A step of 2 stays in the same parity class. The order of a step is the clock size divided by its greatest common divisor with the step.',
    { lesson: 'cyclic' },
  )
group(
  'klein',
  'Klein four-group',
  'V₄',
  ['e', 'a', 'b', 'c'],
  xor,
  [1, 2],
  'Two independent switches give four states. Toggle either one twice to undo it.',
  'Represent a and b by toggling different switches and c by toggling both. Each nonidentity element has order two. No relabeling can turn this into C₄ because C₄ has an element of order four.',
  { lesson: 'isomorphism' },
)
group(
  's3',
  'Symmetric group on three letters',
  'S₃',
  ['e', '(12)', '(23)', '(13)', '(123)', '(132)'],
  (x, y) => {
    const p = ['123', '213', '132', '321', '231', '312']
    return p.indexOf([...p[y]].map((i) => p[x][+i - 1]).join(''))
  },
  [1, 2],
  'Compose two permutations, applying the right one first. Swap them to test commutativity.',
  'In cycle notation (123) sends 1 to 2, 2 to 3 and 3 to 1. The adjacent swaps (12) and (23) compose to (123). In reverse they give (132). These six permutations also describe the symmetries of a triangle.',
  { lesson: 'permutations' },
)
for (const [m, id, shape] of [
  [4, 'd4', 'square'],
  [5, 'd5', 'pentagon'],
  [6, 'd6', 'hexagon'],
]) {
  group(
    id,
    'Symmetries of a ' + shape,
    'D' + ['', '', '', '', '₄', '₅', '₆'][m],
    range(m * 2).map((i) => ['', 'r', 'r²', 'r³', 'r⁴', 'r⁵'][i % m] + (i >= m ? 's' : '') || 'e'),
    (x, y) => mod((x % m) + (x < m ? 1 : -1) * (y % m), m) + m * ((x >= m) ^ (y >= m)),
    [m, 1],
    'Compare a rotation r with a reflection s. Compositions act from right to left.',
    'Reflecting changes the direction of the rotation. The rule sr = r⁻¹s reduces every word to a rotation, possibly preceded in time by one reflection. There are ' +
      2 * m +
      ' distinct motions.',
    { lesson: 'actions' },
  )
}
group(
  'quaternion',
  'Quaternion group',
  'Q₈',
  ['1', 'i', 'j', 'k', '−1', '−i', '−j', '−k'],
  (x, y) => {
    const a = x % 4,
      b = y % 4
    const negative = a && b && (a === b || (a % 3) + 1 !== b)
    return x ^ y ^ (negative ? 4 : 0)
  },
  [1, 2],
  'Compare ij with ji and check what happens when you square i.',
  'The rules i² = j² = k² = −1 and ij = k, jk = i, ki = j determine every product. Reversing two different imaginary units changes the sign. Unlike the symmetries of a square, this group has only one element of order two.',
  { lesson: 'isomorphism' },
)
group(
  'units8',
  'Units modulo eight',
  'U(8)',
  ['1', '3', '5', '7'],
  (x, y) => ((((2 * x + 1) * (2 * y + 1)) % 8) - 1) / 2,
  [1, 2],
  'Keep only the residues that have a multiplicative inverse modulo 8.',
  'An odd square is 1 modulo 8. Each of 3, 5 and 7 therefore undoes itself. Match these three elements to a, b and c in the Klein group to get an isomorphism.',
  { lesson: 'units' },
)
const matName = (i) => i.toString(2).padStart(4, '0')
function matMul(a, b) {
  const bit = (m, i) => (m >> (3 - i)) & 1
  return range(4).reduce((c, i) => {
    const r = i & 2,
      s = i % 2
    return c * 2 + ((bit(a, r) * bit(b, s)) ^ (bit(a, r + 1) * bit(b, s + 2)))
  }, 0)
}
const invertible = range(16).filter((i) => range(16).some((j) => matMul(i, j) === 9))
group(
  'gl2',
  'Invertible binary matrices',
  'GL₂(𝔽₂)',
  invertible.map(matName),
  (x, y) => invertible.indexOf(matMul(invertible[x], invertible[y])),
  [0, 1],
  'Read four bits as two rows. The identity matrix is 1001.',
  'Choose any of the three nonzero first columns, then either remaining nonzero column. This gives six invertible maps. They permute the three nonzero vectors faithfully, identifying the group with S₃.',
  { lesson: 'basis' },
)

section = { family: 'Rings', icon: 'ring', lesson: 'ring' }
function ring(id, title, symbol, names, mul, plus, xy, desc, why, more) {
  add(id, title, symbol, names, [product(mul), sum(plus)], xy, desc, why, more)
}
for (const [n, k, m] of [
  [4, 2, 2],
  [6, 2, 3],
  [8, 2, 4],
  [9, 3, 3],
  [12, 3, 4],
]) {
  ring(
    'z' + n,
    'Integers modulo ' + n,
    'ℤ/' + n + 'ℤ',
    digits(n),
    mulN(n),
    addN(n),
    [k, m],
    'Find nonzero factors that multiply to zero. Compare the addition and multiplication tables.',
    'Here ' +
      k +
      ' × ' +
      m +
      ' = ' +
      n +
      ', which is zero modulo ' +
      n +
      '. The multiplier ' +
      k +
      ' sends both 0 and ' +
      m +
      ' to zero, so it cannot be canceled. A residue is invertible exactly when it is coprime to ' +
      n +
      '.',
    { lesson: 'units' },
  )
}
ring(
  'product',
  'Product of two fields',
  '𝔽₂ × 𝔽₃',
  coordinates(2, 3),
  pairMul(2, 3),
  pairSum(2, 3),
  [1, 2],
  'Do arithmetic in the two coordinates independently.',
  'The map sending a residue modulo 6 to its remainders modulo 2 and 3 preserves both operations and is bijective. The factors (1,0) and (0,1) are independent projections with product zero.',
  { lesson: 'crt' },
)
ring(
  'dual',
  'Dual numbers',
  '𝔽₂[ε]/(ε²)',
  ['0', '1', 'ε', '1+ε'],
  (x, y) => fourProduct(x, y, 0),
  xor,
  [2, 2],
  'Introduce a nonzero element ε whose square vanishes.',
  'Expanding (a + bε)(c + dε) leaves ac + (ad + bc)ε. The quadratic term vanishes. The same rule over the real numbers keeps the constant and first derivative terms of a polynomial.',
  { lesson: 'quotient-ring' },
)
ring(
  'boolean-ring',
  'Boolean ring',
  '𝔽₂ × 𝔽₂',
  ['∅', 'A', 'B', 'AB'],
  (x, y) => x & y,
  xor,
  [1, 2],
  'Read AB as the whole two-point set. Multiply by intersection, add by symmetric difference.',
  'Intersecting a set with itself returns that set. Adding a set to itself cancels every member. Compare with the dual numbers, which have the same addition but a different square law.',
  { lesson: 'lattice' },
)
ring(
  'gaussian',
  'Gaussian residues modulo three',
  'ℤ[i]/(3)',
  ['0', '1', '2', 'i', '1+i', '2+i', '2i', '1+2i', '2+2i'],
  (x, y) =>
    mod((x % 3) * (y % 3) - Math.floor(x / 3) * Math.floor(y / 3), 3) +
    3 * mod((x % 3) * Math.floor(y / 3) + (y % 3) * Math.floor(x / 3), 3),
  pairSum(3, 3),
  [3, 3],
  'Adjoin a square root of −1 to arithmetic modulo three.',
  'The squares modulo three are 0 and 1. Since −1 is 2, the polynomial X² + 1 has no root and is irreducible in degree two. This quotient ring is a field with nine elements.',
  { lesson: 'extension' },
)
ring(
  'matrices',
  'Binary matrix ring',
  'M₂(𝔽₂)',
  range(16).map(matName),
  matMul,
  xor,
  [4, 2],
  'Read 0100 as rows 01 and 00. Swap the factors and watch the diagonal move.',
  'These two off-diagonal matrices send one basis vector to the other and kill the remaining one. Multiplying them in opposite orders gives the two different coordinate projections. Matrix addition is bitwise modulo 2.',
  { lesson: 'ring' },
)
const triangle = [0, 1, 4, 5, 8, 9, 12, 13]
ring(
  'triangular',
  'Upper triangular matrices',
  'T₂(𝔽₂)',
  triangle.map(matName),
  (a, b) => triangle.indexOf(matMul(triangle[a], triangle[b])),
  xor,
  [2, 2],
  'The lower-left entry stays zero under both operations. Read bits in row order.',
  'Upper triangular maps preserve the line spanned by the first basis vector. The strictly upper triangular matrices form an ideal. Any two of them multiply to zero.',
  { lesson: 'ideals' },
)

section = { family: 'Fields', icon: 'field', lesson: 'field' }
for (const [n, g] of [
  [2, 1],
  [3, 2],
  [5, 2],
  [7, 3],
  [11, 2],
]) {
  ring(
    'f' + n,
    'Prime field of order ' + n,
    '𝔽' + ['', '', '₂', '₃', '', '₅', '', '₇', '', '', '', '₁₁'][n],
    digits(n),
    mulN(n),
    addN(n),
    [g, 1],
    'Try dividing by a nonzero number by finding its inverse.',
    'Every nonzero residue is coprime to ' +
      n +
      '. Bézout’s identity gives an inverse for each one. Start at 1 and repeatedly multiply by ' +
      g +
      ' to run through all ' +
      (n - 1) +
      ' nonzero elements.',
  )
}
ring(
  'f4',
  'Four-element field',
  '𝔽₄',
  ['0', '1', 'a', '1+a'],
  (x, y) => fourProduct(x, y, 3),
  xor,
  [2, 2],
  'Let a² = a + 1 and add coefficients modulo 2.',
  'No element of 𝔽₂ solves X² + X + 1 = 0. Adjoin one root a. Then a(a + 1) = a² + a = 1. Compare with integers modulo 4, where 2 × 2 = 0.',
  { lesson: 'extension' },
)
const poly8 = ['0', '1', 'a', 'a+1', 'a²', 'a²+1', 'a²+a', 'a²+a+1']
function binaryPoly(a, b, reduction) {
  let p = 0
  for (let j = 0; j < 3; j++) if (b & (1 << j)) p ^= a << j
  for (let j = 4; j >= 3; j--) if (p & (1 << j)) p ^= reduction << (j - 3)
  return p
}
ring(
  'f8',
  'Eight-element field',
  '𝔽₈',
  poly8,
  (x, y) => binaryPoly(x, y, 11),
  xor,
  [2, 4],
  'Reduce each power a³ to a + 1. Coefficients live in 𝔽₂.',
  'The cubic X³ + X + 1 has no root in 𝔽₂. A reducible cubic would have a linear factor. Every nonzero element besides 1 generates the multiplicative group because its order is the prime 7.',
  { lesson: 'finite-fields' },
)
const gaussian = catalog.find((e) => e.id === 'gaussian')
ring(
  'f9',
  'Quadratic field of order nine',
  '𝔽₉',
  gaussian.names,
  gaussian.ops[0].fn,
  pairSum(3, 3),
  [4, 1],
  'Start at 1 and multiply repeatedly by 1+i. How many steps bring you back?',
  'Here i² = −1 and (1+i)² = 2i. The fourth power is −1, so 1+i has order eight. The additive group has no element of order nine because adding anything three times gives zero.',
  { lesson: 'finite-fields' },
)

section = { family: 'Vector spaces & modules', icon: 'vectors', lesson: 'modules' }
const scalar = (m, n, size) =>
  op('Scale', '·', (a, v) => ((a * (v % m)) % m) + m * ((a * Math.floor(v / m)) % n), digits(size))
for (const [m, n, title, symbol, size, xy, desc, why] of [
  [
    2,
    2,
    'Binary plane',
    '𝔽₂²',
    2,
    [1, 2],
    'There are three lines through zero, even though the plane has only four points.',
    'Each nonzero vector spans a line containing just zero and itself. Choose any two different nonzero vectors and their sums generate the whole plane.',
  ],
  [
    3,
    3,
    'Plane over three scalars',
    '𝔽₃²',
    3,
    [2, 4],
    'Scale a vector by 2 to see its additive inverse.',
    'Every line through zero has three points. The eight nonzero vectors pair up as opposites, so exactly four such lines pass through the origin.',
  ],
  [
    2,
    4,
    'Mixed torsion module',
    'ℤ₂ ⊕ ℤ₄',
    4,
    [2, 3],
    'Multiply both coordinates by the same scalar modulo four.',
    'The first coordinate only sees the parity of the scalar. Doubling kills that coordinate entirely. This ℤ/4ℤ-module has eight elements, so its size is not a power of four and it cannot be free.',
  ],
  [
    4,
    4,
    'Free module over a ring',
    '(ℤ/4ℤ)²',
    4,
    [2, 5],
    'Two basis vectors give unique coordinates, yet doubling can erase a nonzero vector.',
    'The standard basis makes this module free. Multiplying (2,0) by 2 produces zero because the scalar 2 has no inverse. Freeness alone does not give the cancellation law of a vector space.',
  ],
  [
    2,
    3,
    'Chinese remainder module',
    'ℤ₂ ⊕ ℤ₃',
    6,
    [3, 3],
    'A single generator reaches every pair by repeated addition.',
    'The element (1,1) returns to zero after six steps. The least common multiple of the two periods equals the number of pairs. This module over ℤ/6ℤ is free of rank one.',
  ],
]) {
  add(
    'plane' + m + n,
    title,
    symbol,
    coordinates(m, n),
    [scalar(m, n, size), sum(pairSum(m, n))],
    xy,
    desc,
    why,
    { lesson: m === n && size !== 4 ? 'basis' : 'modules' },
  )
}
const bits3 = range(8).map((i) => i.toString(2).padStart(3, '0'))
add(
  'binary-cube',
  'Binary cube',
  '𝔽₂³',
  bits3,
  [sum(xor), op('Scale', '·', (a, x) => a * x, digits(2))],
  [3, 5],
  'Add two binary vectors. Each 1 in the first vector toggles a coordinate in the second.',
  'There are three independent coordinate directions. Every three-bit word has a unique expression as their sum. This is also the additive group of the eight-element field.',
  { lesson: 'basis' },
)
section = { family: 'Algebras', icon: 'module', lesson: 'algebras' }
const scalar2 = op('Scale', '·', (a, x) => a * x, digits(2))
add(
  'truncated',
  'Truncated polynomials',
  '𝔽₂[a]/(a³)',
  poly8,
  [product((x, y) => binaryPoly(x, y, 8)), sum(xor), scalar2],
  [2, 4],
  'Discard every term of degree three or higher.',
  'Multiplication by a moves each coefficient up a degree. The coefficient of a² falls off the end. After three multiplications every polynomial becomes zero. Compare the reduction rule in 𝔽₈.',
)
add(
  'group-algebra',
  'Group algebra of C₃',
  '𝔽₂[C₃]',
  poly8,
  [product((x, y) => binaryPoly(x, y, 9)), sum(xor), scalar2],
  [2, 4],
  'Now impose a³ = 1. Multiplication by a rotates the coefficients.',
  'The basis elements 1, a and a² multiply as the cyclic group of order three. Distributing this rule over sums produces zero divisors, since (1+a)(1+a+a²) = 1+a³ = 0.',
)
add(
  'lie',
  'Heisenberg Lie algebra',
  '𝔥₃(𝔽₂)',
  ['0', 'x', 'y', 'x+y', 'z', 'x+z', 'y+z', 'x+y+z'],
  [
    op('Bracket', ',', (a, b) => (((a & 1) * ((b >> 1) & 1)) ^ ((b & 1) * ((a >> 1) & 1))) * 4),
    sum(xor),
    scalar2,
  ],
  [1, 2],
  'The bracket of x and y is z, and any bracket involving z is zero.',
  'View x, y and z as matrix units E₁₂, E₂₃ and E₁₃. Their bracket is AB − BA. Here the characteristic is two, so reversing a bracket keeps its value, but [v,v] is still zero. All nested brackets vanish, which gives the Jacobi identity.',
  { lesson: 'lie' },
)
add(
  'exterior',
  'Exterior algebra on two generators',
  'Λ(𝔽₂²)',
  range(16).map((i) => (i ? ['1', 'u', 'v', 'w'].filter((_, j) => i & (1 << j)).join('+') : '0')),
  [
    product((a, b) => {
      let z = 0
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) if ((a >> i) & 1 && (b >> j) & 1 && !(i & j)) z ^= 1 << (i | j)
      return z
    }),
    sum(xor),
    scalar2,
  ],
  [2, 4],
  'Here u² = v² = 0 and w = uv. What happens if you multiply w by either generator?',
  'Each basis monomial records which generators occur. A repeated generator gives zero. Swapping two generators normally changes the sign, but minus equals plus over 𝔽₂.',
)
section = { family: 'Operations', icon: 'table', lesson: 'operations' }
const operation = (id, title, symbol, names, f, xy, desc, why) =>
  add(id, title, symbol, names, [op('Combine', '∗', f)], xy, desc, why)
operation(
  'magma',
  'A nonassociative magma',
  'M',
  digits(4),
  (a, b) => (a * a + b) % 4,
  [2, 1],
  'Square the first input, add the second and reduce modulo four.',
  'Every pair has an output, so this is a magma. Both 0 and 2 have square zero. They act identically on the left, ruling out cancellation. Inspect the laws to see where associativity fails.',
)
operation(
  'quasigroup',
  'Subtraction quasigroup',
  'Q₅',
  digits(5),
  (a, b) => mod(a - b, 5),
  [3, 1],
  'Every row and column contains every output once. Does the operation have an identity?',
  'Both a − x = b and y − a = b have unique solutions. Zero works on the right, but 0 − a usually differs from a. A quasigroup guarantees division without guaranteeing an identity.',
)
operation(
  'loop',
  'A nonassociative loop',
  'L₅',
  digits(5),
  (a, b) => Number(['01234', '10342', '23401', '34120', '42013'][a][b]),
  [1, 2],
  'A Latin square can have an identity and still fail associativity.',
  'Every row and every column is a permutation. The first row and column reproduce the labels, so 0 is the identity. The laws view shows a triple where a group law fails.',
)
operation(
  'left-zero',
  'Left-zero semigroup',
  'L₃',
  ['a', 'b', 'c'],
  (a, b) => a,
  [1, 2],
  'Whatever comes second is forgotten.',
  'Both ways of grouping three inputs return the first, so the operation is associative. Every element acts as a right identity. No element acts as a left identity for all inputs.',
)
operation(
  'functions',
  'Transformation monoid',
  'T₂',
  ['00', '01', '10', '11'],
  (a, b) => {
    const val = (x, i) => (x >> (1 - i)) & 1
    return 2 * val(a, val(b, 0)) + val(a, val(b, 1))
  },
  [2, 0],
  'Each two-bit word lists the images of 0 and 1. Apply the right function first.',
  'The function 01 does nothing and 10 swaps the two points. Both are invertible. The two constant functions lose information. Composition is associative even for those irreversible maps.',
)
operation(
  'idempotent',
  'Maximum monoid',
  'max',
  digits(5),
  Math.max,
  [2, 3],
  'Combine two elements by keeping the larger one.',
  'The answer to a chain of comparisons is its maximum, independent of grouping. Zero is the identity. Repeating any input changes nothing, a property called idempotence.',
)
operation(
  'quandle',
  'Reflection quandle',
  'R₅',
  digits(5),
  (a, b) => mod(2 * a - b, 5),
  [1, 3],
  'Reflect b through a on a five-point clock. Repeat the same reflection.',
  'Each reflection fixes its center and is its own inverse. Reflecting both a mirror and a point transports the result of reflection. This is left self-distributivity, a law used in knot colorings.',
)
section = { family: 'Order & logic', icon: 'atlas', lesson: 'lattice' }
const lattice = (id, title, symbol, names, meet, join, levels, xy, desc, why, extra = []) =>
  add(
    id,
    title,
    symbol,
    names,
    [op('Meet', '∧', meet), op('Join', '∨', join), ...extra],
    xy,
    desc,
    why,
    { levels },
  )
lattice(
  'powerset',
  'Boolean lattice',
  '𝒫({a,b,c})',
  ['∅', 'a', 'b', 'ab', 'c', 'ac', 'bc', 'abc'],
  (a, b) => a & b,
  (a, b) => a | b,
  [[0], [1, 2, 4], [3, 5, 6], [7]],
  [3, 6],
  'Read ab as the subset {a,b}. Upward paths add elements.',
  'Meet is intersection and join is union. For any two subsets, climb to their lowest common upper bound or descend to their highest common lower bound. Complement flips membership in all three positions.',
)
const div12 = [1, 2, 3, 4, 6, 12]
lattice(
  'divisors',
  'Divisibility lattice',
  'Div(12)',
  div12.map(String),
  (a, b) => div12.indexOf(gcd(div12[a], div12[b])),
  (a, b) => div12.indexOf(lcm(div12[a], div12[b])),
  [[0], [1, 2], [3, 4], [5]],
  [3, 4],
  'Move up when one integer divides the next. Compare 4 with 6.',
  'The greatest common divisor is the meet. The least common multiple is the join. Replacing each divisor by the subgroup of that order in C₁₂ gives the same diagram.',
)
lattice(
  'diamond',
  'Subspace diamond',
  'M₃',
  ['0', 'A', 'B', 'C', 'V'],
  (a, b) => (a === 4 ? b : b === 4 || a === b ? a : 0),
  (a, b) => (a === 0 ? b : b === 0 || a === b ? a : 4),
  [[0], [1, 2, 3], [4]],
  [1, 2],
  'The three middle points are the lines of the binary plane.',
  'Two different lines intersect in 0 and together span V. Hence A ∧ (B ∨ C) = A but (A ∧ B) ∨ (A ∧ C) = 0. This lattice is not distributive.',
)
lattice(
  'chain',
  'Three-valued Heyting algebra',
  'H₃',
  ['0', 'u', '1'],
  Math.min,
  Math.max,
  [[0], [1], [2]],
  [1, 0],
  'Order three truth values by strength. Compare meet, join and implication.',
  'The implication a ⇒ b is the largest x such that a ∧ x ≤ b. In particular u ⇒ 0 = 0, so u joined with its negation is u rather than 1.',
  [op('Implies', '⇒', (a, b) => (a <= b ? 2 : b))],
)
section = { family: 'Semirings', icon: 'ring', lesson: 'semiring' }
add(
  'boolean',
  'Boolean semiring',
  '𝔹',
  ['0', '1'],
  [op('Or', '∨', Math.max), op('And', '∧', Math.min)],
  [1, 1],
  'Use logical OR as addition and AND as multiplication.',
  'Two different paths still give a single answer to “is there a path?” This explains why 1 + 1 = 1 in this arithmetic. Compare the two-element field, where 1 + 1 = 0.',
)
add(
  'tropical',
  'Capped tropical semiring',
  'min-plus',
  ['0', '1', '2', '3', '4', '∞'],
  [op('Minimum', '⊕', Math.min), op('Distance', '⊗', (a, b) => Math.min(a + b, 5))],
  [3, 2],
  'Combine routes by the shorter distance. Concatenate segments by adding lengths.',
  'Lengths above 4 count as unreachable. The minimum operation has identity ∞. Concatenation has identity 0. Taking the better route before or after adding a common segment gives the same answer.',
)
add(
  'saturating',
  'Saturating arithmetic',
  'ℕ≤₄',
  digits(5),
  [sum((x, y) => Math.min(4, x + y)), product((x, y) => Math.min(4, x * y))],
  [2, 3],
  'Read 4 as “at least four”. Extra items never wrap back to zero.',
  'This arithmetic forgets exact counts above the cap. Since nonnegative addition and multiplication respect that identification, both operations are associative and multiplication distributes over addition.',
)
catalog.push(...infinite)
