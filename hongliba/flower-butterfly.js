/* ==========================================================================
   红篱笆 · 海边厨房自由飞蓝紫蝴蝶（“花田扑扑”入口与正式时间规则）
   - 正式时间规则（北京时间 UTC+8）：
     * 周一～周六 09:00–11:00：出现在菜园与厨房总图（模式：catch，后续接捕虫网抓蝴蝶）
     * 周日全天：出现在厨房总图（模式：wheel，点击进入“花田扑扑”选花转盘）
   - 当前开启测试模式开关，方便任意时间在厨房总图验收自由飞蝴蝶与“花田扑扑”转盘；
     正式启用定时规则时，将下方两个 TEST_* 常量改为 false 即可（或带 ?bf_live=1 预览正式规则）。
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const FORCE_LIVE_RULE = params.get("bf_live") === "1";

  // 测试期开关：验收完毕后改为 false 即可切回正式时间表
  const TEST_ALWAYS_SHOW_IN_KITCHEN = !FORCE_LIVE_RULE;
  const TEST_ALLOW_WHEEL_ANYDAY = !FORCE_LIVE_RULE;

  const ASSET_BASE = "img/flower/";

  // 厨房总图 852×1846 内的趣味漫游点（左边玫瑰花柱、海边棚顶微风、右侧小圆桌花束、右下薰衣草）
  const KITCHEN_POIS = [
    { x: 10.5, y: 45.0, canRest: true },  // 左边粉玫瑰花柱
    { x: 12.0, y: 53.5, canRest: true },  // 左下玫瑰花丛
    { x: 78.5, y: 56.5, canRest: true },  // 雾蓝小圆桌玫瑰花束上方
    { x: 88.5, y: 74.5, canRest: true },  // 右下薰衣草花丛
    { x: 26.0, y: 31.0, canRest: false }, // 椰树海风区
    { x: 52.0, y: 27.5, canRest: false }, // 海面上方晴空
    { x: 74.0, y: 34.5, canRest: false }, // 远处海滩集市上空
    { x: 46.0, y: 63.0, canRest: false }, // 草地石板小路
    { x: 30.0, y: 70.0, canRest: false }, // 藤篮苹果上方
  ];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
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

  // 按北京时间（UTC+8）判定蝴蝶当前出现规则
  function getScheduleState() {
    const bj = new Date(Date.now() + 8 * 3600e3);
    const day = bj.getUTCDay(); // 0=周日, 1..6=周一..周六
    const hour = bj.getUTCHours();

    const isSunday = day === 0;
    const isWeekdayMorning = day >= 1 && day <= 6 && hour >= 9 && hour < 11;

    const showInKitchen = TEST_ALWAYS_SHOW_IN_KITCHEN || isSunday || isWeekdayMorning;
    const showInGarden = isWeekdayMorning;
    const kitchenAction = (TEST_ALLOW_WHEEL_ANYDAY || isSunday) ? "wheel" : "catch";

    return {
      day,
      hour,
      isSunday,
      isWeekdayMorning,
      showInKitchen,
      showInGarden,
      kitchenAction,
      testMode: TEST_ALWAYS_SHOW_IN_KITCHEN,
    };
  }

  function buildRoamSegment(fromPt) {
    // 随机挑一个与当前位置保持舒展距离的目标点（偶尔去花柱/小圆桌停歇片刻）
    let target = null;
    for (let tries = 0; tries < 10; tries++) {
      const usePoi = Math.random() < 0.65;
      const cand = usePoi
        ? KITCHEN_POIS[Math.floor(Math.random() * KITCHEN_POIS.length)]
        : { x: 16 + Math.random() * 68, y: 24 + Math.random() * 50, canRest: false };
      if (Math.hypot(cand.x - fromPt.x, (cand.y - fromPt.y) * 1.4) > 22) {
        target = {
          x: clamp(cand.x + (Math.random() - 0.5) * 6, 11, 89),
          y: clamp(cand.y + (Math.random() - 0.5) * 4, 21, 76),
          willRest: !!cand.canRest && Math.random() < 0.45,
        };
        break;
      }
    }
    if (!target) target = { x: 50, y: 42, willRest: false };

    const mid1 = {
      x: clamp(lerp(fromPt.x, target.x, 0.35) + (Math.random() - 0.5) * 26, 12, 88),
      y: clamp(lerp(fromPt.y, target.y, 0.35) + (Math.random() - 0.5) * 16, 20, 76),
    };
    const mid2 = {
      x: clamp(lerp(fromPt.x, target.x, 0.72) + (Math.random() - 0.5) * 24, 12, 88),
      y: clamp(lerp(fromPt.y, target.y, 0.72) + (Math.random() - 0.5) * 14, 20, 76),
    };

    const dist = Math.hypot(target.x - fromPt.x, (target.y - fromPt.y) * 1.5);
    const durationMs = clamp(2800 + dist * 42 + Math.random() * 1100, 3200, 5600);

    return {
      pts: [{ x: fromPt.x, y: fromPt.y }, mid1, mid2, { x: target.x, y: target.y }],
      durationMs,
      willRest: target.willRest,
      restMs: 1800 + Math.random() * 1200,
      landHeading: (target.x < 50 ? 22 : -22) + (Math.random() - 0.5) * 20,
      swayPhase: Math.random() * Math.PI * 2,
      glideAt: 0.35 + Math.random() * 0.3,
    };
  }

  const state = {
    mounted: false,
    visible: false,
    paused: false,
    mode: "fly", // fly | rest
    x: 68,
    y: 35,
    heading: -24,
    altitude: 0.85,
    wingPhase: 0,
    wingAngle: 20,
    phaseStart: 0,
    seg: null,
    lastTime: 0,
    lastTrailAt: 0,
    rafId: 0,
    els: {},
  };

  function ensureDom() {
    const host = document.getElementById("k-butterfly-layer");
    if (!host || state.mounted) return;
    host.innerHTML = `
      <div class="kb-trail-layer"></div>
      <div class="kb-shadow-wrap">
        <div class="kb-rig">
          <img class="kb-part kb-wing-l" src="${ASSET_BASE}butterfly-wing-left.png" alt="" draggable="false">
          <img class="kb-part kb-wing-r" src="${ASSET_BASE}butterfly-wing-right.png" alt="" draggable="false">
          <img class="kb-part kb-body"   src="${ASSET_BASE}butterfly-body.png" alt="" draggable="false">
        </div>
      </div>
      <button type="button" class="kb-bf-btn" aria-label="花田扑扑蝴蝶">
        <div class="kb-rig">
          <img class="kb-part kb-wing-l" src="${ASSET_BASE}butterfly-wing-left.png" alt="" draggable="false">
          <img class="kb-part kb-wing-r" src="${ASSET_BASE}butterfly-wing-right.png" alt="" draggable="false">
          <img class="kb-part kb-body"   src="${ASSET_BASE}butterfly-body.png" alt="" draggable="false">
        </div>
      </button>
    `;

    state.els = {
      host,
      trail: host.querySelector(".kb-trail-layer"),
      shadow: host.querySelector(".kb-shadow-wrap"),
      btn: host.querySelector(".kb-bf-btn"),
      wingL: host.querySelector(".kb-bf-btn .kb-wing-l"),
      wingR: host.querySelector(".kb-bf-btn .kb-wing-r"),
      sWingL: host.querySelector(".kb-shadow-wrap .kb-wing-l"),
      sWingR: host.querySelector(".kb-shadow-wrap .kb-wing-r"),
    };

    state.els.btn.addEventListener("click", e => {
      e.stopPropagation();
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      const sched = getScheduleState();
      if (sched.kitchenAction === "wheel") {
        if (typeof window.FLOWER_BUTTERFLY.openHuatianPupu === "function") {
          window.FLOWER_BUTTERFLY.openHuatianPupu();
        } else if (window.HONGLIBA && window.HONGLIBA.toast) {
          window.HONGLIBA.toast("花田扑扑马上开门～");
        }
      } else {
        if (window.HONGLIBA && window.HONGLIBA.toast) {
          window.HONGLIBA.toast("平日花田扑扑捕虫网小游戏很快上线～");
        }
      }
    });

    state.mounted = true;
  }

  function spawnTrail(xPct, yPct) {
    if (!state.els.trail) return;
    const dot = document.createElement("div");
    dot.className = "kb-trail-dot";
    dot.style.left = (xPct + (Math.random() - 0.5) * 1.4) + "%";
    dot.style.top = (yPct + (Math.random() - 0.5) * 0.9) + "%";
    state.els.trail.appendChild(dot);
    setTimeout(() => dot.remove(), 860);
  }

  function applyTransform(bobPx) {
    const host = state.els.host;
    if (!host) return;
    const w = host.clientWidth || 400;
    const h = host.clientHeight || 860;
    const px = (state.x / 100) * w;
    const py = (state.y / 100) * h + (bobPx || 0);
    const sc = lerp(0.84, 1.06, state.altitude);

    state.els.btn.style.transform =
      `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

    const shOffX = lerp(4, 22, state.altitude) * (w / 420);
    const shOffY = lerp(5, 25, state.altitude) * (w / 420);
    const shScale = sc * lerp(0.95, 0.84, state.altitude);
    state.els.shadow.style.opacity = lerp(0.30, 0.12, state.altitude).toFixed(3);
    state.els.shadow.style.transform =
      `translate3d(${(px + shOffX).toFixed(2)}px, ${(py + shOffY).toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${shScale.toFixed(4)})`;

    const ang = state.wingAngle;
    state.els.wingL.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    state.els.wingR.style.transform = `rotateY(${(-ang).toFixed(2)}deg)`;
    state.els.sWingL.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    state.els.sWingR.style.transform = `rotateY(${(-ang).toFixed(2)}deg)`;
  }

  function tick(now) {
    if (!state.visible || state.paused) {
      state.rafId = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
    state.lastTime = now;

    let bobPx = 0;

    if (state.mode === "fly") {
      if (!state.seg) {
        state.seg = buildRoamSegment({ x: state.x, y: state.y });
        state.phaseStart = now;
      }
      const t = clamp((now - state.phaseStart) / state.seg.durationMs, 0, 1);
      // 如果起飞自停歇态，缓起；如果准备停歇，缓刹；否则自然丝滑衔接下一段
      const u = state.seg.willRest
        ? easeInOutSine(t)
        : (t < 0.15 ? t * (0.65 + 0.35 * (t / 0.15)) : t);
      const pos = evalCatmullRom(state.seg.pts, clamp(u, 0, 1));
      const sway = Math.sin(t * Math.PI * 4 + state.seg.swayPhase) * Math.sin(Math.PI * t) * 1.1;
      const len = Math.hypot(pos.dx, pos.dy) || 1;
      state.x = clamp(pos.x + (-pos.dy / len) * sway, 9, 91);
      state.y = clamp(pos.y + (pos.dx / len) * sway, 18, 78);

      // 高度起伏
      if (state.seg.willRest && t > 0.74) {
        state.altitude = lerp(1.0, 0.08, easeInOutSine((t - 0.74) / 0.26));
      } else if (t < 0.18 && state.altitude < 0.7) {
        state.altitude = lerp(state.altitude, 0.95, easeOutCubic(t / 0.18));
      } else {
        state.altitude = 0.88 + Math.sin(t * Math.PI * 3) * 0.10;
      }

      // 朝向平滑追切线
      const tangent = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
      const desired = (state.seg.willRest && t > 0.82)
        ? lerp(tangent, state.seg.landHeading, smoothstep(0.82, 1.0, t))
        : tangent;
      const turnRate = 1 - Math.exp(-dt * 7.5);
      state.heading += shortestAngleDelta(state.heading, desired) * turnRate;

      // 扇翅节奏（不快不慢 ~3.3 Hz，夹带自然短暂滑翔）
      let freq = 3.35;
      let maxFold = 68;
      let minFold = -6;
      if (state.seg.willRest && t > 0.76) {
        const lt = (t - 0.76) / 0.24;
        freq = lerp(3.3, 1.8, lt);
        maxFold = lerp(66, 46, lt);
        minFold = lerp(-4, 10, lt);
      }
      const gDist = Math.abs(t - state.seg.glideAt);
      const gMix = gDist < 0.07 ? (1 - gDist / 0.07) : 0;
      freq *= (1 - 0.65 * gMix);

      state.wingPhase += dt * freq * Math.PI * 2;
      const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.82);
      state.wingAngle = lerp(lerp(minFold, maxFold, rawFlap), 15, gMix * 0.85);
      bobPx = -Math.sin(state.wingPhase) * 2.2 * state.altitude;

      if (now - state.lastTrailAt > 150 && state.altitude > 0.4) {
        state.lastTrailAt = now;
        spawnTrail(state.x, state.y);
      }

      if (t >= 1) {
        if (state.seg.willRest) {
          state.mode = "rest";
          state.phaseStart = now;
          state.altitude = 0.06;
        } else {
          state.seg = buildRoamSegment({ x: state.x, y: state.y });
          state.phaseStart = now;
        }
      }
    } else if (state.mode === "rest") {
      const elapsed = now - state.phaseStart;
      const p = clamp(elapsed / (state.seg ? state.seg.restMs : 2200), 0, 1);
      if (p < 0.86) {
        const wave = Math.sin(p * Math.PI * 2.2);
        const targetAng = 18 + Math.max(0, wave) * 40;
        state.wingAngle += (targetAng - state.wingAngle) * Math.min(1, dt * 6);
      } else {
        // 起飞前轻轻收翼蓄力
        state.wingAngle = lerp(state.wingAngle, 58, (p - 0.86) / 0.14);
      }
      if (p >= 1) {
        state.mode = "fly";
        state.seg = buildRoamSegment({ x: state.x, y: state.y });
        state.phaseStart = now;
      }
    }

    applyTransform(bobPx);
    state.rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (state.rafId || !state.visible || state.paused) return;
    state.lastTime = performance.now();
    state.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (state.rafId) {
      cancelAnimationFrame(state.rafId);
      state.rafId = 0;
    }
  }

  function onViewChange(view) {
    ensureDom();
    const sched = getScheduleState();
    const shouldShow = !!(view && view.inKitchen && view.scene === "overview" && !view.isCooking && sched.showInKitchen);
    state.visible = shouldShow;
    if (state.els.host) state.els.host.classList.toggle("show", shouldShow);
    if (shouldShow && !state.paused) startLoop();
    else stopLoop();
  }

  function setPaused(flag) {
    state.paused = !!flag;
    if (state.paused) stopLoop();
    else if (state.visible) startLoop();
  }

  function init() {
    ensureDom();
    const K = window.KITCHEN;
    if (K && K.getViewState) {
      onViewChange(K.getViewState());
    }
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden") stopLoop();
      else if (state.visible && !state.paused) startLoop();
    });
  }

  // ==========================================================================
  // 花田扑扑 · 全屏转盘浮层开关
  // ==========================================================================
  let wheelInstance = null;

  function ensureOverlayDom() {
    let ov = document.getElementById("huatian-pupu-overlay");
    if (ov) return ov;
    ov = document.createElement("div");
    ov.id = "huatian-pupu-overlay";
    ov.innerHTML = `
      <div id="huatian-pupu-mount"></div>
      <div class="nav-sign" id="huatian-pupu-back">回厨房</div>
    `;
    document.body.appendChild(ov);
    ov.querySelector("#huatian-pupu-back").addEventListener("click", e => {
      e.stopPropagation();
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      closeHuatianPupu();
    });
    return ov;
  }

  function openHuatianPupu() {
    if (!window.FLOWER_WHEEL || typeof window.FLOWER_WHEEL.mount !== "function") {
      if (window.HONGLIBA && window.HONGLIBA.toast) window.HONGLIBA.toast("花田扑扑正在加载，稍等一下～");
      return;
    }
    const ov = ensureOverlayDom();
    const mountEl = ov.querySelector("#huatian-pupu-mount");
    setPaused(true);

    if (wheelInstance) {
      wheelInstance.destroy();
      wheelInstance = null;
    }
    wheelInstance = window.FLOWER_WHEEL.mount(mountEl, {
      rounds: 3,
      flyMs: 4000,
      landMs: 2000,
      assetBase: ASSET_BASE,
      onLand: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      },
      onComplete: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
      },
      onConfirm: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      },
    });

    requestAnimationFrame(() => {
      ov.classList.add("open");
      if (wheelInstance && wheelInstance.fitStage) wheelInstance.fitStage();
    });
  }

  function closeHuatianPupu() {
    const ov = document.getElementById("huatian-pupu-overlay");
    if (ov) ov.classList.remove("open");
    setTimeout(() => {
      if (wheelInstance) {
        wheelInstance.destroy();
        wheelInstance = null;
      }
      setPaused(false);
    }, 340);
  }

  window.FLOWER_BUTTERFLY = {
    getScheduleState,
    onViewChange,
    setPaused,
    openHuatianPupu,
    closeHuatianPupu,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
