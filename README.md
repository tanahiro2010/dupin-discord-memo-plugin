# Discord Memo

A [Dupin](https://github.com/x-ryoppippi/dupin) extension. Type `discord-memo`, a space and a name to greet it; Enter copies the greeting.

## Develop

```sh
dupin ext dev .
```

`dev` checks the package and publishes a development copy to Dupin's extensions folder whenever a file changes. Turn on **Extensions folder** in Settings → Extensions to try it in the launcher. A change that fails to build or check is reported here, and Dupin keeps the last good copy.

```sh
dupin ext check .
dupin ext run . --query Dupin
```

## Test

```sh
dupin ext test .
dupin ext render . fixtures/search.json search.png
```

`fixtures/search.json` types a query, chooses an action and states what the extension should answer. `test` replays every fixture in `fixtures/` through the extension host, with the fixture's fixed clock, random seed, locale and time zone, and shows what differs; `--update` rewrites the expectations from what the extension answers now. `render` draws the panel after a fixture's last step as a PNG.

`dupin.icon` in `package.json` is the icon on the keyword chip, in Settings and on rows without one of their own: an SF Symbol, such as `sf:puzzlepiece.extension`, or an image in the package, such as `assets/icon.png`.

[`dupin.d.ts`](./dupin.d.ts) describes the API; after updating Dupin, `dupin ext types .` replaces it with the new one. Dupin runs JavaScript, and TypeScript once it has erased the types: no Node built-ins, files, network or processes.

## TypeScript

Dupin runs `src/main.ts` as written: it erases the types and never type-checks, so run `tsc --noEmit` for that. Syntax that needs compiling, such as `enum`, `namespace`, parameter properties, decorators and JSX, is reported by `dupin ext check`; `tsconfig.json` sets `erasableSyntaxOnly` so the editor flags it too. Import other files with their extension, such as `./util.ts`.

To use npm packages, bundle the extension: add `"source": "src/main.ts"` to package.json, point `dupin.main` at `dist/main.js`, add Rolldown with `bun add -d rolldown`, then run `dupin ext build .` and commit `dist/main.js`. `dupin ext new --bundle` starts a package set up that way, with a workflow that rebuilds the bundle.

## Share

Push the repository to GitHub and add the `dupin-extension` topic, which Dupin's discovery lists. Dupin installs from Git, pinned to a commit, and never runs a build or a package manager, so commit the module that `dupin.main` names.
