// tmux-style prefix. keys.json has no documented key sequences, so ctrl+b opens
// this popup, which takes the next key, runs its command and closes. Any other
// key just closes it.

import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { closeOverlay, props, run, theme } from "herdr";

const go = (direction) => ["pane.go", { direction }];
const splitRight = ["pane.split", { direction: "right" }];
const renameSpace = ["space.rename"];
const closeTab = ["tab.close"];
const paste = ["terminal.paste"];

const BINDS = {
  // Custom binds from herdr/config.toml. | is the same key as \ with shift, and
  // macOS can report it either way.
  "\\": splitRight,
  "|": splitRight,
  "shift-\\": splitRight,
  "-": ["pane.split", { direction: "down" }],
  h: go("left"),
  j: go("down"),
  k: go("up"),
  l: go("right"),
  "alt-g": ["terminal.open", { argv: ["lazygit"], place: "tab", name: "lazygit" }],

  // From tmux.conf. tmux's P pastes its own buffer; copying there went to the
  // clipboard through pbcopy, so this pastes the clipboard.
  "shift-p": paste,

  // tmux's defaults, wherever the app has the same command. Shifted punctuation
  // can arrive under either spelling.
  ",": ["tab.rename"],
  $: renameSpace,
  "shift-4": renameSpace,
  "&": closeTab,
  "shift-7": closeTab,
  "]": paste,
  d: ["window.close"],
  w: ["mod.open", { name: "picker" }],
  left: go("left"),
  down: go("down"),
  up: go("up"),
  right: go("right"),

  // herdr's default prefix layer, wherever the app has the same command.
  c: ["key-actions.new-tab"],
  n: ["tab.next"],
  p: ["tab.prev"],
  x: ["pane.close"],
  z: ["pane.zoom"],
  b: ["layout.toggle", { id: "sidebar" }],
  s: ["app.settings"],
  "?": ["app.help"],
  "shift-/": ["app.help"],
  "shift-d": ["space.close"],
  "shift-n": ["space.new"],
  "shift-t": ["tab.rename"],
  "shift-w": renameSpace,
  "shift-x": closeTab,
};
for (let index = 1; index <= 9; index++) BINDS[index] = ["tab.select", { index }];

const HINTS = [
  ["\\", "split"],
  ["-", "stack"],
  ["hjkl", "focus"],
  ["z", "zoom"],
  ["c", "tab"],
  ["1-9", "go to tab"],
  ["?", "help"],
];

// Built from key and modifiers rather than keystroke, because Option can type a
// character (©) instead of acting as alt on some keyboard layouts.
function chord(event) {
  const { alt, shift } = event.modifiers;
  return `${alt ? "alt-" : ""}${shift ? "shift-" : ""}${event.key}`;
}

// Punctuation can report shift as well as the shifted character ("shift-?"), so
// it falls back to the bare key. Letters and digits don't: shift+p isn't p, and
// shift+5 isn't tab 5.
function lookup(event) {
  const bind = BINDS[chord(event)];
  if (bind || /^[a-z0-9]$/i.test(event.key)) return bind;
  return BINDS[event.key];
}

export default class Prefix extends View {
  init(_props, cx) {
    this.handle = cx.focus_handle();
    this.handle.focus();
  }

  key(event) {
    // A held ctrl+b repeats; that isn't the next key.
    if (event.is_held) return;
    closeOverlay(props().overlay);
    const bind = lookup(event);
    if (bind) run(...bind);
  }

  render() {
    const t = theme();
    return h_flex()
      .id("prefix")
      .track_focus(this.handle)
      .on_key_down((event) => this.key(event))
      .size_full()
      .px(12)
      .gap(12)
      .items_center()
      .text_size(12)
      .text_color(t.muted)
      .child(div().text_color(t.accent).child("ctrl+b"))
      .children(HINTS.map(([key, label]) => h_flex()
        .gap(4)
        .child(div().text_color(t.foreground).child(key))
        .child(label)));
  }
}
