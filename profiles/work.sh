# =============================================================================
# Work profile setup — runs after shared setup
# =============================================================================

# Add any work-specific setup steps here.
# This script is sourced by install.sh after all shared configuration.

# Cockpit config: copied, not linked, because cockpit writes API tokens into it.
if [[ ! -f "$HOME/.config/cockpit/config.json" ]]; then
  cp "$SCRIPT_DIR/cockpit/config.work.json" "$HOME/.config/cockpit/config.json"
  ok "Copied cockpit config"
fi
info "Cockpit: run /cockpit:setup in Claude Code to add tickets, mail or CI."
