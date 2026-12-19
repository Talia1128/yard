/* ==========================================================================
   红篱笆 · 蓝紫蝴蝶全套系统（平日 9–11 点双页捕虫网捉蝴蝶 ＋ 周日全天厨房花田扑扑）
   - 正式时间规则（北京时间 UTC+8，2026-12-21 起自动完全按正式表运行；之前保留本周验收便利）：
     * 周一～周六 09:00–11:00：出现在菜园与厨房两页（模式：catch，挥木柄两帧捕虫网抓，11 点飞走）
     * 周日全天：出现在厨房总图（模式：wheel，抓满 6 只开启「花田扑扑」；2026-12-20 首秀免 6 只放行）
   - 调试预览参数：?test_prop=catch（随时在当前页测捕虫网） / ?test_prop=wheel（随时进转盘）
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const TEST_PROP = (params.get("test_prop") || "").toLowerCase();
  const FORCE_LIVE_RULE = params.get("bf_live") === "1";

  const ASSET_BASE = "img/flower/";
  const PROP_BASE = "img/props/";
  const FLY_DURATION_MS = 10000;   // 每次自由飞行 10 秒，舒展漫游后再落花
  const PERCH_DURATION_MS = 4000;  // 任意物品（花朵 / 瓶中花 / 遮阳篷 / 菜园篱笆花丛）停留 4 秒

  // 厨房总图 852×1846 静态停落点
  const KITCHEN_PERCH_SPOTS = [
    { id: "pillar-1", x: 7.5,  y: 43.2, heading: 28 },
    { id: "pillar-2", x: 8.2,  y: 46.8, heading: 24 },
    { id: "pillar-3", x: 7.8,  y: 50.2, heading: 32 },
    { id: "pillar-4", x: 8.4,  y: 53.6, heading: 20 },
    { id: "corner-rose",   x: 8.2,  y: 82.8, heading: 26 },
    { id: "corner-white1", x: 14.8, y: 84.5, heading: 18 },
    { id: "corner-white2", x: 18.6, y: 86.2, heading: 14 },
    { id: "lav-1", x: 89.2, y: 75.2, heading: -24 },
    { id: "lav-2", x: 91.2, y: 73.2, heading: -28 },
    { id: "awning-1", x: 22.5, y: 35.8, heading: 16 },
    { id: "awning-2", x: 34.0, y: 37.8, heading: 10 },
    { id: "awning-3", x: 46.5, y: 38.2, heading: -8 },
    { id: "awning-4", x: 60.0, y: 37.6, heading: -16 },
    { id: "awning-5", x: 69.2, y: 36.2, heading: -22 },
  ];

  // 菜园 852×1846 静态停落点（红篱笆花丛、田埂、木露台角）
  const GARDEN_PERCH_SPOTS = [
    { id: "g-fence-tl", x: 14.0, y: 31.5, heading: 24 },
    { id: "g-fence-tr", x: 85.0, y: 32.0, heading: -24 },
    { id: "g-mid-top",  x: 50.0, y: 27.5, heading: 8 },
    { id: "g-crop-l",   x: 28.0, y: 45.0, heading: 16 },
    { id: "g-crop-r",   x: 72.0, y: 46.5, heading: -18 },
    { id: "g-mid",      x: 49.5, y: 50.5, heading: -10 },
    { id: "g-fence-bl", x: 13.5, y: 63.0, heading: 26 },
    { id: "g-fence-br", x: 86.0, y: 62.5, heading: -22 },
  ];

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
    const t2 = t * t, t3 = t2 * t;
    const x = 0.5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
    const y = 0.5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
    const dx = 0.5 * ((-p0.x + p2.x) + 2 * (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t + 3 * (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t2);
    const dy = 0.5 * ((-p0.y + p2.y) + 2 * (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t + 3 * (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t2);
    return { x, y, dx, dy };
  }

  function getBJTime() {
    if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.getBJNow) {
      return window.SPECIAL_PROPS.getBJNow();
    }
    const bj = new Date(Date.now() + 8 * 3600e3);
    return {
      dayOfWeek: bj.getUTCDay(),
      hh: bj.getUTCHours(),
      calDate: bj.toISOString().slice(0, 10),
    };
  }

  // 按北京时间（UTC+8）与 2026-12-21 正式切换节点判定蝴蝶状态
  function getScheduleState() {
    const now = getBJTime();
    const day = now.dayOfWeek;
    const hour = now.hh;
    const calDate = now.calDate;

    const isSunday = day === 0;
    const isWeekdayMorning = day >= 1 && day <= 6 && hour >= 9 && hour < 11;
    // 2026-12-21（下周一）之前为本周首秀验收期：非 9-11 点在厨房照常飞方便随时试花田扑扑；
    // 2026-12-21 起自动严格按正式时间表运转（或带 ?bf_live=1 立刻体验正式表）
    const isPreviewWeek = !FORCE_LIVE_RULE && calDate < "2026-12-21";

    const prog = (window.SPECIAL_PROPS && window.SPECIAL_PROPS.getButterflyProgress)
      ? window.SPECIAL_PROPS.getButterflyProgress()
      : { count: 0, caughtToday: false, wheelUnlocked: true, isDebutSunday: true };

    if (TEST_PROP === "catch") {
      return {
        day, hour, isSunday, isWeekdayMorning: true,
        showInKitchen: !state.testCaughtToday,
        showInGarden: !state.testCaughtToday,
        action: "catch",
        prog,
      };
    }
    if (TEST_PROP === "wheel" || params.get("bf_test") === "1") {
      return {
        day, hour, isSunday: true, isWeekdayMorning: false,
        showInKitchen: true,
        showInGarden: false,
        action: "wheel",
        prog: { ...prog, wheelUnlocked: true },
      };
    }

    if (isWeekdayMorning && !prog.caughtToday) {
      return {
        day, hour, isSunday: false, isWeekdayMorning: true,
        showInKitchen: true,
        showInGarden: true,
        action: "catch",
        prog,
      };
    }

    const showInKitchen = isSunday || isPreviewWeek;
    return {
      day, hour, isSunday, isWeekdayMorning,
      showInKitchen,
      showInGarden: false,
      action: "wheel",
      prog,
    };
  }

  function getDynamicVaseFlowerSpots(host) {
    const spots = [];
    const vasesHost = document.getElementById("k-table-vases");
    if (!host || !vasesHost) return spots;
    const hRect = host.getBoundingClientRect();
    if (!hRect.width || !hRect.height) return spots;

    vasesHost.querySelectorAll(".fa-table-slot").forEach(slotEl => {
      const vaseId = slotEl.dataset.vaseId || "vase";
      slotEl.querySelectorAll(".fa-stems-full .fa-stem-node").forEach((node, idx) => {
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height) return;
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

  function buildRoamSegment(sceneName, host, fromPt, lastSpotId) {
    const basePool = sceneName === "garden" ? GARDEN_PERCH_SPOTS : KITCHEN_PERCH_SPOTS;
    const vaseSpots = sceneName === "kitchen" ? getDynamicVaseFlowerSpots(host) : [];
    const pool = [...basePool, ...vaseSpots, ...vaseSpots];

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
    if (!target) target = basePool[Math.floor(Math.random() * basePool.length)];
    // 12.19 桑尼加：一大半时候不去固定的几个落脚点，而是整页随便找个能停的地方（不停在天上和海里）
    const SP = window.SPECIAL_PROPS;
    if (target && !target.isVaseFlower && SP && SP.randomPerch && Math.random() < 0.65) {
      for (let tries = 0; tries < 8; tries++) {
        const rp = SP.randomPerch(sceneName);
        if (rp && Math.hypot(rp.x - fromPt.x, (rp.y - fromPt.y) * 1.4) > 18) {
          target = { id: "rand-" + Math.round(rp.x) + "-" + Math.round(rp.y), x: rp.x, y: rp.y, heading: (Math.random() - 0.5) * 32 };
          break;
        }
      }
    }

    const riseX = clamp(fromPt.x + (target.x >= fromPt.x ? 7 : -7), 6, 94);
    const riseY = clamp(fromPt.y - 8, 12, 84);
    const sweepSide = Math.random() < 0.5 ? -1 : 1;
    const mid1 = {
      x: clamp(lerp(riseX, target.x, 0.36) + sweepSide * (14 + Math.random() * 14), 6, 94),
      y: clamp(lerp(riseY, target.y, 0.34) - 9 + (Math.random() - 0.5) * 10, 12, 84),
    };
    const mid2 = {
      x: clamp(lerp(riseX, target.x, 0.72) - sweepSide * (12 + Math.random() * 12), 6, 94),
      y: clamp(lerp(riseY, target.y, 0.68) - 5 + (Math.random() - 0.5) * 10, 12, 86),
    };

    return {
      spotId: target.id,
      pts: [{ x: fromPt.x, y: fromPt.y }, { x: riseX, y: riseY }, mid1, mid2, { x: target.x, y: target.y }],
      durationMs: FLY_DURATION_MS,
      willRest: true,
      restMs: PERCH_DURATION_MS,
      landHeading: target.heading + (Math.random() - 0.5) * 12,
      swayPhase: Math.random() * Math.PI * 2,
    };
  }

  const state = {
    activeScene: "kitchen", // "garden" | "kitchen"
    visible: false,
    paused: false,
    action: "wheel",        // "catch" | "wheel"
    swinging: false,
    testCaughtToday: false,
    mode: "fly",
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
    view: { inKitchen: false, scene: "overview", isCooking: false },
    hosts: {},
  };

  function ensureHostDom(sceneName) {
    if (state.hosts[sceneName]) return state.hosts[sceneName];
    const hostId = sceneName === "garden" ? "g-butterfly-layer" : "k-butterfly-layer";
    const host = document.getElementById(hostId);
    if (!host) return null;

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

    const els = {
      host,
      trail: host.querySelector(".kb-trail-layer"),
      shadow: host.querySelector(".kb-shadow-wrap"),
      btn: host.querySelector(".kb-bf-btn"),
      wingL: host.querySelector(".kb-bf-btn .kb-wing-l"),
      wingR: host.querySelector(".kb-bf-btn .kb-wing-r"),
      sWingL: host.querySelector(".kb-shadow-wrap .kb-wing-l"),
      sWingR: host.querySelector(".kb-shadow-wrap .kb-wing-r"),
    };

    // 直接点中蝴蝶
    els.btn.addEventListener("click", e => {
      e.stopPropagation();
      if (state.action === "catch") {
        swingNetAt(sceneName, state.x, state.y, true);
      } else {
        handleWheelEntry();
      }
    });

    // 捕捉模式下，点画布任意位置也能顺手挥动捕虫网去扑蝴蝶
    host.addEventListener("click", e => {
      if (state.action !== "catch") return;
      if (e.target.closest(".kb-bf-btn")) return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const tapX = ((e.clientX - rect.left) / rect.width) * 100;
      const tapY = ((e.clientY - rect.top) / rect.height) * 100;
      const dist = Math.hypot(tapX - state.x, (tapY - state.y) * 1.6);
      swingNetAt(sceneName, tapX, tapY, dist <= 18);
    });

    state.hosts[sceneName] = els;
    return els;
  }

  function handleWheelEntry() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
    const sched = getScheduleState();
    if (!sched.prog.wheelUnlocked) {
      const c = sched.prog.count || 0;
      window.HONGLIBA && window.HONGLIBA.toast(`🦋 ${c}/6`);
      return;
    }
    openHuatianPupu();
  }

  // 两帧木柄金框捕虫网挥网动画（net-1 抬网 → net-2 向下扣网罩住蝴蝶）
  function swingNetAt(sceneName, xPct, yPct, hit) {
    if (state.swinging) return;
    const els = state.hosts[sceneName];
    if (!els) return;
    state.swinging = true;

    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();

    const netEl = document.createElement("div");
    netEl.className = "kb-net-fx";
    netEl.style.left = xPct + "%";
    netEl.style.top = yPct + "%";
    const img = document.createElement("img");
    img.src = PROP_BASE + "net-1.webp";
    img.alt = "捕虫网";
    img.draggable = false;
    netEl.appendChild(img);
    els.host.appendChild(netEl);

    requestAnimationFrame(() => netEl.classList.add("raise"));

    setTimeout(() => {
      img.src = PROP_BASE + "net-2.webp";
      netEl.classList.remove("raise");
      netEl.classList.add("swoop");

      if (hit) {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
        els.btn.classList.add("caught");
        spawnCatchSparkles(els.host, state.x, state.y);
        setTimeout(async () => {
          if (TEST_PROP === "catch") {
            state.testCaughtToday = true;
          } else if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.recordButterflyCatch) {
            await window.SPECIAL_PROPS.recordButterflyCatch();
          }
          syncVisibility();
        }, 280);
      } else {
        // 挥空：蝴蝶受惊敏捷一拐弯飞开继续飞
        state.mode = "fly";
        state.seg = buildRoamSegment(sceneName, els.host, { x: state.x, y: state.y }, state.lastSpotId);
        state.seg.durationMs = 5800;
        state.phaseStart = performance.now();
      }
    }, 150);

    setTimeout(() => netEl.classList.add("fade"), 460);
    setTimeout(() => {
      netEl.remove();
      state.swinging = false;
    }, 760);
  }

  function spawnCatchSparkles(host, xPct, yPct) {
    const cols = ["#cfe6ff", "#e8d6ff", "#fff6cc", "#ffffff"];
    for (let i = 0; i < 14; i++) {
      const d = document.createElement("div");
      d.className = "sp-burst-dot";
      const ang = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.3;
      const dist = 24 + Math.random() * 30;
      d.style.left = xPct + "%";
      d.style.top = yPct + "%";
      d.style.background = cols[i % cols.length];
      d.style.boxShadow = `0 0 8px ${cols[i % cols.length]}`;
      d.style.setProperty("--bx", (Math.cos(ang) * dist).toFixed(1) + "px");
      d.style.setProperty("--by", (Math.sin(ang) * dist - 10).toFixed(1) + "px");
      host.appendChild(d);
      setTimeout(() => d.remove(), 900);
    }
  }

  function spawnTrail(els, xPct, yPct) {
    if (!els || !els.trail) return;
    const dot = document.createElement("div");
    dot.className = "kb-trail-dot";
    dot.style.left = (xPct + (Math.random() - 0.5) * 1.4) + "%";
    dot.style.top = (yPct + (Math.random() - 0.5) * 0.9) + "%";
    els.trail.appendChild(dot);
    setTimeout(() => dot.remove(), 860);
  }

  function applyTransform(els, bobPx) {
    if (!els || !els.host) return;
    const w = els.host.clientWidth || 400;
    const h = els.host.clientHeight || 860;
    const px = (state.x / 100) * w;
    const py = (state.y / 100) * h + (bobPx || 0);
    const sc = lerp(0.84, 1.06, state.altitude);

    els.btn.style.transform =
      `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

    const shOffX = lerp(4, 22, state.altitude) * (w / 420);
    const shOffY = lerp(5, 25, state.altitude) * (w / 420);
    const shScale = sc * lerp(0.95, 0.84, state.altitude);
    els.shadow.style.opacity = lerp(0.30, 0.12, state.altitude).toFixed(3);
    els.shadow.style.transform =
      `translate3d(${(px + shOffX).toFixed(2)}px, ${(py + shOffY).toFixed(2)}px, 0) rotate(${state.heading.toFixed(2)}deg) scale(${shScale.toFixed(4)})`;

    const clamped = clamp(state.wingAngle, -8, 84);
    const rad = (clamped * Math.PI) / 180;
    const tiltDeg = clamped * 0.52;
    const foldX = Math.max(0.22, Math.cos(rad * 0.84));
    const shadowFoldX = Math.max(0.16, Math.cos(rad));

    els.wingL.style.transform = `perspective(360px) rotateY(${tiltDeg.toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
    els.wingR.style.transform = `perspective(360px) rotateY(${(-tiltDeg).toFixed(2)}deg) scaleX(${foldX.toFixed(3)})`;
    els.sWingL.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
    els.sWingR.style.transform = `scaleX(${shadowFoldX.toFixed(3)})`;
  }

  function tick(now) {
    if (!state.visible || state.paused) {
      state.rafId = 0;
      return;
    }
    const els = state.hosts[state.activeScene];
    if (!els) {
      state.rafId = 0;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - (state.lastTime || now)) / 1000));
    state.lastTime = now;
    let bobPx = 0;

    if (state.mode === "fly") {
      if (!state.seg) {
        state.seg = buildRoamSegment(state.activeScene, els.host, { x: state.x, y: state.y }, state.lastSpotId);
        state.phaseStart = now;
      }
      const t = clamp((now - state.phaseStart) / state.seg.durationMs, 0, 1);
      const u = easeInOutSine(t);
      const pos = evalCatmullRom(state.seg.pts, clamp(u, 0, 1));
      const sway = Math.sin(t * Math.PI * 4 + state.seg.swayPhase) * Math.sin(Math.PI * t) * 1.1;
      const len = Math.hypot(pos.dx, pos.dy) || 1;
      state.x = clamp(pos.x + (-pos.dy / len) * sway, 4, 96);
      state.y = clamp(pos.y + (pos.dx / len) * sway, 10, 88);

      if (t < 0.24) {
        state.altitude = easeInOutSine(t / 0.24);
      } else if (t > 0.72) {
        state.altitude = 1 - easeInOutSine((t - 0.72) / 0.28);
      } else {
        state.altitude = 0.94 + Math.sin(t * Math.PI * 3) * 0.06;
      }

      const tangent = Math.atan2(pos.dy, pos.dx) * (180 / Math.PI) + 90;
      const desired = t > 0.78
        ? lerp(tangent, state.seg.landHeading, smoothstep(0.78, 1.0, t))
        : tangent;
      state.heading += shortestAngleDelta(state.heading, desired) * (1 - Math.exp(-dt * 4.2));

      let freq = 1.52, maxFold = 82, minFold = -5;
      if (t < 0.18) {
        freq = lerp(1.85, 1.55, t / 0.18);
        maxFold = 83; minFold = -6;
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
        spawnTrail(els, state.x, state.y);
      }

      if (t >= 1) {
        state.lastSpotId = state.seg.spotId;
        state.mode = "rest";
        state.phaseStart = now;
        state.altitude = 0;
      }
    } else if (state.mode === "rest") {
      const elapsed = now - state.phaseStart;
      const p = clamp(elapsed / PERCH_DURATION_MS, 0, 1);
      if (p < 0.92) {
        const cycle = (1 - Math.cos((p / 0.92) * Math.PI * 4)) * 0.5;
        const targetAng = lerp(4, 76, Math.pow(cycle, 0.95));
        state.wingAngle += (targetAng - state.wingAngle) * Math.min(1, dt * 8.0);
      } else {
        state.wingAngle = lerp(state.wingAngle, 78, (p - 0.92) / 0.08);
      }
      if (p >= 1) {
        state.mode = "fly";
        state.seg = buildRoamSegment(state.activeScene, els.host, { x: state.x, y: state.y }, state.lastSpotId);
        state.phaseStart = now;
      }
    }

    applyTransform(els, bobPx);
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

  function syncVisibility() {
    ensureHostDom("garden");
    ensureHostDom("kitchen");

    const sched = getScheduleState();
    const v = state.view || { inKitchen: false, scene: "overview", isCooking: false };
    const inKitchenOverview = !!(v.inKitchen && v.scene === "overview" && !v.isCooking);
    const inGarden = !v.inKitchen;

    let targetScene = null;
    if (inKitchenOverview && sched.showInKitchen) targetScene = "kitchen";
    else if (inGarden && sched.showInGarden) targetScene = "garden";

    const sceneChanged = targetScene && targetScene !== state.activeScene;
    state.action = sched.action;
    state.visible = !!targetScene;
    if (targetScene) state.activeScene = targetScene;

    ["garden", "kitchen"].forEach(sc => {
      const els = state.hosts[sc];
      if (!els) return;
      const showThis = targetScene === sc;
      els.host.classList.toggle("show", showThis);
      els.host.classList.toggle("catch-ready", showThis && sched.action === "catch");
      if (showThis) els.btn.classList.remove("caught");
    });

    if (sceneChanged) {
      state.seg = null;
      state.lastSpotId = null;
      state.mode = "fly";
      state.x = targetScene === "garden" ? 50 : 68;
      state.y = targetScene === "garden" ? 38 : 35;
    }

    if (state.visible && !state.paused) startLoop();
    else stopLoop();
  }

  function onViewChange(view) {
    state.view = view || { inKitchen: false, scene: "overview", isCooking: false };
    syncVisibility();
  }

  function setPaused(flag) {
    state.paused = !!flag;
    if (state.paused) stopLoop();
    else if (state.visible) startLoop();
  }

  function init() {
    ensureHostDom("garden");
    ensureHostDom("kitchen");
    const K = window.KITCHEN;
    if (K && K.getViewState) {
      onViewChange(K.getViewState());
    } else {
      syncVisibility();
    }
    setInterval(syncVisibility, 30000);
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

  // 12.19 桑尼加：花田扑扑结果存进 garden.json 的 flowerSpins[本周周一].xixi
  // （桑尼那一轮由 Opus/红篱笆/butterfly.py 写进 flowerSpins[本周周一].sonny，格式相同）
  // 只有真正的周日那一轮算数；平时试玩不存、不锁。周日放过一轮，这周就不再开。
  function hlGameNow() { return new Date(Date.now() + 8 * 3600e3 - 5 * 3600e3); }
  function hlIsSunday() { return hlGameNow().getUTCDay() === 0; }
  function hlWeekId() {
    const now = hlGameNow();
    const mon = new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * 864e5);
    return mon.toISOString().slice(0, 10);
  }
  function hlMySpinThisWeek() {
    const K = window.KITCHEN;
    const d = K && K.getData && K.getData();
    const wk = hlWeekId();
    return !!(d && d.flowerSpins && d.flowerSpins[wk] && d.flowerSpins[wk].xixi);
  }
  function hlSaveSpin(result) {
    const K = window.KITCHEN;
    if (!hlIsSunday() || !K || !K.saveData || !result) return;
    const ids = list => (list || []).map(f => (f && f.id) || f);
    const names = list => (list || []).map(f => (f && f.name) || f).join("、");
    const wk = hlWeekId();
    const p = n => String(n).padStart(2, "0");
    const t = new Date(Date.now() + 8 * 3600e3);
    const at = `${t.getUTCFullYear()}-${p(t.getUTCMonth() + 1)}-${p(t.getUTCDate())} ${p(t.getUTCHours())}:${p(t.getUTCMinutes())}`;
    K.saveData(d => {
      d.flowerSpins = d.flowerSpins || {};
      d.flowerSpins[wk] = d.flowerSpins[wk] || {};
      if (d.flowerSpins[wk].xixi) return;
      d.flowerSpins[wk].xixi = { main: ids(result.main), sub: ids(result.sub), at };
    }, `红篱笆：鸡鸡放了花田扑扑的蝴蝶，主花 ${names(result.main)}｜副花 ${names(result.sub)}`);
  }

  function openHuatianPupu() {
    // 周日已经放过这周的一轮：蝴蝶只“噗”一声，不再开花田（无文案）
    if (hlIsSunday() && hlMySpinThisWeek()) {
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      return;
    }
    if (!window.FLOWER_WHEEL || typeof window.FLOWER_WHEEL.mount !== "function") {
      if (window.HONGLIBA && window.HONGLIBA.toast) window.HONGLIBA.toast("花田扑扑正在加载，稍等一下～");
      return;
    }
    const ov = ensureOverlayDom();
    const mountEl = ov.querySelector("#huatian-pupu-mount");
    setPaused(true);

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
      onCollect: (result) => {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
        hlSaveSpin(result);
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
    if (window.KITCHEN && window.KITCHEN.bgm && window.KITCHEN.bgm.setTrack) {
      const backTrack = (window.SPECIAL_PROPS && window.SPECIAL_PROPS.isSnailCrawling && window.SPECIAL_PROPS.isSnailCrawling())
        ? "snail" : "seaside";
      window.KITCHEN.bgm.setTrack(backTrack);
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
    syncVisibility,
    setPaused,
    openHuatianPupu,
    closeHuatianPupu,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
