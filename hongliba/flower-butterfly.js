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
      gameDow: new Date(bj.getTime() - 5 * 3600e3).getUTCDay(),
      hh: bj.getUTCHours(),
      calDate: bj.toISOString().slice(0, 10),
    };
  }

  // 按北京时间（UTC+8）与 2026-12-21 正式切换节点判定蝴蝶状态
  function getScheduleState() {
    const now = getBJTime();
    // 12.27 她定：周日从早上五点才开始（跟收菜、存转盘结果一个钟）。原来这里按日历，零点一过就开了转盘，转完却存不上
    const day = now.gameDow !== undefined ? now.gameDow : now.dayOfWeek;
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
        action: prog.sonnyDay ? "watch" : "catch",   // 桑尼那三天她只看，网留给他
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

  // 两只蝴蝶：汐汐的蓝紫，桑尼的陶土橘（12.23 他自己挑的颜色）。形状、大小、翅根位置一模一样，只换图
  const SKIN = { xixi: "butterfly-", sonny: "butterfly-sonny-" };
  const rigImgs = who => [["kb-wing-l", "wing-left"], ["kb-wing-r", "wing-right"], ["kb-body", "body"]]
    .map(([c, f]) => `<img class="kb-part ${c}" data-part="${f}" src="${ASSET_BASE}${SKIN[who]}${f}.webp" alt="" draggable="false">`).join("");
  function setSkin(els, who) {
    if (els.skin === who) return;
    els.skin = who;
    els.host.querySelectorAll("img[data-part]").forEach(im => { im.src = `${ASSET_BASE}${SKIN[who]}${im.dataset.part}.webp`; });
  }

  function ensureHostDom(sceneName) {
    if (state.hosts[sceneName]) return state.hosts[sceneName];
    const hostId = sceneName === "garden" ? "g-butterfly-layer" : "k-butterfly-layer";
    const host = document.getElementById(hostId);
    if (!host) return null;

    host.innerHTML = `
      <div class="kb-trail-layer"></div>
      <div class="kb-shadow-wrap"><div class="kb-rig">${rigImgs("xixi")}</div></div>
      <button type="button" class="kb-bf-btn" aria-label="花田扑扑蝴蝶"><div class="kb-rig">${rigImgs("xixi")}</div></button>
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

    // 直接点中蝴蝶：只在周日转盘模式下有用；捕蝴蝶模式交给下面的「手里的网」
    els.btn.addEventListener("click", e => {
      e.stopPropagation();
      if (state.action === "catch") return;
      if (state.action === "watch") {   // 桑尼的蝴蝶：碰一下就受惊飞开
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
        state.seg = buildRoamSegment(sceneName, els.host, { x: state.x, y: state.y }, state.lastSpotId);
        state.phaseStart = performance.now();
        return;
      }
      handleWheelEntry();
    });

    // 12.19 桑尼改：捕蝴蝶＝手指就是握网柄的手。按住举网、拖着追、松手扣下；轻点一下就直接朝点的地方扣
    host.addEventListener("pointerdown", e => onNetDown(sceneName, e));
    host.addEventListener("pointermove", e => onNetMove(sceneName, e));
    host.addEventListener("pointerup", e => onNetUp(sceneName, e));
    host.addEventListener("pointercancel", () => dropNet(true));

    state.hosts[sceneName] = els;
    return els;
  }

  function handleWheelEntry() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
    const sched = getScheduleState();
    if (!sched.prog.wheelUnlocked) {
      const c = sched.prog.count || 0;
      window.HONGLIBA && window.HONGLIBA.toast(`🦋 ${c}/3`);
      return;
    }
    openHuatianPupu();
  }

  // ==========================================================================
  // 手里的捕虫网（12.19 桑尼重写）
  // 网柄尾巴（木球）在指尖，网圈斜伸在左上方，手指挡不住网口；松手时网圈扣到刚才瞄的地方。
  // net-1 举网帧、net-2 扣网帧两张原图不改，只按原图里木球与网圈的位置算转轴。
  // ==========================================================================
  const NET_W_FRAC = 0.27;                  // net-1 宽度占画面宽 27%（原来 36%）
  const NET1 = { w: 1075, h: 1349, grip: [936, 1250], hoop: [424, 360] };
  const NET2 = { w: 1282, h: 1178, grip: [1152, 1088], hoop: [316, 448] };
  const SWOOP_DEG = -4;                     // 扣网帧原样平扣，只微微往前压一点
  const HOLD_DELAY_MS = 130;                // 按住超过这个时间才算「举着网」，否则算轻点
  const NETTED_MS = 1500;                   // 罩住后在网里扑腾给她看
  const LEAVE_MS = 1500;                    // 网提起后蝴蝶飞走

  const net = { el: null, img1: null, img2: null, scene: null, pointerId: null,
                downAt: 0, downX: 0, downY: 0, gx: 0, gy: 0, held: false, holdTimer: 0,
                rot: 0, dy: 0 };

  function netScale(host) { return (host.clientWidth * NET_W_FRAC) / NET1.w; }

  function hoopOffset(def, s, deg) {
    const vx = (def.hoop[0] - def.grip[0]) * s;
    const vy = (def.hoop[1] - def.grip[1]) * s;
    const r = deg * Math.PI / 180;
    return { x: vx * Math.cos(r) - vy * Math.sin(r), y: vx * Math.sin(r) + vy * Math.cos(r) };
  }

  function localPt(host, e) {
    const rect = host.getBoundingClientRect();
    const k = host.clientWidth / (rect.width || 1);   // 画面被等比缩放时换回本地像素
    return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
  }

  function buildNet(host) {
    const s = netScale(host);
    const el = document.createElement("div");
    el.className = "kb-net-hand";
    const mk = (def, src) => {
      const img = document.createElement("img");
      img.src = PROP_BASE + src;
      img.alt = "";
      img.draggable = false;
      img.style.width = (def.w * s) + "px";
      img.style.height = (def.h * s) + "px";
      img.style.left = (-def.grip[0] * s) + "px";
      img.style.top = (-def.grip[1] * s) + "px";
      img.style.transformOrigin = `${def.grip[0] * s}px ${def.grip[1] * s}px`;
      el.appendChild(img);
      return img;
    };
    net.img1 = mk(NET1, "net-1.webp");
    net.img2 = mk(NET2, "net-2.webp");
    net.img2.classList.add("off");
    host.appendChild(el);
    net.el = el;
  }

  function placeNet() {
    if (!net.el) return;
    net.el.style.transform = `translate3d(${net.gx.toFixed(1)}px, ${(net.gy + net.dy).toFixed(1)}px, 0) rotate(${net.rot.toFixed(2)}deg)`;
  }

  function dropNet(instant) {
    clearTimeout(net.holdTimer);
    const el = net.el;
    net.el = null; net.held = false; net.pointerId = null;
    if (!el) return;
    if (instant) { el.remove(); return; }
    el.classList.add("lift");
    setTimeout(() => el.remove(), 420);
  }

  function onNetDown(sceneName, e) {
    if (state.action !== "catch" || state.swinging || net.pointerId !== null) return;
    const els = state.hosts[sceneName];
    if (!els) return;
    e.preventDefault();
    try { els.host.setPointerCapture(e.pointerId); } catch (_) {}
    const p = localPt(els.host, e);
    net.scene = sceneName;
    net.pointerId = e.pointerId;
    net.downAt = performance.now();
    net.downX = p.x; net.downY = p.y;
    net.gx = p.x; net.gy = p.y;
    net.rot = 0; net.dy = 0;
    net.held = false;
    clearTimeout(net.holdTimer);
    net.holdTimer = setTimeout(() => {
      if (net.pointerId === null || state.swinging) return;
      buildNet(els.host);
      net.held = true;
      placeNet();
      requestAnimationFrame(() => net.el && net.el.classList.add("in-hand"));
    }, HOLD_DELAY_MS);
  }

  function onNetMove(sceneName, e) {
    if (net.pointerId !== e.pointerId || net.scene !== sceneName) return;
    const els = state.hosts[sceneName];
    if (!els) return;
    const p = localPt(els.host, e);
    net.gx = p.x; net.gy = p.y;
    if (net.held) placeNet();
  }

  function onNetUp(sceneName, e) {
    if (net.pointerId !== e.pointerId || net.scene !== sceneName) return;
    clearTimeout(net.holdTimer);
    const els = state.hosts[sceneName];
    if (!els) { dropNet(true); return; }
    const p = localPt(els.host, e);
    net.pointerId = null;
    const s = netScale(els.host);
    if (!net.held) {
      // 轻点：网直接从指尖朝点的地方扣下去（网圈落在点的位置）
      const v = hoopOffset(NET1, s, 0);
      net.gx = p.x - v.x; net.gy = p.y - v.y;
      buildNet(els.host);
      net.el.classList.add("in-hand", "quick");
      placeNet();
    } else {
      net.gx = p.x; net.gy = p.y;
    }
    swingNet(sceneName);
  }

  function swingNet(sceneName) {
    const els = state.hosts[sceneName];
    if (!els || !net.el) return;
    state.swinging = true;
    const s = netScale(els.host);
    const W = els.host.clientWidth;
    // 瞄准点＝举网时网圈的中心
    const v1 = hoopOffset(NET1, s, 0);
    const aim = { x: net.gx + v1.x, y: net.gy + v1.y };

    // ① 手腕往后一扬（网圈抬起）
    net.el.classList.add("swing");
    net.rot = 11; placeNet();

    setTimeout(() => {
      if (!net.el) { state.swinging = false; return; }
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      // ② 换扣网帧，往下一扣，网圈落在瞄的地方稍下一点
      net.img1.classList.add("off");
      net.img2.classList.remove("off");
      // 网圈要落在瞄的地方稍下一点：扣下去时手（网柄尾巴）顺势往前送一截
      const v2 = hoopOffset(NET2, s, SWOOP_DEG);
      net.gx = aim.x - v2.x;
      net.gy = aim.y - v2.y;
      net.rot = SWOOP_DEG;
      net.dy = W * 0.02;
      net.el.classList.add("chop");
      placeNet();

      const hoop = { x: net.gx + v2.x, y: net.gy + net.dy + v2.y };
      const bx = (state.x / 100) * els.host.clientWidth;
      const by = (state.y / 100) * els.host.clientHeight;
      const hit = Math.hypot(bx - hoop.x, by - hoop.y) <= W * 0.095 ||
                  Math.hypot(bx - aim.x, by - aim.y) <= W * 0.085;

      if (hit) {
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
        state.mode = "netted";
        state.phaseStart = performance.now();
        state.netPos = {
          x: (hoop.x / els.host.clientWidth) * 100,
          y: ((hoop.y - W * 0.004) / els.host.clientHeight) * 100,
        };
        state.netFrom = { x: state.x, y: state.y };
        // 罩住以后网轻轻压着晃两下，给她看蝴蝶在网里扑腾
        setTimeout(() => net.el && net.el.classList.add("pinning"), 160);
        setTimeout(() => {
          // ③ 网提起来，蝴蝶从网口飞走（去花田等周日）
          state.mode = "leave";
          state.phaseStart = performance.now();
          state.leaveFrom = { x: state.x, y: state.y };
          spawnCatchSparkles(els.host, state.x, state.y);
          dropNet(false);
          setTimeout(async () => {
            els.btn.classList.add("caught");
            if (TEST_PROP === "catch") {
              state.testCaughtToday = true;
            } else if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.recordButterflyCatch) {
              await window.SPECIAL_PROPS.recordButterflyCatch();
            }
            state.swinging = false;
            state.mode = "fly";
            state.seg = null;
            syncVisibility();
          }, LEAVE_MS);
        }, NETTED_MS);
      } else {
        // 扣空：网在地上停一下，蝴蝶受惊一拐飞开，网再慢慢提起来
        state.mode = "fly";
        state.seg = buildRoamSegment(sceneName, els.host, { x: state.x, y: state.y }, state.lastSpotId);
        state.seg.durationMs = 5800;
        state.phaseStart = performance.now();
        setTimeout(() => {
          dropNet(false);
          setTimeout(() => { state.swinging = false; }, 380);
        }, 420);
      }
    }, 95);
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
    } else if (state.mode === "netted") {
      // 在网里扑腾：翅膀扇得急，身子在网圈里小幅乱撞
      const el = now - state.phaseStart;
      const k = smoothstep(0, 160, el);
      const jx = Math.sin(now / 95) * 0.9 + Math.sin(now / 37) * 0.4;
      const jy = Math.cos(now / 110) * 0.5 + Math.sin(now / 53) * 0.3;
      state.x = lerp(state.netFrom.x, state.netPos.x, k) + jx * k;
      state.y = lerp(state.netFrom.y, state.netPos.y, k) + jy * k;
      state.altitude = 0.45;
      state.heading += shortestAngleDelta(state.heading, Math.sin(now / 180) * 28) * (1 - Math.exp(-dt * 6));
      state.wingPhase += dt * 3.4 * Math.PI * 2;
      state.wingAngle = lerp(-4, 82, (1 - Math.cos(state.wingPhase)) * 0.5);
    } else if (state.mode === "leave") {
      // 网一提，蝴蝶从网口往上飞出画面
      const t = clamp((now - state.phaseStart) / LEAVE_MS, 0, 1);
      const u = t * t * (3 - 2 * t);
      const f = state.leaveFrom;
      state.x = f.x + u * 12 + Math.sin(t * Math.PI * 3) * 3 * (1 - t);
      state.y = f.y - u * (f.y + 12);
      state.altitude = Math.min(1, 0.3 + t * 2);
      state.heading += shortestAngleDelta(state.heading, 14) * (1 - Math.exp(-dt * 5));
      state.wingPhase += dt * 2.2 * Math.PI * 2;
      state.wingAngle = lerp(-5, 83, (1 - Math.cos(state.wingPhase)) * 0.5);
      bobPx = -Math.sin(state.wingPhase) * 2.4;
      if (now - state.lastTrailAt > 160) { state.lastTrailAt = now; spawnTrail(els, state.x, state.y); }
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
      setSkin(els, sched.action === "watch" ? "sonny" : "xixi");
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
    syncJar();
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
  // （桑尼那一轮由 Claude/红篱笆/butterfly.py 写进 flowerSpins[本周周一].sonny，格式相同）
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
      const mainIds = ids(result.main);
      const subIds = ids(result.sub);
      d.flowerSpins[wk].xixi = { main: mainIds, sub: subIds, at };
      d.flowerSeeds = d.flowerSeeds || {};
      [...mainIds, ...subIds].forEach(fid => {
        if (fid) d.flowerSeeds[fid] = (d.flowerSeeds[fid] || 0) + 1;
      });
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
        setTimeout(() => { lastJar = null; syncJar(); }, 300);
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

  // ==========================================================================
  // 蝴蝶罐（12.20 上架）：两人的蝴蝶同一个透明罐，她的蓝、我的橘，抓几只装几只，无数字；周日各自开转盘放飞
  // 支持预览：网址加 ?view=kitchen&test_jar=3&test_jar_sonny=2即可马上看罐里蝴蝶扇翅效果
  // ==========================================================================
  const JAR_SLOTS = [
    { x: 34, y: 44, w: 46, r: -16, dx: 4,  d: 3.4, f: 1.45, delay: -0.2 },
    { x: 68, y: 50, w: 44, r: 18,  dx: -4, d: 3.9, f: 1.25, delay: -1.1 },
    { x: 48, y: 74, w: 45, r: -8,  dx: 3,  d: 3.2, f: 1.60, delay: -2.0 },
    { x: 28, y: 68, w: 42, r: 14,  dx: 3,  d: 4.1, f: 1.35, delay: -0.7 },
    { x: 70, y: 76, w: 42, r: -14, dx: -3, d: 3.7, f: 1.50, delay: -1.6 },
    { x: 52, y: 34, w: 43, r: 10,  dx: -2, d: 3.5, f: 1.20, delay: -2.4 },
  ];
  let lastJar = null;

  // 罐里有谁的：先她的蓝，再我的橘，插着放。预览 test_jar=她几只，test_jar_sonny=我几只
  function computeJar() {
    const mix = (a, b) => { const o = []; for (let k = 0; k < 3; k++) { if (k < a) o.push("xixi"); if (k < b) o.push("sonny"); } return o; };
    const cap = v => Math.min(3, Math.max(0, Math.round(Number(v) || 0)));
    if (params.get("test_jar") || params.get("test_jar_sonny")) return mix(cap(params.get("test_jar")), cap(params.get("test_jar_sonny")));
    const K = window.KITCHEN;
    const d = K && K.getData && K.getData();
    if (!d) return [];
    const wk = hlWeekId();
    const sp = d.specialProps && d.specialProps.weekId === wk ? d.specialProps : null;
    if (!sp) return [];
    const spins = (d.flowerSpins && d.flowerSpins[wk]) || {};
    const caught = m => Object.keys(m || {}).filter(k => k >= wk && !!m[k]).length;   // 只数本周的
    return mix((hlIsSunday() && spins.xixi) ? 0 : cap(caught(sp.butterflies)),
               (hlIsSunday() && spins.sonny) ? 0 : cap(caught(sp.sonnyButterflies)));
  }

  function syncJar() {
    const jar = document.getElementById("k-butterfly-jar");
    const box = document.getElementById("k-jar-flies");
    if (!jar || !box) return;
    const who = computeJar(), key = who.join();
    jar.classList.toggle("has-flies", who.length > 0);
    if (key === lastJar) return;
    lastJar = key;
    box.innerHTML = JAR_SLOTS.slice(0, who.length).map((s, n) => `
      <div class="kb-jar-bf" style="--jx:${s.x}%;--jy:${s.y}%;--jw:${s.w}%;--jr:${s.r}deg;--jdx:${s.dx}px;--jd:${s.d}s;--jf:${s.f}s;--jdelay:${s.delay}s;">
        <div class="kb-rig">${rigImgs(who[n])}</div>
      </div>
    `).join("");
  }

  window.FLOWER_BUTTERFLY = {
    getScheduleState,
    onViewChange,
    syncVisibility: () => { syncVisibility(); syncJar(); },
    syncJar,
    setPaused,
    openHuatianPupu,
    closeHuatianPupu,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { init(); syncJar(); });
  else { init(); syncJar(); }
})();
