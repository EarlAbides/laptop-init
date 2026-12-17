#!/bin/sh
# Installs the Herdr-Roundup layout (github.com/carstenlucke/herdr-roundup) at the reviewed
# commit and puts our usage block atop its right panel. Run by hand, with the Herdr app open.
set -eu
commit=52fb173
app="$HOME/.config/herdr-app"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

git clone -q https://github.com/carstenlucke/herdr-roundup "$tmp/repo"
git -C "$tmp/repo" checkout -q "$commit"
sh "$tmp/repo/scripts/sync.sh"

layout="$app/layouts/Herdr-Roundup.json"
jq 'walk(if type == "object" and .id? == "panel" then
  .divider = {width: 1, color: "border"} |
  .children = [{id: "usage", type: "block", size: {weight: 1}, content: {mod: "usage"}},
    (.children[] | select(.id == "panel-body") | .size = {weight: 4})]
else . end)' "$layout" > "$tmp/layout.json"
cp "$tmp/layout.json" "$layout"
echo "Installed. Switch to it with cmd-shift-l."
