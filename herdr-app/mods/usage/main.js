// Claude usage. Reads ~/.claude/usage/*.json and ~/.claude/usage-spend/<month>/, written by
// laptop-init's claude/statusline.sh. Spend limits come from ~/.claude/usage-limits.json
// ({"soft": n, "hard": n}), kept on the machine and out of the repo.
import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { home, theme } from "herdr";
import * as fs from "fs/promises";

const DAY = 86400;

export default class Usage extends View {
  init(_props, cx) {
    this.sessions = [];
    cx.timer.every(10000, (cx) => this.load(cx));
    this.load(cx);
  }

  load(cx) {
    cx.spawn(async (cx) => {
      const dir = `${home()}/.claude/usage`;
      const found = [];
      try {
        for (const file of await fs.readdir(dir)) {
          if (!file.endsWith(".json")) continue;
          try { found.push(JSON.parse(await fs.readFile(`${dir}/${file}`, "utf8"))); } catch {}
        }
      } catch {}
      this.sessions = found.sort((a, b) => b.at - a.at);
      // Local month, to match `date +%Y-%m` in the status line.
      const d = new Date();
      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      let spent = 0;
      try {
        for (const file of await fs.readdir(`${home()}/.claude/usage-spend/${month}`)) {
          spent += parseFloat(await fs.readFile(`${home()}/.claude/usage-spend/${month}/${file}`, "utf8")) || 0;
        }
      } catch {}
      this.spent = spent;
      try {
        this.spendLimits = JSON.parse(await fs.readFile(`${home()}/.claude/usage-limits.json`, "utf8"));
      } catch { this.spendLimits = null; }
      cx.notify();
    });
  }

  meter(label, pct, note, color) {
    const t = theme();
    color ??= pct >= 80 ? t.blocked : pct >= 60 ? t.working : t.done;
    return v_flex().gap(4)
      .child(h_flex().justify_between().gap(8)
        .child(div().truncate().child(label))
        .child(div().text_color(t.muted).child(note)))
      .child(div().w("100%").h(6).rounded(3).bg(t.raised)
        .child(div().h(6).rounded(3).bg(color).w(`${Math.min(100, Math.max(0, pct))}%`)));
  }

  limit(key, label) {
    const now = Date.now() / 1000;
    // The newest snapshot that still has this window open.
    const w = this.sessions.map((s) => s.limits?.[key]).find((w) => w && w.resets_at > now);
    if (!w) return null;
    const mins = Math.round((w.resets_at - now) / 60);
    const left = mins >= 1440 ? `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h`
      : mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
    return this.meter(label, w.used_percentage, `${Math.round(w.used_percentage)}% · resets in ${left}`);
  }

  // Amber past the soft limit, red at 90% of the hard limit.
  spend() {
    if (!this.spendLimits) return null;
    const { soft, hard } = this.spendLimits;
    const t = theme();
    const color = this.spent >= hard * 0.9 ? t.blocked : this.spent >= soft ? t.working : t.done;
    return this.meter("Month to date", (this.spent / hard) * 100,
      `$${this.spent.toFixed(0)} of $${hard} · soft $${soft} · est.`, color);
  }

  render() {
    const t = theme();
    const limits = [this.limit("five_hour", "5-hour"), this.limit("seven_day", "Weekly"), this.spend()]
      .filter(Boolean);
    const recent = this.sessions.filter((s) => s.at > Date.now() / 1000 - DAY);
    const total = recent.reduce((sum, s) => sum + (s.cost || 0), 0);
    return v_flex().id("usage").size_full().overflow_y_scrollbar()
      .bg(t.background).text_color(t.foreground).text_size(13).p(14).gap(14)
      .child(div().font_semibold().child("Plan limits"))
      .children(limits.length ? limits : [div().text_color(t.dim).child("No data yet")])
      .child(h_flex().justify_between()
        .child(div().font_semibold().child("Sessions, last 24h"))
        .child(div().text_color(t.muted).child(`$${total.toFixed(2)} est.`)))
      .children(recent.length
        ? recent.map((s) => this.meter(
            s.name || (s.dir || "?").split("/").pop(),
            s.context || 0,
            `${s.model || ""} · ${Math.round(s.context || 0)}% context · $${(s.cost || 0).toFixed(2)}`))
        : [div().text_color(t.dim).child("Nothing yet. Claude Code writes here as you use it.")]);
  }
}
