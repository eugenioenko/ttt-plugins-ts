import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, test } from "node:test";

const root = mkdtempSync(join(tmpdir(), "ttt-sdk-"));
const project = join(root, "counter");
const ttt = process.env.TTT_BIN ? resolve(process.env.TTT_BIN) : "ttt";

function npm(args, cwd = project) {
  return execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"],
  });
}

before(() => {
  const [pkg] = JSON.parse(npm(["pack", "--json", "--pack-destination", root], process.cwd()));
  cpSync("example", project, { recursive: true, filter: path => !/(node_modules|init\.lua|package-lock\.json)$/.test(path) });
  npm(["install", "--ignore-scripts", "--no-save", "--no-audit", "--no-fund", join(root, pkg.filename)]);
  npm(["run", "build"]);
});

after(() => rmSync(root, { recursive: true, force: true }));

function run(entry, script) {
  execFileSync(ttt, ["--plugin", entry, "--size", "96x26", "--exec", script + "; screenshot screen.txt; quit"], {
    cwd: project,
    env: { ...process.env, TTT_CONFIG_DIR: mkdtempSync(join(root, "config-")) },
    timeout: 15000,
  });
  return readFileSync(join(project, "screen.txt"), "utf8");
}

test("the packed SDK builds a working sidebar with native button callbacks", () => {
  assert.match(run("init.lua", 'exec "Show counter"; key Enter; key Enter'), /Count: 2/);
});

test("plain TypeScript plugins can use host modules without bundling JSX", () => {
  writeFileSync(join(project, "plain.ts"), `
    import * as ttt from "ttt";
    import * as text from "ttt.text";
    ttt.register({ commands: [{ id: "plain.width", title: "Measure", handler: () => {
      ttt.notify("Width is " + text.width("abc"));
    } }] });
  `);
  compile("plain.ts", "plain.lua");
  assert.doesNotMatch(readFileSync(join(project, "plain.lua"), "utf8"), /ttt-plugins-ts\.jsx/);
  assert.match(run("plain.lua", 'exec "Measure"'), /Width is 3/);
});

test("published widget declarations and JSX rendering match the Lua host", () => {
  for (const name of ["runtime.tsx", "types.tsx"]) cpSync(join("tests", name), join(project, name));
  compile("runtime.tsx", "runtime.lua", ["types.tsx"]);
  assert.match(run("runtime.lua", 'exec "Runtime result"'), /TSX runtime contracts passed/);
});

function compile(entry, bundle, extra = []) {
  writeFileSync(join(project, "test.json"), JSON.stringify({
    extends: "ttt-plugins-ts/tsconfig.json",
    tstl: { luaBundleEntry: entry, luaBundle: bundle },
    include: [entry, ...extra],
  }));
  execFileSync(process.execPath, ["node_modules/typescript-to-lua/dist/tstl.js", "-p", "test.json"], {
    cwd: project, stdio: "inherit",
  });
}
