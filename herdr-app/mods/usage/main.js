// Claude usage. Reads ~/.claude/usage/*.json, written by laptop-init's claude/statusline.sh.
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
      cx.notify();
    });
  }

  meter(label, pct, note) {
    const t = theme();
    const color = pct >= 80 ? t.blocked : pct >= 60 ? t.working : t.done;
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
    if (!w) return div().text_color(theme().dim).child(`${label}: no data yet`);
    const mins = Math.round((w.resets_at - now) / 60);
    const left = mins >= 1440 ? `${Math.floor(mins / 1440)}d ${Math.floor((mins % 1440) / 60)}h`
      : mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
    return this.meter(label, w.used_percentage, `${Math.round(w.used_percentage)}% · resets in ${left}`);
  }

  render() {
    const t = theme();
    const recent = this.sessions.filter((s) => s.at > Date.now() / 1000 - DAY);
    const total = recent.reduce((sum, s) => sum + (s.cost || 0), 0);
    return v_flex().id("usage").size_full().overflow_y_scrollbar()
      .bg(t.background).text_color(t.foreground).text_size(13).p(14).gap(14)
      .child(div().font_semibold().child("Plan limits"))
      .child(this.limit("five_hour", "5-hour"))
      .child(this.limit("seven_day", "Weekly"))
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
