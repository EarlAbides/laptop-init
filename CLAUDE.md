# Notes for agents

## Herdr usage pane

`herdr-app/mods/usage/` shows Claude usage from snapshots that `claude/statusline.sh`
writes to `~/.claude/usage/`. It was built and checked only against a monthly
subscription (5-hour and weekly limits).

**On a work machine, check it before trusting it.** The plan there may be capped by
monthly spend instead, so ask the user for their soft and hard limits (keep the
figures out of this public repo), then look at what a real snapshot contains:

- `limits` may be empty, or carry `spend_limit`, which the pane does not draw yet.
- Without `spend_limit`, month-to-date spend would have to be summed from session
  costs. Those are list-price estimates for this machine only, and the status line
  deletes snapshots after about a week, so it would need to keep a running total.

## Herdr layouts

- `herdr-app/layouts/mine.json` is a work in progress, to be continued on the work machine.
  `install.sh` links it, so commit edits from here.
- `herdr-app/roundup.sh` installs a third-party layout at a reviewed commit. Run it only when
  asked, and review the changes before moving the commit forward.

## Earlier herdr setup

Terminal herdr config and cockpit were removed from this repo. A machine that ran
`install.sh` before that may still have cockpit installed and a broken
`~/.config/herdr/config.toml` link. Explain what is installed before removing it.
