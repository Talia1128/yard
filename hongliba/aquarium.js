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

  function getBJNowObj() {
    if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.getBJNow) {
      return window.SPECIAL_PROPS.getBJNow();
    }
    const d = new Date(Date.now() + 8 * 3600e3);
    return {
      calDate: d.toISOString().slice(0, 10),
      hh: d.getUTCHours(),
      mm: d.getUTCMinutes(),
    };
  }

  function getStoreData() {
    const K = window.KITCHEN;
    if (K && K.getData) return K.getData();
    return (window.HONGLIBA && window.HONGLIBA.store && window.HONGLIBA.store.data) || null;
  }

  // 每只叶羊活两周，周日晚 22:00 以后更新过期状态；周日 18:00–22:00 没抓到海鸥则不新增，可能减到 0
  function getLivingSheepRecords() {
    const d = getStoreData();
    if (!d || !Array.isArray(d.leafSheep)) return [];
    const now = getBJNowObj();
    const pad2 = n => String(n).padStart(2, "0");
    const nowIso = `${now.calDate}T${pad2(now.hh)}:${pad2(now.mm)}`;
    return d.leafSheep.filter(sh => {
      if (!sh || !sh.expiresAt) return false;
      const expIso = String(sh.expiresAt).includes("T") ? String(sh.expiresAt) : `${sh.expiresAt}T22:00`;
      return nowIso < expIso;
    });
  }

  function computeSheepCount() {
    const qN = params.get("test_sheep");
    if (qN !== null && qN !== "") {
      return Math.max(0, Math.min(2, Number(qN) || 0));
    }
    if (params.get("demo") === "1") return 2;
    return Math.min(2, getLivingSheepRecords().length);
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
    sh.shadow.style.transform = stretched
      ? "translate(-5%, -2%) scale(1.04, 0.92) rotate(-7deg)"
      : "translate(0, 0) scale(0.96, 1) rotate(-3deg)";
  }

  function applyTransform(sh) {
    const flip = sh.dir < 0 ? 1 : -1;
    sh.el.style.left = sh.x.toFixed(2) + "%";
    sh.el.style.top = sh.y.toFixed(2) + "%";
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

  function syncSheep() {
    if (!insideEl) return;
    const targetCount = computeSheepCount();
    while (sheepList.length > targetCount) {
      const removed = sheepList.pop();
      if (removed) {
        clearTimeout(removed.timer);
        if (removed.el && removed.el.parentNode) removed.el.remove();
      }
    }
    while (sheepList.length < targetCount && sheepList.length < SHEEP_CONFIGS.length) {
      const cfg = SHEEP_CONFIGS[sheepList.length];
      const sh = buildSheepDom(cfg);
      insideEl.appendChild(sh.el);
      sheepList.push(sh);
      enterRest(sh, sh.cfg.initWait);
    }
  }

  function isSeagullBlockingTank() {
    const sg = window.SEAGULL;
    if (!sg) return false;
    if (sg.isHoldingNet && sg.isHoldingNet()) return true;
    if (sg.isMoonfruitActive && sg.isMoonfruitActive()) return true;
    return false;
  }

  function openZoom() {
    if (isZoomed || isAnimating || !hostEl || !tankBox) return;
    // 周日月光果守卫或正在举网扣海鸥期间不弹放大，优先让捕虫网流畅工作
    if (isSeagullBlockingTank()) return;

    if (window.SEAGULL && window.SEAGULL.setPaused) {
      window.SEAGULL.setPaused(true);
    }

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
      if (window.SEAGULL && window.SEAGULL.setPaused) {
        window.SEAGULL.setPaused(false);
      }
    }, 310);
  }

  function onTankPointerDown(e) {
    if (isSeagullBlockingTank()) return;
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
    syncSheep();

    hostEl.classList.add("show");
    tankBox.addEventListener("pointerdown", onTankPointerDown);
    if (!rafId) rafId = requestAnimationFrame(tick);
    // 每 30 秒核对一次两周/周日 22:00 过期状态，整点跨过自动更新缸内羊羊数量
    setInterval(syncSheep, 30000);

    initMoonlightBottle();
  }

  // ==========================================================================
  // 露台木桌右侧红圈：月光瓶（点住拖起 → 松手倾斜 → 倒出微微发亮的月光）
  // ==========================================================================
  let mlBottleEl = null;
  let mlDragRig = null;
  let mlFxLayer = null;
  let mlBusy = false;
  let mlDrag = null;

  function getMoonlightCount() {
    if (params.get("demo") === "1" || params.get("test_prop") === "moonlight") return 4;
    const K = window.KITCHEN;
    const d = (K && K.getData && K.getData()) || (window.HONGLIBA && window.HONGLIBA.store && window.HONGLIBA.store.data);
    if (!d) return 1; // 数据尚未拉回前先占位，拉回后按真实库存同步
    return (d.basket && Number(d.basket["月光"])) || 0;
  }

  function syncMoonlight() {
    if (!mlBottleEl) return;
    const n = getMoonlightCount();
    mlBottleEl.classList.toggle("show", n > 0);
  }

  function ensureMoonlightOverlays() {
    if (!mlFxLayer) {
      mlFxLayer = document.createElement("div");
      mlFxLayer.id = "moonlight-pour-fx";
      document.body.appendChild(mlFxLayer);
    }
    if (!mlDragRig) {
      mlDragRig = document.createElement("div");
      mlDragRig.id = "moonlight-drag-rig";
      mlDragRig.innerHTML = `
        <div class="ml-drag-body">
          <img class="ml-drag-img is-upright" src="img/props/moonlight-bottle.webp" alt="" draggable="false">
          <img class="ml-drag-img is-pour"    src="img/props/moonlight-pour.webp"   alt="" draggable="false">
        </div>
      `;
      document.body.appendChild(mlDragRig);
    }
  }

  function isPointOverAquarium(x, y) {
    if (!hostEl || !hostEl.classList.contains("show") || isZoomed) return false;
    const r = hostEl.getBoundingClientRect();
    if (r.width <= 0) return false;
    return x >= r.left - 44 && x <= r.right + 56 && y >= r.top - 72 && y <= r.bottom + 32;
  }

  function spawnMoonlightStream(spoutX, spoutY, dropH, intoTank) {
    if (!mlFxLayer) return;
    const landX = spoutX - 4;
    const landY = spoutY + dropH;

    // 1) 微微发亮的柔韧月光水流丝带
    const wrap = document.createElement("div");
    wrap.className = "ml-stream-wrap";
    wrap.style.left = spoutX.toFixed(1) + "px";
    wrap.style.top = spoutY.toFixed(1) + "px";
    wrap.style.setProperty("--stream-h", Math.max(36, Math.round(dropH)) + "px");
    wrap.innerHTML = `<div class="ml-stream-core"></div><div class="ml-stream-shimmer"></div>`;
    mlFxLayer.appendChild(wrap);
    setTimeout(() => wrap.remove(), 1800);

    // 2) 珠光微亮月光小水滴与细碎星尘接连倾泻
    const colors = ["#ffffff", "#e2ecff", "#e8dcff", "#fff5dc", "#d4ecff"];
    for (let i = 0; i < 20; i++) {
      const delay = 110 + i * 68;
      setTimeout(() => {
        if (!mlFxLayer) return;
        const drop = document.createElement("div");
        drop.className = "ml-drop";
        const sz = 3.2 + (i % 4) * 1.4;
        drop.style.width = sz + "px";
        drop.style.height = sz + "px";
        drop.style.left = (spoutX + (Math.random() - 0.5) * 7).toFixed(1) + "px";
        drop.style.top = (spoutY + 2).toFixed(1) + "px";
        drop.style.setProperty("--mc", colors[i % colors.length]);
        drop.style.setProperty("--dx", (-6 + (Math.random() - 0.5) * 18).toFixed(1) + "px");
        drop.style.setProperty("--dy", (dropH + (Math.random() - 0.3) * 14).toFixed(1) + "px");
        drop.style.setProperty("--dd", (0.72 + Math.random() * 0.32).toFixed(2) + "s");
        mlFxLayer.appendChild(drop);
        setTimeout(() => drop.remove(), 1150);
      }, delay);
    }

    // 3) 落点扩散出 3 圈微微发亮的柔光涟漪
    const rippleCount = intoTank ? 3 : 2;
    for (let i = 0; i < rippleCount; i++) {
      setTimeout(() => {
        if (!mlFxLayer) return;
        const rip = document.createElement("div");
        rip.className = "ml-ripple";
        const sz = intoTank ? (34 + i * 12) : (26 + i * 10);
        rip.style.width = sz + "px";
        rip.style.height = sz + "px";
        rip.style.left = landX.toFixed(1) + "px";
        rip.style.top = landY.toFixed(1) + "px";
        mlFxLayer.appendChild(rip);
        setTimeout(() => rip.remove(), 1200);
      }, 340 + i * 360);
    }

    // 4) 如果倒进水箱：缸内水里飘落柔和微光点，两只小叶羊开心扭动冒泡泡
    if (intoTank && insideEl) {
      for (let i = 0; i < 10; i++) {
        setTimeout(() => {
          if (!insideEl) return;
          const m = document.createElement("div");
          m.className = "ml-tank-mote";
          const sz = 2.6 + (i % 3) * 1.2;
          m.style.width = sz + "px";
          m.style.height = sz + "px";
          m.style.left = (24 + Math.random() * 52).toFixed(1) + "%";
          m.style.top = (6 + Math.random() * 14).toFixed(1) + "%";
          m.style.setProperty("--mdx", ((Math.random() - 0.5) * 16).toFixed(1) + "px");
          m.style.setProperty("--mdy", (24 + Math.random() * 26).toFixed(1) + "px");
          m.style.setProperty("--md", (1.6 + Math.random() * 0.9).toFixed(2) + "s");
          insideEl.appendChild(m);
          setTimeout(() => m.remove(), 2600);
        }, 280 + i * 130);
      }
      setTimeout(() => { if (sheepList[0]) pokeSheep(sheepList[0]); }, 480);
      setTimeout(() => { if (sheepList[1]) pokeSheep(sheepList[1]); }, 820);
    }
  }

  async function maybePersistMoonlightFeed() {
    const isDryRun = !!(params.get("t") || params.get("d") || params.get("demo") === "1" || params.get("test_prop"));
    if (isDryRun) return;
    const K = window.KITCHEN;
    const d = getStoreData();
    if (!d) return;
    // 只有真实水箱里还有活着的小叶羊、库存有月光、且今天还没喂过时才扣 1 瓶（当天重复倒着玩不重复扣瓶）
    const living = getLivingSheepRecords();
    const stock = (d.basket && Number(d.basket["月光"])) || 0;
    if (living.length === 0 || stock <= 0) return;

    const today = (window.HONGLIBA && window.HONGLIBA.todayKey) ? window.HONGLIBA.todayKey() : getBJNowObj().calDate;
    const needsFeed = living.some(s => s && s.lastFedAt !== today);
    if (!needsFeed) return;

    const livingIds = new Set(living.map(s => s && s.id));
    const mutator = (data) => {
      data.basket = data.basket || {};
      if ((data.basket["月光"] || 0) > 0) data.basket["月光"] -= 1;
      if (Array.isArray(data.leafSheep)) {
        data.leafSheep.forEach(s => {
          if (s && (!livingIds.size || livingIds.has(s.id))) s.lastFedAt = today;
        });
      }
    };
    try {
      if (K && K.saveData) await K.saveData(mutator, `红篱笆：倾倒一瓶月光喂水族箱里的小叶羊 (${today})`);
      else if (window.HONGLIBA && window.HONGLIBA.commit && window.HONGLIBA.getKey && window.HONGLIBA.getKey()) {
        await window.HONGLIBA.commit(mutator, `红篱笆：倾倒一瓶月光喂水族箱里的小叶羊 (${today})`);
      }
      syncMoonlight();
    } catch (err) {}
  }

  function finishMoonlightPour(dropX, dropY, baseW) {
    if (!mlDragRig) return;
    mlBusy = true;

    const overTank = isPointOverAquarium(dropX, dropY);
    if (hostEl) hostEl.classList.remove("ml-target");

    const pw = Math.max(58, Math.min(76, baseW * 1.56));
    const ph = pw * (399 / 420);

    let cx, cy, spoutX, spoutY, dropH;
    if (overTank && hostEl) {
      const aqRect = hostEl.getBoundingClientRect();
      const waterX = aqRect.left + aqRect.width * 0.50;
      const waterY = aqRect.top + aqRect.height * 0.19;
      spoutX = waterX;
      spoutY = aqRect.top - 14;
      cx = spoutX + pw * 0.37;
      cy = spoutY - ph * 0.27;
      dropH = Math.max(36, waterY - spoutY + 8);
    } else {
      cx = Math.max(pw * 0.54, Math.min(window.innerWidth - pw * 0.44, dropX + pw * 0.14));
      cy = Math.max(ph * 0.54, Math.min(window.innerHeight - 150, dropY - 18));
      spoutX = cx - pw * 0.37;
      spoutY = cy + ph * 0.27;
      dropH = Math.min(112, Math.max(62, window.innerHeight - spoutY - 40));
    }

    mlDragRig.classList.remove("is-dragging");
    mlDragRig.style.transition = "left 0.22s ease-out, top 0.22s ease-out, width 0.22s ease-out, height 0.22s ease-out";
    mlDragRig.style.width = pw.toFixed(1) + "px";
    mlDragRig.style.height = ph.toFixed(1) + "px";
    mlDragRig.style.left = cx.toFixed(1) + "px";
    mlDragRig.style.top = cy.toFixed(1) + "px";
    mlDragRig.classList.add("is-pouring");

    if (window.KITCHEN && window.KITCHEN.sfx) {
      if (window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      if (overTank && window.KITCHEN.sfx.win) setTimeout(() => window.KITCHEN.sfx.win(), 520);
    }

    setTimeout(() => {
      spawnMoonlightStream(spoutX, spoutY, dropH, overTank);
    }, 150);

    if (overTank) maybePersistMoonlightFeed();

    // 倾倒结束后缓缓直起身子，丝滑飞回木桌红圈位置
    setTimeout(() => {
      if (!mlDragRig || !mlBottleEl) { mlBusy = false; return; }
      const home = mlBottleEl.getBoundingClientRect();
      mlDragRig.classList.remove("is-pouring");
      mlDragRig.style.transition = "left 0.38s cubic-bezier(0.22, 1, 0.36, 1), top 0.38s cubic-bezier(0.22, 1, 0.36, 1), width 0.34s ease, height 0.34s ease";
      mlDragRig.style.width = Math.max(28, home.width).toFixed(1) + "px";
      mlDragRig.style.height = Math.max(42, home.height).toFixed(1) + "px";
      mlDragRig.style.left = (home.left + home.width / 2).toFixed(1) + "px";
      mlDragRig.style.top = (home.top + home.height / 2).toFixed(1) + "px";

      setTimeout(() => {
        if (mlDragRig) {
          mlDragRig.classList.remove("active");
          mlDragRig.style.transition = "none";
        }
        if (mlBottleEl) mlBottleEl.classList.remove("is-hidden-drag");
        syncMoonlight();
        mlBusy = false;
      }, 390);
    }, 1880);
  }

  function initMoonlightBottle() {
    mlBottleEl = document.getElementById("table-moonlight");
    if (!mlBottleEl) return;
    mlBottleEl.innerHTML = `
      <div class="ml-shadow"></div>
      <img class="ml-bottle-img" src="img/props/moonlight-bottle.webp" alt="一瓶月光" draggable="false">
    `;
    syncMoonlight();

    mlBottleEl.addEventListener("pointerdown", (e) => {
      if (mlBusy || isZoomed) return;
      e.preventDefault();
      e.stopPropagation();
      ensureMoonlightOverlays();

      const rect = mlBottleEl.getBoundingClientRect();
      const dragW = Math.max(42, rect.width * 1.12);
      const dragH = dragW * (320 / 214);

      mlDrag = { pointerId: e.pointerId, baseW: rect.width, x: e.clientX, y: e.clientY };
      try { mlBottleEl.setPointerCapture(e.pointerId); } catch (_) {}

      mlBottleEl.classList.add("is-hidden-drag");
      mlDragRig.style.transition = "none";
      mlDragRig.style.width = dragW.toFixed(1) + "px";
      mlDragRig.style.height = dragH.toFixed(1) + "px";
      mlDragRig.style.left = e.clientX.toFixed(1) + "px";
      mlDragRig.style.top = (e.clientY - 22).toFixed(1) + "px";
      mlDragRig.classList.remove("is-pouring");
      mlDragRig.classList.add("active", "is-dragging");

      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
        window.KITCHEN.sfx.pop();
      }
    });

    mlBottleEl.addEventListener("pointermove", (e) => {
      if (!mlDrag || e.pointerId !== mlDrag.pointerId || !mlDragRig) return;
      e.preventDefault();
      e.stopPropagation();
      mlDrag.x = e.clientX;
      mlDrag.y = e.clientY;
      mlDragRig.style.left = e.clientX.toFixed(1) + "px";
      mlDragRig.style.top = (e.clientY - 22).toFixed(1) + "px";
      if (hostEl) {
        hostEl.classList.toggle("ml-target", isPointOverAquarium(e.clientX, e.clientY));
      }
    });

    const onRelease = (e) => {
      if (!mlDrag || e.pointerId !== mlDrag.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      const { x, y, baseW } = mlDrag;
      mlDrag = null;
      try { mlBottleEl.releasePointerCapture(e.pointerId); } catch (_) {}
      finishMoonlightPour(x, y, baseW);
    };
    mlBottleEl.addEventListener("pointerup", onRelease);
    mlBottleEl.addEventListener("pointercancel", onRelease);
  }

  window.AQUARIUM = {
    openZoom,
    closeZoom,
    syncSheep,
    syncMoonlight,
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
