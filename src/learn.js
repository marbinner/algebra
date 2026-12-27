import { icon } from './icons.js'
import { labs } from './labs.js'
import { gcd, degree, permutationOrder, determinant, isHom, classify, divisors } from './math.js'

export const topics = [
  [
    'Group',
    'One operation lets you combine moves, do nothing, and undo any move. The way you group consecutive moves does not matter.',
    'The rotations and reflections of a polygon form a group. A flip undoes itself, but a rotation and a flip can give different results when you reverse their order.',
    'dihedral',
  ],
  [
    'Abelian group',
    'A group in which swapping the order of any two moves makes no difference.',
    'Adding 2 then 3 on a clock lands at exactly the same place as adding 3 then 2. Every abelian group is also a module over the integers.',
    'cyclic',
  ],
  [
    'Ring',
    'An abelian group for addition, equipped with associative multiplication that distributes over addition. Here rings have a multiplicative identity.',
    'Arithmetic modulo 6 is a ring. Both 2 and 3 are nonzero but their product is zero. This prevents division by 2 or 3.',
    'rings',
  ],
  [
    'Commutative ring',
    'A ring in which the factors in a product can always exchange places.',
    'Modular multiplication commutes. Matrix multiplication generally does not. Change the modulus and look for elements with no inverse.',
    'rings',
  ],
  [
    'Field',
    'A commutative ring with 0 distinct from 1, where every nonzero element has a multiplicative inverse.',
    'Give the same four elements different multiplication rules. If each nonzero multiplier rearranges the elements without collisions, you have built a field.',
    'fields',
  ],
  [
    'Module',
    'An abelian group with compatible scalar multiplication by a ring. Scalars distribute over sums and respect products and the identity.',
    'In an integer module, the scalar 3 means adding an element three times. Modulo 12 this takes 4 to zero, even though neither the scalar nor the element is zero.',
    'modules',
  ],
  [
    'Vector space',
    'A module whose scalars come from a field. Every nonzero scalar can be undone.',
    'Two independent vectors span the plane. When you drag them into alignment, every linear combination falls onto one line.',
    'vectors',
  ],
]
export const glossary = [
  ...topics.map(([name, def, , key]) => [name, def, key]),
  [
    'Associativity',
    'Combining x with y first gives the same result as combining y with z first. In symbols, (xy)z = x(yz).',
    'builder',
  ],
  [
    'Coset',
    'A copy of a subgroup shifted by one group element. All cosets of the same subgroup have equal size.',
    'quotient',
  ],
  [
    'Cycle',
    'A sequence that returns to its start under repeated applications of the same permutation.',
    'permutations',
  ],
  [
    'Determinant',
    'The signed area of the transformed unit square. Zero means that at least one dimension has collapsed.',
    'linear',
  ],
  [
    'Generator',
    'An element whose repeated combinations and inverses reach the whole group. In a cyclic group of size n, a step generates the group exactly when it is coprime to n.',
    'cyclic',
  ],
  [
    'Homomorphism',
    'A map that respects the operations. For additive groups, applying the map to a sum gives the sum of the mapped inputs.',
    'hom',
  ],
  [
    'Identity',
    'An element that leaves every input unchanged on either side of the operation.',
    'builder',
  ],
  ['Image', 'The set of outputs a map actually reaches.', 'hom'],
  [
    'Inverse',
    'A partner that combines with the original element to produce the identity in both orders.',
    'rings',
  ],
  [
    'Isomorphism',
    'A reversible structure-preserving map whose inverse also preserves structure. It reveals when two descriptions give the same algebra up to relabeling.',
    'fields',
  ],
  [
    'Kernel',
    'The inputs a homomorphism sends to the identity. For additive groups this is the set of inputs that go to zero.',
    'hom',
  ],
  ['Magma', 'A set with a binary operation that always returns an element of the set.', 'builder'],
  [
    'Monoid',
    'An associative operation with an identity, such as multiplication of whole numbers with identity 1.',
    'builder',
  ],
  [
    'Order',
    'For a group, its number of elements. For an element, the first positive number of repeats that returns to the identity, or infinity if it never does.',
    'cyclic',
  ],
  [
    'Quotient group',
    'The group obtained by treating each coset of a normal subgroup as a single element. In an abelian group every subgroup is normal.',
    'quotient',
  ],
  [
    'Semigroup',
    'A set with an associative binary operation. An identity or inverses need not exist.',
    'builder',
  ],
  ['Span', 'All the vectors you can reach by scaling and adding the given vectors.', 'vectors'],
  [
    'Subgroup',
    'A subset that is a group with the same operation. It contains the identity and is closed under the operation and inverses.',
    'cyclic',
  ],
  ['Unit', 'An element of a ring with a multiplicative inverse.', 'rings'],
  ['Zero divisor', 'A nonzero factor whose product with some nonzero element is zero.', 'rings'],
].sort(([a], [b]) => a.localeCompare(b))

