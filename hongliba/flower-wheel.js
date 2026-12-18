/* ==========================================================================
   红篱笆 · 花田选种（蝴蝶落花转盘）
   独立核心模块：window.FLOWER_WHEEL
   - 蝴蝶由身体 + 左翅 + 右翅三张原图骨骼拼合，3D 翅根丝滑扇翅 + 随高度变化投影
   - 随机自由飞 4 秒 → 优雅降落停花 2 秒（花朵亮起柔和星芒），连续 3 次
   - 全部飞完后自动弹出法式清单清算页，统计抽到的品种与数量
   ========================================================================== */
(function () {
  "use strict";

  const STAGE_W = 852;
  const STAGE_H = 1760;

  // 18 种花在 wheel-garden.png (852×1760) 上的精确花心坐标 (%)、光晕半径 (% 宽度) 与代表色
  const FLOWERS = [
    { id: "sakura",          name: "樱花",       x: 18.5, y: 14.8, r: 12.2, color: "#f6b2c2" },
    { id: "osmanthus",       name: "桂花",       x: 85.0, y: 22.0, r: 11.2, color: "#f2c95c" },
    { id: "rose",            name: "玫瑰",       x: 14.2, y: 28.8, r: 9.0,  color: "#ef8d96" },
    { id: "dahlia",          name: "大丽花",     x: 44.2, y: 28.8, r: 9.8,  color: "#f2a072" },
    { id: "camellia",        name: "山茶花",     x: 81.8, y: 30.2, r: 8.8,  color: "#f5dec4" },
    { id: "lotus",           name: "荷花",       x: 34.0, y: 40.3, r: 9.8,  color: "#f497b0" },
    { id: "waterlily",       name: "睡莲",       x: 62.2, y: 46.2, r: 8.4,  color: "#7fb4f2" },
    { id: "gardenia",        name: "栀子花",     x: 84.8, y: 49.8, r: 7.8,  color: "#f7f1db" },
    { id: "lily",            name: "百合",       x: 17.2, y: 48.2, r: 9.8,  color: "#f4edd2" },
    { id: "peony",           name: "芍药",       x: 42.2, y: 56.2, r: 11.8, color: "#f6adb8" },
    { id: "ranunculus",      name: "洋牡丹",     x: 66.5, y: 60.8, r: 8.8,  color: "#f4b487" },
    { id: "waxflower",       name: "澳洲腊梅",   x: 87.5, y: 61.5, r: 10.2, color: "#e996a8" },
    { id: "tulip",           name: "郁金香",     x: 17.5, y: 64.0, r: 8.6,  color: "#f6dc7a" },
    { id: "hyacinth",        name: "风信子",     x: 52.8, y: 70.2, r: 9.8,  color: "#e6b4c8" },
    { id: "grape_hyacinth",  name: "葡萄风信子", x: 74.8, y: 69.8, r: 8.6,  color: "#7f9ae8" },
    { id: "lily_of_valley",  name: "铃兰",       x: 19.5, y: 81.2, r: 9.6,  color: "#f2f4e8" },
    { id: "forget_me_not",   name: "勿忘我",     x: 49.5, y: 88.2, r: 11.6, color: "#78b4f0" },
    { id: "daisy",           name: "小雏菊",     x: 79.5, y: 84.8, r: 11.0, color: "#f6e596" },
  ];

  const DEFAULT_OPTS = {
    rounds: 3,
    flyMs: 8000,
    landMs: 2000,
    assetBase: "img/flower/",
    onLand: null,
    onComplete: null,
    onConfirm: null,
  };

  // --- 数学工具 ---
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeInOutSine = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;

  function shortestAngleDelta(fromDeg, toDeg) {
    let d = ((toDeg - fromDeg + 180) % 360 + 360) % 360 - 180;
    return d;
  }

  // Catmull-Rom 样条插值：给定点列和进度 u ∈ [0, 1]，返回平滑位置与切线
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
      (2 * p1.x) +
      (-p0.x + p2.x) * t +
      (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
      (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3
    );
    const y = 0.5 * (
      (2 * p1.y) +
      (-p0.y + p2.y) * t +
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

  // 构建“慢悠悠起飞 + 花间舒缓微停顿 + 悠然慢降落”的有机时间映射 s(t)
  function createOrganicTimeWarp(hesitateAt) {
    const N = 160;
    const lut = new Float64Array(N + 1);
    let acc = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // 慢起飞：前 26%（约 2.1 秒）极温柔起步加速
      const takeoff = 0.08 + 0.92 * smoothstep(0.0, 0.26, t);
      // 慢降落：最后 32%（约 2.5 秒）悠然收速，像羽毛一样缓缓落花
      const landing = 0.05 + 0.95 * (1 - smoothstep(0.68, 1.0, t));
      // 途经某朵花上空时轻轻放慢呼吸（假动作悬念）
      const dH = (t - hesitateAt) / 0.13;
      const hesitate = 1 - 0.30 * Math.exp(-dH * dH);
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

  // 为 8 秒优雅慢飞生成宽缓、舒展、不急转弯的随机花园曲线
  function buildFlightPath(fromPt, targetFlower) {
    const pts = [{ x: fromPt.x, y: fromPt.y }];

    // 1. 慢慢起飞的柔和扬升点（不蹿出去，轻轻离花斜向上飘开）
    const riseAngle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.2;
    const riseDist = 7 + Math.random() * 4.5;
    pts.push({
      x: clamp(fromPt.x + Math.cos(riseAngle) * riseDist, 14, 86),
      y: clamp(fromPt.y + Math.sin(riseAngle) * riseDist * 0.65, 13, 84),
    });

    // 2. 中途挑 2 朵距离适中的花上空作为宽缓漫游弯点（避免跨全屏折返飙速）
    const candidates = FLOWERS.filter(f => f.id !== targetFlower.id);
    let prev = pts[pts.length - 1];
    for (let k = 0; k < 2; k++) {
      let best = null;
      let bestScore = -Infinity;
      for (let tries = 0; tries < 12; tries++) {
        const c = candidates[Math.floor(Math.random() * candidates.length)];
        const dPrev = Math.hypot(c.x - prev.x, (c.y - prev.y) * 1.25);
        const dTarget = Math.hypot(c.x - targetFlower.x, (c.y - targetFlower.y) * 1.25);
        // 理想步距控制在 20~42 之间，舒展又不飙车
        const idealPrev = -Math.abs(dPrev - 30);
        const idealTarget = k === 1 ? -Math.abs(dTarget - 28) : 0;
        const score = idealPrev + idealTarget + Math.random() * 8;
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

    // 3. 降落前宽柔切入点：离花心近一点，慢慢靠拢，最后优雅落稳
    const side = prev.x < targetFlower.x ? -1 : 1;
    const approach = {
      x: clamp(targetFlower.x + side * (6 + Math.random() * 4), 12, 88),
      y: clamp(targetFlower.y + (3.5 + Math.random() * 3.5), 14, 90),
    };
    pts.push(approach);

    // 4. 终点：目标花心
    pts.push({ x: targetFlower.x, y: targetFlower.y });

    return {
      pts,
      warp: createOrganicTimeWarp(0.45 + Math.random() * 0.14),
      landHeading: (side < 0 ? 18 : -18) + (Math.random() - 0.5) * 16,
      swayPhase: Math.random() * Math.PI * 2,
      glideWindow: 0.36 + Math.random() * 0.18,
    };
  }

  // 创建单朵花的发光节点
  function createGlowEl(flower) {
    const el = document.createElement("div");
    el.className = "fw-flower-glow";
    el.dataset.flowerId = flower.id;
    el.style.left = flower.x + "%";
    el.style.top = flower.y + "%";
    el.style.width = (flower.r * 2) + "%";
    el.style.aspectRatio = "1 / 1";

    el.innerHTML = `
      <div class="fw-glow-aura"></div>
      <div class="fw-glow-core"></div>
      <div class="fw-sparkle" style="--sx:22%;--sy:26%;--sd:2.1s;--sdelay:-0.2s"></div>
      <div class="fw-sparkle" style="--sx:78%;--sy:30%;--sd:2.5s;--sdelay:-0.9s"></div>
      <div class="fw-sparkle" style="--sx:68%;--sy:78%;--sd:1.9s;--sdelay:-1.4s"></div>
      <div class="fw-sparkle" style="--sx:28%;--sy:74%;--sd:2.3s;--sdelay:-0.6s"></div>
      <div class="fw-sparkle" style="--sx:50%;--sy:14%;--sd:2.7s;--sdelay:-1.1s"></div>
    `;
    return el;
  }

  // 触发落花瞬间的涟漪与微尘
  function triggerLandBurst(glowEl) {
    const ripple = document.createElement("div");
    ripple.className = "fw-ripple";
    glowEl.appendChild(ripple);
    setTimeout(() => ripple.remove(), 1250);

    for (let i = 0; i < 7; i++) {
      const m = document.createElement("div");
      m.className = "fw-mote";
      const ang = (Math.PI * 2 * i) / 7 + (Math.random() - 0.5) * 0.45;
      const dist = 24 + Math.random() * 26;
      m.style.setProperty("--mx", (Math.cos(ang) * dist).toFixed(1) + "px");
      m.style.setProperty("--my", (Math.sin(ang) * dist - 10).toFixed(1) + "px");
      m.style.animationDelay = (i * 0.045) + "s";
      glowEl.appendChild(m);
      setTimeout(() => m.remove(), 1500);
    }
  }

  function mount(container, userOpts) {
    const opts = Object.assign({}, DEFAULT_OPTS, userOpts || {});
    const base = opts.assetBase.replace(/\/?$/, "/");

    container.innerHTML = `
      <div class="fw-root">
        <div class="fw-stage">
          <img class="fw-bg" src="${base}wheel-garden.png" alt="海边花田">
          <div class="fw-glow-layer"></div>
          <div class="fw-trail-layer"></div>
          <div class="fw-bf-layer">
            <div class="fw-bf-shadow-wrap">
              <div class="fw-bf-rig">
                <img class="fw-bf-part fw-bf-wing-l" src="${base}butterfly-wing-left.png" alt="">
                <img class="fw-bf-part fw-bf-wing-r" src="${base}butterfly-wing-right.png" alt="">
                <img class="fw-bf-part fw-bf-body"   src="${base}butterfly-body.png" alt="">
              </div>
            </div>
            <div class="fw-bf-wrap">
              <div class="fw-bf-rig">
                <img class="fw-bf-part fw-bf-wing-l" src="${base}butterfly-wing-left.png" alt="">
                <img class="fw-bf-part fw-bf-wing-r" src="${base}butterfly-wing-right.png" alt="">
                <img class="fw-bf-part fw-bf-body"   src="${base}butterfly-body.png" alt="">
              </div>
            </div>
          </div>
          <div class="fw-bottom-bar">
            <button type="button" class="fw-launch-btn">放飞蝴蝶</button>
          </div>

          <div class="fw-modal-mask" aria-hidden="true">
            <div class="fw-summary-card">
              <div class="fw-card-head">
                <div class="fw-card-kicker">HUATIAN PUPU</div>
                <h2 class="fw-card-title">花田扑扑 · 选中的花</h2>
                <div class="fw-card-sub"></div>
              </div>
              <div class="fw-card-divider"></div>
              <ul class="fw-summary-list"></ul>
              <div class="fw-order-strip"></div>
              <div class="fw-dup-hint"></div>
              <div class="fw-card-actions">
                <button type="button" class="fw-btn fw-btn-ghost" data-fw-retry>再飞一次</button>
                <button type="button" class="fw-btn fw-btn-primary" data-fw-confirm>收下花种</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const rootEl = container.querySelector(".fw-root");
    const stageEl = container.querySelector(".fw-stage");
    const glowLayer = container.querySelector(".fw-glow-layer");
    const trailLayer = container.querySelector(".fw-trail-layer");
    const bfWrap = container.querySelector(".fw-bf-wrap");
    const shadowWrap = container.querySelector(".fw-bf-shadow-wrap");
    const wingL = bfWrap.querySelector(".fw-bf-wing-l");
    const wingR = bfWrap.querySelector(".fw-bf-wing-r");
    const sWingL = shadowWrap.querySelector(".fw-bf-wing-l");
    const sWingR = shadowWrap.querySelector(".fw-bf-wing-r");
    const bottomBar = container.querySelector(".fw-bottom-bar");
    const launchBtn = container.querySelector(".fw-launch-btn");
    const modalMask = container.querySelector(".fw-modal-mask");
    const cardSub = container.querySelector(".fw-card-sub");
    const summaryList = container.querySelector(".fw-summary-list");
    const orderStrip = container.querySelector(".fw-order-strip");
    const dupHint = container.querySelector(".fw-dup-hint");
    const retryBtn = container.querySelector("[data-fw-retry]");
    const confirmBtn = container.querySelector("[data-fw-confirm]");

    // 预建 18 朵花的光芒层
    const glowMap = new Map();
    FLOWERS.forEach(f => {
      const g = createGlowEl(f);
      glowLayer.appendChild(g);
      glowMap.set(f.id, g);
    });

    // 舞台尺寸自适配：移动端贴宽等比铺满，宽屏桌面完整竖版居中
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

    // --- 蝴蝶实时状态 ---
    const state = {
      mode: "idle", // idle | flying | landed | done
      round: 0,
      picks: [],
      x: 50,
      y: 12.5,
      heading: -18,
      altitude: 0.35,
      wingPhase: 0,
      wingAngle: 20,
      phaseStart: 0,
      flight: null,
      target: null,
      lastTime: 0,
      lastTrailAt: 0,
      rafId: 0,
      destroyed: false,
    };

    function spawnTrailDot(xPct, yPct) {
      const dot = document.createElement("div");
      dot.className = "fw-trail-dot";
      dot.style.left = (xPct + (Math.random() - 0.5) * 1.4) + "%";
      dot.style.top = (yPct + (Math.random() - 0.5) * 0.9) + "%";
      trailLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 1100);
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
      shadowWrap.style.opacity = lerp(0.32, 0.13, state.altitude).toFixed(3);
      shadowWrap.style.transform =
        `translate3d(${(px + shOffX).toFixed(2)}px, ${(py + shOffY).toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${shScale.toFixed(4)})`;

      const bright = (1 + (wingAngleDeg / 75) * 0.06 - 0.02).toFixed(3);
      wingL.style.transform = `rotateY(${wingAngleDeg.toFixed(2)}deg)`;
      wingR.style.transform = `rotateY(${(-wingAngleDeg).toFixed(2)}deg)`;
      wingL.style.filter = `brightness(${bright})`;
      wingR.style.filter = `brightness(${bright})`;

      sWingL.style.transform = `rotateY(${wingAngleDeg.toFixed(2)}deg)`;
      sWingR.style.transform = `rotateY(${(-wingAngleDeg).toFixed(2)}deg)`;
    }

    function beginFlightRound(now) {
      const target = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
      state.target = target;
      state.flight = buildFlightPath({ x: state.x, y: state.y }, target);
      state.mode = "flying";
      state.phaseStart = now;
    }

    function arriveOnFlower(now) {
      const flower = state.target;
      state.mode = "landed";
      state.phaseStart = now;
      state.x = flower.x;
      state.y = flower.y;
      state.altitude = 0;
      state.picks.push(flower);

      const g = glowMap.get(flower.id);
      if (g) {
        g.classList.add("active");
        triggerLandBurst(g);
      }

      if (typeof opts.onLand === "function") {
        opts.onLand(flower, state.round);
      }
    }

    function buildSummary() {
      const map = new Map();
      state.picks.forEach(f => {
        if (!map.has(f.id)) map.set(f.id, { flower: f, count: 0 });
        map.get(f.id).count += 1;
      });
      return Array.from(map.values());
    }

    function openSummaryModal() {
      state.mode = "done";

      const summary = buildSummary();
      const hasDup = summary.some(item => item.count > 1);
      cardSub.textContent = `本次共采得 ${state.picks.length} 份花种 · ${summary.length} 个品种`;

      summaryList.innerHTML = summary.map(({ flower, count }) => `
        <li class="fw-summary-item ${count > 1 ? "is-dup" : ""}">
          <span class="fw-item-left">
            <span class="fw-item-dot" style="background:${flower.color};color:${flower.color}"></span>
            <span class="fw-item-name">${flower.name}</span>
          </span>
          <span class="fw-item-count">× ${count}</span>
        </li>
      `).join("");

      orderStrip.textContent = "落花顺序：" + state.picks.map(f => f.name).join("  →  ");
      dupHint.textContent = hasDup ? "有重复品种，之后可用彩虹蜗牛壳换一种新花" : "";
      dupHint.style.display = hasDup ? "block" : "none";

      modalMask.setAttribute("aria-hidden", "false");
      modalMask.classList.add("show");

      if (typeof opts.onComplete === "function") {
        opts.onComplete(summary, state.picks.slice());
      }
    }

    function reset(clearStartPos) {
      modalMask.classList.remove("show");
      modalMask.setAttribute("aria-hidden", "true");
      glowMap.forEach(g => g.classList.remove("active"));
      trailLayer.innerHTML = "";

      state.mode = "idle";
      state.round = 0;
      state.picks = [];
      state.target = null;
      state.flight = null;
      if (clearStartPos !== false) {
        state.x = 50;
        state.y = 12.5;
        state.heading = -18;
        state.altitude = 0.35;
      }
      bottomBar.classList.remove("hidden");
    }

    function start() {
      if (state.mode === "flying" || state.mode === "landed") return;
      modalMask.classList.remove("show");
      modalMask.setAttribute("aria-hidden", "true");
      glowMap.forEach(g => g.classList.remove("active"));
      trailLayer.innerHTML = "";
      state.round = 0;
      state.picks = [];
      bottomBar.classList.add("hidden");
      beginFlightRound(performance.now());
    }

    function tick(now) {
      if (state.destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
      state.lastTime = now;

      let bobPx = 0;

      if (state.mode === "idle" || state.mode === "done") {
        // 悠闲待机呼吸态：极慢柔开合（约 3.6 秒一呼一吸）
        state.wingPhase += dt * 1.7;
        const breathe = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 1.35);
        state.wingAngle = lerp(10, 50, breathe);
        if (state.mode === "idle") {
          bobPx = Math.sin(now * 0.0018) * 3.0;
        }
      } else if (state.mode === "flying") {
        const elapsed = now - state.phaseStart;
        const t = clamp(elapsed / opts.flyMs, 0, 1);
        const f = state.flight;

        // 1. 位置：8 秒悠闲曲线 + 柔和微摆
        const s = f.warp(t);
        const pos = evalCatmullRom(f.pts, s);
        const swayAmp = Math.sin(Math.PI * t) * 1.25;
        const sway = Math.sin(t * Math.PI * 5 + f.swayPhase) * swayAmp;
        const len = Math.hypot(pos.dx, pos.dy) || 1;
        const nx = -pos.dy / len;
        const ny = pos.dx / len;

        state.x = clamp(pos.x + nx * sway, 8, 92);
        state.y = clamp(pos.y + ny * sway, 8, 93);

        // 2. 高度曲线：前 24%（约 1.9 秒）慢慢离花抬升，后 28%（约 2.2 秒）轻飘缓落
        if (t < 0.24) {
          state.altitude = easeInOutSine(t / 0.24);
        } else if (t > 0.72) {
          state.altitude = 1 - easeInOutSine((t - 0.72) / 0.28);
        } else {
          state.altitude = 1 + Math.sin(t * Math.PI * 4) * 0.05;
        }

        // 3. 机身朝向：轻柔追随切线，降落段缓缓顺正到落花朝向
        const tangentHeading = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
        const desiredHeading = t > 0.80
          ? lerp(tangentHeading, f.landHeading, smoothstep(0.80, 1.0, t))
          : tangentHeading;
        const turnRate = 1 - Math.exp(-dt * 4.5);
        state.heading += shortestAngleDelta(state.heading, desiredHeading) * turnRate;

        // 4. 舒缓扇翅节奏（像真大凤蝶午后慢飞，清晰看见蓝紫金脉一开一合）：
        //    - 起飞前 ~1.8 秒：1.65 → 1.30 Hz，舒展有力地缓缓托起机身
        //    - 巡航漫游：1.22 Hz，中途夹带一段顺风微展翅滑翔
        //    - 降落最后 ~2.2 秒：1.22 → 0.68 Hz，越近花心越轻缓
        let freq = 1.22;
        let maxFold = 66;
        let minFold = -4;

        if (t < 0.22) {
          freq = lerp(1.65, 1.28, t / 0.22);
          maxFold = 70;
          minFold = -6;
        } else if (t > 0.72) {
          const lt = (t - 0.72) / 0.28;
          freq = lerp(1.22, 0.68, lt);
          maxFold = lerp(64, 44, lt);
          minFold = lerp(-2, 12, lt);
        }

        const glideDist = Math.abs(t - f.glideWindow);
        const glideMix = glideDist < 0.085 ? (1 - glideDist / 0.085) : 0;
        freq *= (1 - 0.58 * glideMix);

        state.wingPhase += dt * freq * Math.PI * 2;
        const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.82);
        const flapAngle = lerp(minFold, maxFold, rawFlap);
        state.wingAngle = lerp(flapAngle, 15, glideMix * 0.85);

        bobPx = -Math.sin(state.wingPhase) * 2.4 * state.altitude;

        if (now - state.lastTrailAt > 200 && t > 0.06 && t < 0.94) {
          state.lastTrailAt = now;
          spawnTrailDot(state.x, state.y);
        }

        if (t >= 1) {
          arriveOnFlower(now);
        }
      } else if (state.mode === "landed") {
        const elapsed = now - state.phaseStart;
        const p = clamp(elapsed / opts.landMs, 0, 1);

        // 停在花上的 2 秒：慢悠悠呼吸开合一次，临起飞前轻收蓄力
        if (p < 0.84) {
          const restWave = Math.sin(p * Math.PI * 1.6);
          const targetAngle = 18 + Math.max(0, restWave) * 38;
          state.wingAngle += (targetAngle - state.wingAngle) * Math.min(1, dt * 4.2);
        } else {
          const prep = (p - 0.84) / 0.16;
          state.wingAngle = lerp(state.wingAngle, 56, prep);
        }

        if (elapsed >= opts.landMs) {
          if (state.round + 1 < opts.rounds) {
            state.round += 1;
            beginFlightRound(now);
          } else {
            openSummaryModal();
          }
        }
      }

      applyButterflyTransform(state.wingAngle, bobPx);
      state.rafId = requestAnimationFrame(tick);
    }

    launchBtn.addEventListener("click", start);
    retryBtn.addEventListener("click", () => {
      reset(false);
      start();
    });
    confirmBtn.addEventListener("click", () => {
      const summary = buildSummary();
      modalMask.classList.remove("show");
      modalMask.setAttribute("aria-hidden", "true");
      bottomBar.classList.remove("hidden");
      launchBtn.textContent = "再飞一轮";
      if (typeof opts.onConfirm === "function") {
        opts.onConfirm(summary, state.picks.slice());
      }
    });

    state.rafId = requestAnimationFrame(tick);

    return {
      start,
      reset,
      fitStage,
      getPicks: () => state.picks.slice(),
      getSummary: buildSummary,
      destroy() {
        state.destroyed = true;
        cancelAnimationFrame(state.rafId);
        window.removeEventListener("resize", onResize);
        container.innerHTML = "";
      },
    };
  }

  window.FLOWER_WHEEL = {
    FLOWERS,
    mount,
  };
})();
