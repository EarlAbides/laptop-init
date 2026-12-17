# Notes for agents

## Herdr usage pane

`herdr-app/mods/usage/` shows Claude usage from snapshots that `claude/statusline.sh`
writes to `~/.claude/usage/`. It draws the 5-hour and weekly limits when snapshots
carry them (subscription plans).

On a plan capped by monthly spend, `limits` is null. The pane then draws month-to-date
spend against the soft and hard limits in `~/.claude/usage-limits.json`
(`{"soft": n, "hard": n}`). That file stays on the machine: keep the figures out of
this public repo. Spend is summed from `~/.claude/usage-spend/<YYYY-MM>/<session>`,
which the status line writes. These are list-price estimates for this machine only.

## Herdr layouts

- `herdr-app/layouts/mine.json` is a work in progress, to be continued on the work machine.
  `install.sh` links it, so commit edits from here.
- `herdr-app/roundup.sh` installs a third-party layout at a reviewed commit. Run it only when
  asked, and review the changes before moving the commit forward.

## Earlier herdr setup

Terminal herdr config and cockpit were removed from this repo. A machine that ran
`install.sh` before that may still have cockpit installed and a broken
`~/.config/herdr/config.toml` link. Explain what is installed before removing it.

Cockpit edits `workspace.panels` in `~/.config/herdr-app/shared.json`. When that list
is empty, mine's tab bar draws no Files and Changes buttons, so its side panel cannot
be opened. After removing cockpit, quit Herdr and set the list to `["files", "changes"]`.
Cockpit has uninstallers (`cockpit hub stop`, `cockpit app uninstall`, `herdr plugin
uninstall cockpit`, `claude plugin uninstall cockpit@cockpit`), but they leave key
bindings, themes, `data/cockpit` and `cockpit.*` keys in the Herdr app's folder.