const challenge = (key, title, goal, hint, win) => ({ key, title, goal, hint, win })
export const challenges = [
  challenge(
    'cyclic',
    'One unbroken loop',
    'On 12 points, find a step between 2 and 10 that visits every point.',
    'Try a number that shares no factor greater than 1 with 12.',
    (s) => s.n === 12 && s.k >= 2 && s.k <= 10 && gcd(12, s.k) === 1,
  ),
  challenge(
    'dihedral',
    'The mirror trick',
    'Use exactly two flips and one clockwise turn to move A one position counterclockwise on the pentagon.',
    'A reflection before and after a rotation reverses the rotation.',
    (s) => s.n === 5 && s.word === 'frf',
  ),
  challenge(
    'permutations',
    'Three beats',
    'Make a permutation of five letters whose order is exactly 3.',
    'Make a single cycle of length three and leave the other two letters fixed.',
    (s) => s.p.length === 5 && permutationOrder(s.p) === 3,
  ),
  challenge(
    'rings',
    'Undo a shuffle',
    'Multiply modulo 10 by a number other than 1 or 9 so that every output is reached.',
    'Find a number with no common factor with 10 except 1.',
    (s) => s.n === 10 && s.k > 1 && s.k < 9 && gcd(s.n, s.k) === 1,
  ),
  challenge(
    'fields',
    'A square of zero',
    'Choose a rule and a nonzero multiplier whose square is zero.',
    'Check the diagonal of the products table. Try changing a² first.',
    (s) => (s.k === 2 && s.q === 0) || (s.k === 3 && s.q === 1),
  ),
  challenge(
    'vectors',
    'Lose a dimension',
    'Make two nonzero vectors point in opposite directions along the same line.',
    'Try making one vector equal to −2 times the other.',
    (s) => determinant(s.a, s.b, s.c, s.d) === 0 && s.a * s.c + s.b * s.d < 0,
  ),
  challenge(
    'linear',
    'Reverse orientation',
    'Reverse orientation while preserving the area of the unit square.',
    'Look for a determinant of −1. Try swapping the two standard basis directions.',
    (s) => determinant(s.a, s.b, s.c, s.d) === -1,
  ),
  challenge(
    'modules',
    'Three copies vanish',
    'In the module of size 12, find an element whose first positive multiple equal to zero is the third.',
    'What number added to itself three times gives 12?',
    (s) => s.n === 12 && degree(s.n, s.k) === 3,
  ),
  challenge(
    'hom',
    'Find a nonzero map',
    'Map a group of size 6 into one of size 4. Preserve addition without sending every input to zero.',
    'Adding f(1) six times must give a multiple of four.',
    (s) => s.n === 6 && s.m === 4 && s.k !== 0 && isHom(s.n, s.m, s.k),
  ),
  challenge(
    'quotient',
    'Shrink the clock',
    'Collapse 12 elements to a quotient group of order 4 and display the quotient map.',
    'Divide the group size by the desired number of cosets to find the size of H.',
    (s) => s.n === 12 && divisors(s.n)[s.idx] === 4 && s.view === 1,
  ),
  challenge(
    'builder',
    'Break associativity',
    'Change the table so that grouping three inputs differently can change the answer.',
    'Change a single entry in the top row. Look for the two highlighted products.',
    (s) => !!classify(s.n, s.entries).assoc,
  ),
]
export const libraryPage = (
  done,
) => `<div class="intro"><h1>Challenges</h1><p>Make a prediction, then test it in the playground. Your progress stays in this browser.</p></div>
  <div class="quest-grid">${challenges
    .map(
      ({ key, title, goal }, i) => `<button data-act="quest:${i}" class="quest box">
  <span class="topic">${icon(labs[key].icon)} ${labs[key].name} ${done.includes(key) ? `<span class="finished">${icon('check', 16)} Solved</span>` : ''}</span>
  <strong>${title}</strong><span>${goal}</span></button>`,
    )
    .join('')}</div>`
export function atlasPage(idx) {
  const [title, def, example, key] = topics[idx]
  const positions = [
    [50, 7],
    [50, 26],
    [25, 49],
    [25, 70],
    [25, 91],
    [75, 49],
    [75, 91],
  ]
  return `<div class="intro"><h1>Structure map</h1><p>Follow a branch to see what each new rule adds. Select a structure to try an example.</p></div>
  <div class="columns atlas"><div class="atlas-graph box">
  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 7V35 Q50 37 48 37H27Q25 37 25 39V91M50 35Q50 37 52 37H73Q75 37 75 39V91M25 91H75" stroke="#bcb5d9" vector-effect="non-scaling-stroke" fill="none" stroke-width="2"/></svg>
  ${positions.map(([x, y], i) => `<button style="left:${x}%;top:${y}%" data-act="topic:${i}" aria-pressed="${i === idx}">${topics[i][0]}</button>`).join('')}
  ${[
    [50, 16.5, 'commuting sums'],
    [25, 37, 'multiplication'],
    [75, 37, 'ring scalars'],
    [25, 59.5, 'commuting factors'],
    [25, 80.5, 'division by nonzero elements'],
    [75, 70, 'field scalars'],
    [50, 91, 'scalars'],
  ]
    .map(([x, y, t]) => `<span style="left:${x}%;top:${y}%;">${t}</span>`)
    .join('')}</div>
  <div class="sidepanels"><section class="box atlas-info"><h2>${title}</h2><p>${def}</p><p>${example}</p><button class="btn primary" data-act="lab:${key}">${icon(labs[key].icon)} Explore ${labs[key].name.toLowerCase()}</button></section>
  <section class="insight"><h3>${icon('idea')} How to read this map</h3><p>Follow the lines down to add operations or laws. The horizontal link identifies the field that supplies the scalars of a vector space.</p></section></div></div>`
}
