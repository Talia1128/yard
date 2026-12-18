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
  const FLY_DURATION_MS = 10000;   // 每次自由飞行 10 秒，舒展漫游后再落花
  const PERCH_DURATION_MS = 4000;  // 任意物品（花朵 / 瓶中花 / 遮阳篷）每次停留严格 4 秒

  // 厨房总图 852×1846 静态可停落点：左侧玫瑰花柱 + 左下花丛 + 右下薰衣草 + 条纹遮阳篷檐口/顶面
  const STATIC_PERCH_SPOTS = [
    // 左侧爬柱玫瑰花丛
    { id: "pillar-1", x: 7.5,  y: 43.2, heading: 28 },
    { id: "pillar-2", x: 8.2,  y: 46.8, heading: 24 },
    { id: "pillar-3", x: 7.8,  y: 50.2, heading: 32 },
    { id: "pillar-4", x: 8.4,  y: 53.6, heading: 20 },
    // 左下石头旁的粉玫瑰与小白花
    { id: "corner-rose",   x: 8.2,  y: 82.8, heading: 26 },
    { id: "corner-white1", x: 14.8, y: 84.5, heading: 18 },
    { id: "corner-white2", x: 18.6, y: 86.2, heading: 14 },
    // 右下薰衣草花穗
    { id: "lav-1", x: 89.2, y: 75.2, heading: -24 },
    { id: "lav-2", x: 91.2, y: 73.2, heading: -28 },
    // 条纹遮阳篷顶面与波浪檐口
    { id: "awning-1", x: 22.5, y: 35.8, heading: 16 },
    { id: "awning-2", x: 34.0, y: 37.8, heading: 10 },
    { id: "awning-3", x: 46.5, y: 38.2, heading: -8 },
    { id: "awning-4", x: 60.0, y: 37.6, heading: -16 },
    { id: "awning-5", x: 69.2, y: 36.2, heading: -22 },
  ];

  // 实时读取雾蓝小圆桌两只花瓶里此刻真正插着的所有花朵花心坐标（百分比）
  function getDynamicVaseFlowerSpots() {
    const spots = [];
    const host = state.els && state.els.host;
    const vasesHost = document.getElementById("k-table-vases");
    if (!host || !vasesHost) return spots;
    const hRect = host.getBoundingClientRect();
    if (!hRect.width || !hRect.height) return spots;

    vasesHost.querySelectorAll(".fa-table-slot").forEach(slotEl => {
      const vaseId = slotEl.dataset.vaseId || "vase";
      slotEl.querySelectorAll(".fa-stems-full .fa-stem-node").forEach((node, idx) => {
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height) return;
        // 花朵主体大致位于单枝花包围盒的上方中心偏 24% 处
        const cx = r.left + r.width * 0.50;
        const cy = r.top + r.height * 0.24;
        const xPct = ((cx - hRect.left) / hRect.width) * 100;
        const yPct = ((cy - hRect.top) / hRect.height) * 100;
        if (xPct >= 10 && xPct <= 92 && yPct >= 15 && yPct <= 88) {
          spots.push({
            id: `vase-${vaseId}-${idx}`,
            x: xPct,
            y: yPct,
            heading: (xPct < 72 ? 16 : -16) + (Math.random() - 0.5) * 14,
            isVaseFlower: true,
          });
        }
      });
    });
    return spots;
  }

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

  function buildRoamSegment(fromPt, lastSpotId) {
    // 合并：厨房固定花朵 + 遮阳篷 + 实时小圆桌花瓶里插好的每一朵花
    const vaseSpots = getDynamicVaseFlowerSpots();
    // 适当提升瓶中花被选中的自然几率（让它更常飞去亲你亲手插的花）
    const pool = [...STATIC_PERCH_SPOTS, ...vaseSpots, ...vaseSpots];

    let target = null;
    for (let tries = 0; tries < 14; tries++) {
      const cand = pool[Math.floor(Math.random() * pool.length)];
      if (!cand) continue;
      const dist = Math.hypot(cand.x - fromPt.x, (cand.y - fromPt.y) * 1.4);
      if (cand.id !== lastSpotId && dist > 18) {
        target = cand;
        break;
      }
    }
    if (!target) target = STATIC_PERCH_SPOTS[Math.floor(Math.random() * STATIC_PERCH_SPOTS.length)];

    // 慢慢起飞的斜上扬起点，在厨房海风上空画一条舒展的 10 秒 S 型宽弧线，再悠然落向目标
    const riseX = clamp(fromPt.x + (target.x >= fromPt.x ? 7 : -7), 12, 88);
    const riseY = clamp(fromPt.y - 8, 18, 76);
    const sweepSide = Math.random() < 0.5 ? -1 : 1;
    const mid1 = {
      x: clamp(lerp(riseX, target.x, 0.36) + sweepSide * (14 + Math.random() * 14), 12, 88),
      y: clamp(lerp(riseY, target.y, 0.34) - 9 + (Math.random() - 0.5) * 10, 18, 72),
    };
    const mid2 = {
      x: clamp(lerp(riseX, target.x, 0.72) - sweepSide * (12 + Math.random() * 12), 12, 88),
      y: clamp(lerp(riseY, target.y, 0.68) - 5 + (Math.random() - 0.5) * 10, 20, 76),
    };

    return {
      spotId: target.id,
      pts: [{ x: fromPt.x, y: fromPt.y }, { x: riseX, y: riseY }, mid1, mid2, { x: target.x, y: target.y }],
      durationMs: FLY_DURATION_MS,
      willRest: true,
      restMs: PERCH_DURATION_MS,
      landHeading: target.heading + (Math.random() - 0.5) * 12,
      swayPhase: Math.random() * Math.PI * 2,
      glideAt: 0.38 + Math.random() * 0.24,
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
    lastSpotId: null,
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

    const clamped = clamp(state.wingAngle, -8, 84);
    const rad = (clamped * Math.PI) / 180;
    const tiltDeg = clamped * 0.52;
    const foldX = Math.max(0.22, Math.cos(rad * 0.84));
    const shadowFoldX = Math.max(0.16, Math.cos(rad));

    state.els.wingL.style.transform = `perspective(360px) rotateY(${tiltDeg.toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
    state.els.wingR.style.transform = `perspective(360px) rotateY(${(-tiltDeg).toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
    state.els.sWingL.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
    state.els.sWingR.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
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
        state.seg = buildRoamSegment({ x: state.x, y: state.y }, state.lastSpotId);
        state.phaseStart = now;
      }
      const t = clamp((now - state.phaseStart) / state.seg.durationMs, 0, 1);
      const u = easeInOutSine(t);
      const pos = evalCatmullRom(state.seg.pts, clamp(u, 0, 1));
      const sway = Math.sin(t * Math.PI * 4 + state.seg.swayPhase) * Math.sin(Math.PI * t) * 1.1;
      const len = Math.hypot(pos.dx, pos.dy) || 1;
      state.x = clamp(pos.x + (-pos.dy / len) * sway, 7, 93);
      state.y = clamp(pos.y + (pos.dx / len) * sway, 16, 88);

      // 高度起伏：前 24% 慢慢离花抬升，后 28% 轻飘降落
      if (t < 0.24) {
        state.altitude = easeInOutSine(t / 0.24);
      } else if (t > 0.72) {
        state.altitude = 1 - easeInOutSine((t - 0.72) / 0.28);
      } else {
        state.altitude = 0.94 + Math.sin(t * Math.PI * 3) * 0.06;
      }

      // 朝向轻柔追切线
      const tangent = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
      const desired = t > 0.78
        ? lerp(tangent, state.seg.landHeading, smoothstep(0.78, 1.0, t))
        : tangent;
      const turnRate = 1 - Math.exp(-dt * 4.2);
      state.heading += shortestAngleDelta(state.heading, desired) * turnRate;

      // 全程优雅清晰的一开一合（不再滑翔僵硬）：起飞 1.85→1.55 Hz，巡航 1.52 Hz，降落缓至 0.92 Hz
      let freq = 1.52;
      let maxFold = 82;
      let minFold = -5;
      if (t < 0.18) {
        freq = lerp(1.85, 1.55, t / 0.18);
        maxFold = 83;
        minFold = -6;
      } else if (t > 0.74) {
        const lt = (t - 0.74) / 0.26;
        freq = lerp(1.52, 0.92, lt);
        maxFold = lerp(82, 74, lt);
        minFold = lerp(-4, 4, lt);
      }

      state.wingPhase += dt * freq * Math.PI * 2;
      const rawFlap = Math.pow((1 - Math.cos(state.wingPhase)) * 0.5, 0.92);
      state.wingAngle = lerp(minFold, maxFold, rawFlap);
      bobPx = -Math.sin(state.wingPhase) * 2.6 * state.altitude;

      if (now - state.lastTrailAt > 260 && state.altitude > 0.4) {
        state.lastTrailAt = now;
        spawnTrail(state.x, state.y);
      }

      if (t >= 1) {
        state.lastSpotId = state.seg.spotId;
        state.mode = "rest";
        state.phaseStart = now;
        state.altitude = 0;
      }
    } else if (state.mode === "rest") {
      // 停留在花朵 / 瓶中花 / 遮阳篷上整整 4 秒：柔缓从容地一开一合扇动翅膀
      const elapsed = now - state.phaseStart;
      const p = clamp(elapsed / PERCH_DURATION_MS, 0, 1);
      if (p < 0.92) {
        // 4 秒里优雅地完成 2 次大幅舒缓开合
        const cycle = (1 - Math.cos((p / 0.92) * Math.PI * 4)) * 0.5;
        const targetAng = lerp(4, 76, Math.pow(cycle, 0.95));
        state.wingAngle += (targetAng - state.wingAngle) * Math.min(1, dt * 8.0);
      } else {
        state.wingAngle = lerp(state.wingAngle, 78, (p - 0.92) / 0.08);
      }
      if (p >= 1) {
        state.mode = "fly";
        state.seg = buildRoamSegment({ x: state.x, y: state.y }, state.lastSpotId);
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

    // 同步在点击蝴蝶的手势里切换至「花田扑扑」主题曲 2（兼容 iOS Safari 自动播放策略）
    if (window.KITCHEN && window.KITCHEN.bgm && window.KITCHEN.bgm.setTrack) {
      window.KITCHEN.bgm.setTrack("flower", { restart: true });
    }

    if (wheelInstance) {
      wheelInstance.destroy();
      wheelInstance = null;
    }
    wheelInstance = window.FLOWER_WHEEL.mount(mountEl, {
      mainRounds: 3,
      subRounds: 3,
      flyMs: 8000,
      landMs: 2000,
      assetBase: ASSET_BASE,
      onStartStage: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      },
      onLand: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      },
      onComplete: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
      },
      onCollect: () => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
        closeHuatianPupu();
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
    // 回到海边厨房时切回《Dockside Sunday》主题曲
    if (window.KITCHEN && window.KITCHEN.bgm && window.KITCHEN.bgm.setTrack) {
      window.KITCHEN.bgm.setTrack("seaside");
    }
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
