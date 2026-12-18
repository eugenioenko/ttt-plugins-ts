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
  commands: [{
    id: "counter.show",
    title: "Show counter",
    handler: () => { ttt.focus_panel("sidebar"); },
  }],
});
