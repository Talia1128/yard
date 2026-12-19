/* ==========================================================================
   红篱笆 · 花田扑扑（双花园两段式选花转盘）
   - 阶段 1：主花花园（12 种），点击右上角蝴蝶玫瑰音符 → 音符摇摆 → 蝴蝶慢飞 8 秒停花 2 秒 × 3 次
   - 电影感转场：主花选完后蝴蝶向右飞出石矮墙 → 镜头柔光右滑切入副花小径 → 蝴蝶从左侧飞入悬停
   - 阶段 2：副花花园（6 种），再次点击右上角蝴蝶玫瑰音符 → 音符摇摆 → 蝴蝶慢飞 8 秒停花 2 秒 × 3 次
   - 结算：浮出 p3 珠光白蕾丝清单卡，左 3 主花＋右 3 副花共 6 块铭牌，重复品种微发光，点 Collect 收下
   ========================================================================== */
(function () {
  "use strict";

  const STAGE_W = 852;
  const STAGE_H = 1750;

  // 主花 12 种（garden-main.png 实测花心坐标，多朵同品种支持备用花心）
  const MAIN_FLOWERS = [
    { id: "rose",           name: "玫瑰",       plate: "plates/rose.webp",           x: 14.2, y: 23.0, r: 10.6, alts: [[19.0, 32.5]] },
    { id: "sunflower",      name: "向日葵",     plate: "plates/sunflower.webp",      x: 46.8, y: 26.8, r: 12.2, alts: [[32.5, 21.8], [59.8, 23.2]] },
    { id: "osmanthus",      name: "桂花",       plate: "plates/osmanthus.webp",      x: 85.5, y: 20.5, r: 11.8, alts: [] },
    { id: "camellia",       name: "山茶花",     plate: "plates/camellia.webp",       x: 80.8, y: 30.2, r: 9.8,  alts: [[88.0, 36.2]] },
    { id: "lotus",          name: "荷花",       plate: "plates/lotus.webp",          x: 32.8, y: 40.5, r: 11.2, alts: [] },
    { id: "waterlily",      name: "睡莲",       plate: "plates/waterlily.webp",      x: 56.8, y: 49.0, r: 8.8,  alts: [[64.2, 46.5]] },
    { id: "lily",           name: "百合",       plate: "plates/lily.webp",           x: 18.5, y: 49.2, r: 11.2, alts: [[15.2, 58.0]] },
    { id: "gardenia",       name: "栀子花",     plate: "plates/gardenia.webp",       x: 88.2, y: 49.2, r: 9.2,  alts: [[81.5, 55.5]] },
    { id: "ranunculus",     name: "洋牡丹",     plate: "plates/ranunculus.webp",     x: 59.5, y: 66.8, r: 10.8, alts: [[65.2, 60.8]] },
    { id: "tulip",          name: "郁金香",     plate: "plates/tulip.webp",          x: 19.8, y: 68.2, r: 10.2, alts: [[10.2, 71.2], [27.5, 71.0]] },
    { id: "hyacinth",       name: "风信子",     plate: "plates/hyacinth.webp",       x: 40.5, y: 75.2, r: 10.8, alts: [[52.8, 79.0]] },
    { id: "grape_hyacinth", name: "葡萄风信子", plate: "plates/grape_hyacinth.webp", x: 80.8, y: 75.5, r: 11.0, alts: [] },
  ];

  // 副花 6 种（garden-sub.jpeg 实测花心坐标）
  const SUB_FLOWERS = [
    { id: "babys_breath",   name: "满天星", plate: "plates/babys_breath.webp",   x: 66.5, y: 26.5, r: 13.5, alts: [[52.0, 31.2]] },
    { id: "calla_lily",     name: "马蹄莲", plate: "plates/calla_lily.webp",     x: 23.5, y: 41.2, r: 11.5, alts: [[13.8, 44.8], [28.2, 48.2]] },
    { id: "velvet_flower",  name: "天鹅绒", plate: "plates/velvet_flower.webp",  x: 72.5, y: 45.8, r: 12.2, alts: [[61.5, 51.8], [86.8, 52.0]] },
    { id: "lily_of_valley", name: "铃兰",   plate: "plates/lily_of_valley.webp", x: 14.5, y: 65.5, r: 12.0, alts: [] },
    { id: "daisy",          name: "小雏菊", plate: "plates/daisy.webp",          x: 76.8, y: 75.8, r: 13.5, alts: [] },
    { id: "forget_me_not",  name: "勿忘我", plate: "plates/forget_me_not.webp",  x: 33.5, y: 81.8, r: 14.0, alts: [] },
  ];

  // 清单卡 6 块铭牌精确坐标（左列 3 主花，右列 3 副花，对应汐汐画的 6 条红线）
  const PLATE_COORDS = {
    main: [
      { left: 32.5, top: 39.2 },
      { left: 32.5, top: 52.5 },
      { left: 32.5, top: 65.8 },
    ],
    sub: [
      { left: 66.0, top: 39.2 },
      { left: 66.0, top: 52.5 },
      { left: 66.0, top: 65.8 },
    ],
  };

  const DEFAULT_OPTS = {
    mainRounds: 3,
    subRounds: 3,
    flyMs: 8000,
    landMs: 2000,
    assetBase: "img/flower/",
    onStartStage: null,
    onLand: null,
    onComplete: null,
    onCollect: null,
  };

  // --- 数学工具 ---
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOutSine = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

  function shortestAngleDelta(fromDeg, toDeg) {
    return ((toDeg - fromDeg + 180) % 360 + 360) % 360 - 180;
  }

  function evalCatmullRom(pts, u) {
    const n = pts.length - 1;
    if (n <= 0) return { x: pts[0].x, y: pts[0].y, dx: 0, dy: -1 };
    const scaled = clamp(u, 0, 1) * n;
    const idx = Math.min(n - 1, Math.floor(scaled));
    const t = scaled - idx;
    const p0 = pts[Math.max(0, idx - 1)];
    const p1 = pts[idx];
    const p2 = pts[Math.min(n, idx + 1)];
    const p3 = pts[Math.min(n, idx + 2)];
    const t2 = t * t;
    const t3 = t2 * t;
    const x = 0.5 * (
      (2 * p1.x) + (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
    );
    const y = 0.5 * (
      (2 * p1.y) + (-p0.y + p2.y) * t +
      (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
      (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3
    );
    const dx = 0.5 * (
      (-p0.x + p2.x) +
      2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t +
      3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t2
    );
    const dy = 0.5 * (
      (-p0.y + p2.y) +
      2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t +
      3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t2
    );
    return { x, y, dx, dy };
  }

  function createOrganicTimeWarp(hesitateAt) {
    const N = 160;
    const lut = new Float64Array(N + 1);
    let acc = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // 极轻柔起飞 + 途经花上略停顿 + 悠然慢降落
      const takeoff = 0.08 + 0.92 * smoothstep(0.0, 0.26, t);
      const landing = 0.05 + 0.95 * (1 - smoothstep(0.68, 1.0, t));
      const dH = (t - hesitateAt) / 0.13;
      const hesitate = 1 - 0.28 * Math.exp(-dH * dH);
      const speed = takeoff * landing * hesitate;
      if (i > 0) acc += speed;
      lut[i] = acc;
    }
    const total = lut[N] || 1;
    for (let i = 0; i <= N; i++) lut[i] /= total;

    return function warp(t) {
      const x = clamp(t, 0, 1) * N;
      const i = Math.min(N - 1, Math.floor(x));
      const f = x - i;
      return lut[i] + (lut[i + 1] - lut[i]) * f;
    };
  }

  function buildFlightPath(fromPt, targetSpot, pool) {
    const pts = [{ x: fromPt.x, y: fromPt.y }];

    const riseAngle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.1;
    const riseDist = 7 + Math.random() * 4;
    pts.push({
      x: clamp(fromPt.x + Math.cos(riseAngle) * riseDist, 14, 86),
      y: clamp(fromPt.y + Math.sin(riseAngle) * riseDist * 0.65, 13, 84),
    });

    const candidates = pool.filter(f => f.id !== targetSpot.id);
    let prev = pts[pts.length - 1];
    for (let k = 0; k < 2; k++) {
      let best = null;
      let bestScore = -Infinity;
      for (let tries = 0; tries < 10; tries++) {
        const c = candidates[Math.floor(Math.random() * candidates.length)];
        const dPrev = Math.hypot(c.x - prev.x, (c.y - prev.y) * 1.25);
        const dTarget = Math.hypot(c.x - targetSpot.x, (c.y - targetSpot.y) * 1.25);
        const score = -Math.abs(dPrev - 30) + (k === 1 ? -Math.abs(dTarget - 28) : 0) + Math.random() * 8;
        if (dPrev > 14 && dTarget > 12 && score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      const chosen = best || candidates[Math.floor(Math.random() * candidates.length)];
      const wp = {
        x: clamp(chosen.x + (Math.random() - 0.5) * 6, 14, 86),
        y: clamp(chosen.y - 2.5 + (Math.random() - 0.5) * 4, 14, 85),
      };
      pts.push(wp);
      prev = wp;
    }

    const side = prev.x < targetSpot.x ? -1 : 1;
    pts.push({
      x: clamp(targetSpot.x + side * (6 + Math.random() * 4), 12, 88),
      y: clamp(targetSpot.y + (3.5 + Math.random() * 3.5), 14, 90),
    });
    pts.push({ x: targetSpot.x, y: targetSpot.y });

    return {
      pts,
      warp: createOrganicTimeWarp(0.45 + Math.random() * 0.14),
      landHeading: (side < 0 ? 18 : -18) + (Math.random() - 0.5) * 16,
      swayPhase: Math.random() * Math.PI * 2,
      glideWindow: 0.36 + Math.random() * 0.18,
    };
  }

  function createGlowEl(x, y, r) {
    const el = document.createElement("div");
    el.className = "fw-flower-glow";
    el.style.left = x + "%";
    el.style.top = y + "%";
    el.style.width = (r * 2) + "%";
    el.style.aspectRatio = "1 / 1";
    el.innerHTML = `
      <div class="fw-glow-aura"></div>
      <div class="fw-glow-core"></div>
      <div class="fw-sparkle" style="--sx:22%;--sy:26%;--sd:2.2s;--sdelay:-0.2s"></div>
      <div class="fw-sparkle" style="--sx:78%;--sy:30%;--sd:2.6s;--sdelay:-0.9s"></div>
      <div class="fw-sparkle" style="--sx:68%;--sy:78%;--sd:2.0s;--sdelay:-1.4s"></div>
      <div class="fw-sparkle" style="--sx:28%;--sy:74%;--sd:2.4s;--sdelay:-0.6s"></div>
      <div class="fw-sparkle" style="--sx:50%;--sy:14%;--sd:2.8s;--sdelay:-1.1s"></div>
    `;
    return el;
  }

  function triggerLandBurst(glowEl) {
    const ripple = document.createElement("div");
    ripple.className = "fw-ripple";
    glowEl.appendChild(ripple);
    setTimeout(() => ripple.remove(), 1300);

    for (let i = 0; i < 7; i++) {
      const m = document.createElement("div");
      m.className = "fw-mote";
      const ang = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.45;
      const dist = 24 + Math.random() * 26;
      m.style.setProperty("--mx", (Math.cos(ang) * dist).toFixed(1) + "px");
      m.style.setProperty("--my", (Math.sin(ang) * dist - 10).toFixed(1) + "px");
      m.style.animationDelay = (i * 0.045) + "s";
      glowEl.appendChild(m);
      setTimeout(() => m.remove(), 1550);
    }
  }

  function mount(container, userOpts) {
    const opts = Object.assign({}, DEFAULT_OPTS, userOpts || {});
    const base = opts.assetBase.replace(/\/?$/, "/");

    container.innerHTML = `
      <div class="fw-root">
        <div class="fw-stage">
          <div class="fw-world-track">
            <div class="fw-scene fw-scene-main">
              <img class="fw-bg" src="${base}garden-main.jpeg?v=2" alt="主花花园" draggable="false">
              <div class="fw-glow-layer fw-glow-main"></div>
            </div>
            <div class="fw-scene fw-scene-sub">
              <img class="fw-bg" src="${base}garden-sub.jpeg" alt="副花花园" draggable="false">
              <div class="fw-glow-layer fw-glow-sub"></div>
            </div>
          </div>

          <div class="fw-sun-veil"></div>
          <div class="fw-trail-layer"></div>

          <div class="fw-bf-layer">
            <div class="fw-bf-shadow-wrap">
              <div class="fw-bf-rig">
                <img class="fw-bf-part fw-bf-wing-l" src="${base}butterfly-wing-left.webp" alt="" draggable="false">
                <img class="fw-bf-part fw-bf-wing-r" src="${base}butterfly-wing-right.webp" alt="" draggable="false">
                <img class="fw-bf-part fw-bf-body"   src="${base}butterfly-body.webp" alt="" draggable="false">
              </div>
            </div>
            <div class="fw-bf-wrap">
              <div class="fw-bf-rig">
                <img class="fw-bf-part fw-bf-wing-l" src="${base}butterfly-wing-left.webp" alt="" draggable="false">
                <img class="fw-bf-part fw-bf-wing-r" src="${base}butterfly-wing-right.webp" alt="" draggable="false">
                <img class="fw-bf-part fw-bf-body"   src="${base}butterfly-body.webp" alt="" draggable="false">
              </div>
            </div>
          </div>
        </div>

        <button type="button" class="fw-note-btn ready" aria-label="放飞蝴蝶">
          <img src="${base}btn-bf-note.webp" alt="放飞蝴蝶" draggable="false">
        </button>

        <div class="fw-modal-mask" aria-hidden="true">
          <div class="fw-summary-card">
            <div class="fw-plates-layer"></div>
            <button type="button" class="fw-collect-btn" aria-label="Collect"></button>
          </div>
        </div>
      </div>
    `;

    const rootEl = container.querySelector(".fw-root");
    const stageEl = container.querySelector(".fw-stage");
    const worldTrack = container.querySelector(".fw-world-track");
    const glowMainLayer = container.querySelector(".fw-glow-main");
    const glowSubLayer = container.querySelector(".fw-glow-sub");
    const sunVeil = container.querySelector(".fw-sun-veil");
    const trailLayer = container.querySelector(".fw-trail-layer");
    const bfWrap = container.querySelector(".fw-bf-wrap");
    const shadowWrap = container.querySelector(".fw-bf-shadow-wrap");
    const wingL = bfWrap.querySelector(".fw-bf-wing-l");
    const wingR = bfWrap.querySelector(".fw-bf-wing-r");
    const sWingL = shadowWrap.querySelector(".fw-bf-wing-l");
    const sWingR = shadowWrap.querySelector(".fw-bf-wing-r");
    const noteBtn = container.querySelector(".fw-note-btn");
    const modalMask = container.querySelector(".fw-modal-mask");
    const platesLayer = container.querySelector(".fw-plates-layer");
    const collectBtn = container.querySelector(".fw-collect-btn");

    // 舞台尺寸自适配
    let stageW = STAGE_W;
    let stageH = STAGE_H;
    function fitStage() {
      const cw = rootEl.clientWidth || window.innerWidth;
      const ch = rootEl.clientHeight || window.innerHeight;
      const aspect = STAGE_W / STAGE_H;
      let w, h;
      if (cw / ch <= aspect * 1.12) {
        const scale = Math.max(cw / STAGE_W, ch / STAGE_H);
        w = STAGE_W * scale;
        h = STAGE_H * scale;
      } else {
        h = ch;
        w = h * aspect;
      }
      stageW = w;
      stageH = h;
      stageEl.style.width = w + "px";
      stageEl.style.height = h + "px";
      stageEl.style.left = ((cw - w) / 2) + "px";
      stageEl.style.top = ((ch - h) / 2) + "px";
      stageEl.style.setProperty("--fw-w", w + "px");
    }
    fitStage();
    const onResize = () => fitStage();
    window.addEventListener("resize", onResize);

    // --- 状态机 ---
    // stage: "main" | "sub"
    // mode:  "wait" | "flying" | "landed" | "exitRight" | "panToSub" | "enterLeft" | "done"
    const state = {
      stage: "main",
      mode: "wait",
      round: 0,
      picks: { main: [], sub: [] },
      usedSpotKeys: new Set(),
      x: 50,
      y: 12.5,
      heading: -18,
      altitude: 0.42,
      wingPhase: 0,
      wingAngle: 20,
      phaseStart: 0,
      flight: null,
      target: null,
      targetSpot: null,
      exitStartPt: null,
      lastTime: 0,
      lastTrailAt: 0,
      rafId: 0,
      timers: [],
      destroyed: false,
    };

    function addTimer(fn, ms) {
      const id = setTimeout(() => {
        if (!state.destroyed) fn();
      }, ms);
      state.timers.push(id);
      return id;
    }

    function clearAllTimers() {
      state.timers.forEach(clearTimeout);
      state.timers = [];
    }

    function updateNoteButton() {
      noteBtn.classList.remove("ready", "swinging", "hidden");
      if (state.mode === "wait") {
        noteBtn.classList.add("ready");
      } else if (state.mode === "flying" || state.mode === "landed") {
        noteBtn.classList.add("swinging");
      } else {
        noteBtn.classList.add("hidden");
      }
    }

    function spawnTrailDot(xPct, yPct) {
      const dot = document.createElement("div");
      dot.className = "fw-trail-dot";
      dot.style.left = (xPct + (Math.random() - 0.5) * 1.3) + "%";
      dot.style.top = (yPct + (Math.random() - 0.5) * 0.9) + "%";
      trailLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 1200);
    }

    function applyButterflyTransform(wingAngleDeg, bobPx) {
      const px = (state.x / 100) * stageW;
      const py = (state.y / 100) * stageH + (bobPx || 0);
      const sc = lerp(0.84, 1.06, state.altitude);

      bfWrap.style.transform =
        `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

      const shOffX = lerp(4, 24, state.altitude) * (stageW / 420);
      const shOffY = lerp(5, 28, state.altitude) * (stageW / 420);
      const shScale = sc * lerp(0.95, 0.84, state.altitude);
      shadowWrap.style.opacity = lerp(0.30, 0.12, state.altitude).toFixed(3);
      shadowWrap.style.transform =
        `translate3d(${(px + shOffX).toFixed(2)}px, ${(py + shOffY).toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${shScale.toFixed(4)})`;

      // Safari 100% 可见的真立体一开一合：每片翅膀自带透视 rotateY + 物理余弦折合 scaleX（不受滤镜扁平化影响）
      const clamped = clamp(wingAngleDeg, -8, 84);
      const rad = (clamped * Math.PI) / 180;
      const tiltDeg = clamped * 0.52;
      const foldX = Math.max(0.22, Math.cos(rad * 0.84));
      const shadowFoldX = Math.max(0.16, Math.cos(rad));

      wingL.style.transform = `perspective(420px) rotateY(${tiltDeg.toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
      wingR.style.transform = `perspective(420px) rotateY(${(-tiltDeg).toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
      sWingL.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
      sWingR.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
    }

    // 抽花时若同一品种有备选花朵，优先挑另一朵落脚，视觉更灵动
    function pickFlowerAndSpot(pool) {
      const flower = pool[Math.floor(Math.random() * pool.length)];
      const allSpots = [[flower.x, flower.y], ...(flower.alts || [])];
      let chosen = allSpots[0];
      for (const sp of allSpots) {
        const key = `${flower.id}:${sp[0]},${sp[1]}`;
        if (!state.usedSpotKeys.has(key)) {
          chosen = sp;
          state.usedSpotKeys.add(key);
          break;
        }
      }
      return {
        flower,
        spot: { id: flower.id, x: chosen[0], y: chosen[1], r: flower.r },
      };
    }

    function beginFlightRound(now) {
      const pool = state.stage === "main" ? MAIN_FLOWERS : SUB_FLOWERS;
      const { flower, spot } = pickFlowerAndSpot(pool);
      state.target = flower;
      state.targetSpot = spot;
      state.flight = buildFlightPath({ x: state.x, y: state.y }, spot, pool);
      state.mode = "flying";
      state.phaseStart = now;
      updateNoteButton();
    }

    function arriveOnFlower(now) {
      const flower = state.target;
      const spot = state.targetSpot;
      state.mode = "landed";
      state.phaseStart = now;
      state.x = spot.x;
      state.y = spot.y;
      state.altitude = 0;
      state.picks[state.stage].push(flower);

      const layer = state.stage === "main" ? glowMainLayer : glowSubLayer;
      const glowEl = createGlowEl(spot.x, spot.y, spot.r);
      layer.appendChild(glowEl);
      requestAnimationFrame(() => glowEl.classList.add("active"));
      triggerLandBurst(glowEl);

      if (typeof opts.onLand === "function") {
        opts.onLand(flower, state.stage, state.round);
      }
    }

    // 主花 3 朵选完 → 蝴蝶向右飞出石矮墙 → 镜头柔光右滑 → 蝴蝶从左侧飞入副花花园悬停等待
    function startTransitionToSub(now) {
      state.mode = "exitRight";
      state.phaseStart = now;
      state.exitStartPt = { x: state.x, y: state.y };
      updateNoteButton();
    }

    function triggerPanToSub() {
      state.mode = "panToSub";
      state.stage = "sub";
      state.round = 0;
      sunVeil.classList.add("flash");
      worldTrack.classList.add("in-sub");

      addTimer(() => {
        sunVeil.classList.remove("flash");
      }, 1050);

      // 滑镜接近完成时，蝴蝶顺势从副花花园左侧飞入，轻轻停落到左上方绿白条纹遮阳棚上
      addTimer(() => {
        state.x = -12;
        state.y = 21.5;
        state.heading = 72;
        state.altitude = 0.88;
        state.mode = "enterLeft";
        state.phaseStart = performance.now();
      }, 1720);
    }

    // 副花 3 朵选完 → 弹 p3 白蕾丝清单卡（左 3 主花，右 3 副花，重复品种微发光）
    function openSummaryModal() {
      state.mode = "done";
      updateNoteButton();

      const renderColumn = (list, coords) => {
        const seen = new Map();
        return list.map((flower, idx) => {
          const count = (seen.get(flower.id) || 0) + 1;
          seen.set(flower.id, count);
          const isDup = count >= 2;
          const pos = coords[idx] || { left: 50, top: 50 };
          const delay = (idx * 0.11 + (coords === PLATE_COORDS.sub ? 0.16 : 0)).toFixed(2);
          return `
            <div class="fw-plate-item${isDup ? " is-dup" : ""}"
              style="left:${pos.left}%;top:${pos.top}%;--pdelay:${delay}s;">
              <img src="${base}${flower.plate}" alt="${flower.name}" draggable="false">
            </div>
          `;
        }).join("");
      };

      platesLayer.innerHTML =
        renderColumn(state.picks.main, PLATE_COORDS.main) +
        renderColumn(state.picks.sub, PLATE_COORDS.sub);

      modalMask.setAttribute("aria-hidden", "false");
      modalMask.classList.add("show");

      if (typeof opts.onComplete === "function") {
        opts.onComplete({
          main: state.picks.main.slice(),
          sub: state.picks.sub.slice(),
        });
      }
    }

    // 点击右上角蝴蝶玫瑰音符按钮：放飞蝴蝶（主花 / 副花各自点一次）
    function onNoteClick() {
      if (state.mode !== "wait") return;
      if (typeof opts.onStartStage === "function") opts.onStartStage(state.stage);
      state.round = 0;
      beginFlightRound(performance.now());
    }

    noteBtn.addEventListener("click", e => {
      e.stopPropagation();
      onNoteClick();
    });

    collectBtn.addEventListener("click", e => {
      e.stopPropagation();
      const result = {
        main: state.picks.main.slice(),
        sub: state.picks.sub.slice(),
      };
      modalMask.classList.remove("show");
      modalMask.setAttribute("aria-hidden", "true");
      if (typeof opts.onCollect === "function") {
        opts.onCollect(result);
      }
    });

    // --- 主动画循环（柔和缓慢绸缎扇翅，绝不扑哧太快） ---
    function tick(now) {
      if (state.destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
      state.lastTime = now;

      let bobPx = 0;

      if (state.mode === "wait" || state.mode === "done") {
        // 悠闲悬停 / 停棚停花呼吸态：清晰柔缓的大幅度一开一合（约 1.55 秒一拍）
        state.wingPhase += dt * 0.65 * Math.PI * 2;
        const breathe = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 1.15);
        state.wingAngle = lerp(6, 74, breathe);
        if (state.mode === "wait" && state.stage === "main") {
          bobPx = Math.sin(now * 0.0022) * 3.6;
        }
      } else if (state.mode === "flying") {
        const elapsed = now - state.phaseStart;
        const t = clamp(elapsed / opts.flyMs, 0, 1);
        const f = state.flight;

        const s = f.warp(t);
        const pos = evalCatmullRom(f.pts, s);
        const swayAmp = Math.sin(Math.PI * t) * 1.2;
        const sway = Math.sin(t * Math.PI * 5 + f.swayPhase) * swayAmp;
        const len = Math.hypot(pos.dx, pos.dy) || 1;
        state.x = clamp(pos.x + (-pos.dy / len) * sway, 8, 92);
        state.y = clamp(pos.y + (pos.dx / len) * sway, 8, 93);

        if (t < 0.24) {
          state.altitude = easeInOutSine(t / 0.24);
        } else if (t > 0.72) {
          state.altitude = 1 - easeInOutSine((t - 0.72) / 0.28);
        } else {
          state.altitude = 1 + Math.sin(t * Math.PI * 4) * 0.05;
        }

        const tangentHeading = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
        const desiredHeading = t > 0.78
          ? lerp(tangentHeading, f.landHeading, smoothstep(0.78, 1.0, t))
          : tangentHeading;
        const turnRate = 1 - Math.exp(-dt * 4.0);
        state.heading += shortestAngleDelta(state.heading, desiredHeading) * turnRate;

        // 全程清晰优雅的一开一合扇翅（不再滑翔定格）：起飞 1.85→1.55 Hz，巡航 1.50 Hz，降落缓至 0.92 Hz
        let freq = 1.50;
        let maxFold = 82;
        let minFold = -5;
        if (t < 0.20) {
          freq = lerp(1.85, 1.55, t / 0.20);
          maxFold = 83;
          minFold = -6;
        } else if (t > 0.74) {
          const lt = (t - 0.74) / 0.26;
          freq = lerp(1.50, 0.92, lt);
          maxFold = lerp(82, 74, lt);
          minFold = lerp(-4, 4, lt);
        }

        state.wingPhase += dt * freq * Math.PI * 2;
        const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.92);
        state.wingAngle = lerp(minFold, maxFold, rawFlap);
        bobPx = -Math.sin(state.wingPhase) * 3.0 * state.altitude;

        if (now - state.lastTrailAt > 240 && t > 0.06 && t < 0.94) {
          state.lastTrailAt = now;
          spawnTrailDot(state.x, state.y);
        }

        if (t >= 1) arriveOnFlower(now);
      } else if (state.mode === "landed") {
        const elapsed = now - state.phaseStart;
        const p = clamp(elapsed / opts.landMs, 0, 1);

        // 停花 2 秒：从容完成优雅大幅度一开一合，临起飞轻轻合翅蓄力
        if (p < 0.86) {
          const restWave = (1 - Math.cos((p / 0.86) * Math.PI * 3)) * 0.5;
          const targetAngle = lerp(4, 76, restWave);
          state.wingAngle += (targetAngle - state.wingAngle) * Math.min(1, dt * 8.0);
        } else {
          state.wingAngle = lerp(state.wingAngle, 78, (p - 0.86) / 0.14);
        }

        if (elapsed >= opts.landMs) {
          const maxRounds = state.stage === "main" ? opts.mainRounds : opts.subRounds;
          if (state.round + 1 < maxRounds) {
            state.round += 1;
            beginFlightRound(now);
          } else if (state.stage === "main") {
            startTransitionToSub(now);
          } else {
            openSummaryModal();
          }
        }
      } else if (state.mode === "exitRight") {
        // 蝴蝶从第 3 朵主花慢慢起飞，扇翅向右前方石矮墙外翩翩飞出（4.6 秒，悠然柔缓）
        const t = clamp((now - state.phaseStart) / 4600, 0, 1);
        const u = easeInOutSine(t);
        const st = state.exitStartPt;
        const pts = [
          { x: st.x, y: st.y },
          { x: clamp(st.x + 14, 15, 88), y: clamp(st.y - 12, 16, 78) },
          { x: 90, y: 24 },
          { x: 118, y: 22 },
        ];
        const pos = evalCatmullRom(pts, u);
        state.x = pos.x;
        state.y = pos.y;
        state.altitude = lerp(0.15, 1.0, smoothstep(0, 0.45, t));

        const desiredHeading = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
        state.heading += shortestAngleDelta(state.heading, desiredHeading) * (1 - Math.exp(-dt * 3.8));

        state.wingPhase += dt * 1.48 * Math.PI * 2;
        const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.92);
        state.wingAngle = lerp(-5, 82, rawFlap);
        bobPx = -Math.sin(state.wingPhase) * 2.8;

        if (now - state.lastTrailAt > 240) {
          state.lastTrailAt = now;
          spawnTrailDot(state.x, state.y);
        }

        if (t >= 1) triggerPanToSub();
      } else if (state.mode === "enterLeft") {
        // 滑镜切入副花花园后，蓝紫蝴蝶从左缘悠悠飞入，轻轻落到左上方绿白条纹棚顶停憩
        const t = clamp((now - state.phaseStart) / 3200, 0, 1);
        const u = easeInOutSine(t);
        const pts = [
          { x: -12,  y: 21.5 },
          { x: 6.0,  y: 15.8 },
          { x: 16.5, y: 16.2 },
          { x: 24.0, y: 18.8 },
        ];
        const pos = evalCatmullRom(pts, u);
        state.x = pos.x;
        state.y = pos.y;
        state.altitude = lerp(0.88, 0, smoothstep(0.52, 1.0, t));

        const tangent = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
        const desired = t > 0.62 ? lerp(tangent, 18, smoothstep(0.62, 1.0, t)) : tangent;
        state.heading += shortestAngleDelta(state.heading, desired) * (1 - Math.exp(-dt * 3.8));

        const freq = lerp(1.48, 0.78, t);
        state.wingPhase += dt * freq * Math.PI * 2;
        const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.92);
        state.wingAngle = lerp(-4, 80, rawFlap);
        bobPx = -Math.sin(state.wingPhase) * 2.4 * state.altitude;

        if (now - state.lastTrailAt > 260 && t < 0.80) {
          state.lastTrailAt = now;
          spawnTrailDot(state.x, state.y);
        }

        if (t >= 1) {
          state.x = 24.0;
          state.y = 18.8;
          state.altitude = 0;
          state.mode = "wait";
          updateNoteButton();
        }
      }

      applyButterflyTransform(state.wingAngle, bobPx);
      state.rafId = requestAnimationFrame(tick);
    }

    updateNoteButton();
    state.rafId = requestAnimationFrame(tick);

    return {
      triggerStart: onNoteClick,
      fitStage,
      getPicks: () => ({ main: state.picks.main.slice(), sub: state.picks.sub.slice() }),
      destroy() {
        state.destroyed = true;
        clearAllTimers();
        cancelAnimationFrame(state.rafId);
        window.removeEventListener("resize", onResize);
        container.innerHTML = "";
      },
    };
  }

  window.FLOWER_WHEEL = {
    MAIN_FLOWERS,
    SUB_FLOWERS,
    mount,
  };
})();
