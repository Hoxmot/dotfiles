# herdr-app config

The [Herdr desktop app](https://herdr.dev) (`herdr-app`), which replaces the
terminal version configured in [herdr](../herdr/README.md). This is a port of
that config. The app has no `config.toml`: it reads separate files from
`~/.config/herdr-app`.

## Installation

Link individual files, not folders. The app writes `.d.ts` and `jsconfig.json`
into mod folders, and its own state next to these files.

```shell
D=<PATH_TO_DOTFILES>/herdr-app
H=~/.config/herdr-app
mkdir -p $H/layouts $H/themes $H/mods/key-actions
for f in keys.json settings.json layouts/main-keys.json themes/ayu.json \
  mods/key-actions/main.js mods/key-actions/mod.json; do
  ln -sf $D/$f $H/$f
done
herdr-app do layout.switch --name main-keys
```

`herdr-app` and `hc` install to `~/.local/bin`, which needs to be on `PATH`.

### Applying changes

The app doesn't see edits made behind a symlink, so saving a file here does
nothing until the link is recreated. Rerun the `ln -sf` loop above, then:

```shell
herdr-app status                                  # errors from files and mods
herdr-app check ~/.config/herdr-app/mods/<name>   # after changing a mod
```

`keys.json` is a full copy of the defaults, so the app no longer updates it.
New default shortcuts have to be added by hand.

## Keys

| Key | Action |
| --- | --- |
| `ctrl+h/j/k/l` | move between vim splits and panes |
| `ctrl+b` then `\` | split side by side |
| `ctrl+b` then `-` | split stacked |
| `ctrl+b` then `h/j/k/l` | focus pane |
| `ctrl+b` then `alt+g` | lazygit |
| `ctrl+b` then `c` / `cmd+t` | new tab, numbered by herdr |
| `ctrl+b` then `P` / `]` | paste the clipboard |
| `ctrl+b` then `,` / `$` | rename tab / space |
| `ctrl+b` then `&` | close tab |
| `ctrl+b` then `w` | go to a space or tab |
| `ctrl+b` then `d` | close the window; terminals keep running, like detach |
| `ctrl+b` then arrows | focus pane |

`ctrl+b` also keeps herdr's default `n`, `p`, `x`, `z`, `b`, `s`, `?`, `1-9`,
`shift+d`, `shift+n`, `shift+t`, `shift+w` and `shift+x`.

These are key sequences in `keys.json`, written `"ctrl-b h": "pane.go:left"`.

### Why ctrl+hjkl needs a mod

`keys.json` can't branch on what's running. The key-actions mod checks the
foreground program with `hc get`, sends the chord to vim and lazygit with
`hc keys`, and otherwise runs `pane.go`.

Leaving nvim needs its half too: the editor side of
[vim-herdr-navigation](https://github.com/paulbkim-dev/vim-herdr-navigation),
loaded in `~/.config/nvim/lua/custom/plugins/vim-tmux-navigation.lua`. It sees
`HC_TERMINAL_ID` and at a split edge runs `herdr-app do pane.go --direction <dir>`.
Without it, ctrl+hjkl stops at nvim's last split.

`<mod>.<command>` only reaches a mod that's in the shown layout, and shipped
layouts are read-only. So `layouts/main-keys.json` is a clone of `main` with a
zero-height `key-actions` block. On any other layout, `ctrl+hjkl` does nothing.
Herdr doesn't update clones.

## What changed from herdr

| herdr | herdr-app |
| --- | --- |
| `theme.name = "terminal"` | `themes/ayu.json`, from Ghostty's Ayu theme. The app is its own terminal, so there's no host palette to follow |
| `ui.accent` | `colors.accent` in the theme |
| font inherited from Ghostty | `font` in `settings.json` |
| `[[keys.command]]` lazygit popup | a tab named lazygit, closed when it exits |
| `HERDR_NAV_PASSTHROUGH_RE` in zshrc | `PASSTHROUGH` in `mods/key-actions/main.js` |
| `onboarding = false` | no setting; the app stores this as `frame.welcomed` in `shared.json` |

These are the app's default behaviour, so nothing is set for them:
`terminal.new_cwd = "follow"`, `ui.mouse_capture` and
`ui.agent_panel_sort = "priority"`.

## What did not carry over

* `advanced.scrollback_limit_bytes` has no documented setting.
* Prefix binds with no app command: `e` (edit scrollback), `r` (resize mode),
  `q` (detach), `tab` and `shift+tab` (cycle panes).
* From tmux: vi copy-mode (`[`, and `v`/`y`/`r` inside it), because the app has
  no keyboard selection; `o`, `;` and vim-tmux-navigator's `ctrl+\` (next and
  last pane); `{` and `}` (swap panes, which needs a direction here); and
  `ctrl+arrows` (resize).
* tmux's `s` (choose session) stays herdr's settings and `l` (last window) stays
  focus right. Use `w` to pick a space or tab.
