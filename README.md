# ttt-plugins-ts

Write [ttt](https://github.com/eugenioenko/ttt) editor plugins in TypeScript. Use JSX for native widgets if you want a UI. [TypeScriptToLua](https://typescripttolua.github.io/) compiles the plugin to Lua 5.1. People installing it only need ttt.

The SDK is experimental. It includes types for a subset of the [ttt plugin API](https://tttedit.dev/guides/plugin-authoring/), a JSX renderer, and compiler settings.

## A small example

This sidebar displays the current count. Each click updates the number and asks ttt to redraw the panel.

```tsx
import * as ttt from "ttt";
import { h, view } from "ttt-plugins-ts/jsx";

let count = 0;

ttt.register({
  sidebar: {
    title: "Counter",
    render: view(panel => (
      <vstack gap={1}>
        <label text={`Count: ${count}`} />
        <button label="Add one" on_click={() => {
          count++;
          panel.redraw();
        }} />
      </vstack>
    )),
  },
});
```

The [runnable example](https://github.com/eugenioenko/ttt-plugins-ts/tree/main/example) adds a command to open the sidebar. With Node.js 24 and ttt on your PATH, run these commands from a checkout of this repository.

```sh
npm ci
archive=$(npm pack --silent)
cd example
npm install --no-save "../$archive"
npm run build
TTT_CONFIG_DIR="$(mktemp -d)" ttt --plugin init.lua
```

Press **Ctrl+P**, search for **Show counter**, and choose **Add one**. The `--plugin` flag grants the permissions in the adjacent manifest without prompting. Use it only with trusted code.

For a larger example, see [PR Review TS](https://github.com/eugenioenko/ttt-plugins/tree/main/pr-review-ts). It uses TypeScript and JSX to display pull requests, review threads, and CI checks. It keeps a copy of the bindings in its own `sdk/` directory.

## Start a plugin

Install the SDK and compiler as development dependencies in your plugin project.

```sh
npm install -D ttt-plugins-ts typescript@6.0.2 typescript-to-lua@1.37.5
```

Save the sidebar above as `main.tsx`. Create `tsconfig.json` alongside it.

```json
{
  "extends": "ttt-plugins-ts/tsconfig.json",
  "tstl": { "luaBundleEntry": "main.tsx" },
  "include": ["main.tsx"]
}
```

Create `plugin.ttt.json` in the same directory.

```json
{
  "name": "counter",
  "displayName": "Counter",
  "version": "0.1.0",
  "api": 1,
  "entry": "init.lua",
  "permissions": { "panel.sidebar": true }
}
```

Run `npx tstl -p tsconfig.json`. Copy `init.lua` and `plugin.ttt.json` into `~/.config/ttt/plugins/counter/`, restart ttt, and approve the plugin. Open **Counter** in the sidebar. Distribute these same two files together.

## What you can import

| Module | Purpose |
| --- | --- |
| `ttt` | Register panels and commands, open tabs and dialogs, show notifications, and run timers. |
| `ttt.editor`, `ttt.storage`, `ttt.json`, `ttt.text`, `ttt.system` | Read editor state, persist values, encode JSON, measure display widths, and run permitted commands. See the [host declarations](https://github.com/eugenioenko/ttt-plugins-ts/blob/main/host.d.ts). |
| `ttt-plugins-ts/widgets` | Import widget types such as `Panel` and `Button` with `import type`. |
| `ttt-plugins-ts/jsx` | Import `h` and `view` in TSX files. Import `Fragment` for `<>…</>`. |

For a plugin without JSX, use a `.ts` entry and update both filenames in `tsconfig.json`. The compiler leaves the host modules for ttt to provide at runtime and only bundles the JSX renderer when imported. JSX uses ttt's native widget properties, such as `on_click`. The sandbox has no DOM, React, or Node.js APIs.

If you call TypeScriptToLua from a build script, pass an absolute path to `tstl.transpileProject`, such as `resolve("tsconfig.json")` from `node:path`. This lets the compiler find `jsx.lua` in `node_modules`.

## Development

```sh
npm ci
TTT_BIN=/absolute/path/to/ttt npm test
```

The tests install a freshly packed archive into a temporary project, compile the example and type checks, and exercise the Lua bundles in ttt with isolated settings. The original bindings and renderer came from the [TypeScript plugin template](https://github.com/eugenioenko/ttt-plugin-ts-template/tree/4505e555d48690a54fb5505ead793047cbbee30b/sdk).
