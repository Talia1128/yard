/* ==========================================================================
   红篱笆 · 周日 18:00–22:00 月光果（3 颗）＋海鸥偷啄扣网小游戏（困难木头人手感）
   - 规则（12.20 定）：
     * 周一～周六前六天 6 格全部满格时，周日 18:00–22:00 菜园任意土坑冒出 3 颗月光果
     * 海鸥从海上飞来降落、偷步凑近、抬头张望／探头假动作／埋头啄食
     * 困难手感：抬头/走路/探头假动作皆属警戒态，网圈在警戒圈内移动、贴太近或挥网都会瞬间惊飞；
       只有等它真正埋头啄食（低头2-贴近 / 低头3-啄食）那 1 秒左右的窗口把网扣下去才扣得住！
     * 惊飞后海鸥会绕回海上盘旋几秒再卷土重来，除非 3 颗月光果全被吃光
     * 扣住海鸥：在网里扑腾 1.5 秒放飞，保住剩余月光果（每颗产 1 瓶月光），木台水族箱迎来一只叶羊（每只住两周、最多两只、两天喂一次）
   - 随时体验预览：网址加 ?test_prop=seagull（或 ?test_prop=moonfruit），不改真实仓库，每局结束自动再来一轮
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const TEST_PROP = (params.get("test_prop") || "").toLowerCase();
  const IS_TEST = TEST_PROP === "seagull" || TEST_PROP === "moonfruit";

  const IMG_BASE = "img/seagull/";
  const PROP_BASE = "img/props/";

  // 13 张统一 1254×1254 锚点对齐的序列帧（全部预挂 DOM 切 opacity，零闪屏）
  const FRAMES = [
    "stand",
    "walk-1", "walk-2", "walk-3",
    "peck-1", "peck-2", "peck-3",
    "prep", "land",
    "fly-1", "fly-2", "fly-3", "fly-4",
  ];

  const FLY_CYCLE = ["fly-1", "fly-3", "fly-4", "fly-2"];
  const WALK_CYCLE = ["walk-1", "walk-2", "walk-3", "walk-2"];

  // 田里土坑点位（全部落在四块菜地泥土上，避开顶牌、底栏、木露台与小人，两侧留足海鸥降落走步空间）
  const SOIL_SPOTS = [
    { x: 34.0, y: 38.0 },
    { x: 66.5, y: 38.0 },
    { x: 50.0, y: 44.2 },
    { x: 31.5, y: 51.8 },
    { x: 68.5, y: 51.8 },
  ];

  // 与 flower-butterfly.js 完全一致的「手里捕虫网」几何参数
  const NET_W_FRAC = 0.27;
  const NET1 = { w: 1075, h: 1349, grip: [936, 1250], hoop: [424, 360] };
  const NET2 = { w: 1282, h: 1178, grip: [1152, 1088], hoop: [316, 448] };
  const SWOOP_DEG = -4;
  const HOLD_DELAY_MS = 115;
  const NETTED_MS = 1500;

  // 困难木头人手感参数（占舞台宽度比例）
  const ALERT_MOVE_R = 0.255;     // 警戒态网圈在此半径内移动就惊飞
  const PERSONAL_R = 0.165;       // 警戒态贴进此贴脸半径就算不动也惊飞
  const CAUTION_R = 0.32;         // 外围预警圈：海鸥转头盯住你并微颤一下
  const CATCH_HIT_R = 0.128;      // 埋头啄食时扣网命中半径

  const BIRD_W_FRAC = 0.28;
  const ANCHOR_X = 0.467;         // 脚心在 1254×1254 图里的横向比例
  const ANCHOR_Y = 0.774;         // 脚底在 1254×1254 图里的纵向比例
  const BEAK_OFFSET_X = 8.4;      // 脚心到低头啄食嘴尖的舞台宽度百分比（正好贴到月光果侧边果子）

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function quadBezier(p0, p1, p2, t) {
    const u = 1 - t;
    return {
      x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
      y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    };
  }

  function perspectiveAtY(yPct) {
    return lerp(0.86, 1.0, clamp((yPct - 35) / 18, 0, 1));
  }

  // --------------------------------------------------------------------------
  // 状态机与运行状态
  // --------------------------------------------------------------------------
  const st = {
    active: false,
    inKitchen: false,
    weekId: "",
    spot: SOIL_SPOTS[2],
    fruitsAlive: [true, true, true],
    roundEnded: false,
    resetTimer: 0,

    // 海鸥位姿（x, y 为脚心所在舞台百分比；alt 为离地高度 0..1）
    mode: "away_circling",
    phaseStart: 0,
    phaseDur: 1000,
    x: 12,
    y: 16,
    alt: 1,
    dir: 1,         // +1 朝右，-1 朝左
    rot: 0,         // 机头俯仰角（+ 低头，- 抬头）
    scale: 0.55,
    twitchY: 0,
    frame: "fly-1",
    animAcc: 0,
    animIdx: 0,

    // 路径与 AI 记忆
    p0: { x: 12, y: 16 },
    p1: { x: 40, y: 24 },
    p2: { x: 50, y: 44 },
    walkFrom: { x: 50, y: 44 },
    walkTo: { x: 50, y: 44 },
    peckPos: { x: 42.0, y: 44.8 },
    peckDir: 1,
    hasWalkedUp: false,
    feintedLast: false,
    glanceAt: 0,
    glanced: false,
    glanceBackAt: 0,
    peckBiteDone: false,
    peckSparkAcc: 0,
    spookCount: 0,
    swayLockUntil: 0,

    // 捕虫网交互状态
    swinging: false,
    net: {
      el: null, img1: null, img2: null, pointerId: null,
      downX: 0, downY: 0, gx: 0, gy: 0, prevHoopX: 0, prevHoopY: 0,
      held: false, holdTimer: 0, rot: 0, dy: 0,
    },

    // DOM 与帧循环
    host: null,
    fruitEl: null,
    fruitPlantEl: null,
    fruitGlowEl: null,
    fruitItems: [],
    shadowEl: null,
    birdEl: null,
    frameImgs: {},
    rafId: 0,
    lastTime: 0,
  };

  function getSP() { return window.SPECIAL_PROPS || null; }

  function shouldBeActive() {
    if (st.inKitchen) return false;
    if (IS_TEST) return true;
    const spApi = getSP();
    if (!spApi || !spApi.canSpawnMoonFruit) return false;
    const info = spApi.canSpawnMoonFruit();
    return !!info;
  }

  function ensureDom() {
    if (st.host) return st.host;
    const stage = document.getElementById("stage");
    if (!stage) return null;

    const host = document.createElement("div");
    host.id = "g-seagull-layer";
    host.innerHTML = `
      <div class="sg-fruit-cluster">
        <div class="sg-fruit-glow"></div>
        <img class="sg-fruit-plant" src="${PROP_BASE}moonfruit.webp" alt="月光果" draggable="false">
        <div class="sg-fruit-orb f0" data-idx="0"></div>
        <div class="sg-fruit-orb f1" data-idx="1"></div>
        <div class="sg-fruit-orb f2" data-idx="2"></div>
      </div>
      <div class="sg-shadow"></div>
      <div class="sg-bird"></div>
    `;
    stage.appendChild(host);

    st.host = host;
    st.fruitEl = host.querySelector(".sg-fruit-cluster");
    st.fruitPlantEl = host.querySelector(".sg-fruit-plant");
    st.fruitGlowEl = host.querySelector(".sg-fruit-glow");
    st.fruitItems = Array.from(host.querySelectorAll(".sg-fruit-orb"));
    st.shadowEl = host.querySelector(".sg-shadow");
    st.birdEl = host.querySelector(".sg-bird");

    st.frameImgs = {};
    FRAMES.forEach(name => {
      const img = document.createElement("img");
      img.src = IMG_BASE + name + ".webp";
      img.alt = "";
      img.draggable = false;
      st.birdEl.appendChild(img);
      st.frameImgs[name] = img;
    });
    setFrame("fly-1");

    host.addEventListener("pointerdown", onNetDown);
    host.addEventListener("pointermove", onNetMove);
    host.addEventListener("pointerup", onNetUp);
    host.addEventListener("pointercancel", () => dropNet(true));

    return host;
  }

  function setFrame(name) {
    if (st.frame === name && st.frameImgs[name] && st.frameImgs[name].classList.contains("on")) return;
    if (st.frameImgs[st.frame]) st.frameImgs[st.frame].classList.remove("on");
    st.frame = name;
    if (st.frameImgs[name]) st.frameImgs[name].classList.add("on");
  }

  function remainingFruits() {
    return st.fruitsAlive.reduce((s, v) => s + (v ? 1 : 0), 0);
  }

  function placeFruitCluster() {
    if (!st.fruitEl) return;
    const persp = perspectiveAtY(st.spot.y);
    st.fruitEl.style.left = st.spot.x + "%";
    st.fruitEl.style.top = st.spot.y + "%";
    st.fruitEl.style.transform = `translate(-50%, -86%) scale(${persp.toFixed(3)})`;
    st.fruitEl.classList.remove("gone", "rem-2", "rem-1");
    st.fruitItems.forEach((el, i) => {
      el.classList.remove("eaten", "saved");
      if (!st.fruitsAlive[i]) el.classList.add("eaten");
    });
    updateFruitGlow();
  }

  function updateFruitGlow() {
    if (!st.fruitEl || !st.fruitGlowEl) return;
    const rem = remainingFruits();
    st.fruitGlowEl.style.opacity = rem > 0 ? String(0.4 + rem * 0.2) : "0";
    st.fruitEl.classList.toggle("rem-2", rem === 2);
    st.fruitEl.classList.toggle("rem-1", rem === 1);
    st.fruitEl.classList.toggle("gone", rem === 0);
  }

  // --------------------------------------------------------------------------
  // 视觉粒子（无文案）
  // --------------------------------------------------------------------------
  function spawnBurst(xPct, yPct, colors, count) {
    if (!st.host) return;
    const cols = colors || ["#f6e6ff", "#d4ecff", "#ffe8f2", "#ffffff"];
    const n = count || 12;
    for (let i = 0; i < n; i++) {
      const dot = document.createElement("div");
      dot.className = "sp-burst-dot";
      const ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      const dist = 16 + Math.random() * 28;
      dot.style.left = xPct + "%";
      dot.style.top = yPct + "%";
      dot.style.background = cols[i % cols.length];
      dot.style.boxShadow = `0 0 8px ${cols[i % cols.length]}`;
      dot.style.setProperty("--bx", (Math.cos(ang) * dist).toFixed(1) + "px");
      dot.style.setProperty("--by", (Math.sin(ang) * dist - 8).toFixed(1) + "px");
      st.host.appendChild(dot);
      setTimeout(() => dot.remove(), 900);
    }
  }

  function spawnFeathers(xPct, yPct, count) {
    if (!st.host) return;
    const n = count || 7;
    for (let i = 0; i < n; i++) {
      const f = document.createElement("div");
      f.className = "sg-feather";
      const ang = rnd(-Math.PI * 0.9, -Math.PI * 0.1) + rnd(-0.35, 0.35);
      const dist = rnd(24, 58);
      f.style.left = xPct + "%";
      f.style.top = yPct + "%";
      f.style.setProperty("--fx", (Math.cos(ang) * dist).toFixed(1) + "px");
      f.style.setProperty("--fy", (Math.sin(ang) * dist - 6).toFixed(1) + "px");
      f.style.setProperty("--fr", rnd(-160, 160).toFixed(0) + "deg");
      st.host.appendChild(f);
      setTimeout(() => f.remove(), 980);
    }
  }

  function spawnFloatNum(xPct, yPct, text) {
    if (!st.host) return;
    const el = document.createElement("div");
    el.className = "sg-float-num";
    el.textContent = text;
    el.style.left = xPct + "%";
    el.style.top = yPct + "%";
    st.host.appendChild(el);
    setTimeout(() => el.remove(), 1000);
  }

  // --------------------------------------------------------------------------
  // 开局 & 各阶段状态切换
  // --------------------------------------------------------------------------
  function startFreshRound(spotOverride) {
    clearTimeout(st.resetTimer);
    st.roundEnded = false;
    st.swinging = false;
    dropNet(true);
    st.fruitsAlive = [true, true, true];
    st.spookCount = 0;
    st.feintedLast = false;

    if (spotOverride) {
      st.spot = spotOverride;
    } else if (IS_TEST) {
      st.spot = SOIL_SPOTS[Math.floor(Math.random() * SOIL_SPOTS.length)];
    } else {
      const spApi = getSP();
      const info = spApi && spApi.canSpawnMoonFruit && spApi.canSpawnMoonFruit();
      st.weekId = (info && info.weekId) || "";
      st.spot = SOIL_SPOTS[(info && info.spotIdx) % SOIL_SPOTS.length] || SOIL_SPOTS[2];
    }

    placeFruitCluster();
    if (st.host) st.host.classList.add("net-ready");

    // 进场前先留 0.9 秒让她看清土坑里冒出的三颗月光果，随后海鸥从海面俯冲而来
    st.mode = "away_circling";
    st.phaseStart = performance.now();
    st.phaseDur = 900;
    st.birdEl.style.opacity = "0";
    st.shadowEl.style.opacity = "0";
  }

  function enterApproach(now) {
    // 选开阔的一侧降落，再走 2–3 步凑近月光果
    const approachFromLeft = st.spot.x > 52 ? true : st.spot.x < 48 ? false : Math.random() < 0.5;
    st.peckDir = approachFromLeft ? 1 : -1;
    const persp = perspectiveAtY(st.spot.y);
    const beakDx = BEAK_OFFSET_X * persp;
    st.peckPos = {
      x: clamp(st.spot.x - st.peckDir * beakDx, 12, 88),
      y: st.spot.y + 0.5,
    };

    // 落点在啄食点外侧再退 14%–19% 的空土处
    const walkDist = rnd(14, 19);
    const landX = clamp(st.peckPos.x - st.peckDir * walkDist, 10, 90);
    const landY = clamp(st.peckPos.y + rnd(-2.2, 2.2), 34, 56);

    // 起点在上方海天交界处
    const startX = approachFromLeft ? rnd(6, 26) : rnd(74, 94);
    const startY = rnd(12, 18);
    const ctrlX = lerp(startX, landX, 0.5) + rnd(-10, 10);
    const ctrlY = lerp(startY, landY, 0.35) - rnd(3, 7);

    st.p0 = { x: startX, y: startY };
    st.p1 = { x: ctrlX, y: ctrlY };
    st.p2 = { x: landX, y: landY };

    st.x = startX;
    st.y = startY;
    st.alt = 1;
    st.dir = landX >= startX ? 1 : -1;
    st.rot = 6;
    st.scale = 0.45;
    st.hasWalkedUp = false;
    st.mode = "approach";
    st.phaseStart = now;
    st.phaseDur = rnd(2350, 2850);
    st.animAcc = 0;
    st.animIdx = 0;
    setFrame("fly-1");
    st.birdEl.style.opacity = "1";
  }

  function enterLanding(now) {
    st.mode = "landing";
    st.phaseStart = now;
    st.phaseDur = 520;
    st.dir = st.peckDir;
    st.rot = -6;
    setFrame("land");
  }

  function enterWatch(now, shortPause) {
    st.mode = "watch";
    st.phaseStart = now;
    st.phaseDur = shortPause ? rnd(680, 1180) : rnd(1150, 2100);
    st.alt = 0;
    st.rot = 0;
    st.dir = st.peckDir;
    st.glanced = false;
    st.glanceAt = Math.random() < 0.65 ? rnd(300, Math.max(360, st.phaseDur - 420)) : 99999;
    st.glanceBackAt = st.glanceAt + rnd(320, 480);
    setFrame("stand");
  }

  function enterWalk(now, target) {
    st.mode = "walk";
    st.walkFrom = { x: st.x, y: st.y };
    st.walkTo = target || { x: st.peckPos.x, y: st.peckPos.y };
    const dist = Math.hypot(st.walkTo.x - st.walkFrom.x, (st.walkTo.y - st.walkFrom.y) * 1.4);
    st.phaseStart = now;
    st.phaseDur = Math.max(480, (dist / 9.2) * 1000);
    st.dir = st.walkTo.x >= st.walkFrom.x ? 1 : -1;
    st.alt = 0;
    st.rot = 0;
    st.animAcc = 0;
    st.animIdx = 0;
    setFrame("walk-1");
  }

  function enterFeint(now) {
    st.mode = "feint";
    st.phaseStart = now;
    st.phaseDur = rnd(480, 620);
    st.feintedLast = true;
    st.dir = st.peckDir;
    setFrame("peck-1");
  }

  function enterPeckWindup(now) {
    st.mode = "peck_windup";
    st.phaseStart = now;
    st.phaseDur = 140;
    st.feintedLast = false;
    st.dir = st.peckDir;
    setFrame("peck-1");
  }

  function enterPecking(now) {
    st.mode = "pecking";
    st.phaseStart = now;
    // 困难手感：黄金可扣窗口 0.92s–1.18s（够反应挥网，但慢半拍就让它吃掉一颗！）
    st.phaseDur = rnd(920, 1180);
    st.dir = st.peckDir;
    st.animAcc = 0;
    st.animIdx = 0;
    st.peckBiteDone = false;
    st.peckSparkAcc = 0;
    setFrame("peck-2");
  }

  function eatOneFruit() {
    // 依次吃掉一颗（优先吃外侧再吃中间）
    const order = [1, 2, 0];
    const idx = order.find(i => st.fruitsAlive[i]);
    if (idx === undefined) return;
    st.fruitsAlive[idx] = false;
    const item = st.fruitItems[idx];
    if (item) item.classList.add("eaten");
    if (st.fruitPlantEl) {
      st.fruitPlantEl.classList.remove("shake");
      void st.fruitPlantEl.offsetWidth;
      st.fruitPlantEl.classList.add("shake");
    }
    updateFruitGlow();
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
      window.KITCHEN.sfx.pop();
    }
    const ox = idx === 1 ? -3.2 : idx === 2 ? 3.2 : 0;
    spawnBurst(st.spot.x + ox, st.spot.y - 2.6, ["#f6e6ff", "#d4ecff", "#fff8dc"], 10);
  }

  function enterPeckRecover(now) {
    st.mode = "peck_recover";
    st.phaseStart = now;
    st.phaseDur = 520;
    setFrame("peck-2");
  }

  function triggerSpook(now, awayFromX) {
    if (st.mode === "spook_takeoff" || st.mode === "flee_circle" ||
        st.mode === "away_circling" || st.mode === "netted" ||
        st.mode === "released_flee" || st.mode === "victory_leave") {
      return;
    }
    st.spookCount++;
    st.mode = "spook_takeoff";
    st.phaseStart = now;
    st.phaseDur = 230;
    // 朝远离网兜的方向猛冲起飞
    const fleeRight = awayFromX !== undefined ? (st.x >= awayFromX) : (st.x >= 50);
    st.dir = fleeRight ? 1 : -1;
    st.rot = -10;
    setFrame("prep");
    spawnFeathers(st.x, st.y - 3, 4);
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
      window.KITCHEN.sfx.pop();
    }
  }

  function enterFleeFly(now, modeName) {
    st.mode = modeName; // "flee_circle" | "released_flee" | "victory_leave"
    st.phaseStart = now;
    st.phaseDur = modeName === "victory_leave" ? 2100 : 1550;
    const exitX = st.dir > 0 ? rnd(96, 114) : rnd(-14, 4);
    const exitY = rnd(8, 17);
    const ctrlX = lerp(st.x, exitX, 0.45);
    const ctrlY = Math.min(st.y, exitY) - rnd(4, 10);
    st.p0 = { x: st.x, y: st.y };
    st.p1 = { x: ctrlX, y: ctrlY };
    st.p2 = { x: exitX, y: exitY };
    st.animAcc = 0;
    st.animIdx = 0;
    setFrame("fly-1");
  }

  function enterVictoryLeave(now) {
    st.mode = "victory_prep";
    st.phaseStart = now;
    st.phaseDur = 340;
    st.dir = st.x < 50 ? 1 : -1;
    setFrame("prep");
  }

  // --------------------------------------------------------------------------
  // 手里捕虫网（复用 flower-butterfly.js 同一手感与 CSS，叠加困难木头人警戒感应）
  // --------------------------------------------------------------------------
  function netScale(host) { return (host.clientWidth * NET_W_FRAC) / NET1.w; }

  function hoopOffset(def, s, deg) {
    const vx = (def.hoop[0] - def.grip[0]) * s;
    const vy = (def.hoop[1] - def.grip[1]) * s;
    const r = deg * Math.PI / 180;
    return { x: vx * Math.cos(r) - vy * Math.sin(r), y: vx * Math.sin(r) + vy * Math.cos(r) };
  }

  function localPt(host, e) {
    const rect = host.getBoundingClientRect();
    const k = host.clientWidth / (rect.width || 1);
    return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
  }

  function birdCenterPx() {
    if (!st.host) return { x: 0, y: 0 };
    const W = st.host.clientWidth || 400;
    const H = st.host.clientHeight || 860;
    const boxW = W * BIRD_W_FRAC * st.scale;
    // 身体质心略在脚心上方（约 0.20 * boxW）
    return {
      x: (st.x / 100) * W + st.dir * boxW * 0.05,
      y: (st.y / 100) * H - boxW * 0.20,
    };
  }

  function buildNet() {
    if (!st.host) return;
    const s = netScale(st.host);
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
    st.net.img1 = mk(NET1, "net-1.webp");
    st.net.img2 = mk(NET2, "net-2.webp");
    st.net.img2.classList.add("off");
    st.host.appendChild(el);
    st.net.el = el;
  }

  function placeNet() {
    const n = st.net;
    if (!n.el) return;
    n.el.style.transform = `translate3d(${n.gx.toFixed(1)}px, ${(n.gy + n.dy).toFixed(1)}px, 0) rotate(${n.rot.toFixed(2)}deg)`;
  }

  function dropNet(instant) {
    const n = st.net;
    clearTimeout(n.holdTimer);
    const el = n.el;
    n.el = null; n.held = false; n.pointerId = null;
    if (!el) return;
    if (instant) { el.remove(); return; }
    el.classList.add("lift");
    setTimeout(() => el.remove(), 420);
  }

  function isAlertMode() {
    return st.mode === "watch" || st.mode === "walk" || st.mode === "feint" || st.mode === "landing";
  }

  function isCatchableMode(now) {
    if (st.mode === "pecking") return true;
    // 刚啄完抬头的 120ms 人眼反应宽限期，不让好不容易按下去被帧差坑掉
    if (st.mode === "peck_recover" && (now - st.phaseStart) < 120) return true;
    return false;
  }

  function checkAlertProximity(hoopPx, moveDistPx, now) {
    if (!st.host || !isAlertMode()) return;
    const W = st.host.clientWidth || 400;
    const bc = birdCenterPx();
    const dist = Math.hypot(bc.x - hoopPx.x, bc.y - hoopPx.y);
    const hoopXPct = (hoopPx.x / W) * 100;

    // 贴脸太近：就算一动不动也吓飞
    if (dist < W * PERSONAL_R) {
      triggerSpook(now, hoopXPct);
      return;
    }
    // 警戒圈内移动：木头人破功，立刻惊飞！
    if (dist < W * ALERT_MOVE_R && moveDistPx > 2.4) {
      triggerSpook(now, hoopXPct);
      return;
    }
    // 外围预警圈微动：海鸥警觉扭头看网并轻轻一哆嗦（纯肢体提醒，无文案）
    if (dist < W * CAUTION_R && moveDistPx > 2.0 && st.mode === "watch") {
      st.dir = hoopPx.x >= bc.x ? 1 : -1;
      st.twitchY = -3.5;
    }
  }

  function onNetDown(e) {
    if (!st.active || st.roundEnded || st.swinging || st.net.pointerId !== null) return;
    e.preventDefault();
    try { st.host.setPointerCapture(e.pointerId); } catch (_) {}
    const p = localPt(st.host, e);
    const n = st.net;
    n.pointerId = e.pointerId;
    n.downX = p.x; n.downY = p.y;
    n.gx = p.x; n.gy = p.y;
    n.rot = 0; n.dy = 0;
    n.held = false;

    const s = netScale(st.host);
    const v1 = hoopOffset(NET1, s, 0);
    n.prevHoopX = p.x + v1.x;
    n.prevHoopY = p.y + v1.y;

    clearTimeout(n.holdTimer);
    n.holdTimer = setTimeout(() => {
      if (n.pointerId === null || st.swinging || st.roundEnded) return;
      buildNet();
      n.held = true;
      placeNet();
      requestAnimationFrame(() => n.el && n.el.classList.add("in-hand"));
      // 刚举起网如果在海鸥贴脸处，直接惊飞
      const hoop = { x: n.gx + v1.x, y: n.gy + v1.y };
      checkAlertProximity(hoop, 3.0, performance.now());
    }, HOLD_DELAY_MS);
  }

  function onNetMove(e) {
    const n = st.net;
    if (n.pointerId !== e.pointerId) return;
    const p = localPt(st.host, e);
    n.gx = p.x; n.gy = p.y;
    if (!n.held) return;
    placeNet();
    const s = netScale(st.host);
    const v1 = hoopOffset(NET1, s, 0);
    const hoop = { x: n.gx + v1.x, y: n.gy + v1.y };
    const moveDist = Math.hypot(hoop.x - n.prevHoopX, hoop.y - n.prevHoopY);
    n.prevHoopX = hoop.x;
    n.prevHoopY = hoop.y;
    checkAlertProximity(hoop, moveDist, performance.now());
  }

  function onNetUp(e) {
    const n = st.net;
    if (n.pointerId !== e.pointerId) return;
    clearTimeout(n.holdTimer);
    n.pointerId = null;
    if (!st.host || st.roundEnded) { dropNet(true); return; }

    const p = localPt(st.host, e);
    const s = netScale(st.host);
    if (!n.held) {
      // 轻点直接朝点的位置挥网扣下
      const v = hoopOffset(NET1, s, 0);
      n.gx = p.x - v.x;
      n.gy = p.y - v.y;
      buildNet();
      n.el.classList.add("in-hand", "quick");
      placeNet();
    } else {
      n.gx = p.x;
      n.gy = p.y;
    }
    swingNet();
  }

  function swingNet() {
    const n = st.net;
    if (!st.host || !n.el) return;
    st.swinging = true;
    const now = performance.now();
    const s = netScale(st.host);
    const W = st.host.clientWidth || 400;
    const v1 = hoopOffset(NET1, s, 0);
    const aim = { x: n.gx + v1.x, y: n.gy + v1.y };

    // 松手瞬间如果在可扣窗口，锁定 130ms 不让它在挥网动画这 95ms 里刚好滑走
    const wasCatchableAtRelease = isCatchableMode(now);
    if (wasCatchableAtRelease) {
      st.swayLockUntil = now + 150;
    } else if (isAlertMode()) {
      // 警戒态挥网：瞬间受惊起跳躲开！
      triggerSpook(now, (aim.x / W) * 100);
    }

    // ① 扬起
    n.el.classList.add("swing");
    n.rot = 11;
    placeNet();

    setTimeout(() => {
      if (!n.el) { st.swinging = false; return; }
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
        window.KITCHEN.sfx.pop();
      }
      // ② 换扣网帧狠扣下去
      n.img1.classList.add("off");
      n.img2.classList.remove("off");
      const v2 = hoopOffset(NET2, s, SWOOP_DEG);
      n.gx = aim.x - v2.x;
      n.gy = aim.y - v2.y;
      n.rot = SWOOP_DEG;
      n.dy = W * 0.02;
      n.el.classList.add("chop");
      placeNet();

      const hoop = { x: n.gx + v2.x, y: n.gy + n.dy + v2.y };
      const bc = birdCenterPx();
      const distHoop = Math.hypot(bc.x - hoop.x, bc.y - hoop.y);
      const distAim = Math.hypot(bc.x - aim.x, bc.y - aim.y);
      const inRange = distHoop <= W * CATCH_HIT_R || distAim <= W * (CATCH_HIT_R - 0.01);
      const catchNow = performance.now();

      if (inRange && (wasCatchableAtRelease || isCatchableMode(catchNow))) {
        handleSeagullCaught(hoop);
      } else {
        // 扣空：如果它还在地上（比如刚在远一点位置），也被挥网声吓飞
        if (isAlertMode() || st.mode === "peck_windup") {
          triggerSpook(catchNow, (hoop.x / W) * 100);
        }
        setTimeout(() => {
          dropNet(false);
          setTimeout(() => { st.swinging = false; }, 380);
        }, 380);
      }
    }, 95);
  }

  function handleSeagullCaught(hoopPx) {
    st.roundEnded = true;
    st.mode = "netted";
    st.phaseStart = performance.now();
    st.animAcc = 0;
    setFrame("prep");
    if (st.host) st.host.classList.remove("net-ready");

    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) {
      window.KITCHEN.sfx.win();
    }
    spawnFeathers(st.x, st.y - 3, 8);
    spawnBurst(st.x, st.y - 2, ["#ffffff", "#e2f0ff", "#f6e6ff", "#fff5cc"], 14);

    // 罩住后压网轻晃，海鸥在网里扑腾 1.5 秒给她看
    setTimeout(() => st.net.el && st.net.el.classList.add("pinning"), 150);

    setTimeout(() => {
      // 提网放飞海鸥，同时依次收获保下来的月光果
      dropNet(false);
      spawnFeathers(st.x, st.y - 4, 6);
      st.dir = st.x < 50 ? 1 : -1;
      enterFleeFly(performance.now(), "released_flee");
      harvestSavedFruits();
      st.swinging = false;
    }, NETTED_MS);
  }

  async function harvestSavedFruits() {
    const savedIndices = [];
    st.fruitsAlive.forEach((alive, i) => { if (alive) savedIndices.push(i); });
    const savedCount = savedIndices.length;

    // 错峰一颗颗浮起化作月光星尘（纯视觉＋+1，无文案）
    savedIndices.forEach((idx, order) => {
      setTimeout(() => {
        st.fruitsAlive[idx] = false;
        const item = st.fruitItems[idx];
        if (item) item.classList.add("saved");
        updateFruitGlow();
        if (window.KITCHEN && window.KITCHEN.sfx) {
          if (order === savedIndices.length - 1 && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          else if (window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
        }
        const ox = idx === 1 ? -2.8 : idx === 2 ? 2.8 : 0;
        const oy = idx === 0 ? -2.6 : 0.4;
        spawnBurst(st.spot.x + ox, st.spot.y + oy, ["#f6e6ff", "#d4ecff", "#ffe8f2", "#ffffff"], 12);
        spawnFloatNum(st.spot.x + ox, st.spot.y + oy - 2.2, "+1");
      }, 260 + order * 300);
    });

    if (IS_TEST) {
      // 体验模式不写仓库，等海鸥飞远、果子收完后自动刷新一局继续练手
      st.resetTimer = setTimeout(() => {
        if (st.active) startFreshRound();
      }, 3600);
      return;
    }

    const spApi = getSP();
    if (spApi && spApi.saveSpecialMutation) {
      await spApi.saveSpecialMutation((d, s, now) => {
        s.moonFruitPicked = true;
        s.seagullCaught = true;
        s.moonFruitSaved = savedCount;
        d.basket = d.basket || {};
        if (savedCount > 0) {
          d.basket["月光"] = (d.basket["月光"] || 0) + savedCount;
        }
        // 水族箱迎一只叶羊（每只住两周 14 天，最多同时两只，两天喂一次）
        const list = Array.isArray(d.leafSheep) ? d.leafSheep.filter(sh => sh && sh.expiresAt && sh.expiresAt >= now.calDate) : [];
        if (list.length < 2) {
          const exp = spApi.addDays ? spApi.addDays(now.calDate, 14) : now.calDate;
          list.push({
            id: "sheep-" + now.weekId + "-" + (list.length + 1),
            arrivedAt: now.calDate,
            expiresAt: exp,
            lastFedAt: now.calDate,
          });
        }
        d.leafSheep = list;
      }, `红篱笆：周日夜扣住偷啄海鸥，保住 ${savedCount} 颗月光果（+${savedCount} 瓶月光），水族箱迎来叶羊`);
    }

    setTimeout(() => {
      st.active = false;
      if (st.host) st.host.classList.remove("show", "net-ready");
      stopLoop();
    }, 2600);
  }

  async function finishAllFruitsLost() {
    st.roundEnded = true;
    if (st.host) st.host.classList.remove("net-ready");
    if (IS_TEST) {
      st.resetTimer = setTimeout(() => {
        if (st.active) startFreshRound();
      }, 2400);
      return;
    }
    const spApi = getSP();
    if (spApi && spApi.saveSpecialMutation) {
      await spApi.saveSpecialMutation((d, s) => {
        s.moonFruitPicked = true;
        s.moonFruitLost = true;
        s.moonFruitSaved = 0;
      }, `红篱笆：周日夜三颗月光果被海鸥偷吃光啦`);
    }
    setTimeout(() => {
      st.active = false;
      if (st.host) st.host.classList.remove("show", "net-ready");
      stopLoop();
    }, 1200);
  }

  // --------------------------------------------------------------------------
  // 主动画循环（60fps 状态机驱动）
  // --------------------------------------------------------------------------
  function tick(now) {
    if (!st.active) { st.rafId = 0; return; }
    const dt = st.lastTime ? Math.min(60, now - st.lastTime) : 16;
    st.lastTime = now;
    const elapsed = now - st.phaseStart;

    // 微颤阻尼回弹
    if (Math.abs(st.twitchY) > 0.05) st.twitchY *= Math.pow(0.84, dt / 16);
    else st.twitchY = 0;

    switch (st.mode) {
      case "away_circling": {
        if (elapsed >= st.phaseDur && remainingFruits() > 0 && !st.roundEnded) {
          enterApproach(now);
        }
        break;
      }

      case "approach": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        const ease = 1 - Math.pow(1 - u, 1.85);
        const pos = quadBezier(st.p0, st.p1, st.p2, ease);
        st.dir = pos.x >= st.x ? 1 : -1;
        st.x = pos.x;
        st.y = pos.y;
        st.alt = 1 - ease;
        const targetSc = perspectiveAtY(st.p2.y);
        st.scale = lerp(0.42, targetSc, Math.pow(ease, 0.78));
        st.rot = lerp(8, -5, u);

        // 振翅节奏：后段略微滑翔减速
        const frameMs = u > 0.72 ? 175 : 135;
        st.animAcc += dt;
        if (st.animAcc >= frameMs) {
          st.animAcc -= frameMs;
          st.animIdx = (st.animIdx + 1) % FLY_CYCLE.length;
          setFrame(FLY_CYCLE[st.animIdx]);
        }
        if (u >= 1) enterLanding(now);
        break;
      }

      case "landing": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        const targetSc = perspectiveAtY(st.p2.y);
        st.scale = targetSc;
        if (u < 0.66) {
          setFrame("land");
          st.alt = (1 - u / 0.66) * 0.22;
          st.rot = lerp(-7, 0, u / 0.66);
        } else {
          setFrame("prep");
          st.alt = 0;
          st.rot = 0;
        }
        if (u >= 1) enterWatch(now, true);
        break;
      }

      case "watch": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        setFrame("stand");
        // 左顾右盼
        if (!st.glanced && elapsed >= st.glanceAt) {
          st.glanced = true;
          st.dir = -st.peckDir;
        } else if (st.glanced && elapsed >= st.glanceBackAt) {
          st.dir = st.peckDir;
        }
        if (elapsed >= st.phaseDur) {
          const distToPeck = Math.hypot(st.x - st.peckPos.x, st.y - st.peckPos.y);
          if (!st.hasWalkedUp || distToPeck > 2.2) {
            enterWalk(now, st.peckPos);
          } else if (!st.feintedLast && Math.random() < 0.38) {
            enterFeint(now);
          } else {
            enterPeckWindup(now);
          }
        }
        break;
      }

      case "walk": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        st.x = lerp(st.walkFrom.x, st.walkTo.x, u);
        st.y = lerp(st.walkFrom.y, st.walkTo.y, u);
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        st.animAcc += dt;
        if (st.animAcc >= 130) {
          st.animAcc -= 130;
          st.animIdx = (st.animIdx + 1) % WALK_CYCLE.length;
          setFrame(WALK_CYCLE[st.animIdx]);
        }
        if (u >= 1) {
          st.hasWalkedUp = true;
          enterWatch(now, true);
        }
        break;
      }

      case "feint": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        if (elapsed < st.phaseDur * 0.78) {
          setFrame("peck-1");
        } else {
          setFrame("stand");
        }
        if (elapsed >= st.phaseDur) {
          enterWatch(now, false);
        }
        break;
      }

      case "peck_windup": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        setFrame("peck-1");
        if (elapsed >= st.phaseDur) {
          enterPecking(now);
        }
        break;
      }

      case "pecking": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        st.animAcc += dt;
        if (st.animAcc >= 145) {
          st.animAcc -= 145;
          st.animIdx = 1 - st.animIdx;
          setFrame(st.animIdx === 0 ? "peck-3" : "peck-2");
          if (st.animIdx === 0) {
            // 每啄一下冒两三粒细碎月光屑，提示「正在偷吃，快扣！」
            spawnBurst(st.spot.x, st.spot.y - 0.8, ["#fff8de", "#eed6ff", "#d4ecff"], 4);
          }
        }
        if (elapsed >= st.phaseDur && now >= st.swayLockUntil) {
          if (!st.peckBiteDone) {
            st.peckBiteDone = true;
            eatOneFruit();
          }
          enterPeckRecover(now);
        }
        break;
      }

      case "peck_recover": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        if (elapsed < 130) setFrame("peck-2");
        else if (elapsed < 260) setFrame("peck-1");
        else setFrame("stand");

        if (elapsed >= st.phaseDur) {
          if (remainingFruits() <= 0) {
            enterVictoryLeave(now);
          } else {
            // 吃完一颗，偶尔换一侧绕两步再伺机吃下一颗
            if (Math.random() < 0.42) {
              const persp = perspectiveAtY(st.spot.y);
              const flipSide = -st.peckDir;
              const altX = clamp(st.spot.x - flipSide * BEAK_OFFSET_X * persp, 12, 88);
              const altY = st.spot.y + rnd(-0.6, 1.0);
              st.peckDir = flipSide;
              st.peckPos = { x: altX, y: altY };
              st.hasWalkedUp = false;
            }
            enterWatch(now, false);
          }
        }
        break;
      }

      case "spook_takeoff": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        if (u < 0.42) {
          setFrame("prep");
          st.alt = 0;
          st.rot = -4;
        } else {
          setFrame("land");
          const k = (u - 0.42) / 0.58;
          st.alt = k * 0.24;
          st.x += st.dir * dt * 0.015;
          st.y -= dt * 0.018;
          st.rot = -12;
        }
        if (u >= 1) enterFleeFly(now, "flee_circle");
        break;
      }

      case "victory_prep": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        if (u < 0.48) {
          setFrame("prep");
          st.alt = 0;
        } else {
          setFrame("land");
          st.alt = (u - 0.48) * 0.35;
          st.y -= dt * 0.012;
        }
        if (u >= 1) enterFleeFly(now, "victory_leave");
        break;
      }

      case "flee_circle":
      case "released_flee":
      case "victory_leave": {
        const u = clamp(elapsed / st.phaseDur, 0, 1);
        const ease = Math.pow(u, 1.15);
        const pos = quadBezier(st.p0, st.p1, st.p2, ease);
        st.dir = pos.x >= st.x ? 1 : -1;
        st.x = pos.x;
        st.y = pos.y;
        st.alt = clamp(0.24 + ease * 0.85, 0, 1);
        st.scale = lerp(perspectiveAtY(st.p0.y), 0.36, ease);
        st.rot = -10;

        const flapMs = st.mode === "victory_leave" ? 120 : 92;
        st.animAcc += dt;
        if (st.animAcc >= flapMs) {
          st.animAcc -= flapMs;
          st.animIdx = (st.animIdx + 1) % FLY_CYCLE.length;
          setFrame(FLY_CYCLE[st.animIdx]);
        }

        if (u >= 1) {
          st.birdEl.style.opacity = "0";
          st.shadowEl.style.opacity = "0";
          if (st.mode === "flee_circle" && remainingFruits() > 0 && !st.roundEnded) {
            // 盘旋 3.5–5.2 秒后卷土重来
            st.mode = "away_circling";
            st.phaseStart = now;
            st.phaseDur = rnd(3500, 5200);
          } else if (st.mode === "victory_leave") {
            st.mode = "done";
            finishAllFruitsLost();
          } else {
            st.mode = "done";
          }
        }
        break;
      }

      case "netted": {
        st.alt = 0;
        st.animAcc += dt;
        if (st.animAcc >= 125) {
          st.animAcc -= 125;
          st.animIdx = 1 - st.animIdx;
          setFrame(st.animIdx === 0 ? "prep" : "land");
        }
        // 在网口里轻微扑腾晃动
        st.rot = Math.sin(elapsed * 0.032) * 8;
        st.twitchY = Math.sin(elapsed * 0.045) * 3.2;
        break;
      }

      default:
        break;
    }

    // 警戒态防“提前把网举在果子正上方守株待兔”：网圈贴脸太近就算不动也会被海鸥一眼看见惊飞
    if (st.net.held && !st.swinging && (st.mode === "watch" || st.mode === "walk" || st.mode === "feint")) {
      const s = netScale(st.host);
      const v1 = hoopOffset(NET1, s, 0);
      const hoop = { x: st.net.gx + v1.x, y: st.net.gy + v1.y };
      const W = st.host.clientWidth || 400;
      const bc = birdCenterPx();
      if (Math.hypot(bc.x - hoop.x, bc.y - hoop.y) < W * PERSONAL_R) {
        triggerSpook(now, (hoop.x / W) * 100);
      }
    }

    renderBirdPose();
    st.rafId = requestAnimationFrame(tick);
  }

  function renderBirdPose() {
    if (!st.host || !st.birdEl || !st.shadowEl) return;
    if (st.mode === "away_circling" || st.mode === "done") return;

    const W = st.host.clientWidth || 400;
    const H = st.host.clientHeight || 860;
    const boxW = W * BIRD_W_FRAC;
    const ax = boxW * ANCHOR_X;
    const ay = boxW * ANCHOR_Y;

    // 走路时微幅上下起伏，飞行时按离地高度抬起
    const walkBob = st.mode === "walk" ? -Math.abs(Math.sin(st.animIdx * Math.PI * 0.5)) * 2.2 : 0;
    const altLiftPx = st.alt * H * 0.045;
    const px = (st.x / 100) * W;
    const py = (st.y / 100) * H - altLiftPx + walkBob + st.twitchY;

    st.birdEl.style.transform =
      `translate3d(${(px - ax).toFixed(2)}px, ${(py - ay).toFixed(2)}px, 0) scale(${(st.scale * st.dir).toFixed(4)}, ${st.scale.toFixed(4)}) rotate(${st.rot.toFixed(2)}deg)`;

    // 地面投影随高度淡化缩小
    const shX = (st.x / 100) * W;
    const shY = (st.y / 100) * H + altLiftPx * 0.35;
    const shSc = st.scale * lerp(1.0, 0.45, st.alt);
    const shOp = lerp(0.9, 0.16, st.alt);
    st.shadowEl.style.opacity = shOp.toFixed(3);
    st.shadowEl.style.transform = `translate3d(${shX.toFixed(2)}px, ${shY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${shSc.toFixed(3)})`;
  }

  function startLoop() {
    if (st.rafId || !st.active) return;
    st.lastTime = 0;
    st.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    }
  }

  function sync() {
    const want = shouldBeActive();
    if (want && !st.active) {
      ensureDom();
      if (!st.host) return;
      st.active = true;
      st.host.classList.add("show");
      startFreshRound();
      startLoop();
    } else if (!want && st.active) {
      st.active = false;
      clearTimeout(st.resetTimer);
      dropNet(true);
      stopLoop();
      if (st.host) st.host.classList.remove("show", "net-ready");
    }
  }

  function onViewChange(view) {
    st.inKitchen = !!(view && view.inKitchen);
    sync();
  }

  function init() {
    const K = window.KITCHEN;
    if (K && K.getViewState) {
      st.inKitchen = !!K.getViewState().inKitchen;
    }
    sync();
    setInterval(sync, 25000);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else if (st.active) startLoop();
    });
  }

  window.SEAGULL = {
    sync,
    onViewChange,
    isActive: () => st.active,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
