/* ==========================================================================
   红篱笆 · 露台木桌左上角叶羊水族箱（点击轻透虚化放大＋戳羊羊互动）
   - 平时自主慢爬：圆球 → 拉长A → 圆球 → 拉长B → 圆球（永远停在圆球），很慢档(1250ms)＋柔化过渡
   - 点击桌上水族箱：极轻极透虚化菜园背景，水箱从木桌左上角丝滑放大到屏幕中央（两只羊无缝连续）
   - 放大后轻戳羊羊：拉长A → 圆球 → 拉长B → 圆球（永远停在圆球），慢档(820ms)＋柔化过渡＋冒小泡
   - 点击水箱外空白处：丝滑缩回木桌左上角
   - 白天/夜晚原图与三帧叶羊零滤镜直出
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);

  const CRUISE_SEQ = [
    { k: "ball",  stretched: false },
    { k: "long1", stretched: true  },
    { k: "ball",  stretched: false },
    { k: "long2", stretched: true  },
    { k: "ball",  stretched: false },
  ];
  const POKE_SEQ = [
    { k: "long1", stretched: true  },
    { k: "ball",  stretched: false },
    { k: "long2", stretched: true  },
    { k: "ball",  stretched: false },
  ];

  const VERY_SLOW_MS = 1250; // 很慢档（平时自己随缘逛）
  const POKE_SLOW_MS = 820;  // 慢档（被戳一下溜一小段）

  // 缸内两只叶羊的初始站位与活动范围（百分比相对 .aq-inside 内水域框）
  const SHEEP_CONFIGS = [
    {
      id: 0,
      widthPct: 28,
      x: 34, y: 79,
      minX: 20, maxX: 55,
      minY: 75, maxY: 84,
      dir: -1,
      z: 3,
      initWait: [1400, 2600],
      breatheDelay: "0s",
    },
    {
      id: 1,
      widthPct: 24.5,
      x: 63, y: 69,
      minX: 44, maxX: 79,
      minY: 64, maxY: 74,
      dir: 1,
      z: 2,
      initWait: [3400, 5600],
      breatheDelay: "-1.9s",
    },
  ];

  function computeSheepCount() {
    const qN = params.get("test_sheep");
    if (qN !== null && qN !== "") {
      return Math.max(0, Math.min(2, Number(qN) || 0));
    }
    return 2;
  }

  let hostEl = null;
  let tankBox = null;
  let insideEl = null;
  let overlayEl = null;
  let backdropEl = null;
  let zoomStageEl = null;

  let isZoomed = false;
  let isAnimating = false;
  let sheepList = [];
  let rafId = 0;
  let lastT = 0;

  function buildSheepDom(cfg) {
    const el = document.createElement("div");
    el.className = "aq-sheep";
    el.style.width = cfg.widthPct + "%";
    el.style.zIndex = String(cfg.z);
    el.innerHTML = `
      <div class="aq-sheep-shadow"></div>
      <div class="aq-sheep-body" style="animation-delay:${cfg.breatheDelay};">
        <div class="aq-sheep-set is-day">
          <img class="aq-sheep-frame on" data-k="ball"  src="img/sheep/day-ball-2.webp" alt="" draggable="false">
          <img class="aq-sheep-frame"    data-k="long1" src="img/sheep/day-long-1.webp" alt="" draggable="false">
          <img class="aq-sheep-frame"    data-k="long2" src="img/sheep/day-long-2.webp" alt="" draggable="false">
        </div>
        <div class="aq-sheep-set is-night">
          <img class="aq-sheep-frame on" data-k="ball"  src="img/sheep/night-ball.webp" alt="" draggable="false">
          <img class="aq-sheep-frame"    data-k="long1" src="img/sheep/night-long-1.webp" alt="" draggable="false">
          <img class="aq-sheep-frame"    data-k="long2" src="img/sheep/night-long-2.webp" alt="" draggable="false">
        </div>
      </div>
    `;

    const frames = { ball: [], long1: [], long2: [] };
    el.querySelectorAll(".aq-sheep-frame").forEach(img => {
      const k = img.dataset.k;
      if (frames[k]) frames[k].push(img);
    });

    const sh = {
      cfg,
      el,
      body: el.querySelector(".aq-sheep-body"),
      shadow: el.querySelector(".aq-sheep-shadow"),
      frames,
      x: cfg.x,
      y: cfg.y,
      yDrift: (Math.random() - 0.5) * 2.2,
      dir: cfg.dir,
      mode: "rest",
      seqIdx: 0,
      stretched: false,
      timer: 0,
      bobPhase: Math.random() * Math.PI * 2,
    };

    applyTransform(sh, 0);
    return sh;
  }

  function setSheepXfade(sh, stepMs) {
    sh.el.style.setProperty("--aq-xfade", Math.round(stepMs * 0.42) + "ms");
  }

  function setSheepFrame(sh, key, stretched) {
    sh.stretched = stretched;
    Object.entries(sh.frames).forEach(([k, list]) => {
      const on = k === key;
      list.forEach(img => img.classList.toggle("on", on));
    });
    sh.shadow.style.transform = stretched ? "scaleX(1.1)" : "scaleX(0.94)";
  }

  function applyTransform(sh, now) {
    const bob = Math.sin(now * 0.0017 + sh.bobPhase) * (sh.mode === "rest" ? 0.55 : 0.95);
    const flip = sh.dir < 0 ? 1 : -1;
    sh.el.style.left = sh.x.toFixed(2) + "%";
    sh.el.style.top = (sh.y + bob).toFixed(2) + "%";
    sh.el.style.transform = `translate(-50%, -50%) scaleX(${flip})`;
  }

  function enterRest(sh, customWaitRange) {
    clearTimeout(sh.timer);
    sh.mode = "rest";
    setSheepXfade(sh, VERY_SLOW_MS);
    setSheepFrame(sh, "ball", false);
    const [lo, hi] = customWaitRange || [3600, 7400];
    const waitMs = lo + Math.random() * (hi - lo);
    sh.timer = setTimeout(() => {
      if (sh.x <= sh.cfg.minX + 5) sh.dir = 1;
      else if (sh.x >= sh.cfg.maxX - 5) sh.dir = -1;
      else if (Math.random() < 0.36) sh.dir *= -1;
      sh.yDrift = (Math.random() - 0.5) * 2.4;
      startCruise(sh);
    }, waitMs);
  }

  function startCruise(sh) {
    clearTimeout(sh.timer);
    sh.mode = "cruise";
    setSheepXfade(sh, VERY_SLOW_MS);
    sh.seqIdx = 1;
    runCruiseStep(sh);
  }

  function runCruiseStep(sh) {
    if (sh.mode !== "cruise") return;
    const step = CRUISE_SEQ[sh.seqIdx];
    setSheepFrame(sh, step.k, step.stretched);
    if (sh.seqIdx >= CRUISE_SEQ.length - 1) {
      sh.timer = setTimeout(() => enterRest(sh), Math.round(VERY_SLOW_MS * 0.85));
      return;
    }
    sh.timer = setTimeout(() => {
      sh.seqIdx++;
      runCruiseStep(sh);
    }, VERY_SLOW_MS);
  }

  function spawnPokeBubbles(sh) {
    if (!insideEl) return;
    for (let i = 0; i < 3; i++) {
      const b = document.createElement("div");
      b.className = "aq-poke-bubble";
      b.style.setProperty("--sz", (3.2 + i * 1.4).toFixed(1) + "px");
      b.style.left = `calc(${sh.x.toFixed(1)}% + ${(i - 1) * (isZoomed ? 12 : 5)}px)`;
      b.style.top = `calc(${(sh.y - 8).toFixed(1)}% - ${i * (isZoomed ? 7 : 3)}px)`;
      b.style.setProperty("--dx", ((i - 1) * 6 + (Math.random() * 4 - 2)).toFixed(1) + "px");
      insideEl.appendChild(b);
      setTimeout(() => b.remove(), 1150);
    }
  }

  function pokeSheep(sh) {
    clearTimeout(sh.timer);
    if (sh.dir < 0 && sh.x <= sh.cfg.minX + 6) sh.dir = 1;
    if (sh.dir > 0 && sh.x >= sh.cfg.maxX - 6) sh.dir = -1;
    sh.yDrift = (Math.random() - 0.5) * 2.0;

    sh.mode = "poke";
    sh.seqIdx = 0;
    setSheepXfade(sh, POKE_SLOW_MS);

    sh.body.classList.remove("poke-jiggle");
    void sh.body.offsetWidth;
    sh.body.classList.add("poke-jiggle");
    spawnPokeBubbles(sh);

    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
      window.KITCHEN.sfx.pop();
    }
    runPokeStep(sh);
  }

  function runPokeStep(sh) {
    if (sh.mode !== "poke") return;
    const step = POKE_SEQ[sh.seqIdx];
    setSheepFrame(sh, step.k, step.stretched);
    if (sh.seqIdx >= POKE_SEQ.length - 1) {
      sh.timer = setTimeout(() => enterRest(sh), Math.round(POKE_SLOW_MS * 0.9));
      return;
    }
    sh.timer = setTimeout(() => {
      sh.seqIdx++;
      runPokeStep(sh);
    }, POKE_SLOW_MS);
  }

  function tick(now) {
    rafId = requestAnimationFrame(tick);
    const dt = lastT ? Math.min(50, now - lastT) : 16;
    lastT = now;
    const sec = dt / 1000;

    for (const sh of sheepList) {
      let spd = 0;
      if (sh.mode === "cruise") spd = sh.stretched ? 3.2 : 0.95;
      else if (sh.mode === "poke") spd = sh.stretched ? 6.6 : 1.9;

      if (spd > 0) {
        sh.x += sh.dir * spd * sec;
        sh.y += sh.yDrift * (spd / 6) * sec;
        if (sh.x < sh.cfg.minX) { sh.x = sh.cfg.minX; sh.dir = 1; }
        if (sh.x > sh.cfg.maxX) { sh.x = sh.cfg.maxX; sh.dir = -1; }
        if (sh.y < sh.cfg.minY) { sh.y = sh.cfg.minY; sh.yDrift = Math.abs(sh.yDrift); }
        if (sh.y > sh.cfg.maxY) { sh.y = sh.cfg.maxY; sh.yDrift = -Math.abs(sh.yDrift); }
      }
      applyTransform(sh, now);
    }
  }

  function addAmbientBubbles() {
    const specs = [
      { l: 16, b: 14, sz: 3.5, d: 5.8, delay: -1.1, dx: 4 },
      { l: 42, b: 10, sz: 2.8, d: 6.8, delay: -3.2, dx: -3 },
      { l: 68, b: 16, sz: 3.8, d: 5.4, delay: -2.0, dx: 3 },
      { l: 84, b: 12, sz: 2.6, d: 7.2, delay: -4.5, dx: -4 },
    ];
    for (const sp of specs) {
      const b = document.createElement("div");
      b.className = "aq-bubble";
      b.style.left = sp.l + "%";
      b.style.bottom = sp.b + "%";
      b.style.setProperty("--sz", sp.sz + "px");
      b.style.setProperty("--bd", sp.d + "s");
      b.style.setProperty("--bdelay", sp.delay + "s");
      b.style.setProperty("--bdx", sp.dx + "px");
      insideEl.appendChild(b);
    }
  }

  // ==========================================================================
  // 点击水族箱 → 极轻极透虚化背景＋FLIP 丝滑放大到屏幕中央；点外部缩回木桌
  // ==========================================================================
  function ensureOverlay() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "aquarium-overlay";
    overlayEl.innerHTML = `
      <div class="aq-backdrop"></div>
      <div class="aq-zoom-stage"></div>
    `;
    document.body.appendChild(overlayEl);
    backdropEl = overlayEl.querySelector(".aq-backdrop");
    zoomStageEl = overlayEl.querySelector(".aq-zoom-stage");

    backdropEl.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeZoom();
    });
  }

  function openZoom() {
    if (isZoomed || isAnimating || !hostEl || !tankBox) return;
    // 海鸥偷啄扣网期间不弹放大，优先让捕虫网流畅工作
    if (window.SEAGULL && window.SEAGULL.isActive && window.SEAGULL.isActive()) return;

    ensureOverlay();
    isAnimating = true;
    const fromRect = hostEl.getBoundingClientRect();

    // 先挂入居中容器量取目标坐标，再 FLIP 从木桌左上角原位置丝滑飞出放大
    hostEl.classList.add("is-zoomed-out");
    zoomStageEl.style.transition = "none";
    zoomStageEl.style.transform = "translate(-50%, -50%)";
    zoomStageEl.appendChild(tankBox);
    overlayEl.classList.add("visible");

    const toRect = zoomStageEl.getBoundingClientRect();
    const dx = (fromRect.left + fromRect.width / 2) - (toRect.left + toRect.width / 2);
    const dy = (fromRect.top + fromRect.height / 2) - (toRect.top + toRect.height / 2);
    const sx = toRect.width > 0 ? (fromRect.width / toRect.width) : 0.25;

    zoomStageEl.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(${sx.toFixed(4)})`;
    void zoomStageEl.offsetWidth;

    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
      window.KITCHEN.sfx.pop();
    }

    requestAnimationFrame(() => {
      overlayEl.classList.add("open");
      zoomStageEl.style.transition = "transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)";
      zoomStageEl.style.transform = "translate(-50%, -50%) scale(1)";
      setTimeout(() => {
        isZoomed = true;
        isAnimating = false;
      }, 370);
    });
  }

  function closeZoom() {
    if (!isZoomed || isAnimating || !hostEl || !tankBox || !overlayEl) return;
    isAnimating = true;

    const toRect = hostEl.getBoundingClientRect();
    const curRect = zoomStageEl.getBoundingClientRect();
    const dx = (toRect.left + toRect.width / 2) - (curRect.left + curRect.width / 2);
    const dy = (toRect.top + toRect.height / 2) - (curRect.top + curRect.height / 2);
    const sx = curRect.width > 0 ? (toRect.width / curRect.width) : 0.25;

    overlayEl.classList.remove("open");
    zoomStageEl.style.transition = "transform 0.30s cubic-bezier(0.32, 0.08, 0.24, 1)";
    zoomStageEl.style.transform = `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(${sx.toFixed(4)})`;

    setTimeout(() => {
      hostEl.appendChild(tankBox);
      hostEl.classList.remove("is-zoomed-out");
      overlayEl.classList.remove("visible");
      zoomStageEl.style.transition = "none";
      zoomStageEl.style.transform = "translate(-50%, -50%)";
      isZoomed = false;
      isAnimating = false;
    }, 310);
  }

  function onTankPointerDown(e) {
    if (window.SEAGULL && window.SEAGULL.isActive && window.SEAGULL.isActive()) return;
    e.stopPropagation();

    // 在菜园木桌上点一下 → 丝滑放大看水箱
    if (!isZoomed) {
      e.preventDefault();
      openZoom();
      return;
    }

    // 已放大时 → 直接戳最近的那只小叶羊玩！
    if (!sheepList.length || !insideEl) return;
    e.preventDefault();
    const rect = insideEl.getBoundingClientRect();
    const tx = ((e.clientX - rect.left) / rect.width) * 100;
    const ty = ((e.clientY - rect.top) / rect.height) * 100;

    const sorted = [...sheepList].sort((a, b) => {
      const da = Math.hypot(a.x - tx, a.y - ty);
      const db = Math.hypot(b.x - tx, b.y - ty);
      return da - db;
    });
    const target = (sorted[0].mode === "poke" && sorted[1] && sorted[1].mode !== "poke")
      ? sorted[1]
      : sorted[0];
    pokeSheep(target);
  }

  function init() {
    hostEl = document.getElementById("garden-aquarium");
    if (!hostEl) return;

    const count = computeSheepCount();
    hostEl.innerHTML = `
      <div class="aq-shadow"></div>
      <div class="aq-tank-box" id="aq-tank-box">
        <img class="aq-bg is-day"   src="img/sheep/aquarium.webp"       alt="叶羊水族箱" draggable="false">
        <img class="aq-bg is-night" src="img/sheep/aquarium-night.webp" alt="叶羊水族箱夜景" draggable="false">
        <div class="aq-inside" id="aq-inside"></div>
      </div>
    `;
    tankBox = hostEl.querySelector("#aq-tank-box");
    insideEl = hostEl.querySelector("#aq-inside");
    addAmbientBubbles();

    sheepList = [];
    for (let i = 0; i < count; i++) {
      const sh = buildSheepDom(SHEEP_CONFIGS[i]);
      insideEl.appendChild(sh.el);
      sheepList.push(sh);
      enterRest(sh, sh.cfg.initWait);
    }

    hostEl.classList.add("show");
    tankBox.addEventListener("pointerdown", onTankPointerDown);
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  window.AQUARIUM = {
    openZoom,
    closeZoom,
    isZoomed: () => isZoomed,
    poke: (idx) => {
      const sh = sheepList[idx || 0];
      if (sh) pokeSheep(sh);
    },
    getCount: () => sheepList.length,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
