# Algebra Lab

[Open Algebra Lab](https://marbinner.github.io/algebra/)

Explore abstract algebra by changing one rule at a time. The playground, structure map and challenges all use the same small collection of interactive experiments.

## A first investigation

1. Start with [addition by 3 on a twelve-point clock](https://marbinner.github.io/algebra/#cyclic). Choose a number, press **Play** and predict when it will return.
2. Change the step to 5. How many loops remain? Check **Why it works**.
3. Change the step back to 3 and follow **Quotient groups** below the diagram. The three loops become three points.
4. Compare this with [a map to a three-point clock](https://marbinner.github.io/algebra/#hom?n=12&m=3). Which inputs land on zero?

Other starting points include [the four-element field](https://marbinner.github.io/algebra/#fields), [a pair of draggable vectors](https://marbinner.github.io/algebra/#vectors) and [an editable operation table](https://marbinner.github.io/algebra/#builder).

## Run locally

This is a static site with no dependency installation or build step. Start a local HTTP server from the repository root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The browser needs HTTP to load the JavaScript modules. Run the tests with Node.js 22 or newer.

```sh
node --test
```

## GitHub Pages

In **Settings → Pages**, select **Deploy from a branch**, **main** and **/ (root)**. The entry point is `index.html`. The app uses relative assets and hash navigation, so a link to an experiment works under the repository path.

## Scope and storage

- Eleven experiments cover cyclic and dihedral groups, permutations, modular rings, four-element algebras, vector spaces, linear maps, modules, homomorphisms, quotients and operation tables.
- The examples are intentionally finite or low-dimensional. The module examples use integer scalars acting on cyclic groups. The map and quotient examples use additive cyclic groups.
- The vector diagrams show real spaces with integer-snapped controls. Dots in the span view sample integer combinations. They do not represent the entire real span.
- The table builder exhaustively tests its finite input. Its reported classification uses the hierarchy of magmas, semigroups, monoids and groups.
- Saved experiments and solved challenges stay in local browser storage. **Share** encodes the current experiment in the URL. Links do not include bookmark names or completion history.

## Project layout

- `src/math.js` contains the finite operations and checks.
- `src/draw.js` draws diagrams and operation tables.
- `src/labs.js` defines the experiments and their explanations.
- `src/learn.js` contains the map, glossary and challenge conditions.
- `src/connect.js` carries examples between experiments.
- `src/state.js` validates parameters and reads or writes share links.
- `src/app.js` handles browser interaction and local persistence.

DM Sans is bundled locally under the [SIL Open Font License](assets/dm-sans.LICENSE.txt).
