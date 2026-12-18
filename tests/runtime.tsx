import { h, Fragment, render } from "ttt-plugins-ts/jsx";
import type { Child, Component as FunctionComponent } from "ttt-plugins-ts/jsx";
import type { Panel, Label, Button, Input, Container, Callback } from "ttt-plugins-ts/widgets";
import * as ttt from "ttt";

function check(ok: boolean, message: string) { if (!ok) error(message); }
function runContracts() {
  const labels: string[] = [];
  let click: Callback | undefined;
  let change: Callback<[string]> | undefined;
  let changed = "";
  let clicks = 0;
  const fake = {
    label(this: Panel, p: Label) { check(this === panel, "method receiver"); labels.push(p.text); },
    button(this: Panel, p: Button) { click = p.on_click; },
    input(this: Panel, p: Input) { change = p.on_change; },
    vstack(this: Panel, p: Container & { render: Callback<[Panel]> }) { p.render(panel); },
  };
  const panel = fake as Panel;
  function Component({ value, children }: { value: string; children?: Child }) {
    return <><label text={value} />{children}</>;
  }
  render(panel, <vstack>
    {undefined}{false}{null}
    <Component value="first"><label text="nested" /></Component>
    {undefined}
    {["array-a", "array-b"].map(text => <label text={text} />)}
    <button label="Click" on_click={() => { clicks++; }} />
    <input on_change={text => { changed = text; }} />
    {0}{"last"}{undefined}
  </vstack>);
  check(labels.join("|") === "first|nested|array-a|array-b|0|last", "children ordering or nil holes");
  labels.length = 0;
  render(panel, <Component value="explicit" children={<label text="prop-child" />} />);
  render(panel, <vstack children={<label text="prop-container" />} />);
  render(panel, h("vstack", { children: <label text="ignored" /> }, <label text="override" />));
  render(panel, h("vstack", { children: <label text="ignored-null" /> }, null));
  check(labels.join("|") === "explicit|prop-child|prop-container|override", "children prop forwarding and precedence");
  labels.length = 0;
  const TypedComponent: FunctionComponent<{ text: string }> = ({ text }) => [text, false, <label text="typed-element" />];
  render(panel, <TypedComponent text="typed-text" />);
  check(labels.join("|") === "typed-text|typed-element", "typed component child return");
  labels.length = 0;
  const missing = (): Child => undefined;
  render(panel, <vstack>{[missing(), "after-first-nil", ["nested-first", missing(), "nested-last"], missing(), "last"]}</vstack>);
  render(panel, [missing(), missing()]);
  check(labels.join("|") === "after-first-nil|nested-first|nested-last|last", "nested sparse child ordering");
  click!(); change!("callback text");
  check(clicks === 1 && changed === "callback text", "callback arguments");
  const frozen = { text: "immutable" };
  render(panel, h("label", frozen));
  check(Object.keys(frozen).length === 1, "props mutated");
  const [accepted] = pcall(() => render(panel, h("button", { label: "bad" }, "child")));
  check(!accepted, "leaf children accepted");
  ttt.notify("TSX runtime contracts passed");
}
ttt.register({ commands: [{ id: "tests.result", title: "Runtime result", handler: runContracts }] });
