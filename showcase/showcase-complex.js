(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => v !== undefined && n.setAttribute(k, String(v)));
    if (text !== undefined) n.textContent = String(text);
    return n;
  };
  const seqColor = (r) => (r <= 0.1 ? "var(--seq-1)" : r <= 0.4 ? "var(--seq-2)" : r <= 0.72 ? "var(--seq-3)" : "var(--seq-4)");

  // ---- 1. AttackPathMap (interactive path switcher) ----
  const apRoot = document.getElementById("attack-path-demo");
  if (apRoot) {
    const paths = [
      { id: "AP-4471", risk: "critical", hops: 2, edges: [["REESE.J", "HELPDESK", "MemberOf"], ["HELPDESK", "DC01", "GenericAll"]] },
      { id: "AP-4472", risk: "critical", hops: 3, edges: [["SVC-BACKUP", "ARCHLP02", "HasSession"], ["ARCHLP02", "TIER1-ADMINS", "AdminTo"], ["TIER1-ADMINS", "DC01", "DCSync"]] },
      { id: "AP-4473", risk: "high", hops: 2, edges: [["OPS-READONLY", "HELPDESK", "WriteDacl"], ["HELPDESK", "DC01", "GenericAll"]] },
    ];
    const nodes = {
      "REESE.J": { x: 90, y: 65, kind: "user" },
      "SVC-BACKUP": { x: 90, y: 155, kind: "user" },
      "OPS-READONLY": { x: 90, y: 245, kind: "group" },
      HELPDESK: { x: 350, y: 105, kind: "group" },
      ARCHLP02: { x: 310, y: 205, kind: "computer" },
      "TIER1-ADMINS": { x: 520, y: 205, kind: "group" },
      DC01: { x: 740, y: 145, kind: "computer" },
    };
    let activeId = "AP-4471";
    function renderAP() {
      const sel = paths.find((p) => p.id === activeId);
      const litEdges = new Set(sel.edges.map((e) => e[0] + "->" + e[1]));
      const litNodes = new Set(sel.edges.flatMap((e) => [e[0], e[1]]));
      apRoot.innerHTML = "";
      const pills = document.createElement("div");
      pills.className = "exo-attack-pills";
      paths.forEach((p) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "exo-attack-pill exo-focus";
        b.setAttribute("aria-pressed", String(p.id === activeId));
        b.textContent = p.id + " · " + p.hops + " hops · " + p.risk.toUpperCase();
        b.addEventListener("click", () => { activeId = p.id; renderAP(); });
        pills.append(b);
      });
      const wrap = document.createElement("div");
      wrap.className = "exo-attack-canvas";
      wrap.setAttribute("data-viz", "attack-path-map");
      const svg = el("svg", { viewBox: "0 0 840 295", width: "100%", height: 295 });
      svg.style.cssText = "display:block;min-width:680px";
      const allEdges = [];
      const seen = new Set();
      paths.forEach((p) => p.edges.forEach((e) => { const k = e.join(":"); if (!seen.has(k)) { seen.add(k); allEdges.push(e); } }));
      allEdges.forEach(([aId, bId, lbl]) => {
        const a = nodes[aId], b = nodes[bId], lit = litEdges.has(aId + "->" + bId), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        const stroke = lit ? (sel.risk === "critical" ? "var(--signal-red-ink)" : "var(--signal-amber-ink)") : "var(--edge-stroke)";
        svg.append(el("path", { d: "M " + (a.x + 18) + " " + a.y + " C " + mx + " " + a.y + ", " + mx + " " + b.y + ", " + (b.x - 18) + " " + b.y, fill: "none", stroke, "stroke-width": lit ? 2.2 : 1.2 }));
        svg.append(el("rect", { x: mx - 38, y: my - 9, width: 76, height: 18, fill: "var(--surface-panel)", stroke: lit ? stroke : "var(--hairline)" }));
        svg.append(el("text", { "data-viz-role": "tick", x: mx, y: my + 3, "text-anchor": "middle", "font-size": 9 }, lbl));
      });
      Object.entries(nodes).forEach(([id, n]) => {
        const lit = litNodes.has(id), fill = lit ? "var(--sev-critical-ink)" : "var(--surface-panel)", stroke = lit ? "var(--sev-critical-ink)" : "var(--hairline-strong)";
        const g = el("g", { transform: "translate(" + n.x + "," + n.y + ")" });
        if (n.kind === "user") g.append(el("circle", { r: 14, fill, stroke, "stroke-width": 2 }));
        else if (n.kind === "computer") g.append(el("rect", { x: -14, y: -14, width: 28, height: 28, fill, stroke, "stroke-width": 2 }));
        else g.append(el("polygon", { points: "0,-16 16,0 0,16 -16,0", fill, stroke, "stroke-width": 2 }));
        g.append(el("text", { "data-viz-role": "tick", x: 0, y: 29, "text-anchor": "middle", "font-size": 9.5 }, id));
        svg.append(g);
      });
      wrap.append(svg);
      apRoot.append(pills, wrap);
    }
    renderAP();
  }

  // ---- 2. ProcessTree (interactive selection) ----
  const ptRoot = document.getElementById("process-tree-demo");
  if (ptRoot) {
    const flat = [
      { id: "1", d: 0, p: null, role: "ancestor", name: "explorer.exe", cmd: "C:\\Windows\\explorer.exe", t: "02:10:41Z" },
      { id: "2", d: 1, p: 0, role: "ancestor", name: "WINWORD.EXE", cmd: '"C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE" /n Q1_vendor_terms.docm', t: "02:14:02Z" },
      { id: "3", d: 2, p: 1, role: "triggering", name: "powershell.exe", cmd: "powershell.exe -NoP -W Hidden -Enc SQBFAFgAIAAoAE4AZQB3AC0ATwBi…Y2EuAHAAcwAxACcAKQ==", t: "02:14:09Z" },
      { id: "4", d: 3, p: 2, role: "child", name: "rundll32.exe", cmd: "rundll32.exe C:\\Users\\Public\\Music\\upd.dll,Start", t: "02:14:13Z" },
      { id: "5", d: 3, p: 2, role: "child", name: "cmd.exe", cmd: 'cmd.exe /c whoami /all & net group "Domain Admins" /domain', t: "02:14:20Z" },
      { id: "6", d: 3, p: 2, role: "child", name: "schtasks.exe", cmd: 'schtasks /create /sc minute /mo 15 /tn "OneDriveUpd"', t: "02:14:31Z" },
      { id: "7", d: 2, p: 1, role: "sibling", name: "splwow64.exe", cmd: "", t: "02:14:05Z" },
    ];
    let selId = "3";
    function renderPT() {
      ptRoot.innerHTML = "";
      const inner = document.createElement("div");
      inner.className = "exo-ptree-inner";
      const svg = el("svg", { class: "exo-ptree-rail", width: 240, height: flat.length * 40, viewBox: "0 0 240 " + flat.length * 40 });
      flat.forEach((n, i) => {
        const x = 18 + n.d * 24, y = i * 40 + 20, trig = n.role === "triggering";
        if (n.p !== null) {
          const px = 18 + flat[n.p].d * 24, py = n.p * 40 + 20;
          svg.append(el("path", { d: "M " + px + " " + (py + 5) + " L " + px + " " + y + " L " + (x - 6) + " " + y, fill: "none", stroke: "var(--hairline-strong)", "stroke-width": 1.5 }));
        }
        svg.append(el("rect", { x: x - 5, y: y - 5, width: 10, height: 10, fill: trig ? "var(--signal-red-ink)" : n.role === "ancestor" ? "var(--surface-panel)" : "var(--ink-secondary)", stroke: trig ? "var(--signal-red-ink)" : "var(--ink-primary)", "stroke-width": 1.5 }));
      });
      inner.append(svg);
      flat.forEach((n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "exo-ptree-row exo-focus";
        b.setAttribute("role", "treeitem");
        b.setAttribute("aria-selected", String(n.id === selId));
        b.setAttribute("data-role", n.role);
        b.style.paddingLeft = 36 + n.d * 24 + "px";
        b.innerHTML = '<span class="exo-ptree-name">' + n.name + '</span><span class="exo-ptree-cmd">' + n.cmd + '</span><span class="exo-ptree-time">' + n.t + "</span>";
        b.addEventListener("click", () => { selId = n.id; renderPT(); });
        inner.append(b);
      });
      ptRoot.append(inner);
    }
    renderPT();
  }

  // ---- 3. WorkflowMap (interactive node selection) ----
  const wfRoot = document.getElementById("workflow-map-demo");
  if (wfRoot) {
    const nodes = [
      { id: "tr", code: "TR", grp: "var(--viz-5)", title: "Alert ingested", sub: "severity >= high", x: 24, y: 120, status: "succeeded", isTrig: true, rows: [["Source", "Event trigger"], ["Filter", "CrowdStrike / AD"]] },
      { id: "ag", code: "AG", grp: "var(--viz-1)", title: "Triage agent", sub: "triage-identity-01", x: 316, y: 120, status: "succeeded", rows: [["Join", "all upstream"], ["Cost", "$0.04"]] },
      { id: "if", code: "IF", grp: "var(--viz-2)", title: "Tier 0 touched?", sub: "predicate branch", x: 608, y: 120, status: "succeeded", isCond: true, rows: [["True when", "asset.tier == 0"]] },
      { id: "ap", code: "AP", grp: "var(--viz-1)", title: "Analyst approval", sub: "isolate host", x: 900, y: 42, status: "waiting", rows: [["Message", "Confirm isolate DC01"], ["Timeout", "15m"]] },
      { id: "ac", code: "AC", grp: "var(--viz-6)", title: "Close benign", sub: "auto-disposition", x: 900, y: 198, status: "skipped", rows: [["Action", "close_alert"], ["Reason", "benign_true_pos"]] },
    ];
    const edges = [
      { from: "tr", to: "ag", travelled: true },
      { from: "ag", to: "if", travelled: true },
      { from: "if", to: "ap", branch: "true", travelled: true },
      { from: "if", to: "ac", branch: "false", travelled: false },
    ];
    let selId = "ag";
    function renderWF() {
      const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
      wfRoot.innerHTML = "";
      const stage = document.createElement("div");
      stage.className = "exo-wf-stage";
      stage.style.minWidth = "1170px";
      const svg = el("svg", { class: "exo-wf-edges", width: 1170, height: 340, viewBox: "0 0 1170 340" });
      edges.forEach((e) => {
        const a = byId[e.from], b = byId[e.to], sy = a.y + (e.branch === "true" ? 26 : e.branch === "false" ? 54 : 35), sx = a.x + 240, tx = b.x, ty = b.y + 35, mx = (sx + tx) / 2;
        const adj = a.id === selId || b.id === selId;
        svg.append(el("path", { d: "M " + sx + " " + sy + " C " + mx + " " + sy + ", " + mx + " " + ty + ", " + tx + " " + ty, fill: "none", stroke: adj ? "var(--signal-nominal)" : e.travelled ? "var(--ink-secondary)" : "var(--edge-stroke)", "stroke-width": adj || e.travelled ? 1.6 : 1.25 }));
        if (e.branch) {
          const plate = document.createElement("span");
          plate.className = "exo-wf-branch-plate";
          plate.style.left = mx + "px";
          plate.style.top = (sy + ty) / 2 + "px";
          plate.textContent = e.branch;
          stage.append(plate);
        }
      });
      stage.prepend(svg);
      nodes.forEach((n) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "exo-wf-node exo-focus";
        b.setAttribute("aria-selected", String(n.id === selId));
        b.setAttribute("data-status", n.status);
        b.style.cssText = "left:" + n.x + "px;top:" + n.y + "px;--exo-wf-group:" + n.grp;
        const ports = (n.isTrig ? "" : '<span class="exo-wf-port exo-wf-port-in"></span>') +
          (n.isCond ? '<span class="exo-wf-port exo-wf-port-true"></span><span class="exo-wf-port exo-wf-port-false"></span>' : '<span class="exo-wf-port exo-wf-port-out"></span>');
        const rowsHtml = n.id === selId ? '<dl class="exo-wf-rows">' + n.rows.map(([k, v]) => '<div class="exo-wf-row"><dt>' + k + "</dt><dd>" + v + "</dd></div>").join("") + "</dl>" : "";
        b.innerHTML = ports + '<div class="exo-wf-node-head"><span class="exo-wf-code">' + n.code + '</span><div><div class="exo-wf-title">' + n.title + '</div><div class="exo-wf-sub">' + n.sub + '</div></div><span class="exo-wf-status">' + n.status + "</span></div>" + rowsHtml;
        b.addEventListener("click", () => { selId = n.id; renderWF(); });
        stage.append(b);
      });
      wfRoot.append(stage);
    }
    renderWF();
  }

  // ---- 4. WorldMap (4 modes from real Natural Earth 1:110m geometry) ----
  function project(lon, lat) {
    const D = Math.PI / 180, l = lon * D, p = lat * D, p2 = p * p, p4 = p2 * p2;
    const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
    const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
    return [443.8053 + 164.2195 * x, 226.4157 - 164.2195 * y];
  }
  const arcD = (a, b) => "M " + a[0].toFixed(1) + " " + a[1].toFixed(1) + " Q " + ((a[0] + b[0]) / 2).toFixed(1) + " " + ((a[1] + b[1]) / 2 - Math.min(110, Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.28)).toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
  const SITES = [["SEA", -122.33, 47.61, 34], ["SFO", -122.42, 37.77, 61], ["CHI", -87.63, 41.88, 22], ["NYC", -74, 40.71, 88], ["GRU", -46.63, -23.55, 41], ["LON", -0.13, 51.5, 73], ["FRA", 8.68, 50.11, 56], ["BLR", 77.59, 12.97, 29], ["SIN", 103.82, 1.35, 47], ["TYO", 139.69, 35.68, null], ["SYD", 151.21, -33.87, 12]];

  fetch("../src/core/naturalEarth.ts")
    .then((r) => r.text())
    .then((src) => {
      const m = src.match(/LAND_PATH\s*=\s*"([^"]+)"/);
      if (!m) return;
      const land = m[1];
      const pos = Object.fromEntries(SITES.map(([id, lo, la]) => [id, project(lo, la)]));
      ["flow", "missile", "choropleth", "bubble"].forEach((mode) => {
        const host = document.getElementById("map-" + mode);
        if (!host) return;
        const pid = "exo-dots-" + mode;
        host.setAttribute("data-viz", "world-map");
        host.style.setProperty("--exo-land-dots", "url(#" + pid + ")");
        const svg = el("svg", { viewBox: "0 0 887.61 460", width: "100%" });
        const defs = el("defs");
        const pat = el("pattern", { id: pid, width: 6, height: 6, patternUnits: "userSpaceOnUse" });
        pat.append(el("rect", { x: 2, y: 2, width: 2, height: 2, fill: "var(--exo-land-dot)" }));
        defs.append(pat);
        svg.append(defs, el("path", { "data-viz-role": "land", d: land, "fill-rule": "nonzero" }));
        if (mode === "flow") {
          [["NYC", "LON", 9], ["LON", "FRA", 4], ["SFO", "NYC", 7], ["SIN", "SYD", 4], ["FRA", "BLR", 5], ["CHI", "SEA", 3]].forEach(([a, b, v], i) => {
            svg.append(el("path", { "data-flow": "", "data-viz-role": "arc", "data-live": i === 0 ? "true" : undefined, d: arcD(pos[a], pos[b]), fill: "none", stroke: "var(--signal-nominal)", "stroke-width": Math.max(1.2, v / 2.5) }));
          });
        } else if (mode === "missile") {
          [[[37.61, 55.75], "NYC", true, "crit"], [[37.61, 55.75], "LON", false, "crit"], [[116.4, 39.9], "SIN", false, "high"], [[116.4, 39.9], "FRA", false, "high"], [[30.52, 50.45], "LON", false, "high"]].forEach(([o, d, conf, sev]) => {
            const p = project(o[0], o[1]), st = sev === "crit" ? "var(--signal-red-ink)" : "var(--signal-amber-ink)";
            svg.append(el("path", { "data-viz-role": "arc", d: arcD(p, pos[d]), fill: "none", stroke: st, "stroke-width": conf ? 2.4 : 1.4, "stroke-dasharray": conf ? undefined : "4 4" }), el("rect", { x: p[0] - 3, y: p[1] - 3, width: 6, height: 6, fill: st }));
          });
        }
        SITES.forEach(([id, , , val]) => {
          const p = pos[id];
          if (mode === "choropleth") {
            svg.append(el("rect", { x: p[0] - 7, y: p[1] - 7, width: 14, height: 14, fill: val === null ? "transparent" : seqColor(val / 88), stroke: "var(--ink-primary)", "stroke-dasharray": val === null ? "2 2" : undefined }));
            svg.append(el("text", { "data-viz-role": "tick", x: p[0] + 10, y: p[1] + 4, "font-size": 10 }, id + " " + (val === null ? "—" : val)));
          } else if (mode === "bubble") {
            const side = val === null ? 0 : Math.max(8, Math.sqrt(val / 88) * 30);
            if (side) svg.append(el("rect", { x: p[0] - side / 2, y: p[1] - side / 2, width: side, height: side, fill: "color-mix(in srgb, var(--signal-nominal) 32%, transparent)", stroke: "var(--signal-nominal)" }));
            svg.append(el("rect", { x: p[0] - 3, y: p[1] - 3, width: 6, height: 6, fill: "transparent", stroke: "var(--ink-primary)" }));
            svg.append(el("text", { "data-viz-role": "tick", x: p[0] + side / 2 + 5, y: p[1] + 4, "font-size": 10 }, id));
          } else {
            svg.append(el("rect", { x: p[0] - 4, y: p[1] - 4, width: 8, height: 8, fill: "var(--ink-primary)" }), el("text", { "data-viz-role": "tick", x: p[0] + 7, y: p[1] + 4, "font-size": 10 }, id));
          }
        });
        host.innerHTML = "";
        host.append(svg);
      });
    })
    .catch(() => {});

  // ---- 5. Interactive Incident Replay Kit ----
  const rpRange = document.getElementById("rp-range");
  if (rpRange) {
    const START = 0, END = 100;
    const nodes = [
      { id: "tor", x: 75, y: 120, lbl: "tor-exit-4f", at: 8 },
      { id: "run", x: 250, y: 90, lbl: "gh-runner-07", at: 18 },
      { id: "mir", x: 260, y: 210, lbl: "npm-mirror-02", at: null },
      { id: "reg", x: 450, y: 120, lbl: "registry.internal", at: 36 },
      { id: "app", x: 640, y: 88, lbl: "app-prod-11", at: 58 },
      { id: "ws", x: 645, y: 210, lbl: "adm-ws-03", at: 72 },
      { id: "dc1", x: 830, y: 110, lbl: "DC01", at: 88 },
      { id: "dc2", x: 830, y: 225, lbl: "DC02", at: null },
    ];
    const edges = [["tor", "run", 8, "PR #4471"], ["run", "mir", null, "cache"], ["run", "reg", 36, "push"], ["reg", "app", 58, "pull"], ["app", "ws", 72, "RDP"], ["ws", "dc1", 88, "DCSync"], ["dc1", "dc2", null, "repl"]];
    const phases = [["Initial access", 8, 14], ["Execution", 18, 26], ["Credential access", 20, 82], ["Persistence", 58, 74], ["Lateral movement", 72, 88], ["Priv escalation", 88, 94], ["Defense evasion", 94, 100]];
    const stream = [
      [8, "02:14", "POST /hooks/gh pr=4471 actor=svc-ci-bot"],
      [18, "09:41", "node .github/actions/postinstall.js", 3],
      [22, "09:52", "cat /run/secrets/registry_token"],
      [36, "03:23", "docker push registry.internal/payments-api:latest"],
      [58, "21:07", "kubelet: pulling image payments-api:latest", 8],
      [64, "22:40", "ss -tnp | grep -E '3389|445'", 214],
      [72, "04:55", "xfreerdp /v:10.20.9.33 /u:svc_deploy /pth:9a3f…"],
      [82, "23:18", "rundll32 comsvcs.dll MiniDump 712 lsass.dmp full"],
      [88, "07:36", "lsadump::dcsync /domain:corp.local /user:krbtgt"],
      [96, "11:04", "wevtutil cl Security", 6],
    ];
    const vol = [["25", 42, 0], ["26", 486, 15], ["27", 254, 32], ["28", 173, 52], ["01", 902, 70], ["02", 2841, 86], ["03", 318, 96]];
    let t = 72, playing = false, timer = null;
    const playBtn = document.getElementById("rp-play");

    function renderReplay() {
      rpRange.value = String(t);
      document.getElementById("rp-counter").textContent = Math.round((t / 100) * 5016).toLocaleString() + " / 5,016 actions";
      const reached = [18, 36, 58, 88].filter((x) => x <= t).length;
      document.getElementById("rp-blast-count").textContent = reached + " of 4";
      document.querySelectorAll("#rp-blast-rings [data-viz-role='ring']").forEach((r, i) => r.setAttribute("data-state", i < reached ? "reached" : "rest"));
      // Chain
      const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
      const latest = Math.max(...nodes.filter((n) => n.at !== null && n.at <= t).map((n) => n.at), -1);
      const svg = el("svg", { viewBox: "0 0 920 270", width: "100%", height: 270 });
      svg.style.cssText = "display:block;min-width:740px";
      [["INTERNET", 0], ["CI / BUILD", 160], ["REGISTRY", 360], ["APP TIER", 545], ["TIER 0", 735]].forEach(([lbl, x], i) => {
        if (i > 0) svg.append(el("line", { x1: x, y1: 0, x2: x, y2: 270, stroke: "var(--exo-rule)", "stroke-dasharray": "3 3" }));
        svg.append(el("text", { "data-viz-role": "tick", x: x + 10, y: 18, "font-size": 9 }, lbl));
      });
      edges.forEach(([aId, bId, at, tag]) => {
        const a = byId[aId], b = byId[bId], lit = at !== null && at <= t, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        svg.append(el("path", { d: "M " + a.x + " " + a.y + " C " + mx + " " + a.y + ", " + mx + " " + b.y + ", " + b.x + " " + b.y, fill: "none", stroke: lit ? "var(--sev-critical-ink)" : "var(--hairline-strong)", "stroke-width": lit ? 2 : 1.2, "stroke-dasharray": lit ? undefined : "4 4" }));
        svg.append(el("rect", { x: mx - 28, y: my - 8, width: 56, height: 15, fill: "var(--surface-panel)", stroke: "var(--hairline)" }), el("text", { "data-viz-role": "tick", x: mx, y: my + 3, "text-anchor": "middle", "font-size": 8.5 }, tag));
      });
      nodes.forEach((n) => {
        const st = n.at === null || n.at > t ? "candidate" : n.at === latest ? "current" : "ignited";
        const g = el("g", { transform: "translate(" + n.x + "," + n.y + ")" });
        if (st === "current") g.append(el("rect", { x: -20, y: -20, width: 40, height: 40, fill: "none", stroke: "var(--sev-critical-ink)", "stroke-width": 1.5 }));
        g.append(el("rect", { x: -14, y: -14, width: 28, height: 28, fill: st === "candidate" ? "var(--surface-panel)" : "var(--sev-critical-ink)", stroke: st === "candidate" ? "var(--hairline-strong)" : "var(--sev-critical-ink)", "stroke-width": 1.5 }));
        g.append(el("text", { "data-viz-role": "tick", x: 0, y: 27, "text-anchor": "middle", "font-size": 9 }, n.lbl));
        svg.append(g);
      });
      const ch = document.getElementById("rp-chain"); ch.innerHTML = ""; ch.append(svg);
      // Stream
      const stEl = document.getElementById("rp-stream");
      const vis = stream.filter((s) => s[0] <= t);
      stEl.innerHTML = vis.map((s, i) => '<div data-viz-role="row" class="exo-stream-row"' + (i === vis.length - 1 ? ' data-state="current"' : "") + '><span class="exo-stream-t">' + s[1] + '</span><span class="exo-stream-cmd">' + s[2] + "</span>" + (s[3] ? '<span class="exo-stream-count">x' + s[3] + "</span>" : "") + "</div>").join("");
      // Gantt
      const gEl = document.getElementById("rp-gantt");
      gEl.innerHTML = phases.map(([lbl, a, b]) => {
        const st = t < a ? "future" : t <= b ? "active" : "past";
        return '<div class="exo-gantt-row"><span class="exo-gantt-label">' + lbl + '</span><div data-viz-role="track" class="exo-gantt-track">' + (st !== "future" ? '<div data-viz-role="span" data-state="' + st + '" class="exo-gantt-span" style="left:' + a + "%;width:" + Math.max(2, b - a) + '%"></div>' : "") + '<div data-viz-role="playhead" class="exo-gantt-playhead" style="left:' + t + '%"></div></div></div>';
      }).join("");
      // Volume bars
      const vEl = document.getElementById("rp-vol");
      vEl.innerHTML = "";
      vol.forEach(([lbl, val, at]) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "exo-vol-col exo-focus";
        b.innerHTML = '<div data-viz-role="bar" data-state="' + (at <= t ? "past" : "future") + '" class="exo-vol-bar" style="height:' + Math.max(6, (val / 2841) * 100) + '%"></div><span class="exo-vol-label">' + lbl + "</span>";
        b.addEventListener("click", () => { t = at; renderReplay(); });
        vEl.append(b);
      });
    }
    rpRange.addEventListener("input", () => { t = Number(rpRange.value); renderReplay(); });
    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      playBtn.setAttribute("data-variant", playing ? "accent" : "primary");
      if (playing) {
        if (t >= END) t = START;
        timer = setInterval(() => { t += 2; if (t >= END) { t = END; playing = false; playBtn.textContent = "Play"; playBtn.setAttribute("data-variant", "primary"); clearInterval(timer); } renderReplay(); }, 200);
      } else clearInterval(timer);
    });
    renderReplay();
  }

  // ---- 6. Investigation Lineage (CaseGraph) ----
  const cgRoot = document.getElementById("case-graph-demo");
  if (cgRoot) {
    const commits = [
      [0, "a1f4c02", "Case opened from ALT-8839 — 2 identities, 4 hosts", "KR", "09:02", "commit"],
      [0, "7d2e1b9", "Scope frozen: SQL estate, 24h window", "KR", "09:07", "commit"],
      [1, "3c90fa5", "Hypothesis: Kerberoast against svc-sqlagent", "AI", "09:11", "branch", 1],
      [2, "f18a447", "Hypothesis: WinRM lateral movement to FIN-DB01", "AI", "09:11", "branch", 1],
      [1, "b6d0e73", "4769 burst with RC4 tickets, 03:12–03:19Z", "AI", "09:24", "commit"],
      [2, "4ae5d81", "Ruled out — all WinRM matches sanctioned backup", "AI", "09:33", "rejected", null, "CLOSED"],
      [1, "d5b8c94", "Hash cracked offline; password reused on 3 accounts", "AI", "10:06", "commit"],
      [0, "0f31ea6", "Finding accepted: credential theft via Kerberoast", "MJ", "10:19", "merge", 6, "MERGED"],
      [1, "5b7f2aa", "Sweeping 3 remaining service accounts for reuse", "AI", "running", "commit"],
    ];
    const cols = ["var(--viz6-1)", "var(--viz6-5)", "var(--viz6-6)"];
    const svg = el("svg", { width: 80, height: commits.length * 38, viewBox: "0 0 80 " + commits.length * 38 });
    svg.style.cssText = "position:absolute;left:0;top:0;pointer-events:none";
    cols.forEach((c, i) => svg.append(el("line", { x1: 18 + i * 22, y1: 19, x2: 18 + i * 22, y2: commits.length * 38 - 19, stroke: c, "stroke-width": 1.5, "stroke-dasharray": i === 2 ? "3 3" : undefined, opacity: 0.45 })));
    commits.forEach(([ln, , , , at, kind, from], i) => {
      const x = 18 + ln * 22, y = i * 38 + 19, c = cols[ln];
      if (from !== undefined && from !== null) {
        const fx = 18 + commits[from][0] * 22, fy = from * 38 + 19;
        svg.append(el("path", { "data-viz-role": "edge", d: "M " + fx + " " + fy + " C " + fx + " " + y + ", " + x + " " + fy + ", " + x + " " + y, fill: "none", stroke: c, "stroke-width": 2 }));
      }
      svg.append(el("rect", { x: x - 5, y: y - 5, width: 10, height: 10, fill: at === "running" ? "var(--surface-panel)" : kind === "rejected" ? "var(--signal-red-ink)" : c, stroke: c, "stroke-width": 2 }));
    });
    cgRoot.append(svg);
    commits.forEach(([, sha, msg, chip, at, , , badge]) => {
      const row = document.createElement("div");
      row.className = "exo-case-row";
      row.innerHTML = '<span class="exo-case-sha">' + sha + '</span><span class="exo-case-msg">' + msg + "</span>" + (badge ? '<span data-kit="chip" data-size="sm" data-plain>' + badge + "</span>" : "") + '<span class="exo-case-author">' + chip + '</span><span class="exo-case-at">' + at + "</span>";
      cgRoot.append(row);
    });
  }

  // ---- 7. Density table toggle ----
  const densSeg = document.getElementById("density-seg");
  const densTbl = document.getElementById("density-table");
  if (densSeg && densTbl) {
    densSeg.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      densSeg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
      densTbl.setAttribute("data-density", b.dataset.val);
    });
  }

  // ---- 8. Atmosphere: responsive 1:1 pixel AmbientTelemetry ----
  const atmoHost = document.getElementById("ambient-telemetry-demo");
  const atmoBtn = document.getElementById("atmo-toggle");
  if (atmoHost) {
    const H = 170, INSET = 26;
    const nodes = [
      { id: "edge", x: 0.06, y: 0.72, label: "edge" },
      { id: "collector", x: 0.48, y: 0.24 },
      { id: "command", x: 0.92, y: 0.54, label: "command" },
    ];
    const hops = [
      { from: "edge", to: "collector" },
      { from: "collector", to: "command" },
    ];
    let active = true;

    function renderAtmo() {
      const W = Math.max(240, Math.round(atmoHost.clientWidth) || 640);
      const pts = Object.fromEntries(nodes.map((n) => [n.id, { x: INSET + n.x * (W - INSET * 2), y: INSET + n.y * (H - INSET * 2), label: n.label }]));
      const d = hops.map((hp) => "M " + pts[hp.from].x.toFixed(2) + " " + pts[hp.from].y.toFixed(2) + " L " + pts[hp.to].x.toFixed(2) + " " + pts[hp.to].y.toFixed(2)).join(" ");
      atmoHost.innerHTML = "";
      const svg = el("svg", { "data-viz": "ambient-telemetry", class: "exo-telemetry-svg", viewBox: "0 0 " + W + " " + H, preserveAspectRatio: "none", "aria-hidden": "true" });
      svg.append(
        el("path", { d, fill: "none", stroke: "var(--hairline)", "stroke-width": 1.5 }),
        el("path", { d, fill: "none", stroke: "var(--signal-nominal)", "stroke-width": 1.5, "stroke-dasharray": "3 11", "stroke-linecap": "butt", opacity: active ? 0.85 : 0.4 })
      );
      nodes.forEach((n) => {
        const p = pts[n.id];
        if (n.id === "command") {
          svg.append(
            el("circle", { cx: p.x.toFixed(2), cy: p.y.toFixed(2), r: 10, fill: "none", stroke: "var(--hairline-strong)", "stroke-width": 1.5 }),
            el("circle", { cx: p.x.toFixed(2), cy: p.y.toFixed(2), r: 5, fill: active ? "var(--signal-nominal)" : "var(--ink-secondary)" })
          );
          if (p.label) svg.append(el("text", { x: p.x.toFixed(2), y: (p.y + 20).toFixed(2), "text-anchor": "middle", fill: "var(--ink-secondary)", "font-size": 9, "font-family": "var(--font-mono)", "letter-spacing": "0.06em" }, p.label));
        } else {
          svg.append(el("circle", { cx: p.x.toFixed(2), cy: p.y.toFixed(2), r: 2.5, fill: "var(--ink-quiet)" }));
          if (p.label) svg.append(el("text", { x: p.x.toFixed(2), y: (p.y + 13).toFixed(2), "text-anchor": "middle", fill: "var(--ink-quiet)", "font-size": 9, "font-family": "var(--font-mono)", "letter-spacing": "0.06em" }, p.label));
        }
      });
      atmoHost.append(svg);
      const cap = document.createElement("div");
      cap.className = "exo-telemetry-caption";
      cap.textContent = "Connector telemetry — wall idle state";
      const foot = document.createElement("div");
      foot.className = "exo-telemetry-footnote";
      foot.textContent = "events flow only while events flow — silence looks still";
      const sr = document.createElement("span");
      sr.className = "exo-sr-only";
      sr.textContent = "Connector telemetry. Route: edge to command. " + (active ? "Events flowing." : "Idle.");
      atmoHost.append(cap, foot, sr);
    }

    if (atmoBtn) {
      atmoBtn.addEventListener("click", () => {
        active = !active;
        atmoBtn.textContent = "State: " + (active ? "active" : "idle");
        atmoBtn.setAttribute("aria-pressed", String(active));
        renderAtmo();
      });
    }
    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(renderAtmo).observe(atmoHost);
    }
    renderAtmo();
  }

  // ---- 9. Interactive Supermenu + Account Panel ----
  const smHost = document.getElementById("supermenu-demo");
  const smSeg = document.getElementById("sm-mode-seg");
  const smNote = document.getElementById("sm-status-note");
  if (smHost) {
    const pixelSvg = (rows, scale) => {
      const w = rows[0].length, h = rows.length;
      let rects = "";
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === "1") rects += '<rect x="' + x + '" y="' + y + '" width="1.02" height="1.02"/>';
      return '<svg width="' + w * scale + '" height="' + h * scale + '" viewBox="0 0 ' + w + " " + h + '" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">' + rects + "</svg>";
    };
    const DOWN = pixelSvg(["10001", "01010", "00100"], 2);
    const ARROW = pixelSvg(["01111", "00011", "00101", "01001", "10000"], 3);
    const pipHtml = (p) => !p ? "" : '<span class="exo-pip"' + (p.tone && p.tone !== "nominal" ? ' data-tone="' + p.tone + '"' : "") + ' title="' + p.label + '"><span aria-hidden="true" class="exo-pip-dot"></span>' + (p.count !== undefined ? '<span aria-hidden="true">' + p.count + "</span>" : "") + '<span class="exo-sr-only">' + p.label + "</span></span>";

    const NAV = [
      { key: "overview", label: "Overview", href: "#overview", current: false, entries: [] },
      {
        key: "autonomy", label: "Autonomy", current: true, pip: { tone: "warn", count: 2, label: "2 approvals waiting" },
        entries: [
          { key: "a-over", label: "Overview", href: "#autonomy", hint: "Live fleet posture and budgets" },
          { key: "a-approvals", label: "Approvals", href: "#autonomy/approvals", hint: "Actions paused for an operator", pip: { tone: "warn", count: 2, label: "2 waiting" } },
          { key: "a-runs", label: "Agent runs", href: "#autonomy/runs", hint: "Execution traces and token spend" },
          { key: "a-agents", label: "Agents", href: "#autonomy/agents", hint: "12 configured specialists" },
          { key: "a-workflows", label: "Workflows", href: "#autonomy/workflows" },
          { key: "a-schedules", label: "Schedules", href: "#autonomy/schedules" },
          { key: "a-config", label: "Configuration", href: "#autonomy/config" },
        ],
      },
      {
        key: "operate", label: "Operate", pip: { tone: "bad", count: 1, label: "1 critical alert" },
        entries: [
          { key: "o-alerts", label: "Alerts", href: "#operate/alerts", hint: "Unified triage queue", pip: { tone: "bad", count: 1, label: "1 critical" } },
          { key: "o-cases", label: "Cases", href: "#operate/cases", hint: "Active investigations and lineage" },
          { key: "o-hunt", label: "Threat hunting", href: "#operate/hunt", hint: "Saved queries and timelines" },
          { key: "o-intel", label: "Intelligence", href: "#operate/intel", hint: "Adversaries and IOC feeds" },
          { key: "o-replay", label: "Incident replay", href: "#operate/replay" },
          { key: "o-wall", label: "Wall display", href: "#operate/wall" },
        ],
      },
      {
        key: "manage", label: "Manage",
        entries: [
          { key: "m-assets", label: "Assets", href: "#manage/assets", hint: "Endpoints, identities, and tiers" },
          { key: "m-paths", label: "Attack paths", href: "#manage/paths", hint: "Reachability to Tier 0" },
          { key: "m-vulns", label: "Vulnerabilities", href: "#manage/vulns", hint: "Exposure and patch SLA" },
          { key: "m-posture", label: "Posture", href: "#manage/posture", hint: "Control coverage by domain" },
        ],
      },
      {
        key: "configure", label: "Configure",
        entries: [
          { key: "c-conn", label: "Connectors", href: "#configure/connectors", hint: "8 healthy telemetry feeds" },
          { key: "c-users", label: "Users and roles", href: "#configure/users", hint: "RBAC and SSO settings" },
          { key: "c-audit", label: "Audit log", href: "#configure/audit", hint: "Immutable operator history" },
        ],
      },
    ];
    let compact = false, openKey = "autonomy", accountOpen = false, anchorLeft = 104, anchorTop = 94;
    let swState = { dense: false, sounds: true };

    function setNote(msg) { if (smNote) smNote.textContent = msg; }

    function renderSM() {
      const active = NAV.find((i) => i.key === openKey && i.entries.length > 0);
      const firstPip = NAV.find((i) => i.pip)?.pip || null;
      const big = active ? active.entries.slice(0, 4) : [];
      const rest = active ? active.entries.slice(4) : [];

      smHost.innerHTML =
        '<header class="exo-top" data-contained="true">' +
          '<div class="exo-wrap exo-top-root" id="sm-root">' +
            '<div class="exo-brand-row">' +
              '<a href="#supermenu" class="exo-brand exo-focus" data-sm-nav="Overview">' +
                '<span class="exo-wordmark">' +
                  '<span style="font:600 19px/1 var(--font-pixel);letter-spacing:0">command</span>' +
                  '<span class="exo-wordmark-tag">Heliosphere Security</span>' +
                "</span>" +
                '<span class="exo-version">v1.0.0</span>' +
              "</a>" +
              '<span class="exo-status" title="Autonomy nominal"><span aria-hidden="true" class="exo-pip-dot"></span>Nominal<span class="exo-status-runs">4 runs</span></span>' +
              '<div class="exo-search"><div class="exo-search-field"><input type="search" placeholder="Search alerts, hosts, runs…" aria-label="Search preview" /><span class="exo-search-mark exo-mono" style="font-size:10px">/</span></div></div>' +
              '<div class="exo-top-slot"><div class="exo-actions">' +
                '<div class="exo-account-wrap">' +
                  '<button type="button" class="exo-me exo-focus" id="sm-me" aria-haspopup="menu" aria-expanded="' + accountOpen + '"' + (accountOpen ? ' data-open="true"' : "") + '>JK<span aria-hidden="true" class="exo-me-pip"></span></button>' +
                  (accountOpen ? (
                    '<div class="exo-account-panel" role="menu">' +
                      '<div class="exo-account-who"><b>Jordan Keller</b><small>Lead SOC Analyst · org-east</small></div>' +
                      '<button type="button" class="exo-account-item exo-focus" role="menuitem" data-sm-nav="Inbox"><span>Notifications</span><span class="exo-account-note">3</span></button>' +
                      '<button type="button" class="exo-account-item exo-focus" role="menuitemcheckbox" aria-checked="' + swState.dense + '" data-sm-sw="dense"><span>Dense tables</span><span class="exo-switch"' + (swState.dense ? ' data-on="true"' : "") + "></span></button>" +
                      '<button type="button" class="exo-account-item exo-focus" role="menuitemcheckbox" aria-checked="' + swState.sounds + '" data-sm-sw="sounds"><span>Alert chime</span><span class="exo-switch"' + (swState.sounds ? ' data-on="true"' : "") + "></span></button>" +
                      '<button type="button" class="exo-account-item exo-account-out exo-focus" role="menuitem" data-sm-nav="Sign out"><span>Sign out</span></button>' +
                    "</div>"
                  ) : "") +
                "</div>" +
              "</div></div>" +
            "</div>" +
            '<nav class="exo-menu-row" aria-label="Supermenu preview" id="sm-row">' +
              (compact
                ? '<button type="button" class="exo-menu-item exo-focus" data-sm-key="__all" aria-haspopup="true" aria-expanded="' + (openKey === "__all") + '">Menu' + pipHtml(firstPip) + DOWN + '</button><span class="exo-menu-item" aria-current="true">Autonomy</span>'
                : NAV.map((it) => it.entries.length === 0
                    ? '<a href="' + it.href + '" class="exo-menu-item exo-focus" data-sm-nav="' + it.label + '">' + it.label + "</a>"
                    : '<button type="button" class="exo-menu-item exo-focus" data-sm-key="' + it.key + '" aria-haspopup="true" aria-expanded="' + (openKey === it.key) + '"' + (it.current ? ' aria-current="true"' : "") + ">" + it.label + pipHtml(it.pip) + DOWN + "</button>"
                  ).join("")) +
              '<span class="exo-menu-foot"><a href="#help" class="exo-menu-item exo-focus" data-sm-nav="Help">Help' + pipHtml({ tone: "nominal", count: 1, label: "1 new note" }) + "</a></span>" +
            "</nav>" +
            (openKey === "__all" ? (
              '<div class="exo-panel exo-panel-all" role="group" aria-label="All pages" style="left:0;top:' + anchorTop + 'px">' +
                NAV.map((it) => "<section><h6>" + it.label + "</h6>" + (it.entries.length ? it.entries : [it]).map((e) => '<a href="' + e.href + '" class="exo-panel-link exo-focus" data-sm-nav="' + e.label + '">' + e.label + pipHtml(e.pip) + "</a>").join("") + "</section>").join("") +
              "</div>"
            ) : "") +
            (active ? (
              '<div class="exo-panel" role="group" aria-label="' + active.label + '" style="left:' + anchorLeft + "px;top:" + anchorTop + "px;grid-template-columns:" + (rest.length ? "1.35fr 1fr" : "1fr") + ";width:" + (rest.length ? "min(760px, calc(100% - 20px))" : "min(440px, calc(100% - 20px))") + '">' +
                "<section><h6>" + active.label + "</h6>" +
                  big.map((e) => '<a href="' + e.href + '" class="exo-panel-big exo-focus" data-sm-nav="' + active.label + " / " + e.label + '"><b>' + e.label + pipHtml(e.pip) + "</b>" + (e.hint ? "<small>" + e.hint + "</small>" : "") + ARROW + "</a>").join("") +
                "</section>" +
                (rest.length ? "<section><h6>More in " + active.label + "</h6>" + rest.map((e) => '<a href="' + e.href + '" class="exo-panel-link exo-focus" data-sm-nav="' + active.label + " / " + e.label + '">' + e.label + pipHtml(e.pip) + "</a>").join("") + "</section>" : "") +
              "</div>"
            ) : "") +
          "</div>" +
        "</header>";

      const rootEl = document.getElementById("sm-root");
      const openTrig = (key, btn) => {
        if (rootEl && btn) {
          const rr = rootEl.getBoundingClientRect(), tr = btn.getBoundingClientRect();
          const item = NAV.find((i) => i.key === key);
          const cap = key === "__all" ? rr.width : (item && item.entries.length > 4 ? 760 : 440);
          anchorLeft = Math.max(0, Math.min(tr.left - rr.left, Math.max(0, rr.width - Math.min(cap, rr.width))));
          anchorTop = tr.bottom - rr.top;
        }
        accountOpen = false;
        openKey = key;
        renderSM();
      };

      smHost.querySelectorAll("[data-sm-key]").forEach((btn) => {
        const key = btn.getAttribute("data-sm-key");
        btn.addEventListener("click", () => { openKey === key ? (openKey = null, renderSM()) : openTrig(key, btn); });
        btn.addEventListener("pointerenter", (ev) => {
          if (openKey && openKey !== key && openKey !== "__all" && ev.pointerType === "mouse") openTrig(key, btn);
        });
      });
      const meBtn = document.getElementById("sm-me");
      if (meBtn) meBtn.addEventListener("click", () => { accountOpen = !accountOpen; if (accountOpen) openKey = null; renderSM(); });
      smHost.querySelectorAll("[data-sm-sw]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.getAttribute("data-sm-sw");
          swState[k] = !swState[k];
          renderSM();
        });
      });
      smHost.querySelectorAll("[data-sm-nav]").forEach((link) => {
        link.addEventListener("click", (ev) => {
          ev.preventDefault();
          const lbl = link.getAttribute("data-sm-nav");
          openKey = null;
          accountOpen = false;
          setNote("Selected: " + lbl);
          renderSM();
        });
      });
    }

    if (smSeg) {
      smSeg.addEventListener("click", (ev) => {
        const b = ev.target.closest("button");
        if (!b) return;
        smSeg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b)));
        compact = b.dataset.val === "compact";
        openKey = compact ? "__all" : "autonomy";
        accountOpen = false;
        renderSM();
        const trig = smHost.querySelector('[data-sm-key="' + openKey + '"]');
        const rootEl = document.getElementById("sm-root");
        if (trig && rootEl) {
          const rr = rootEl.getBoundingClientRect(), tr = trig.getBoundingClientRect();
          anchorLeft = Math.max(0, tr.left - rr.left);
          anchorTop = tr.bottom - rr.top;
          renderSM();
        }
      });
    }
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && (openKey || accountOpen)) { openKey = null; accountOpen = false; renderSM(); }
    });
    document.addEventListener("pointerdown", (ev) => {
      if ((openKey || accountOpen) && !smHost.contains(ev.target)) { openKey = null; accountOpen = false; renderSM(); }
    });

    renderSM();
    requestAnimationFrame(() => {
      const trig = smHost.querySelector('[data-sm-key="autonomy"]');
      const rootEl = document.getElementById("sm-root");
      if (trig && rootEl) {
        const rr = rootEl.getBoundingClientRect(), tr = trig.getBoundingClientRect();
        anchorLeft = Math.max(0, tr.left - rr.left);
        anchorTop = tr.bottom - rr.top;
        renderSM();
      }
    });
  }

  // ---- 10. Transition curtain & loading screen previews ----
  const overlayRoot = document.getElementById("overlay-root");
  function playCurtain(tone) {
    if (!overlayRoot) return;
    const node = document.createElement("div");
    node.className = "exo-transition-curtain";
    node.setAttribute("data-tone", tone);
    node.setAttribute("data-phase", "enter");
    node.innerHTML = '<div class="exo-transition-inner"><span class="exo-transition-label">' + (tone === "lime" ? "Entering console" : "Switching workspace") + '</span><span class="exo-transition-dest">' + (tone === "lime" ? "Security Operations" : "Incident Response") + "</span></div>";
    overlayRoot.append(node);
    setTimeout(() => node.setAttribute("data-phase", "hold"), 310);
    setTimeout(() => node.setAttribute("data-phase", "exit"), 780);
    setTimeout(() => node.remove(), 1080);
  }
  function playLoading(tone) {
    if (!overlayRoot) return;
    const node = document.createElement("div");
    node.className = "exo-loading-screen";
    node.setAttribute("data-tone", tone);
    node.setAttribute("role", "status");
    const mark = tone === "lime"
      ? '<span style="font:600 32px/1 var(--font-pixel);color:#131316">command</span>'
      : '<img src="../assets/icons/favicon-exosphere.svg" alt="" width="48" height="48" />';
    node.innerHTML =
      '<div class="exo-loading-inner">' +
        '<div class="exo-loading-mark">' + mark + "</div>" +
        '<div data-kit="loading"><span data-kit="loading-pixels" aria-hidden="true"><i></i><i></i><i></i></span><span id="exo-lp-lbl">' + (tone === "lime" ? "Signing in" : "Initializing workspace") + "</span></div>" +
        '<div class="exo-loading-progress"><div class="exo-loading-bar" id="exo-lp-bar" style="width:18%"></div></div>' +
        '<div class="exo-loading-phase" id="exo-lp-phase">Verifying session</div>' +
        '<button type="button" data-kit="button" data-variant="ghost" data-size="sm" id="exo-lp-close" style="margin-top:8px">Dismiss (Esc)</button>' +
      "</div>" +
      '<div class="exo-loading-foot"><span>heliosphere-command</span><span>preview</span></div>';
    overlayRoot.append(node);
    const steps = [[52, "Loading telemetry connectors"], [86, "Syncing agent roster"], [100, "Ready"]];
    const timers = steps.map(([pct, ph], i) => setTimeout(() => {
      const bar = node.querySelector("#exo-lp-bar"), phase = node.querySelector("#exo-lp-phase");
      if (bar) bar.style.width = pct + "%";
      if (phase) phase.textContent = ph;
    }, 550 * (i + 1)));
    const close = () => { timers.forEach(clearTimeout); document.removeEventListener("keydown", onEsc); node.remove(); };
    const onEsc = (ev) => { if (ev.key === "Escape") close(); };
    timers.push(setTimeout(close, 2300));
    document.addEventListener("keydown", onEsc);
    node.querySelector("#exo-lp-close").addEventListener("click", close);
  }
  const cDark = document.getElementById("btn-curtain-dark");
  const cLime = document.getElementById("btn-curtain-lime");
  const lDark = document.getElementById("btn-load-dark");
  const lLime = document.getElementById("btn-load-lime");
  if (cDark) cDark.addEventListener("click", () => playCurtain("dark"));
  if (cLime) cLime.addEventListener("click", () => playCurtain("lime"));
  if (lDark) lDark.addEventListener("click", () => playLoading("dark"));
  if (lLime) lLime.addEventListener("click", () => playLoading("lime"));
})();
