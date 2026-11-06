// Key actions that keys.json can't express on its own, because they depend on
// what's running or take more than one command. Bound as `key-actions.<command>`.
//
// left/down/up/right port vim-herdr-navigation: forward the chord to vim and to
// TUIs that own it, otherwise move pane focus. new-tab ports
// ui.prompt_new_tab_name.
//
// The mod draws nothing, but it has to stay in the layout: `<mod>.<command>`
// only reaches copies that are shown.

import { View, div } from "gpui-kit";
import { focused, hc, nextCommand, run } from "herdr";

const CHORDS = { left: "ctrl+h", down: "ctrl+j", up: "ctrl+k", right: "ctrl+l" };

// The matcher vim-tmux-navigator and vim-herdr-navigation both use.
const VIM = /^g?(view|l?n?vim?x?)(diff)?$/;
// Was HERDR_NAV_PASSTHROUGH_RE in zshrc. These don't cross out at an edge, so
// use the prefix (ctrl+b, then hjkl) to leave them.
const PASSTHROUGH = /^lazygit$/;

async function foreground(terminal) {
  const result = await hc(["get", terminal, "--json"]);
  if (result.code !== 0) return null;
  return JSON.parse(result.stdout).foreground?.name?.toLowerCase() ?? null;
}

async function navigate(direction) {
  const terminal = focused()?.terminal;
  // If the lookup fails, moving focus beats swallowing the key.
  const name = terminal ? await foreground(terminal).catch(() => null) : null;
  if (name && (VIM.test(name) || PASSTHROUGH.test(name))) {
    await hc(["keys", terminal, CHORDS[direction]]);
  } else {
    run("pane.go", { direction });
  }
}

function newTab() {
  run("tab.new");
  run("tab.rename");
}

export default class KeyActions extends View {
  init(_props, cx) {
    cx.spawn(async () => {
      for (;;) {
        const command = await nextCommand();
        if (command in CHORDS) await navigate(command);
        else if (command === "new-tab") newTab();
      }
    });
  }

  render() {
    return div();
  }
}
