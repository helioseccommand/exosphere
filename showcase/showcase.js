(function () {
  "use strict";

  const root = document.documentElement;
  const FIELD_PITCH = 8;
  const FIELD_CELL = 1.6;
  const FIELD_PEAK = { dark: 0.3, light: 0.34 };
  let fieldEnabled = true;
  let fieldUrl = null;

  function fieldDot(x, y, width, height) {
    if (width < 768) return { alpha: 0.24, size: FIELD_CELL };
    const cx = width * 0.84;
    const cy = Math.min(height * 0.4, 380);
    const R = Math.min(width * 0.2, 330);
    const dx = x - cx;
    const dy = y - cy;
    if (dx > 6) return { alpha: 0.24, size: FIELD_CELL };
    const r = Math.hypot(dx, dy);
    const on = (ring, w) => Math.abs(r - R * ring) < FIELD_PITCH * w;
    if (on(1, 0.6)) return { alpha: 0.6, size: 1.4 };
    if (on(1.5, 1.1)) return { alpha: 0.9, size: 2.6 };
    if (on(2.05, 1.1)) {
      const step = Math.floor((Math.atan2(dy, dx) * R * 2.05) / FIELD_PITCH);
      return ((step % 4) + 4) % 4 === 3 ? { alpha: 0.24, size: FIELD_CELL } : { alpha: 0.8, size: 2.6 };
    }
    if (r < FIELD_PITCH * 1.6) return { alpha: 1, size: 3.2 };
    if (Math.abs(dy) < 6 && r < R * 0.85 && Math.floor(r / FIELD_PITCH) % 2 === 0) return { alpha: 0.55, size: 1.6 };
    return { alpha: 0.24, size: FIELD_CELL };
  }

  function paintField() {
    if (!fieldEnabled) {
      root.style.removeProperty("--exo-field");
      root.style.removeProperty("--exo-field-size");
      return;
    }
    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const light = root.dataset.theme === "light";
    const ink = getComputedStyle(root).getPropertyValue("--ink-primary").trim() || (light ? "#131316" : "#f1f0ec");
    const peak = light ? FIELD_PEAK.light : FIELD_PEAK.dark;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const buckets = Array.from({ length: 25 }, () => []);
    for (let y = 4; y < height; y += FIELD_PITCH) {
      for (let x = 4; x < width; x += FIELD_PITCH) {
        const dot = fieldDot(x, y, width, height);
        buckets[Math.round(dot.alpha * 24)].push(x - dot.size / 2, y - dot.size / 2, dot.size);
      }
    }
    ctx.fillStyle = ink;
    buckets.forEach((cells, level) => {
      if (!level || !cells.length) return;
      ctx.globalAlpha = (level / 24) * peak;
      ctx.beginPath();
      for (let i = 0; i < cells.length; i += 3) ctx.rect(cells[i], cells[i + 1], cells[i + 2], cells[i + 2]);
      ctx.fill();
    });
    canvas.toBlob((blob) => {
      if (!blob) return;
      const next = URL.createObjectURL(blob);
      root.style.setProperty("--exo-field", 'url("' + next + '")');
      root.style.setProperty("--exo-field-size", width + "px " + height + "px");
      if (fieldUrl) URL.revokeObjectURL(fieldUrl);
      fieldUrl = next;
    }, "image/png");
  }

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(paintField, 150);
  });

  // Theme, palette, and field controls
  const themeBtn = document.getElementById("toggle-theme");
  const fieldBtn = document.getElementById("toggle-field");
  const paletteSel = document.getElementById("palette-select");

  function syncThemeLabel() {
    themeBtn.textContent = "Theme: " + (root.dataset.theme === "light" ? "light" : "dark");
  }
  themeBtn.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    root.classList.toggle("dark", next === "dark");
    root.style.colorScheme = next;
    try { next === "dark" ? localStorage.removeItem("exosphere.theme") : localStorage.setItem("exosphere.theme", next); } catch (e) {}
    syncThemeLabel();
    paintField();
    refreshSwatchValues();
  });
  fieldBtn.addEventListener("click", () => {
    fieldEnabled = !fieldEnabled;
    fieldBtn.setAttribute("aria-pressed", String(fieldEnabled));
    fieldBtn.textContent = "Field: " + (fieldEnabled ? "on" : "off");
    paintField();
  });
  paletteSel.addEventListener("change", () => {
    const val = paletteSel.value;
    if (val === "spectrum") delete root.dataset.vizPalette;
    else root.dataset.vizPalette = val;
    refreshSwatchValues();
  });

  // Token swatches
  const TOKEN_GROUPS = [
    ["Tonal steps & surfaces", ["--exo-well", "--exo-ground", "--exo-card", "--exo-lift", "--surface-void", "--surface-input", "--surface-panel", "--surface-raised", "--exo-block", "--exo-menu"]],
    ["Inks, rules & accent", ["--ink-primary", "--ink-secondary", "--ink-quiet", "--ink-disabled", "--hairline", "--hairline-strong", "--exo-lime", "--exo-lime-ink"]],
    ["Signals, severity & sequential", ["--signal-red", "--signal-red-ink", "--signal-amber", "--signal-amber-ink", "--signal-nominal", "--sev-medium-ink", "--seq-1", "--seq-2", "--seq-3", "--seq-4"]],
    ["Series (8-colour)", ["--viz-1", "--viz-2", "--viz-3", "--viz-4", "--viz-5", "--viz-6", "--viz-7", "--viz-8"]],
    ["Series (6-colour)", ["--viz6-1", "--viz6-2", "--viz6-3", "--viz6-4", "--viz6-5", "--viz6-6"]],
  ];

  const tokenGroupsEl = document.getElementById("token-groups");
  const swatchNodes = [];
  TOKEN_GROUPS.forEach(([title, names]) => {
    const wrap = document.createElement("div");
    wrap.className = "sc-col";
    const h = document.createElement("div");
    h.className = "exo-label";
    h.textContent = title;
    const grid = document.createElement("div");
    grid.className = "sc-grid sc-grid-swatches";
    names.forEach((name) => {
      const card = document.createElement("div");
      card.className = "sc-swatch";
      const chip = document.createElement("div");
      chip.className = "sc-swatch-chip";
      chip.style.background = "var(" + name + ")";
      const meta = document.createElement("div");
      meta.className = "sc-swatch-meta";
      const code = document.createElement("code");
      code.textContent = name;
      const val = document.createElement("span");
      meta.append(code, val);
      card.append(chip, meta);
      grid.append(card);
      swatchNodes.push([name, val]);
    });
    wrap.append(h, grid);
    tokenGroupsEl.append(wrap);
  });

  function refreshSwatchValues() {
    const cs = getComputedStyle(root);
    swatchNodes.forEach(([name, el]) => {
      el.textContent = cs.getPropertyValue(name).trim();
    });
  }

  // Panel tones
  const TONES = ["amber", "plum", "moss", "sky", "sand", "red", "block"];
  const toneGrid = document.getElementById("tone-grid");
  TONES.forEach((tone) => {
    const sec = document.createElement("section");
    sec.setAttribute("data-kit", "panel");
    sec.setAttribute("data-tone", tone);
    sec.innerHTML =
      '<div data-panel-head><div><div data-kit="panel-label">' +
      tone.charAt(0).toUpperCase() + tone.slice(1) +
      '</div><div data-panel-subtitle>Subject block</div></div></div>' +
      '<div class="sc-row"><button type="button" data-kit="button" data-variant="primary" data-size="sm">Primary</button>' +
      '<button type="button" data-kit="button" data-variant="danger" data-size="sm">Danger</button></div>';
    toneGrid.append(sec);
  });

  // Heatmap specimen
  const heatmap = document.getElementById("demo-heatmap");
  const levels = [1, 2, 1, 3, 4, 3, 2, 1, 1, 3, 4, 4, 2, 1, 2, 3, 2, 1, 2, 4, 3, 2, 3, 4, 1, 2, 3, 2];
  levels.forEach((lvl, i) => {
    const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    r.setAttribute("x", String((i % 7) * 40));
    r.setAttribute("y", String(Math.floor(i / 7) * 28));
    r.setAttribute("width", "38");
    r.setAttribute("height", "26");
    r.setAttribute("fill", "var(--seq-" + lvl + ")");
    heatmap.append(r);
  });

  // Interactive tabs, segmented, toggle
  document.getElementById("demo-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    e.currentTarget.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
  });
  document.getElementById("demo-seg").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    e.currentTarget.querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
  });
  document.getElementById("demo-toggle").addEventListener("click", (e) => {
    const on = e.currentTarget.getAttribute("aria-checked") === "true";
    e.currentTarget.setAttribute("aria-checked", String(!on));
  });

  // Interactive queue cards
  document.querySelectorAll(".exo-queue-card").forEach((card) => {
    card.addEventListener("click", () => {
      document.querySelectorAll(".exo-queue-card").forEach((c) => c.setAttribute("aria-pressed", String(c === card)));
    });
  });

  // Toasts
  const toastRack = document.getElementById("toast-rack");
  function showToast(state, msg, kind) {
    const el = document.createElement("div");
    el.setAttribute("data-kit", "toast");
    if (kind) el.setAttribute("data-kind", kind);
    el.innerHTML =
      '<span data-toast-state>' + state + '</span>' +
      '<span data-kit="toast-body">' + msg + '</span>' +
      '<button type="button" data-kit="toast-action">Dismiss</button>';
    el.querySelector("[data-kit='toast-action']").addEventListener("click", () => el.remove());
    toastRack.append(el);
    setTimeout(() => el.remove(), 4500);
  }
  document.getElementById("btn-toast-demo").addEventListener("click", () => showToast("Done", "Policy snapshot exported."));
  document.getElementById("open-toast-ok").addEventListener("click", () => showToast("Done", "Saved operator preferences."));
  document.getElementById("open-toast-agent").addEventListener("click", () => showToast("Agent", "Approval requested for run-8821.", "agent"));
  document.getElementById("open-toast-fail").addEventListener("click", () => showToast("Failed", "Certificate challenge timed out.", "destructive"));

  // Overlays
  const overlayRoot = document.getElementById("overlay-root");
  function closeOverlay() { overlayRoot.innerHTML = ""; }
  function openDialog(opts) {
    const tier = opts.slideOver ? "panel" : "modal";
    const kit = opts.slideOver ? "slide-over" : "dialog";
    const toneAttr = opts.tone ? ' data-tone="' + opts.tone + '"' : "";
    const confirmVariant = opts.tone === "destructive" ? "danger" : "accent";
    overlayRoot.innerHTML =
      '<div data-kit="scrim" data-tier="' + tier + '">' +
      '<div data-kit="' + kit + '"' + toneAttr + ' role="dialog" aria-modal="true">' +
      '<header data-kit="dialog-head"><div data-kit="dialog-head-main">' +
      (opts.slideOver ? "" : '<span data-kit="dialog-icon">■</span>') +
      '<div><div data-kit="dialog-eyebrow">' + opts.eyebrow + '</div><h2 data-kit="dialog-title">' + opts.title + '</h2></div></div>' +
      '<button type="button" data-kit="dialog-close" aria-label="Close">×</button></header>' +
      '<div data-kit="dialog-body"><p style="color: var(--ink-secondary);">' + opts.body + '</p></div>' +
      '<footer data-kit="dialog-foot"><button type="button" data-kit="button" data-variant="ghost" data-close>Cancel</button>' +
      '<button type="button" data-kit="button" data-variant="' + confirmVariant + '" data-close>' + opts.confirm + '</button></footer>' +
      '</div></div>';
    overlayRoot.querySelector("[data-kit='scrim']").addEventListener("mousedown", (e) => {
      if (e.target === e.currentTarget) closeOverlay();
    });
    overlayRoot.querySelectorAll("[data-kit='dialog-close'], [data-close]").forEach((b) => b.addEventListener("click", closeOverlay));
  }
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") closeOverlay(); });
  document.getElementById("btn-dialog-demo").addEventListener("click", () =>
    openDialog({ eyebrow: "Configuration", title: "Apply canonical tokens", body: "Updates all scoped surfaces to the latest token revision.", confirm: "Apply" })
  );
  document.getElementById("open-default-dlg").addEventListener("click", () =>
    openDialog({ eyebrow: "Workflow", title: "Deploy playbook", body: "Runs read-only containment checks against selected assets.", confirm: "Deploy" })
  );
  document.getElementById("open-danger-dlg").addEventListener("click", () =>
    openDialog({ eyebrow: "Destructive action", title: "Revoke API token", body: "Integrations authenticating with this key will fail immediately.", tone: "destructive", confirm: "Revoke token" })
  );
  document.getElementById("open-caution-dlg").addEventListener("click", () =>
    openDialog({ eyebrow: "Caution", title: "Pause autonomous fleet", body: "In-flight runs will finish their current step and halt.", tone: "caution", confirm: "Pause fleet" })
  );
  document.getElementById("open-slideover").addEventListener("click", () =>
    openDialog({ eyebrow: "Inspector", title: "Record metadata", body: "Slide-over sheets dock flush on the right edge behind a dashed rule.", slideOver: true, confirm: "Done" })
  );

  // Icons browser (reads directly from src/icons/*.ts without duplicating data)
  function parseGlyphMap(source) {
    const out = [];
    const re = /(?:"([a-zA-Z0-9_-]+)"|([A-Za-z0-9_]+))\s*:\s*\[([^\]]+)\]/g;
    let m;
    while ((m = re.exec(source))) {
      const name = m[1] || m[2];
      const rows = [...m[3].matchAll(/"([012]+)"/g)].map((r) => r[1]);
      if (rows.length >= 1) out.push([name, rows]);
    }
    return out;
  }

  function renderBitmapSvg(rows, size, twoInk) {
    const w = rows[0].length;
    const h = rows.length;
    let rects = "";
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = rows[y][x];
        if (c === "0") continue;
        const fill = twoInk && c === "2" ? "var(--ink-quiet)" : "currentColor";
        rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + fill + '"/>';
      }
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + w + ' ' + h + '" shape-rendering="crispEdges">' + rects + "</svg>";
  }

  let allPixelIcons = [];
  Promise.all([
    fetch("../src/icons/pixelGlyphs.ts").then((r) => r.text()),
    fetch("../src/icons/domainGlyphs.ts").then((r) => r.text()),
  ])
    .then(([pixelSrc, domainSrc]) => {
      allPixelIcons = parseGlyphMap(pixelSrc);
      const domainPart = domainSrc.split("export const STATE_BADGES")[0];
      const domainIcons = parseGlyphMap(domainPart);
      const dGrid = document.getElementById("domain-glyph-grid");
      domainIcons.forEach(([name, rows]) => {
        const cell = document.createElement("div");
        cell.className = "sc-icon-cell";
        cell.innerHTML = renderBitmapSvg(rows, 24, true) + "<span>" + name + "</span>";
        dGrid.append(cell);
      });
      renderPixelIcons("");
      document.getElementById("icon-count").textContent =
        domainIcons.length + " domain glyphs and " + allPixelIcons.length + " 8x8 UI pixel glyphs loaded from src/icons/.";
    })
    .catch(() => {
      document.getElementById("icon-count").textContent = "Serve the repository root over HTTP (python3 -m http.server 8080) to load icons.";
    });

  function renderPixelIcons(query) {
    const q = query.trim().toLowerCase();
    const grid = document.getElementById("pixel-icon-grid");
    grid.innerHTML = "";
    const filtered = q ? allPixelIcons.filter(([name]) => name.toLowerCase().includes(q)) : allPixelIcons.slice(0, 64);
    filtered.forEach(([name, rows]) => {
      const cell = document.createElement("div");
      cell.className = "sc-icon-cell";
      cell.innerHTML = renderBitmapSvg(rows, 24, false) + "<span>" + name + "</span>";
      grid.append(cell);
    });
  }
  document.getElementById("icon-filter").addEventListener("input", (e) => renderPixelIcons(e.target.value));

  syncThemeLabel();
  refreshSwatchValues();
  paintField();
})();
