# Algebra Lab

[Open Algebra Lab](https://marbinner.github.io/algebra/)

Explore abstract algebra by changing one rule at a time. Start with a visual experiment, read the proof idea, and try a problem before opening the worked solution.

## Ways to study

Press **Ctrl K** or **⌘ K**, or use the search icon in the header, to find a lesson, definition or experiment. Typing `F9` also finds 𝔽₉. Navigate results with the arrow keys and Enter. When you open an experiment from a lesson, use **Back to lesson** to return to your place, including open hints and your selected answer.

- The [study guide](https://marbinner.github.io/algebra/#study) connects 52 lessons across foundations, groups, rings, fields, modules and further directions. Each lesson links to an experiment and includes a self-check and a problem with a hint and solution.
- The [example library](https://marbinner.github.io/algebra/#examples) contains 64 examples in nine families. Search for a name, symbol or property. Compare [the Klein group](https://marbinner.github.io/algebra/#klein) with [the cyclic group of order four](https://marbinner.github.io/algebra/#c4?x=1&y=0). Can the first element you choose generate all four?
- The [structure map](https://marbinner.github.io/algebra/#map) follows relationships between structures. Its other tabs connect [single operations to groups](https://marbinner.github.io/algebra/#map?magma) and [domains to fields](https://marbinner.github.io/algebra/#map?integral-domain).
- Use the glossary to look up 100 terms and jump to a related example or lesson. Use **Review later** to revisit any lesson. The [challenges](https://marbinner.github.io/algebra/#challenges) check your work as you change an experiment.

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

- Eleven core playgrounds cover cyclic and dihedral groups, permutations, modular rings, four-element algebras, vector spaces, linear maps, modules, homomorphisms, quotients and operation tables.
- Finite examples compute their operation tables from the definitions. The Laws tab tests the displayed properties on the entire finite set. Counterexamples disprove a claim, while successful tests establish it for that example alone.
- Eight infinite examples let you change bounded samples. Their diagrams show a finite window. In the infinite cyclic group, the controls specify a generator step and a number of repetitions. The polynomial ring takes linear or constant inputs and can display a quadratic result.
- The guide is a study companion. Advanced topics such as Galois theory, representations, Lie algebras and homology are introductions. Proof ideas often illustrate part of a theorem or an application.
- The vector diagrams show real spaces with integer-snapped controls. Dots in the span view sample integer combinations. They do not represent the entire real span.
- The table builder exhaustively tests its finite input. Its reported classification uses the hierarchy of magmas, semigroups, monoids and groups.
- Saved experiments, solved challenges, lesson checks and the review queue stay in local browser storage. **Share** encodes the current experiment in the URL. Links do not include bookmark names or completion history.

## Project layout

- `src/math.js` contains the finite operations and checks.
- `src/draw.js` draws diagrams and operation tables.
- `src/labs.js` defines the experiments and their explanations.
- `src/catalog.js` and `src/examples.js` describe finite examples and render their actions, Hasse diagrams, tables and law checks.
- `src/infinite.js` provides sample controls, arithmetic and plots for infinite structures.
- `src/course.js`, `src/practice.js` and `src/study.js` contain the lessons, exercises and study interface.
- `src/learn.js` contains the maps, glossary and challenge conditions.
- `src/connect.js` carries examples between experiments.
- `src/search.js` matches names, concepts and mathematical symbols.
- `src/state.js` validates parameters and reads or writes share links.
- `src/app.js` handles browser interaction and local persistence.

Geist and Geist Mono are bundled locally under the [SIL Open Font License](assets/geist.LICENSE.txt).
