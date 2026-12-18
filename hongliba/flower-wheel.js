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
    flyMs: 4000,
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

  // 构建带有“起飞缓起 + 途经某朵花微减速犹豫 + 降落缓刹”的有机时间映射 s(t)
  function createOrganicTimeWarp(hesitateAt) {
    // 通过对速度函数数值积分，保证严格单调递增、首尾速度平滑归零
    const N = 120;
    const lut = new Float64Array(N + 1);
    let acc = 0;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // 起飞加速：前 16% 从缓慢起步自然提速
      const takeoff = 0.18 + 0.82 * smoothstep(0.0, 0.18, t);
      // 降落减速：最后 24% 优雅刹停
      const landing = 0.10 + 0.90 * (1 - smoothstep(0.74, 1.0, t));
      // 途经假动作：在 hesitateAt 附近轻微放慢（像凑近闻了一下又飞开）
      const dH = (t - hesitateAt) / 0.11;
      const hesitate = 1 - 0.34 * Math.exp(-dH * dH);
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

  // 为一次 4 秒飞行生成自由、灵动、不出界的随机花园曲线
  function buildFlightPath(fromPt, targetFlower) {
    const pts = [{ x: fromPt.x, y: fromPt.y }];

    // 1. 起飞抬升点：朝离起点有一点角度的上方/斜上方轻轻扬起，制造“慢慢起飞”的柔和弧线
    const riseAngle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.4;
    const riseDist = 9 + Math.random() * 6;
    pts.push({
      x: clamp(fromPt.x + Math.cos(riseAngle) * riseDist, 13, 87),
      y: clamp(fromPt.y + Math.sin(riseAngle) * riseDist * 0.72, 13, 84),
    });

    // 2. 中途挑 2 朵其他花的上空作为“好奇探访点”，保证与前后点距离充足、跨区域盘旋
    const candidates = FLOWERS.filter(f => f.id !== targetFlower.id);
    let prev = pts[pts.length - 1];
    for (let k = 0; k < 2; k++) {
      let best = null;
      let bestScore = -1;
      for (let tries = 0; tries < 10; tries++) {
        const c = candidates[Math.floor(Math.random() * candidates.length)];
        const distPrev = Math.hypot(c.x - prev.x, (c.y - prev.y) * 1.3);
        const distTarget = Math.hypot(c.x - targetFlower.x, (c.y - targetFlower.y) * 1.3);
        // 希望每一段飞行跨度适中（既不过短打转，也不贴死目标）
        const score = Math.min(distPrev, 48) + (k === 1 ? Math.min(distTarget, 42) : 0) + Math.random() * 12;
        if (distPrev > 18 && distTarget > 14 && score > bestScore) {
          bestScore = score;
          best = c;
        }
      }
      const chosen = best || candidates[Math.floor(Math.random() * candidates.length)];
      const wp = {
        x: clamp(chosen.x + (Math.random() - 0.5) * 6, 13, 87),
        y: clamp(chosen.y - 3 + (Math.random() - 0.5) * 5, 13, 86),
      };
      pts.push(wp);
      prev = wp;
    }

    // 3. 降落前切入点：从目标花略偏上方的一侧优雅收束，这样降落时头朝斜上方、不会倒栽葱
    const side = prev.x < targetFlower.x ? -1 : 1;
    const approach = {
      x: clamp(targetFlower.x + side * (7 + Math.random() * 5), 11, 89),
      y: clamp(targetFlower.y + (4 + Math.random() * 4), 14, 91),
    };
    pts.push(approach);

    // 4. 终点：目标花心
    pts.push({ x: targetFlower.x, y: targetFlower.y });

    return {
      pts,
      warp: createOrganicTimeWarp(0.46 + Math.random() * 0.16),
      // 落稳后的优雅朝向（偏斜上方，像蝴蝶停在花心迎着光）
      landHeading: (side < 0 ? 18 : -18) + (Math.random() - 0.5) * 18,
      swayPhase: Math.random() * Math.PI * 2,
      glideWindow: 0.34 + Math.random() * 0.18,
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
          <div class="fw-land-tag"></div>

          <div class="fw-hud-top">
            <span class="fw-hud-label">花田扑扑</span>
            <div class="fw-dots"></div>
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
    const landTag = container.querySelector(".fw-land-tag");
    const hudTop = container.querySelector(".fw-hud-top");
    const hudLabel = container.querySelector(".fw-hud-label");
    const dotsBox = container.querySelector(".fw-dots");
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

    // 进度圆点
    const dotEls = [];
    for (let i = 0; i < opts.rounds; i++) {
      const d = document.createElement("span");
      d.className = "fw-dot";
      dotsBox.appendChild(d);
      dotEls.push(d);
    }

    // 舞台尺寸自适配：移动端贴宽等比铺满，宽屏桌面完整竖版居中
    let stageW = STAGE_W;
    let stageH = STAGE_H;
    function fitStage() {
      const cw = rootEl.clientWidth || window.innerWidth;
      const ch = rootEl.clientHeight || window.innerHeight;
      const aspect = STAGE_W / STAGE_H;
      let w, h;
      if (cw / ch <= aspect * 1.12) {
        // 竖屏手机：按 index.html 同样思路填满视野（宽度对齐或等比覆盖）
        const scale = Math.max(cw / STAGE_W, ch / STAGE_H);
        w = STAGE_W * scale;
        h = STAGE_H * scale;
      } else {
        // 桌面宽屏：完整展示整幅海边花园，居中显示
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
      altitude: 0.35, // 0 = 稳停花上, 1 = 高空巡航
      wingPhase: 0,
      wingAngle: 20,  // 翅膀向背上翻折角度 (度)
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
      dot.style.left = (xPct + (Math.random() - 0.5) * 1.6) + "%";
      dot.style.top = (yPct + (Math.random() - 0.5) * 1.0) + "%";
      trailLayer.appendChild(dot);
      setTimeout(() => dot.remove(), 900);
    }

    function applyButterflyTransform(wingAngleDeg, bobPx) {
      const px = (state.x / 100) * stageW;
      const py = (state.y / 100) * stageH + (bobPx || 0);
      // 高度变化带来柔和的近大远小：落花时略收小贴近花瓣，高飞时略微舒展放大
      const sc = lerp(0.84, 1.06, state.altitude);

      bfWrap.style.transform =
        `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

      // 投影随高度向右下偏移拉远、变淡，落花瞬间收拢回身下
      const shOffX = lerp(4, 24, state.altitude) * (stageW / 420);
      const shOffY = lerp(5, 28, state.altitude) * (stageW / 420);
      const shScale = sc * lerp(0.95, 0.84, state.altitude);
      shadowWrap.style.opacity = lerp(0.32, 0.13, state.altitude).toFixed(3);
      shadowWrap.style.transform =
        `translate3d(${(px + shOffX).toFixed(2)}px, ${(py + shOffY).toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${shScale.toFixed(4)})`;

      // 翅膀 3D 翻折（左翅 +angle，右翅 -angle，向背上方合拢）
      // 翻折时叠加极细微的光照变化，让蓝紫水彩翼面更有光泽
      const bright = (1 + (wingAngleDeg / 75) * 0.06 - 0.02).toFixed(3);
      wingL.style.transform = `rotateY(${wingAngleDeg.toFixed(2)}deg)`;
      wingR.style.transform = `rotateY(${(-wingAngleDeg).toFixed(2)}deg)`;
      wingL.style.filter = `brightness(${bright})`;
      wingR.style.filter = `brightness(${bright})`;

      sWingL.style.transform = `rotateY(${wingAngleDeg.toFixed(2)}deg)`;
      sWingR.style.transform = `rotateY(${(-wingAngleDeg).toFixed(2)}deg)`;
    }

    function updateHud() {
      dotEls.forEach((d, i) => {
        d.classList.remove("flying", "done");
        if (i < state.picks.length) d.classList.add("done");
        else if (state.mode === "flying" && i === state.round) d.classList.add("flying");
      });
      if (state.mode === "flying") {
        hudLabel.textContent = `第 ${state.round + 1}/${opts.rounds} 次飞舞中…`;
      } else if (state.mode === "landed" && state.target) {
        hudLabel.textContent = `停在了 · ${state.target.name}`;
      } else if (state.mode === "done") {
        hudLabel.textContent = `已选完 ${opts.rounds} 朵`;
      }
    }

    function showLandTag(flower) {
      landTag.textContent = flower.name;
      // 如果花在最顶部（樱花），标签略往下放避免撞顶栏
      const yOffset = flower.y < 18 ? flower.y + 8.5 : flower.y;
      landTag.style.left = clamp(flower.x, 18, 82) + "%";
      landTag.style.top = yOffset + "%";
      landTag.classList.add("show");
    }

    function hideLandTag() {
      landTag.classList.remove("show");
    }

    function beginFlightRound(now) {
      const target = FLOWERS[Math.floor(Math.random() * FLOWERS.length)];
      state.target = target;
      state.flight = buildFlightPath({ x: state.x, y: state.y }, target);
      state.mode = "flying";
      state.phaseStart = now;
      hideLandTag();
      updateHud();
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
      showLandTag(flower);
      updateHud();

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
      hideLandTag();
      updateHud();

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
      hideLandTag();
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
      hudTop.classList.remove("show");
      bottomBar.classList.remove("hidden");
      updateHud();
    }

    function start() {
      if (state.mode === "flying" || state.mode === "landed") return;
      modalMask.classList.remove("show");
      modalMask.setAttribute("aria-hidden", "true");
      glowMap.forEach(g => g.classList.remove("active"));
      trailLayer.innerHTML = "";
      state.round = 0;
      state.picks = [];
      hudTop.classList.add("show");
      bottomBar.classList.add("hidden");
      beginFlightRound(performance.now());
    }

    function tick(now) {
      if (state.destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
      state.lastTime = now;

      let bobPx = 0;

      if (state.mode === "idle" || state.mode === "done") {
        // 悠闲停歇/待机呼吸态：缓慢轻柔开合，约 2.8 秒一呼一吸
        state.wingPhase += dt * 2.2;
        const breathe = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 1.35);
        state.wingAngle = lerp(10, 52, breathe);
        if (state.mode === "idle") {
          // 待机悬于花园上方微风中，轻轻漂浮
          bobPx = Math.sin(now * 0.0022) * 3.5;
        }
      } else if (state.mode === "flying") {
        const elapsed = now - state.phaseStart;
        const t = clamp(elapsed / opts.flyMs, 0, 1);
        const f = state.flight;

        // 1. 位置：有机变速样条 + 飞行中轻微左右飘摆（起飞与降落两端自动收敛为 0）
        const s = f.warp(t);
        const pos = evalCatmullRom(f.pts, s);
        const swayAmp = Math.sin(Math.PI * t) * 1.15;
        const sway = Math.sin(t * Math.PI * 5 + f.swayPhase) * swayAmp;
        const len = Math.hypot(pos.dx, pos.dy) || 1;
        const nx = -pos.dy / len;
        const ny = pos.dx / len;

        state.x = clamp(pos.x + nx * sway, 8, 92);
        state.y = clamp(pos.y + ny * sway, 8, 93);

        // 2. 高度曲线：前 16% 优雅起飞抬升，中间巡航，后 22% 轻缓下降贴花
        if (t < 0.16) {
          state.altitude = easeOutCubic(t / 0.16);
        } else if (t > 0.78) {
          state.altitude = 1 - easeInOutSine((t - 0.78) / 0.22);
        } else {
          state.altitude = 1 + Math.sin(t * Math.PI * 4) * 0.05;
        }

        // 3. 机身朝向：飞行中平滑追踪切线，临近降落时优雅收正到落花朝向
        const tangentHeading = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
        const desiredHeading = t > 0.84
          ? lerp(tangentHeading, f.landHeading, smoothstep(0.84, 1.0, t))
          : tangentHeading;
        const turnRate = 1 - Math.exp(-dt * 8.5);
        state.heading += shortestAngleDelta(state.heading, desiredHeading) * turnRate;

        // 4. 扇翅节奏：不快不慢、有轻重呼吸
        //    - 起飞前 0.55s：略有力加快至 ~4.3 Hz
        //    - 巡航阶段：舒展的 ~3.4 Hz，带一段极自然的 0.35s 滑翔展翅
        //    - 降落前 0.85s：逐渐放缓至 ~1.9 Hz，柔缓收翅落花
        let freq = 3.45;
        let maxFold = 68;
        let minFold = -6;

        if (t < 0.15) {
          freq = lerp(4.35, 3.6, t / 0.15);
          maxFold = 72;
          minFold = -8;
        } else if (t > 0.78) {
          const lt = (t - 0.78) / 0.22;
          freq = lerp(3.4, 1.85, lt);
          maxFold = lerp(66, 46, lt);
          minFold = lerp(-4, 10, lt);
        }

        // 巡航中途自然滑翔片刻（短暂停拍微展翅飘过去）
        const glideDist = Math.abs(t - f.glideWindow);
        const glideMix = glideDist < 0.065 ? (1 - glideDist / 0.065) : 0;
        freq *= (1 - 0.65 * glideMix);

        state.wingPhase += dt * freq * Math.PI * 2;
        // 非对称翼拍：下拍饱满有力，上收轻盈
        const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.8);
        const flapAngle = lerp(minFold, maxFold, rawFlap);
        state.wingAngle = lerp(flapAngle, 16, glideMix * 0.85);

        // 每次翅膀下压，机身微浮起一点点
        bobPx = -Math.sin(state.wingPhase) * 2.6 * state.altitude;

        // 飞行星尘微迹
        if (now - state.lastTrailAt > 110 && t > 0.06 && t < 0.94) {
          state.lastTrailAt = now;
          spawnTrailDot(state.x, state.y);
        }

        if (t >= 1) {
          arriveOnFlower(now);
        }
      } else if (state.mode === "landed") {
        const elapsed = now - state.phaseStart;
        const p = clamp(elapsed / opts.landMs, 0, 1);

        // 停在花上的 2 秒：温柔缓慢地合拢再摊开，临起飞前 0.25 秒轻轻蓄力收翼
        if (p < 0.85) {
          const restWave = Math.sin(p * Math.PI * 2.1); // 约合拢-舒展-再轻合
          const targetAngle = 22 + Math.max(0, restWave) * 38;
          state.wingAngle += (targetAngle - state.wingAngle) * Math.min(1, dt * 6.5);
        } else {
          // 临近起飞：微微收拢蓄力，准备优雅离花
          const prep = (p - 0.85) / 0.15;
          const targetAngle = lerp(state.wingAngle, 58, prep);
          state.wingAngle = targetAngle;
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
