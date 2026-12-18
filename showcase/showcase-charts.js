(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => v !== undefined && n.setAttribute(k, String(v)));
    if (text !== undefined) n.textContent = String(text);
    return n;
  };
  const h = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html !== undefined) n.innerHTML = html;
    return n;
  };
  const seriesColor = (i, total) => (total <= 6 ? "var(--viz6-" + ((i % 6) + 1) + ")" : "var(--viz-" + ((i % 8) + 1) + ")");
  const seqColor = (r) => (r <= 0.1 ? "var(--seq-1)" : r <= 0.4 ? "var(--seq-2)" : r <= 0.72 ? "var(--seq-3)" : "var(--seq-4)");
  const mount = (id, node) => {
    const target = document.getElementById(id);
    if (!target) return;
    target.innerHTML = "";
    target.append(node);
  };

  // ---- Spacing scale ----
  const spWrap = document.getElementById("spacing-scale");
  if (spWrap) {
    [["--sp-1", 4], ["--sp-2", 8], ["--sp-3", 12], ["--sp-4", 16], ["--sp-5", 24], ["--sp-6", 32], ["--sp-7", 48], ["--sp-8", 64]].forEach(([tok, px]) => {
      const row = h("div", "sc-row", '<code class="exo-mono" style="width:72px;font-size:11px;color:var(--ink-quiet)">' + tok + "</code>");
      const bar = h("div");
      bar.style.cssText = "height:14px;background:var(--ink-primary);width:" + px * 3 + "px;";
      const lbl = h("span", "exo-mono", px + "px");
      lbl.style.cssText = "font-size:11px;color:var(--ink-secondary)";
      row.append(bar, lbl);
      spWrap.append(row);
    });
  }

  // ---- Gates G1-G10 ----
  const GATES = [
    ["G1", "Deletion test", "Every element must name a real entity, show a real value, or afford a real action."],
    ["G2", "No fake data", "Every number, ID, and label is drawn from values the platform can produce. No lorem ipsum."],
    ["G3", "Reticles are semantics", "Corner brackets mark exactly one tracked entity. Maximum one live reticle per screen."],
    ["G4", "Telemetry budget", "At most two ambient telemetry clusters per full screen, pinned to corners."],
    ["G5", "No texture on readable surfaces", "No scanlines, noise, glitch, or gradient washes on readable panels. Dot field stays on the ground."],
    ["G6", "Red is spent, never decorated", "Red appears only for critical severity, active threat, destructive confirm, emergency stop, and down candles."],
    ["G7", "Motion is a statement", "Only four infinite loops are permitted across the entire system; everything else runs once and stops."],
    ["G8", "Uppercase mono is chrome only", "Uppercase mono is legal at <= 12px for labels, badges, and telemetry. Body copy is sentence case."],
    ["G9", "Panels are calm", "Flat surfaces separated by tonal steps. No glow, no backdrop blur."],
    ["G10", "Void is the default", "At-rest compositions stay open with one focus and quiet corners."],
  ];
  const gatesGrid = document.getElementById("gates-grid");
  if (gatesGrid) {
    GATES.forEach(([id, title, body]) => {
      const card = h("div", "sc-gate-card",
        '<div class="sc-row"><span data-kit="chip" data-plain data-size="sm">' + id + '</span><b style="font-size:13.5px">' + title + "</b></div>" +
        '<p style="margin-top:6px;font-size:12.5px;color:var(--ink-secondary);line-height:1.45">' + body + "</p>"
      );
      gatesGrid.append(card);
    });
  }

  // ---- Charts fundamentals ----
  // 1. HeroStat sparkline
  function makeSparkline(vals, w, ht, color) {
    const svg = el("svg", { "data-viz": "sparkline", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    const max = Math.max(...vals, 1), min = Math.min(...vals, 0), span = Math.max(1e-6, max - min), pad = 4;
    const pts = vals.map((v, i) => (pad + (i / (vals.length - 1)) * (w - pad * 2)).toFixed(1) + "," + (ht - pad - ((v - min) / span) * (ht - pad * 2)).toFixed(1));
    svg.append(el("polygon", { "data-viz-role": "area", points: pad + "," + (ht - pad) + " " + pts.join(" ") + " " + (w - pad) + "," + (ht - pad), fill: color }));
    svg.append(el("polyline", { "data-viz-role": "line", points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 2 }));
    return svg;
  }
  mount("ch-hero-spark", makeSparkline([210, 240, 225, 290, 310, 280, 360, 395, 420, 410, 465, 512], 260, 56, "var(--signal-nominal)"));
  mount("ch-sparkline", makeSparkline([12, 18, 9, 24, 16, 31, 22, 27, 19, 34, 28, 41], 280, 110, "var(--viz-1)"));

  // 2. BarMeter (sources + severity)
  function makeBarMeter(rows) {
    const wrap = h("div", "exo-bar-meter-list");
    wrap.setAttribute("data-viz", "bar-meter");
    wrap.setAttribute("data-orientation", "horizontal");
    const max = Math.max(...rows.map((r) => r.value), 1);
    rows.forEach((r) => {
      wrap.innerHTML +=
        '<div class="exo-bar-meter-row"><div class="exo-bar-meter-head"><span data-viz-role="label">' + r.label +
        '</span><span data-viz-role="value">' + r.value + '</span></div><div data-viz-role="track" class="exo-bar-meter-track">' +
        '<div data-viz-role="bar" class="exo-bar-meter-fill" style="width:' + (r.value / max) * 100 + "%;background:" + (r.color || "var(--ink-primary)") + '"></div></div></div>';
    });
    return wrap;
  }
  mount("ch-barmeter-src", makeBarMeter([
    { label: "CrowdStrike", value: 412 }, { label: "Defender", value: 318 }, { label: "Entra", value: 204 }, { label: "Qualys", value: 96 },
  ]));
  mount("ch-barmeter-sev", makeBarMeter([
    { label: "Critical", value: 12, color: "var(--signal-red-ink)" },
    { label: "High", value: 27, color: "var(--signal-amber-ink)" },
    { label: "Medium", value: 48, color: "var(--sev-medium-ink)" },
    { label: "Low", value: 61, color: "var(--sev-low-ink)" },
  ]));

  // 3. Stacked BarChart (Runs per day)
  (function () {
    const days = ["07-08", "07-09", "07-10", "07-11", "07-12", "07-13", "07-14"];
    const ok = [18, 22, 19, 41, 28, 24, 31], fail = [2, 1, 4, 9, 3, 2, 1], max = 50;
    const w = 440, ht = 170, pl = 28, pb = 22, pt = 10, cw = w - pl - 8, ch = ht - pt - pb, step = cw / days.length, bw = step * 0.6;
    const svg = el("svg", { "data-viz": "bar-chart", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    [0, 0.5, 1].forEach((r) => svg.append(el("line", { "data-viz-role": "grid", x1: pl, y1: pt + ch * (1 - r), x2: w - 8, y2: pt + ch * (1 - r) })));
    days.forEach((d, i) => {
      const x = pl + i * step + (step - bw) / 2;
      const hOk = (ok[i] / max) * ch, hFail = (fail[i] / max) * ch;
      svg.append(el("rect", { "data-viz-role": "bar", x, y: pt + ch - hOk, width: bw, height: hOk, fill: "var(--out-succeeded)" }));
      svg.append(el("rect", { "data-viz-role": "bar", x, y: pt + ch - hOk - hFail, width: bw, height: hFail, fill: "var(--signal-red-ink)" }));
      svg.append(el("text", { "data-viz-role": "tick", x: x + bw / 2, y: ht - 6, "text-anchor": "middle", "font-size": 9 }, d));
    });
    svg.append(el("text", { "data-viz-role": "tick", x: 4, y: pt + 6 }, max));
    svg.append(el("text", { "data-viz-role": "tick", x: 4, y: pt + ch }, 0));
    mount("ch-barchart", svg);
  })();

  // 4. Histogram with SLA line
  (function () {
    const bins = [2, 9, 17, 24, 21, 16, 12, 9, 7, 5, 4, 3, 2, 2, 1, 3];
    const w = 280, ht = 140, pl = 24, pb = 20, pt = 14, cw = w - pl - 8, ch = ht - pt - pb, bw = cw / bins.length;
    const svg = el("svg", { "data-viz": "histogram", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    svg.append(el("line", { "data-viz-role": "axis", x1: pl, y1: pt + ch, x2: w - 8, y2: pt + ch }));
    bins.forEach((c, i) => {
      const bh = (c / 25) * ch;
      svg.append(el("rect", { "data-bin": "", x: pl + i * bw + 1, y: pt + ch - bh, width: bw - 2, height: bh, fill: "var(--seq-4)" }));
    });
    const sx = pl + (12 / bins.length) * cw;
    svg.append(el("line", { x1: sx, y1: pt, x2: sx, y2: pt + ch, stroke: "var(--signal-red-ink)", "stroke-dasharray": "3 3" }));
    svg.append(el("text", { "data-viz-role": "tick", x: sx + 3, y: pt + 9, "font-size": 8.5, fill: "var(--signal-red-ink)" }, "SLA 60m"));
    mount("ch-histogram", svg);
  })();

  // 5. DotPlot
  (function () {
    const rows = [["CRIT", 46, 8], ["HIGH", 71, 19], ["MED", 128, 62], ["LOW", 214, 143], ["ID", 96, 24], ["EDR", 58, 17]];
    const w = 280, ht = 145, pl = 44, cw = w - pl - 12, rh = (ht - 16) / rows.length;
    const svg = el("svg", { "data-viz": "dot-plot", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    rows.forEach(([lbl, b, a], i) => {
      const y = 8 + i * rh + rh / 2, xb = pl + (b / 250) * cw, xa = pl + (a / 250) * cw;
      svg.append(el("text", { "data-viz-role": "tick", x: pl - 6, y: y + 3, "text-anchor": "end", "font-size": 9 }, lbl));
      svg.append(el("line", { x1: xb, y1: y, x2: xa, y2: y, stroke: "var(--hairline-strong)", "stroke-width": 2 }));
      svg.append(el("rect", { x: xb - 4, y: y - 4, width: 8, height: 8, fill: "var(--surface-panel)", stroke: "var(--ink-quiet)", "stroke-width": 1.5 }));
      svg.append(el("rect", { x: xa - 4, y: y - 4, width: 8, height: 8, fill: "var(--signal-nominal)" }));
    });
    mount("ch-dotplot", svg);
  })();

  // 6. DotStrip
  (function () {
    const rows = [
      ["CrowdStrike", [61, 68, 72, 74, 77, 79, 83, 86, 88, 94], 78],
      ["Defender", [44, 52, 58, 63, 66, 69, 71, 74, 80, 85], 67],
      ["Entra", [38, 41, 49, 55, 58, 61, 64, 70, 73, 81], 59],
      ["Umbrella", [22, 29, 34, 37, 41, 44, 48, 53, 57, 66], 42],
    ];
    const w = 280, ht = 135, pl = 78, cw = w - pl - 10, rh = (ht - 10) / rows.length;
    const svg = el("svg", { "data-viz": "dot-strip", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    rows.forEach(([lbl, vals, med], i) => {
      const y = 5 + i * rh + rh / 2;
      svg.append(el("text", { "data-viz-role": "tick", x: pl - 6, y: y + 3, "text-anchor": "end", "font-size": 8.5 }, lbl));
      svg.append(el("line", { x1: pl, y1: y, x2: w - 10, y2: y, stroke: "var(--hairline)" }));
      vals.forEach((v) => svg.append(el("rect", { x: pl + (v / 100) * cw - 2, y: y - 2, width: 4, height: 4, fill: "var(--ink-secondary)" })));
      svg.append(el("line", { x1: pl + (med / 100) * cw, y1: y - 7, x2: pl + (med / 100) * cw, y2: y + 7, stroke: "var(--ink-primary)", "stroke-width": 2.5 }));
    });
    mount("ch-dotstrip", svg);
  })();

  // 7. Gauge
  (function () {
    const w = 240, ht = 135, cx = 120, cy = 104, r = 74, ratio = 34.12 / 50;
    const arc = (t) => [cx + Math.cos(Math.PI + t * Math.PI) * r, cy + Math.sin(Math.PI + t * Math.PI) * r];
    const [sx, sy] = arc(0), [ex, ey] = arc(1), [vx, vy] = arc(ratio);
    const svg = el("svg", { "data-viz": "gauge", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    svg.append(el("path", { "data-viz-role": "track", d: "M " + sx + " " + sy + " A " + r + " " + r + " 0 0 1 " + ex + " " + ey, fill: "none", "stroke-width": 10 }));
    svg.append(el("path", { "data-viz-role": "arc", d: "M " + sx + " " + sy + " A " + r + " " + r + " 0 0 1 " + vx + " " + vy, fill: "none", stroke: "var(--signal-nominal)", "stroke-width": 10 }));
    svg.append(el("text", { "data-viz-role": "value", x: cx, y: cy - 12, "text-anchor": "middle", fill: "var(--ink-primary)", "font-size": 22 }, "$34.12"));
    svg.append(el("text", { "data-viz-role": "tick", x: cx, y: cy + 16, "text-anchor": "middle", "font-size": 9 }, "of $50 daily cap · 68%"));
    mount("ch-gauge", svg);
  })();

  // 8. RankedShareBar
  mount("ch-ranked", makeBarMeter([
    { label: "CrowdStrike (42%)", value: 173, color: "var(--viz6-1)" },
    { label: "Active Directory (23%)", value: 96, color: "var(--viz6-2)" },
    { label: "Microsoft Graph (17%)", value: 71, color: "var(--viz6-3)" },
    { label: "Umbrella (10%)", value: 42, color: "var(--viz6-4)" },
    { label: "Qualys (5%)", value: 19, color: "var(--viz6-5)" },
    { label: "Tenable (3%)", value: 11, color: "var(--viz6-6)" },
  ]));

  // 9. Sankey
  (function () {
    const w = 340, ht = 180;
    const svg = el("svg", { "data-viz": "sankey", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    const cols = [
      [{ id: "cs", lbl: "CrowdStrike", y: 12, h: 68, c: "var(--viz-1)" }, { id: "ad", lbl: "AD", y: 88, h: 42, c: "var(--viz-2)" }, { id: "gr", lbl: "Graph", y: 138, h: 30, c: "var(--viz-5)" }],
      [{ id: "cr", lbl: "Critical", y: 12, h: 28, c: "var(--signal-red-ink)" }, { id: "hi", lbl: "High", y: 48, h: 52, c: "var(--signal-amber-ink)" }, { id: "me", lbl: "Medium", y: 108, h: 60, c: "var(--sev-medium-ink)" }],
      [{ id: "ct", lbl: "Contained", y: 12, h: 24, c: "var(--viz-6)" }, { id: "ca", lbl: "Case", y: 44, h: 44, c: "var(--viz-7)" }, { id: "au", lbl: "Auto", y: 96, h: 72, c: "var(--viz-8)" }],
    ];
    const colX = [10, 165, 320];
    const byId = {};
    cols.forEach((list, ci) => list.forEach((n) => { byId[n.id] = { ...n, x: colX[ci], ci }; }));
    const links = [["cs", "cr", 8], ["cs", "hi", 26], ["cs", "me", 28], ["ad", "cr", 14], ["ad", "hi", 18], ["gr", "me", 24], ["cr", "ct", 18], ["cr", "ca", 4], ["hi", "ca", 26], ["hi", "au", 18], ["me", "au", 50]];
    links.forEach(([a, b, sw]) => {
      const s = byId[a], t = byId[b], mx = (s.x + 10 + t.x) / 2;
      svg.append(el("path", { "data-viz-role": "link", d: "M " + (s.x + 10) + " " + (s.y + s.h / 2) + " C " + mx + " " + (s.y + s.h / 2) + ", " + mx + " " + (t.y + t.h / 2) + ", " + t.x + " " + (t.y + t.h / 2), fill: "none", stroke: s.c, "stroke-opacity": 0.34, "stroke-width": sw * 0.45 }));
    });
    Object.values(byId).forEach((n) => {
      svg.append(el("rect", { "data-viz-role": "node", x: n.x, y: n.y, width: 10, height: n.h, fill: n.c }));
      svg.append(el("text", { "data-viz-role": "tick", x: n.ci === 2 ? n.x - 4 : n.x + 14, y: n.y + n.h / 2 + 3, "text-anchor": n.ci === 2 ? "end" : "start", "font-size": 8.5 }, n.lbl));
    });
    mount("ch-sankey", svg);
  })();

  // 10. StackedAreaChart
  (function () {
    const cr = [3, 2, 4, 9, 6, 3, 2, 5, 4, 3], hi = [11, 9, 14, 22, 18, 12, 10, 16, 13, 11], me = [24, 21, 26, 31, 29, 25, 22, 28, 26, 24], lo = [38, 34, 41, 44, 40, 36, 33, 39, 37, 35];
    const bands = [[cr, "var(--signal-red-ink)"], [hi, "var(--signal-amber-ink)"], [me, "var(--sev-medium-ink)"], [lo, "var(--sev-low-ink)"]];
    const w = 380, ht = 160, pl = 24, ch = 132, cw = w - pl - 8, max = 110;
    const svg = el("svg", { "data-viz": "stacked-area-chart", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    let prev = cr.map(() => 0);
    bands.forEach(([arr, col]) => {
      const lower = prev.map((v, i) => (pl + (i / 9) * cw).toFixed(1) + "," + (10 + ch - (v / max) * ch).toFixed(1));
      const next = prev.map((v, i) => v + arr[i]);
      const upper = next.map((v, i) => (pl + (i / 9) * cw).toFixed(1) + "," + (10 + ch - (v / max) * ch).toFixed(1));
      svg.append(el("polygon", { "data-viz-role": "area", points: upper.join(" ") + " " + lower.reverse().join(" "), fill: col, "fill-opacity": 0.78 }));
      prev = next;
    });
    mount("ch-stacked-area", svg);
  })();

  // 11. TimeSeriesChart
  (function () {
    const team = [18.4, 17.1, 16.8, 15.2, 14.9, 13.4, 12.8, 11.6, 11.9, 10.4, 9.8, 9.1, 8.6, 8.2];
    const org = team.map((_, i) => 19.6 - i * 0.18);
    const w = 380, ht = 160, pl = 28, ch = 132, cw = w - pl - 8, max = 22;
    const svg = el("svg", { "data-viz": "time-series", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    [0, 0.5, 1].forEach((r) => svg.append(el("line", { "data-viz-role": "grid", x1: pl, y1: 10 + ch * (1 - r), x2: w - 8, y2: 10 + ch * (1 - r) })));
    const ptStr = (arr) => arr.map((v, i) => (pl + (i / 13) * cw).toFixed(1) + "," + (10 + ch - (v / max) * ch).toFixed(1)).join(" ");
    svg.append(el("polygon", { "data-viz-role": "area", points: pl + "," + (10 + ch) + " " + ptStr(team) + " " + (pl + cw) + "," + (10 + ch), fill: "var(--viz6-1)", "fill-opacity": 0.16 }));
    svg.append(el("polyline", { "data-viz-role": "line", points: ptStr(team), fill: "none", stroke: "var(--viz6-1)", "stroke-width": 2 }));
    svg.append(el("polyline", { "data-viz-role": "line", points: ptStr(org), fill: "none", stroke: "var(--viz6-2)", "stroke-width": 2, "stroke-dasharray": "4 3" }));
    mount("ch-timeseries", svg);
  })();

  // ---- Distributions ----
  // Radar
  (function () {
    const axes = ["ID", "EDR", "NET", "DATA", "CLOUD", "OT", "MAIL", "BKUP"];
    const cur = [82, 74, 61, 55, 78, 34, 88, 66], base = [71, 70, 58, 49, 62, 30, 84, 58];
    const w = 240, ht = 190, cx = 120, cy = 95, r = 64;
    const pt = (i, v) => { const a = -Math.PI / 2 + (i / 8) * Math.PI * 2; return (cx + Math.cos(a) * r * (v / 100)).toFixed(1) + "," + (cy + Math.sin(a) * r * (v / 100)).toFixed(1); };
    const svg = el("svg", { "data-viz": "radar-chart", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    [25, 50, 75, 100].forEach((rg) => svg.append(el("polygon", { points: axes.map((_, i) => pt(i, rg)).join(" "), fill: "none", stroke: "var(--exo-rule)", "stroke-dasharray": "2 3" })));
    svg.append(el("polygon", { points: base.map((v, i) => pt(i, v)).join(" "), fill: "none", stroke: "var(--ink-quiet)", "stroke-dasharray": "3 3" }));
    svg.append(el("polygon", { points: cur.map((v, i) => pt(i, v)).join(" "), fill: "color-mix(in srgb, var(--signal-nominal) 24%, transparent)", stroke: "var(--signal-nominal)", "stroke-width": 2 }));
    axes.forEach((ax, i) => { const a = -Math.PI / 2 + (i / 8) * Math.PI * 2; svg.append(el("text", { "data-viz-role": "tick", x: cx + Math.cos(a) * (r + 15), y: cy + Math.sin(a) * (r + 15) + 3, "text-anchor": "middle", "font-size": 8.5 }, ax)); });
    svg.append(el("text", { "data-viz-role": "value", x: cx, y: cy + 5, "text-anchor": "middle", fill: "var(--ink-primary)", "font-size": 18 }, "67"));
    mount("ch-radar", svg);
  })();

  // Bubble
  (function () {
    const pts = [["AD", 18, 72, 412], ["EDR", 62, 41, 268], ["MS", 74, 22, 103], ["DNS", 39, 58, 176], ["VPN", 27, 34, 61], ["SaaS", 81, 63, 88], ["OT", 12, 19, 24], ["MAIL", 55, 81, 149]];
    const w = 260, ht = 180, pl = 20, ch = 146, cw = 224;
    const svg = el("svg", { "data-viz": "bubble-chart", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    svg.append(el("line", { "data-viz-role": "axis", x1: pl, y1: 12 + ch, x2: pl + cw, y2: 12 + ch }));
    svg.append(el("line", { "data-viz-role": "axis", x1: pl, y1: 12, x2: pl, y2: 12 + ch }));
    pts.forEach(([lbl, x, y, s], i) => {
      const cx = pl + (x / 100) * cw, cy = 12 + ch - (y / 100) * ch, side = Math.max(8, Math.sqrt(s / 412) * 30), col = seriesColor(i, 8);
      svg.append(el("rect", { x: cx - side / 2, y: cy - side / 2, width: side, height: side, fill: "color-mix(in srgb, " + col + " 35%, transparent)", stroke: col, "stroke-width": 1.5 }));
      svg.append(el("text", { "data-viz-role": "tick", x: cx, y: cy + side / 2 + 10, "text-anchor": "middle", "font-size": 8.5 }, lbl));
    });
    mount("ch-bubble", svg);
  })();

  // Ridgeline
  (function () {
    const rows = [["TIER 0", [2, 3, 5, 9, 14, 11, 7, 4, 3, 2, 2, 1]], ["TIER 1", [4, 6, 11, 19, 26, 22, 15, 9, 6, 4, 3, 2]], ["TIER 2", [7, 12, 21, 34, 41, 36, 27, 18, 12, 8, 6, 4]], ["NONE", [3, 5, 8, 13, 17, 21, 26, 22, 16, 11, 7, 5]]];
    const w = 260, ht = 175, pl = 52, cw = 198;
    const svg = el("svg", { "data-viz": "ridgeline", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    rows.forEach(([lbl, vals], ri) => {
      const base = 42 + ri * 36;
      const pts = vals.map((v, i) => (pl + (i / 11) * cw).toFixed(1) + "," + (base - (v / 41) * 32).toFixed(1)).join(" ");
      svg.append(el("text", { "data-viz-role": "tick", x: pl - 6, y: base, "text-anchor": "end", "font-size": 8.5 }, lbl));
      svg.append(el("polygon", { points: pl + "," + base + " " + pts + " " + (pl + cw) + "," + base, fill: "var(--signal-nominal)", "fill-opacity": 0.16, stroke: "var(--signal-nominal)" }));
    });
    mount("ch-ridgeline", svg);
  })();

  // Candlestick
  (function () {
    const cs = [[18.4, 21.2, 17.9, 22.6], [21.2, 19.6, 18.8, 22.1], [19.6, 24.8, 19.1, 25.4], [24.8, 23.1, 22.4, 26.2], [23.1, 28.6, 22.8, 29.4], [28.6, 26.2, 25.1, 29.8], [26.2, 31.4, 25.9, 32.2], [31.4, 29.8, 28.6, 32.6], [29.8, 34.1, 29.2, 34.8], [34.1, 33.2, 31.8, 35.1]];
    const w = 260, ht = 165, pl = 20, cw = 230, ch = 135, yOf = (v) => 12 + ch - ((v - 16) / 22) * ch, step = cw / cs.length;
    const svg = el("svg", { "data-viz": "candlestick", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    svg.append(el("line", { "data-viz-role": "axis", x1: pl, y1: 12 + ch, x2: w - 10, y2: 12 + ch }));
    cs.forEach(([o, c, l, hi], i) => {
      const x = pl + i * step + step / 2, col = c >= o ? "var(--signal-nominal)" : "var(--signal-red-ink)";
      svg.append(el("line", { x1: x, y1: yOf(hi), x2: x, y2: yOf(l), stroke: col }));
      svg.append(el("rect", { x: x - 5, y: yOf(Math.max(o, c)), width: 10, height: Math.max(2, yOf(Math.min(o, c)) - yOf(Math.max(o, c))), fill: col }));
    });
    mount("ch-candlestick", svg);
  })();

  // Mosaic
  (function () {
    const cols = [
      ["CS", 412, [18, 74, 168, 152]], ["AD", 268, [31, 88, 92, 57]], ["GR", 141, [4, 22, 61, 54]], ["UM", 79, [1, 9, 33, 36]],
    ];
    const pal = ["var(--signal-red-ink)", "var(--signal-amber-ink)", "var(--sev-medium-ink)", "var(--sev-low-ink)"];
    const w = 260, ht = 165, tot = 900, ch = 140;
    const svg = el("svg", { "data-viz": "mosaic", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    let x = 0;
    cols.forEach(([lbl, wt, segs]) => {
      const cw = (wt / tot) * (w - 9), sum = segs.reduce((a, b) => a + b, 0);
      let y = 0;
      segs.forEach((v, si) => { const sh = (v / sum) * ch; svg.append(el("rect", { x, y, width: cw, height: sh, fill: pal[si] })); y += sh; });
      svg.append(el("text", { "data-viz-role": "tick", x: x + cw / 2, y: ht - 6, "text-anchor": "middle", "font-size": 8.5 }, lbl));
      x += cw + 3;
    });
    mount("ch-mosaic", svg);
  })();

  // MembershipMatrix
  (function () {
    const rows = [[[1, 0, 0], 168], [[0, 1, 0], 94], [[0, 0, 1], 61], [[1, 1, 0], 43], [[1, 0, 1], 19], [[0, 1, 1], 15], [[1, 1, 1], 12]];
    const wrap = h("div", "sc-col");
    wrap.setAttribute("data-viz", "membership-matrix");
    wrap.style.gap = "5px";
    rows.forEach(([m, c]) => {
      const dots = m.map((on) => '<span style="display:block;width:10px;height:10px;margin:0 auto;border:1px solid var(--hairline-strong);background:' + (on ? "var(--ink-primary)" : "transparent") + '"></span>').join("");
      wrap.innerHTML += '<div style="display:grid;grid-template-columns:22px 22px 22px 1fr 34px;gap:4px;align-items:center">' + dots +
        '<div style="height:9px;background:var(--surface-raised)"><div style="height:100%;width:' + (c / 168) * 100 + '%;background:var(--signal-nominal)"></div></div>' +
        '<span class="exo-mono" style="text-align:right;font-size:10.5px">' + c + "</span></div>";
    });
    mount("ch-membership", wrap);
  })();

  // MatrixHeatmap (square, diagonal voided)
  (function () {
    const lbls = ["REC", "ACC", "EXE", "PER", "PRI", "EVA"];
    const w = 260, ht = 170, pl = 34, pt = 18, cw = (w - pl - 6) / 6, ch = (ht - pt - 6) / 6;
    const svg = el("svg", { "data-viz": "matrix-heatmap", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    lbls.forEach((l, i) => {
      svg.append(el("text", { "data-viz-role": "tick", x: pl + i * cw + cw / 2, y: 12, "text-anchor": "middle", "font-size": 8 }, l));
      svg.append(el("text", { "data-viz-role": "tick", x: pl - 4, y: pt + i * ch + ch / 2 + 3, "text-anchor": "end", "font-size": 8 }, l));
      for (let j = 0; j < 6; j++) {
        if (i === j) svg.append(el("rect", { x: pl + j * cw, y: pt + i * ch, width: cw, height: ch, fill: "transparent", stroke: "var(--hairline)", "stroke-dasharray": "2 2" }));
        else svg.append(el("rect", { x: pl + j * cw, y: pt + i * ch, width: cw, height: ch, fill: seqColor(((i * 5 + j * 3) % 10) / 10) }));
      }
    });
    mount("ch-matrix", svg);
  })();

  // Hour x Day heatmap
  (function () {
    const w = 280, ht = 150, pl = 28, pt = 12, cw = (w - pl - 4) / 24, ch = (ht - pt - 8) / 7;
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    const svg = el("svg", { "data-viz": "matrix-heatmap", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    for (let d = 0; d < 7; d++) {
      svg.append(el("text", { "data-viz-role": "tick", x: 16, y: pt + d * ch + ch / 2 + 3, "text-anchor": "end", "font-size": 8 }, days[d]));
      for (let hr = 0; hr < 24; hr++) {
        const v = hr === 3 ? 0.95 : hr >= 8 && hr <= 18 && d < 5 ? 0.45 + ((hr + d) % 3) * 0.15 : 0.08;
        svg.append(el("rect", { x: pl + hr * cw, y: pt + d * ch, width: cw, height: ch, fill: seqColor(v) }));
      }
    }
    mount("ch-hourday", svg);
  })();

  // CalendarHeatmap (16 weeks with outage void)
  (function () {
    const w = 280, ht = 135, cw = (w - 12) / 16, ch = (ht - 12) / 7;
    const svg = el("svg", { "data-viz": "calendar-heatmap", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    for (let wk = 0; wk < 16; wk++) {
      for (let d = 0; d < 7; d++) {
        if (wk === 9 && d > 2) svg.append(el("rect", { x: 6 + wk * cw, y: 6 + d * ch, width: cw, height: ch, fill: "transparent", stroke: "var(--hairline)", "stroke-dasharray": "2 2" }));
        else svg.append(el("rect", { x: 6 + wk * cw, y: 6 + d * ch, width: cw, height: ch, fill: seqColor(d >= 5 ? 0.08 : ((wk * 3 + d * 5) % 10) / 10) }));
      }
    }
    mount("ch-calendar", svg);
  })();

  // ---- Flows & Composition ----
  // Chord
  (function () {
    const segs = ["DMZ", "Corp", "Prod", "OT", "Mgmt", "Cloud"];
    const w = 240, ht = 190, cx = 120, cy = 95, r = 68;
    const svg = el("svg", { "data-viz": "chord-chart", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    const pos = segs.map((_, i) => { const a = -Math.PI / 2 + (i / 6) * Math.PI * 2; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, a, c: seriesColor(i, 6) }; });
    [[0, 1, 24], [1, 2, 41], [1, 4, 18], [2, 3, 9], [4, 2, 27], [5, 1, 33], [0, 5, 12]].forEach(([a, b, v]) => {
      svg.append(el("path", { d: "M " + pos[a].x + " " + pos[a].y + " Q " + cx + " " + cy + " " + pos[b].x + " " + pos[b].y, fill: "none", stroke: pos[a].c, "stroke-opacity": 0.44, "stroke-width": Math.max(1.5, v / 6) }));
    });
    segs.forEach((s, i) => {
      svg.append(el("rect", { x: pos[i].x - 5, y: pos[i].y - 5, width: 10, height: 10, fill: pos[i].c }));
      svg.append(el("text", { "data-viz-role": "tick", x: cx + Math.cos(pos[i].a) * (r + 14), y: cy + Math.sin(pos[i].a) * (r + 14) + 3, "text-anchor": "middle", "font-size": 8.5 }, s));
    });
    mount("ch-chord", svg);
  })();

  // Sunburst
  (function () {
    const groups = [["var(--viz6-1)", [173, 68]], ["var(--viz6-2)", [96, 33]], ["var(--viz6-6)", [42, 17]]];
    const tot = 429, w = 240, ht = 190, cx = 120, cy = 95;
    const arc = (a0, a1, ri, ro) => {
      const lg = a1 - a0 > Math.PI ? 1 : 0;
      const p = (a, r) => (cx + Math.cos(a) * r).toFixed(1) + " " + (cy + Math.sin(a) * r).toFixed(1);
      return "M " + p(a0, ro) + " A " + ro + " " + ro + " 0 " + lg + " 1 " + p(a1, ro) + " L " + p(a1, ri) + " A " + ri + " " + ri + " 0 " + lg + " 0 " + p(a0, ri) + " Z";
    };
    const svg = el("svg", { "data-viz": "sunburst", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    let cur = -Math.PI / 2;
    groups.forEach(([col, kids]) => {
      const gs = cur, ge = cur + ((kids[0] + kids[1]) / tot) * Math.PI * 2;
      svg.append(el("path", { d: arc(gs + 0.02, ge - 0.02, 32, 54), fill: col }));
      let cc = gs;
      kids.forEach((v, ci) => { const ce = cc + (v / tot) * Math.PI * 2; svg.append(el("path", { d: arc(cc + 0.015, ce - 0.015, 58, 76), fill: col, "fill-opacity": ci === 0 ? 0.62 : 0.36 })); cc = ce; });
      cur = ge;
    });
    svg.append(el("text", { "data-viz-role": "value", x: cx, y: cy + 4, "text-anchor": "middle", fill: "var(--ink-primary)", "font-size": 16 }, tot));
    svg.append(el("text", { "data-viz-role": "tick", x: cx, y: cy + 16, "text-anchor": "middle", "font-size": 8 }, "Alerts"));
    mount("ch-sunburst", svg);
  })();

  // IncidentTimeline
  (function () {
    const phases = [["RECON", 2.2], ["ACCESS", 1.6], ["LATERAL", 2.6], ["EXFIL", 1.4]];
    const evs = [[0.06, "00:14Z scan", "obs"], [0.3, "01:12Z beacon", "warn"], [0.52, "02:02Z svc-backup", "warn"], [0.66, "02:41Z DC01", "det"], [0.88, "03:26Z contained", "res"]];
    const w = 360, ht = 120, pad = 10, cw = w - pad * 2;
    const svg = el("svg", { "data-viz": "incident-timeline", viewBox: "0 0 " + w + " " + ht, width: "100%", height: ht });
    let cur = pad;
    phases.forEach(([lbl, wt], i) => {
      const pw = (wt / 7.8) * cw;
      svg.append(el("rect", { x: cur, y: 66, width: pw - 2, height: 18, fill: "var(--surface-raised)", stroke: "var(--hairline)" }));
      svg.append(el("text", { "data-viz-role": "tick", x: cur + 5, y: 78, "font-size": 8 }, lbl));
      if (i > 0) svg.append(el("line", { x1: cur, y1: 18, x2: cur, y2: 84, stroke: "var(--exo-rule)", "stroke-dasharray": "2 4" }));
      cur += pw;
    });
    evs.forEach(([at, lbl, k], i) => {
      const x = pad + at * cw, yT = i % 2 === 0 ? 28 : 46;
      const stroke = k === "det" ? "var(--signal-red-ink)" : k === "warn" ? "var(--signal-amber-ink)" : "var(--signal-nominal)";
      svg.append(el("line", { x1: x, y1: yT + 4, x2: x, y2: 66, stroke, "stroke-dasharray": "2 2" }));
      svg.append(el("rect", { x: x - 4, y: 62, width: 8, height: 8, fill: k === "det" ? stroke : "var(--surface-panel)", stroke, "stroke-width": 2 }));
      svg.append(el("text", { "data-viz-role": "tick", x, y: yT, "text-anchor": "middle", "font-size": 8 }, lbl));
    });
    mount("ch-incident-tl", svg);
  })();

  // ---- Diagram scaffolds (Screen vs Paper) ----
  const diagGrid = document.getElementById("diagrams-grid");
  if (diagGrid) {
    const names = [
      ["flow_chart", "Flow chart"], ["timeline_horizontal", "Timeline (horizontal)"], ["timeline_vertical", "Timeline (vertical)"],
      ["swimlanes", "Swimlanes"], ["phase_band", "Phase bands"], ["matrix_grid", "Matrix grid"],
      ["map_frame", "Map frame"], ["two_column", "Two-column comparison"], ["dependency_graph", "Dependency graph"],
    ];
    function drawScaffold(key, paper) {
      const bg = paper ? "#FFFDF9" : "var(--surface-panel)", sunk = paper ? "#F4F2ED" : "var(--surface-raised)", edge = paper ? "#DCD8D0" : "var(--hairline-strong)", ink = paper ? "#1E2530" : "var(--ink-primary)", acc = paper ? "#2F6E8F" : "var(--signal-nominal)";
      const svg = el("svg", { viewBox: "0 0 260 80", width: "100%", height: 80 });
      svg.style.cssText = "display:block;background:" + bg + ";border:1px solid " + edge;
      if (key === "flow_chart") {
        svg.append(el("rect", { x: 10, y: 28, width: 46, height: 24, fill: sunk, stroke: ink }), el("rect", { x: 76, y: 28, width: 46, height: 24, fill: sunk, stroke: edge }), el("polygon", { points: "168,20 192,40 168,60 144,40", fill: sunk, stroke: acc }), el("rect", { x: 212, y: 12, width: 34, height: 20, fill: sunk, stroke: edge }), el("rect", { x: 212, y: 48, width: 34, height: 20, fill: sunk, stroke: edge }));
      } else if (key === "timeline_horizontal") {
        svg.append(el("line", { x1: 14, y1: 40, x2: 246, y2: 40, stroke: ink }));
        [40, 100, 160, 220].forEach((x, i) => svg.append(el("rect", { x: x - 4, y: 36, width: 8, height: 8, fill: i === 2 ? acc : bg, stroke: ink })));
      } else if (key === "timeline_vertical") {
        svg.append(el("line", { x1: 66, y1: 8, x2: 66, y2: 72, stroke: ink }));
        [18, 40, 62].forEach((y, i) => svg.append(el("rect", { x: 14, y: y - 5, width: 40, height: 10, fill: sunk, stroke: edge }), el("rect", { x: 62, y: y - 4, width: 8, height: 8, fill: i === 1 ? acc : bg, stroke: ink }), el("rect", { x: 82, y: y - 7, width: 160, height: 14, fill: sunk, stroke: edge })));
      } else if (key === "swimlanes") {
        [8, 30, 52].forEach((y) => svg.append(el("rect", { x: 10, y, width: 240, height: 18, fill: sunk, stroke: edge }), el("rect", { x: 10, y, width: 48, height: 18, fill: bg, stroke: edge })));
      } else if (key === "phase_band") {
        [10, 92, 174].forEach((x) => svg.append(el("rect", { x, y: 8, width: 74, height: 64, fill: sunk, stroke: edge, "stroke-dasharray": "3 3" })));
      } else if (key === "matrix_grid") {
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) svg.append(el("rect", { x: 16 + c * 58, y: 10 + r * 20, width: 54, height: 16, fill: sunk, stroke: edge }));
      } else if (key === "map_frame") {
        svg.append(el("rect", { x: 12, y: 10, width: 236, height: 48, fill: sunk, stroke: edge, "stroke-dasharray": "3 3" }), el("rect", { x: 12, y: 63, width: 130, height: 9, fill: sunk, stroke: edge }));
      } else if (key === "two_column") {
        svg.append(el("rect", { x: 12, y: 10, width: 112, height: 60, fill: sunk, stroke: edge }), el("rect", { x: 136, y: 10, width: 112, height: 60, fill: sunk, stroke: acc }));
      } else {
        svg.append(el("rect", { x: 12, y: 28, width: 52, height: 24, fill: sunk, stroke: ink }), el("rect", { x: 104, y: 10, width: 52, height: 24, fill: sunk, stroke: acc }), el("rect", { x: 104, y: 46, width: 52, height: 24, fill: sunk, stroke: edge }), el("rect", { x: 196, y: 28, width: 52, height: 24, fill: sunk, stroke: ink }));
      }
      return svg;
    }
    names.forEach(([key, label]) => {
      const panel = h("section");
      panel.setAttribute("data-kit", "panel");
      panel.innerHTML = '<div data-panel-head style="margin-bottom:8px"><div data-kit="panel-label" style="font-size:14px">' + label + "</div></div>";
      const pair = h("div", "sc-grid");
      pair.style.gridTemplateColumns = "1fr 1fr";
      pair.append(drawScaffold(key, false), drawScaffold(key, true));
      panel.append(pair);
      diagGrid.append(panel);
    });
  }
})();
