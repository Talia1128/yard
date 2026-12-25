/* ==========================================================================
   红篱笆 · 海鸥偷啄扣网小游戏（每日 3 次日常捣蛋 ＋ 周日 18:00–22:00 月光果守卫）
   - 规则（12.20 晚更新）：
     * 平时每天（周一～周日，按早 5 点换日）海鸥来五回：上午 11–12 点、午后 13–16 点、傍晚 17–20 点、
       夜里 20:30–23:30 各挑一个随机时刻（按日子定，刷新也不变），每回待 5 分钟；还有一回是半夜 0:44–0:54，
       专门留给桑尼（他 0:47 醒），她醒着也能抢。5 分钟里没抓到，它飞回海上就不再来，这一回算过去；
       谁抓到算谁的（她在这里扣网，他用 Claude/红篱笆/seagull.py），抓到这一回就结束。
       来的时候切蜗牛曲《Dewdrop Walk》，走了切回正常音乐。（12.25 她定：一天五回，谁抓到算谁的）
       （12.24 晚汐汐定：“我说的是每天都来，没说每时每刻”。之前抓一只隔二十几秒又来一只，是写错了。）
     * 平时来访会随机挑田里任意一株作物（花田＋菜田都会啄），纯玩闹抖一抖叶、数量绝不减少，
       手感与网子完全沿用 123 木头人扣网机制。
     * 周日 18:00–22:00（前六天全满）：十字泥土走道冒出 3 颗月光果，此时被啄会真的减少（3→2→1→0）；
       抓到海鸥保住剩余果子（每颗 1 瓶月光）并迎来一只叶羊（活两周，周日晚 22:00 更新，没抓到不补充、可能减到 0）。
   - 预览测试：?test_prop=seagull（月光果守卫） / ?test_prop=daily_seagull（日常捣蛋）
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const TEST_PROP = (params.get("test_prop") || "").toLowerCase();
  const IS_TEST_MOONFRUIT = TEST_PROP === "seagull" || TEST_PROP === "moonfruit";
  const IS_TEST_DAILY = TEST_PROP === "daily_seagull";
  const IS_TEST = IS_TEST_MOONFRUIT || IS_TEST_DAILY;
  const IS_OTHER_TEST = !!TEST_PROP && !IS_TEST;
  const IS_TIME_SIM = !!(params.get("t") || params.get("d"));
  const IS_DRY_RUN = IS_TEST || IS_TIME_SIM;

  const DAILY_MAX = 5;
  // 一天三回，单位：从当天 0 点起的分钟（凌晨 0–5 点算前一天，往后加 1440）
  const VISIT_WINDOWS = [[660, 720], [780, 960], [1020, 1200], [1230, 1410]];
  const VISIT_MIN = 5;
  const NIGHT_VISIT = [1484, 1494]; // 半夜 0:44–0:54，第 4 回，留给他
  function visitHash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
  function visitStart(gameDate, i) { const [a, b] = VISIT_WINDOWS[i]; return Math.round(a + visitHash(gameDate + "#" + i) * (b - a - VISIT_MIN)); }
  const IMG_BASE = "img/seagull/";
  const PROP_BASE = "img/props/";

  // 14 张统一 1254×1254 锚点对齐的序列帧（全部预挂 DOM 切 opacity，零闪屏）
  const FRAMES = [
    "stand",
    "walk-1", "walk-2", "walk-3", "walk-4",
    "peck-1", "peck-2", "peck-3",
    "prep", "land",
    "fly-1", "fly-2", "fly-3", "fly-4",
  ];

  const FLY_CYCLE = ["fly-1", "fly-3", "fly-4", "fly-2"];
  // 真正两脚交替走：大步落地 → 提后脚收腿 → 前脚抬起前伸 → 迈步落地
  const WALK_CYCLE = ["walk-3", "walk-4", "walk-1", "walk-2"];

  // 只出现在四块地中间的十字泥土走道上（避开作物与木牌）
  const SOIL_SPOTS = [
    { x: 49.8, y: 34.5 },  // 竖道偏上
    { x: 49.8, y: 42.4 },  // 正十字路口
    { x: 49.8, y: 50.2 },  // 竖道偏下
    { x: 49.8, y: 57.2 },  // 竖道靠底
    { x: 20.5, y: 42.4 },  // 横道最左
    { x: 41.0, y: 42.4 },  // 横道中左
    { x: 59.0, y: 42.4 },  // 横道中右
    { x: 79.5, y: 42.4 },  // 横道最右
  ];

  // 四块田的兜底啄食坐标（若作物尚未渲染完成）
  const FALLBACK_CROP_SPOTS = [
    { x: 30.0, y: 36.2 },
    { x: 67.5, y: 36.2 },
    { x: 24.5, y: 50.5 },
    { x: 72.5, y: 50.5 },
  ];

  // 与 flower-butterfly.js 完全一致的「手里捕虫网」几何参数
  const NET_W_FRAC = 0.27;
  const NET1 = { w: 1075, h: 1349, grip: [936, 1250], hoop: [424, 360] };
  const NET2 = { w: 1282, h: 1178, grip: [1152, 1088], hoop: [316, 448] };
  const SWOOP_DEG = -4;
  const HOLD_DELAY_MS = 115;
  const NETTED_MS = 1500;

  // 123木头人手感参数：落地前举网移动不惊飞；落地后抬头/走路/假低头期间，手稳住不动没事，超过抖动容差一动就惊飞；真啄食时动手安全可扣
  const MOVE_DEADZONE_PX = 10;    // 过滤手机按住时的自然指尖微抖，超过此位移即判“网动了”
  const CATCH_HIT_R = 0.15;       // 埋头啄食时扣网命中半径

  const BIRD_W_FRAC = 0.28;
  const ANCHOR_X = 0.467;         // 脚心在 1254×1254 图里的横向比例
  const ANCHOR_Y = 0.774;         // 脚底在 1254×1254 图里的纵向比例
  const BEAK_OFFSET_X = 8.0;      // 脚心到低头啄食嘴尖的舞台宽度百分比（正好贴到目标侧边）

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
    paused: false,
    pausedAt: 0,
    gameMode: "moonfruit", // "moonfruit" | "daily"
    hasAppearedOnce: false,
    weekId: "",
    spot: SOIL_SPOTS[2],
    targetEl: null,
    targetPlantId: "",
    fruitsAlive: [true, true, true],
    roundEnded: false,
    resetTimer: 0,
    cooldownTimer: 0,
    dailyCooldownUntil: 0,
    localDailyCatches: {},
    localVisitsDone: {},
    dryDailyCatches: 0,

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
      downX: 0, downY: 0, gx: 0, gy: 0,
      held: false, holdTimer: 0, rot: 0, dy: 0,
    },

    // DOM 与帧循环
    stageEl: null,
    host: null,
    fruitEl: null,
    fruitPlantEl: null,
    fruitGlowEl: null,
    shadowEl: null,
    birdEl: null,
    frameImgs: {},
    rafId: 0,
    lastTime: 0,
  };

  function getSP() { return window.SPECIAL_PROPS || null; }

  function getBJNow() {
    const spApi = getSP();
    if (spApi && spApi.getBJNow) return spApi.getBJNow();
    const utcMs = Date.now() + 8 * 3600e3;
    const dt = new Date(utcMs);
    const calDate = dt.toISOString().slice(0, 10);
    const gameDate = new Date(utcMs - 5 * 3600e3).toISOString().slice(0, 10);
    const gdObj = new Date(gameDate + "T00:00:00Z");
    const diffToMon = (gdObj.getUTCDay() + 6) % 7;
    const weekId = new Date(gdObj.getTime() - diffToMon * 864e5).toISOString().slice(0, 10);
    return { calDate, gameDate, weekId, hh: dt.getUTCHours(), mm: dt.getUTCMinutes() };
  }

  function getStoreData() {
    const K = window.KITCHEN;
    if (K && K.getData) return K.getData();
    const H = window.HONGLIBA;
    return (H && H.store && H.store.data) || null;
  }

  function getDailyCatchCount(gameDate) {
    if (IS_TEST_DAILY) return 0;
    if (IS_TIME_SIM || params.get("demo") === "1") return st.dryDailyCatches;
    const d = getStoreData();
    const stored = (d && d.seagullDaily && Number(d.seagullDaily[gameDate])) || 0;
    const local = st.localDailyCatches[gameDate] || 0;
    return Math.max(stored, local);
  }

  // 现在是不是海鸥来的那 5 分钟；是就返回第几回（0/1/2），不是返回 -1
  function currentVisit(now) {
    let m = now.hh * 60 + now.mm;
    if (now.hh < 5) m += 1440;
    for (let i = 0; i < VISIT_WINDOWS.length; i++) {
      const a = visitStart(now.gameDate, i);
      if (m >= a && m < a + VISIT_MIN) return i;
    }
    if (m >= NIGHT_VISIT[0] && m < NIGHT_VISIT[1]) return VISIT_WINDOWS.length;
    return -1;
  }
  function visitDone(gameDate, i) {
    if (IS_TEST_DAILY) return false;
    if (st.localVisitsDone[gameDate + "#" + i]) return true;
    const d = getStoreData();
    const v = d && d.seagullVisitsDone && d.seagullVisitsDone[gameDate];
    return Array.isArray(v) && v.indexOf(i) >= 0;
  }
  function inOpenVisit() {
    if (IS_TEST_DAILY) return true;
    const now = getBJNow(), i = currentVisit(now);
    return i >= 0 && !visitDone(now.gameDate, i);
  }

  function isButterflyCatchBlocking() {
    const fb = window.FLOWER_BUTTERFLY;
    if (!fb || !fb.getScheduleState) return false;
    const s = fb.getScheduleState();
    return !!(s && s.action === "catch" && s.showInGarden);
  }

  function isSnailCrawlingBlocking() {
    const spApi = getSP();
    return !!(spApi && spApi.isSnailCrawling && spApi.isSnailCrawling());
  }

  function wantsSnailBgm() {
    if (!st.active || st.inKitchen || st.roundEnded) return false;
    if (st.mode === "done" || st.mode === "released_flee" || st.mode === "victory_leave") return false;
    return st.gameMode === "moonfruit" || st.hasAppearedOnce;
  }

  function syncSeagullBgm(on) {
    const K = window.KITCHEN;
    if (!K || !K.bgm || !K.bgm.setTrack || !K.bgm.getTrack) return;
    const cur = K.bgm.getTrack();
    if (cur === "flower") return;
    if (on) {
      if (cur !== "snail") K.bgm.setTrack("snail", { restart: true });
    } else if (cur === "snail") {
      const spApi = getSP();
      if (!(spApi && spApi.isSnailCrawling && spApi.isSnailCrawling())) {
        K.bgm.setTrack("seaside");
      }
    }
  }

  function determineDesiredMode() {
    if (st.inKitchen || IS_OTHER_TEST) return null;
    if (IS_TEST_MOONFRUIT) return "moonfruit";
    if (IS_TEST_DAILY) return "daily";

    const spApi = getSP();
    if (spApi && spApi.canSpawnMoonFruit && spApi.canSpawnMoonFruit()) {
      return "moonfruit";
    }

    // 平时日常模式：等真实仓库拉回后再判断是否已抓满 3 次，避免先闪出再消失
    if (!IS_DRY_RUN && params.get("demo") !== "1" &&
        window.HONGLIBA && window.HONGLIBA.getKey && window.HONGLIBA.getKey() &&
        !getStoreData()) {
      return null;
    }
    if (isButterflyCatchBlocking() || isSnailCrawlingBlocking()) return null;
    if (performance.now() < st.dailyCooldownUntil) return null;

    const now = getBJNow();
    if (getDailyCatchCount(now.gameDate) >= DAILY_MAX) return null;
    if (!inOpenVisit()) return null;
    return "daily";
  }

  function pickRandomCropSpot(excludePlantId) {
    const allCrops = Array.from(document.querySelectorAll("#crops .crop"));
    const liveCrops = allCrops.filter(el => !el.classList.contains("withered"));
    let pool = liveCrops.length ? liveCrops : allCrops;
    if (excludePlantId && pool.length > 1) {
      const filtered = pool.filter(el => el.dataset.plantId !== excludePlantId);
      if (filtered.length) pool = filtered;
    }
    if (pool.length) {
      const el = pool[Math.floor(Math.random() * pool.length)];
      const lx = parseFloat(el.style.left);
      const ty = parseFloat(el.style.top);
      if (!Number.isNaN(lx) && !Number.isNaN(ty)) {
        return {
          x: clamp(lx, 12, 88),
          y: clamp(ty, 32, 58),
          plantId: el.dataset.plantId || "",
          el,
        };
      }
    }
    const fb = FALLBACK_CROP_SPOTS[Math.floor(Math.random() * FALLBACK_CROP_SPOTS.length)];
    return { x: fb.x, y: fb.y, plantId: "", el: null };
  }

  function ensureDom() {
    if (st.host) return st.host;
    const stage = document.getElementById("stage");
    if (!stage) return null;
    st.stageEl = stage;

    const host = document.createElement("div");
    host.id = "g-seagull-layer";
    host.innerHTML = `
      <div class="sg-fruit-cluster">
        <div class="sg-fruit-glow"></div>
        <img class="sg-fruit-plant" src="${PROP_BASE}moonfruit.webp" alt="月光果" draggable="false">
      </div>
      <div class="sg-shadow"></div>
      <div class="sg-bird"></div>
    `;
    stage.appendChild(host);

    st.host = host;
    st.fruitEl = host.querySelector(".sg-fruit-cluster");
    st.fruitPlantEl = host.querySelector(".sg-fruit-plant");
    st.fruitGlowEl = host.querySelector(".sg-fruit-glow");
    st.shadowEl = host.querySelector(".sg-shadow");
    st.birdEl = host.querySelector(".sg-bird");

    st.frameImgs = {};
    FRAMES.forEach(name => {
      const img = document.createElement("img");
      img.src = IMG_BASE + name + ".webp?v=2";
      img.alt = "";
      img.draggable = false;
      st.birdEl.appendChild(img);
      st.frameImgs[name] = img;
    });
    setFrame("fly-1");

    // 绑在 #stage 上而不是遮全屏的 #g-seagull-layer，确保木桌水族箱、月光瓶、特殊道具随时可点不抢手
    stage.addEventListener("pointerdown", onNetDown);
    stage.addEventListener("pointermove", onNetMove);
    stage.addEventListener("pointerup", onNetUp);
    stage.addEventListener("pointercancel", () => dropNet(true));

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
  function assignDailyTarget(picked) {
    const p = picked || pickRandomCropSpot(st.targetPlantId);
    st.spot = { x: p.x, y: p.y };
    st.targetEl = p.el || null;
    st.targetPlantId = p.plantId || "";
  }

  function startFreshRound(spotOverride) {
    clearTimeout(st.resetTimer);
    st.roundEnded = false;
    st.swinging = false;
    st.hasAppearedOnce = false;
    dropNet(true);
    st.fruitsAlive = [true, true, true];
    st.spookCount = 0;
    st.feintedLast = false;
    st.targetEl = null;
    st.targetPlantId = "";

    if (st.gameMode === "moonfruit") {
      if (spotOverride) {
        st.spot = spotOverride;
      } else if (IS_TEST_MOONFRUIT) {
        st.spot = SOIL_SPOTS[Math.floor(Math.random() * SOIL_SPOTS.length)];
      } else {
        const spApi = getSP();
        const info = spApi && spApi.canSpawnMoonFruit && spApi.canSpawnMoonFruit();
        st.weekId = (info && info.weekId) || "";
        st.spot = SOIL_SPOTS[(info && info.spotIdx) % SOIL_SPOTS.length] || SOIL_SPOTS[2];
      }
      if (st.fruitEl) st.fruitEl.style.display = "";
      placeFruitCluster();
      st.phaseDur = 900;
    } else {
      // 平时日常捣蛋：不长月光果，随机挑花田或菜田里的任意一株作物
      if (st.fruitEl) st.fruitEl.style.display = "none";
      assignDailyTarget(spotOverride);
      st.phaseDur = IS_TEST_DAILY ? 700 : rnd(1400, 2200);
    }

    if (st.host) st.host.classList.add("net-ready");

    st.mode = "away_circling";
    st.phaseStart = performance.now();
    st.birdEl.style.opacity = "0";
    st.shadowEl.style.opacity = "0";
  }

  function lockFreezeAnchor() {
    if (st.net.held && !st.net.freezeAnchor) {
      st.net.freezeAnchor = { x: st.net.gx, y: st.net.gy };
    }
  }

  function clearFreezeAnchor() {
    st.net.freezeAnchor = null;
  }

  function enterApproach(now) {
    clearFreezeAnchor();
    // 平时模式如果开局时作物还没渲染完，飞进来前重新锁一株真实的田间花或菜
    if (st.gameMode === "daily" && !st.targetPlantId) {
      assignDailyTarget();
    }
    st.hasAppearedOnce = true;
    // 海鸥飞进来的一刻切换蜗牛曲《Dewdrop Walk》
    syncSeagullBgm(true);

    // 选开阔的一侧降落，再走几步凑近目标
    const approachFromLeft = st.spot.x > 52 ? true : st.spot.x < 48 ? false : Math.random() < 0.5;
    st.peckDir = approachFromLeft ? 1 : -1;
    const persp = perspectiveAtY(st.spot.y);
    const beakDx = BEAK_OFFSET_X * persp;
    st.peckPos = {
      x: clamp(st.spot.x - st.peckDir * beakDx, 12, 88),
      y: st.spot.y + 0.5,
    };

    // 落点在啄食点外侧再退 14%–19% 的空地处
    const walkDist = rnd(14, 19);
    const landX = clamp(st.peckPos.x - st.peckDir * walkDist, 10, 90);
    const landY = clamp(st.peckPos.y + rnd(-2.0, 2.0), 32, 58);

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
    st.phaseDur = rnd(3300, 4000);
    st.animAcc = 0;
    st.animIdx = 0;
    setFrame("fly-1");
    st.birdEl.style.opacity = "1";
  }

  function enterLanding(now) {
    clearFreezeAnchor();
    st.mode = "landing";
    st.phaseStart = now;
    st.phaseDur = 760;
    st.dir = st.peckDir;
    st.rot = -6;
    setFrame("land");
  }

  function enterWatch(now, shortPause) {
    st.mode = "watch";
    st.phaseStart = now;
    st.phaseDur = shortPause ? rnd(1050, 1650) : rnd(1700, 2800);
    st.alt = 0;
    st.rot = 0;
    st.dir = st.peckDir;
    st.glanced = false;
    st.glanceAt = Math.random() < 0.65 ? rnd(450, Math.max(520, st.phaseDur - 560)) : 99999;
    st.glanceBackAt = st.glanceAt + rnd(480, 700);
    setFrame("stand");
    lockFreezeAnchor();
  }

  function enterWalk(now, target) {
    st.mode = "walk";
    st.walkFrom = { x: st.x, y: st.y };
    st.walkTo = target || { x: st.peckPos.x, y: st.peckPos.y };
    const dist = Math.hypot(st.walkTo.x - st.walkFrom.x, (st.walkTo.y - st.walkFrom.y) * 1.4);
    st.phaseStart = now;
    st.phaseDur = Math.max(760, (dist / 6.0) * 1000);
    st.dir = st.walkTo.x >= st.walkFrom.x ? 1 : -1;
    st.alt = 0;
    st.rot = 0;
    st.animAcc = 0;
    st.animIdx = 0;
    setFrame("walk-1");
    lockFreezeAnchor();
  }

  function enterFeint(now) {
    st.mode = "feint";
    st.phaseStart = now;
    st.phaseDur = rnd(720, 940);
    st.feintedLast = true;
    st.dir = st.peckDir;
    setFrame("peck-1");
    lockFreezeAnchor();
  }

  function enterPeckWindup(now) {
    st.mode = "peck_windup";
    st.phaseStart = now;
    st.phaseDur = 210;
    st.feintedLast = false;
    st.dir = st.peckDir;
    setFrame("peck-1");
    lockFreezeAnchor();
  }

  function enterPecking(now) {
    clearFreezeAnchor();
    st.mode = "pecking";
    st.phaseStart = now;
    // 真啄食可动手窗口：1.45s–1.85s，动作舒缓清楚
    st.phaseDur = rnd(1450, 1850);
    st.dir = st.peckDir;
    st.animAcc = 0;
    st.animIdx = 0;
    st.peckBiteDone = false;
    st.peckSparkAcc = 0;
    setFrame("peck-2");
  }

  function eatOneFruit() {
    const order = [1, 2, 0];
    const idx = order.find(i => st.fruitsAlive[i]);
    if (idx === undefined) return;
    st.fruitsAlive[idx] = false;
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

  function peckCropHarmlessly() {
    let el = st.targetEl;
    if ((!el || !el.isConnected) && st.targetPlantId) {
      el = document.querySelector(`#crops .crop[data-plant-id="${st.targetPlantId}"]`);
      st.targetEl = el;
    }
    if (el) {
      el.classList.remove("sg-pecked");
      void el.offsetWidth;
      el.classList.add("sg-pecked");
      setTimeout(() => el && el.classList.remove("sg-pecked"), 460);
    }
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) {
      window.KITCHEN.sfx.pop();
    }
    // 平时啄花/菜纯玩闹，只扬几粒叶瓣小星点，绝对不减少作物数量
    spawnBurst(st.spot.x, st.spot.y - 2.4, ["#e8f7c8", "#fff6d6", "#ffd9ec", "#d6f4e4"], 8);
  }

  function enterPeckRecover(now) {
    clearFreezeAnchor();
    st.mode = "peck_recover";
    st.phaseStart = now;
    st.phaseDur = 700;
    setFrame("peck-2");
  }

  function triggerSpook(now, awayFromX) {
    if (st.mode === "spook_takeoff" || st.mode === "flee_circle" ||
        st.mode === "away_circling" || st.mode === "netted" ||
        st.mode === "released_flee" || st.mode === "victory_leave") {
      return;
    }
    clearFreezeAnchor();
    st.spookCount++;
    st.mode = "spook_takeoff";
    st.phaseStart = now;
    st.phaseDur = 340;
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
    clearFreezeAnchor();
    st.mode = modeName; // "flee_circle" | "released_flee" | "victory_leave"
    st.phaseStart = now;
    st.phaseDur = modeName === "victory_leave" ? 2750 : 2150;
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
    clearFreezeAnchor();
    st.mode = "victory_prep";
    st.phaseStart = now;
    st.phaseDur = 460;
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
    n.el = null; n.held = false; n.pointerId = null; n.freezeAnchor = null;
    if (!el) return;
    if (instant) { el.remove(); return; }
    el.classList.add("lift");
    setTimeout(() => el.remove(), 420);
  }

  // 落地后的警戒态（抬头站立、走路看路、假低头探头、刚弯脖过渡）；落地前（approach/landing）不算警戒态！
  function isAlertMode() {
    return st.mode === "watch" || st.mode === "walk" || st.mode === "feint" || st.mode === "peck_windup";
  }

  function isCatchableMode(now) {
    if (st.mode === "pecking") return true;
    // 刚啄完抬头的 170ms 人眼反应宽限期
    if (st.mode === "peck_recover" && (now - st.phaseStart) < 170) return true;
    return false;
  }

  function onNetDown(e) {
    if (!st.active || st.paused || st.roundEnded || st.swinging || st.net.pointerId !== null) return;
    if (e.target && e.target.closest) {
      if (e.target.closest("#garden-aquarium, #table-moonlight, #table-dish, #sonny-gift, .sp-shell-btn, .sp-snail-btn, .sp-star-btn, .sp-moonfruit-btn")) {
        return;
      }
      if (st.gameMode === "daily" && e.target.closest(".crop.harvestable")) {
        const pCheck = localPt(st.host, e);
        const bc = birdCenterPx();
        const W = st.host.clientWidth || 400;
        if (Math.hypot(pCheck.x - bc.x, pCheck.y - bc.y) > W * 0.22) return;
      }
    }
    e.preventDefault();
    if (wantsSnailBgm()) syncSeagullBgm(true);
    try { (st.stageEl || st.host).setPointerCapture(e.pointerId); } catch (_) {}
    const p = localPt(st.host, e);
    const n = st.net;
    n.pointerId = e.pointerId;
    n.downX = p.x; n.downY = p.y;
    n.gx = p.x; n.gy = p.y;
    n.rot = 0; n.dy = 0;
    n.held = false;
    n.freezeAnchor = null;

    clearTimeout(n.holdTimer);
    n.holdTimer = setTimeout(() => {
      if (n.pointerId === null || st.swinging || st.roundEnded) return;
      buildNet();
      n.held = true;
      placeNet();
      requestAnimationFrame(() => n.el && n.el.classList.add("in-hand"));
      // 若海鸥已落地且正处于抬头/假低头警戒态，此时突然新举起网＝动手，直接惊飞！
      // 若海鸥尚未落地（进场飞行/降落中），举起网完全不惊飞
      if (isAlertMode()) {
        const W = st.host.clientWidth || 400;
        const s = netScale(st.host);
        const v1 = hoopOffset(NET1, s, 0);
        triggerSpook(performance.now(), ((n.gx + v1.x) / W) * 100);
      }
    }, HOLD_DELAY_MS);
  }

  function onNetMove(e) {
    const n = st.net;
    if (n.pointerId !== e.pointerId) return;
    const p = localPt(st.host, e);
    n.gx = p.x; n.gy = p.y;
    if (!n.held) return;
    placeNet();

    // 落地后在抬头/走路/假低头期间：举起的网只要动过容差（10px）就立刻惊飞；真啄食或落地前随便动！
    if (isAlertMode()) {
      if (!n.freezeAnchor) {
        n.freezeAnchor = { x: n.gx, y: n.gy };
      } else if (Math.hypot(n.gx - n.freezeAnchor.x, n.gy - n.freezeAnchor.y) > MOVE_DEADZONE_PX) {
        const W = st.host.clientWidth || 400;
        const s = netScale(st.host);
        const v1 = hoopOffset(NET1, s, 0);
        triggerSpook(performance.now(), ((n.gx + v1.x) / W) * 100);
      }
    }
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

    // 松手瞬间如果在可扣窗口，锁定 150ms 不让它在挥网动画这 95ms 里刚好滑走
    const wasCatchableAtRelease = isCatchableMode(now);
    if (wasCatchableAtRelease) {
      st.swayLockUntil = now + 160;
    } else if (isAlertMode()) {
      // 落地后的抬头/走路/假低头状态挥网：瞬间受惊起跳躲开！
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

    // 抓到后立刻切回正常音乐
    syncSeagullBgm(false);

    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) {
      window.KITCHEN.sfx.win();
    }
    spawnFeathers(st.x, st.y - 3, 8);
    spawnBurst(st.x, st.y - 2, ["#ffffff", "#e2f0ff", "#f6e6ff", "#fff5cc"], 14);

    // 罩住后压网轻晃，海鸥在网里扑腾 1.5 秒给她看
    setTimeout(() => st.net.el && st.net.el.classList.add("pinning"), 150);

    setTimeout(() => {
      // 提网放飞海鸥
      dropNet(false);
      spawnFeathers(st.x, st.y - 4, 6);
      st.dir = st.x < 50 ? 1 : -1;
      enterFleeFly(performance.now(), "released_flee");
      if (st.gameMode === "moonfruit") {
        harvestSavedFruits();
      } else {
        finishDailyCatch();
      }
      st.swinging = false;
    }, NETTED_MS);
  }

  async function finishDailyCatch() {
    const now = getBJNow();
    const dayKey = now.gameDate;
    const prev = getDailyCatchCount(dayKey);
    const nextCount = Math.min(DAILY_MAX, prev + 1);
    const visitIdx = currentVisit(now);
    if (visitIdx >= 0 && !IS_TEST_DAILY) st.localVisitsDone[dayKey + "#" + visitIdx] = true;

    if (IS_TEST_DAILY) {
      st.resetTimer = setTimeout(() => {
        if (st.active && st.gameMode === "daily") startFreshRound();
      }, 3200);
      return;
    }

    if (IS_DRY_RUN || params.get("demo") === "1") {
      st.dryDailyCatches = nextCount;
    } else {
      st.localDailyCatches[dayKey] = nextCount;
      const spApi = getSP();
      if (spApi && spApi.saveSpecialMutation) {
        await spApi.saveSpecialMutation((d, s, bjNow) => {
          d.seagullDaily = (d.seagullDaily && typeof d.seagullDaily === "object") ? d.seagullDaily : {};
          const dk = bjNow.gameDate;
          const cur = Number(d.seagullDaily[dk]) || 0;
          d.seagullDaily[dk] = Math.min(DAILY_MAX, cur + 1);
          if (visitIdx >= 0) {
            d.seagullVisitsDone = (d.seagullVisitsDone && typeof d.seagullVisitsDone === "object") ? d.seagullVisitsDone : {};
            const arr = Array.isArray(d.seagullVisitsDone[dk]) ? d.seagullVisitsDone[dk] : [];
            if (arr.indexOf(visitIdx) < 0) arr.push(visitIdx);
            d.seagullVisitsDone[dk] = arr;
            d.seagullBy = (d.seagullBy && typeof d.seagullBy === "object") ? d.seagullBy : {};
            d.seagullBy[dk] = Object.assign({}, d.seagullBy[dk], { [visitIdx]: "汐汐" });
            const bk = Object.keys(d.seagullBy).sort();
            while (bk.length > 14) { delete d.seagullBy[bk.shift()]; }
            const vk = Object.keys(d.seagullVisitsDone).sort();
            while (vk.length > 14) { delete d.seagullVisitsDone[vk.shift()]; }
          }
          const keys = Object.keys(d.seagullDaily).sort();
          while (keys.length > 14) { delete d.seagullDaily[keys.shift()]; }
        }, `红篱笆：鸡鸡抓到田里捣蛋海鸥 (${dayKey} 第 ${nextCount}/${DAILY_MAX} 只)`);
      }
    }

    const cooldownMs = rnd(20000, 28000);
    st.resetTimer = setTimeout(() => {
      st.active = false;
      st.hasAppearedOnce = false;
      if (st.host) st.host.classList.remove("show", "net-ready");
      stopLoop();
      syncSeagullBgm(false);
      if (getDailyCatchCount(getBJNow().gameDate) < DAILY_MAX) {
        st.dailyCooldownUntil = performance.now() + cooldownMs;
        clearTimeout(st.cooldownTimer);
        st.cooldownTimer = setTimeout(sync, cooldownMs + 250);
      }
    }, 2500);
  }

  async function harvestSavedFruits() {
    const savedIndices = [];
    st.fruitsAlive.forEach((alive, i) => { if (alive) savedIndices.push(i); });
    const savedCount = savedIndices.length;

    // 错峰一颗颗化作月光星尘飘出 +1（纯视觉，无文案）
    savedIndices.forEach((idx, order) => {
      setTimeout(() => {
        st.fruitsAlive[idx] = false;
        updateFruitGlow();
        if (window.KITCHEN && window.KITCHEN.sfx) {
          if (order === savedIndices.length - 1 && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          else if (window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
        }
        const ox = idx === 1 ? -3.0 : idx === 2 ? 3.0 : 0;
        const oy = idx === 0 ? -3.4 : -2.2;
        spawnBurst(st.spot.x + ox, st.spot.y + oy, ["#f6e6ff", "#d4ecff", "#ffe8f2", "#ffffff"], 12);
        spawnFloatNum(st.spot.x + ox, st.spot.y + oy - 1.8, "+1");
      }, 260 + order * 300);
    });

    if (IS_DRY_RUN) {
      // 体验/模拟时间模式不写仓库，等海鸥飞远、果子收完后自动刷新一局继续练手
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
        // 水族箱迎一只叶羊（每只活两周，周日晚 22:00 后过期；若当晚已到期则由新羊接替，最多同时两只）
        const tonightCutoff = now.calDate + "T22:00";
        const list = Array.isArray(d.leafSheep)
          ? d.leafSheep.filter(sh => {
              if (!sh || !sh.expiresAt) return false;
              const expIso = String(sh.expiresAt).includes("T") ? String(sh.expiresAt) : `${sh.expiresAt}T22:00`;
              return expIso > tonightCutoff;
            })
          : [];
        const expDate = spApi.addDays ? spApi.addDays(now.calDate, 14) : now.calDate;
        list.push({
          id: "sheep-" + now.weekId + "-" + Date.now().toString(36).slice(-4),
          arrivedAt: now.calDate,
          expiresAt: expDate + "T22:00",
          lastFedAt: now.calDate,
        });
        d.leafSheep = list.slice(-2);
      }, `红篱笆：周日夜扣住偷啄海鸥，保住 ${savedCount} 颗月光果（+${savedCount} 瓶月光），水族箱迎来叶羊`);
      if (window.AQUARIUM && window.AQUARIUM.syncSheep) window.AQUARIUM.syncSheep();
      if (window.AQUARIUM && window.AQUARIUM.syncMoonlight) window.AQUARIUM.syncMoonlight();
    }

    st.resetTimer = setTimeout(() => {
      st.active = false;
      st.hasAppearedOnce = false;
      if (st.host) st.host.classList.remove("show", "net-ready");
      stopLoop();
      syncSeagullBgm(false);
    }, 2600);
  }

  async function finishAllFruitsLost() {
    st.roundEnded = true;
    if (st.host) st.host.classList.remove("net-ready");
    syncSeagullBgm(false);
    if (IS_DRY_RUN) {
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
    st.resetTimer = setTimeout(() => {
      st.active = false;
      st.hasAppearedOnce = false;
      if (st.host) st.host.classList.remove("show", "net-ready");
      stopLoop();
      syncSeagullBgm(false);
    }, 1200);
  }

  // --------------------------------------------------------------------------
  // 主动画循环（60fps 状态机驱动）
  // --------------------------------------------------------------------------
  function tick(now) {
    if (!st.active || st.paused) { st.rafId = 0; return; }
    const dt = st.lastTime ? Math.min(60, now - st.lastTime) : 16;
    st.lastTime = now;
    const elapsed = now - st.phaseStart;

    // 微颤阻尼回弹
    if (Math.abs(st.twitchY) > 0.05) st.twitchY *= Math.pow(0.84, dt / 16);
    else st.twitchY = 0;

    switch (st.mode) {
      case "away_circling": {
        if (elapsed >= st.phaseDur && (st.gameMode === "daily" || remainingFruits() > 0) && !st.roundEnded) {
          if (st.gameMode === "daily" && !inOpenVisit()) { st.mode = "done"; setTimeout(sync, 50); }
          else enterApproach(now);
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

        // 振翅节奏：舒展从容，后段滑翔略减速
        const frameMs = u > 0.70 ? 225 : 175;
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
        if (u < 0.65) {
          setFrame("land");
          st.alt = (1 - u / 0.65) * 0.22;
          st.rot = lerp(-7, 0, u / 0.65);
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
        if (st.animAcc >= 178) {
          st.animAcc -= 178;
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
        if (st.animAcc >= 195) {
          st.animAcc -= 195;
          st.animIdx = 1 - st.animIdx;
          setFrame(st.animIdx === 0 ? "peck-3" : "peck-2");
          if (st.animIdx === 0) {
            // 每啄一下冒两三粒细碎光点/花叶屑，提示「正在真啄，快动手！」
            const sparkCols = st.gameMode === "daily"
              ? ["#e8f7c8", "#fff6d6", "#ffd9ec"]
              : ["#fff8de", "#eed6ff", "#d4ecff"];
            spawnBurst(st.spot.x, st.spot.y - 0.8, sparkCols, 4);
          }
        }
        if (elapsed >= st.phaseDur && now >= st.swayLockUntil) {
          if (!st.peckBiteDone) {
            st.peckBiteDone = true;
            if (st.gameMode === "moonfruit") eatOneFruit();
            else peckCropHarmlessly();
          }
          enterPeckRecover(now);
        }
        break;
      }

      case "peck_recover": {
        st.alt = 0;
        st.scale = perspectiveAtY(st.y);
        if (elapsed < 190) setFrame("peck-2");
        else if (elapsed < 400) setFrame("peck-1");
        else setFrame("stand");

        if (elapsed >= st.phaseDur) {
          if (st.gameMode === "moonfruit" && remainingFruits() <= 0) {
            enterVictoryLeave(now);
          } else if (st.gameMode === "daily") {
            // 平时捣蛋：啄完一株，大概率溜达去换另一株随机花或菜接着淘气
            if (Math.random() < 0.58) {
              assignDailyTarget();
              const approachFromLeft = st.spot.x > 52 ? true : st.spot.x < 48 ? false : (st.x < st.spot.x);
              st.peckDir = approachFromLeft ? 1 : -1;
              const persp = perspectiveAtY(st.spot.y);
              st.peckPos = {
                x: clamp(st.spot.x - st.peckDir * BEAK_OFFSET_X * persp, 12, 88),
                y: st.spot.y + 0.5,
              };
              st.hasWalkedUp = false;
            } else if (Math.random() < 0.42) {
              const persp = perspectiveAtY(st.spot.y);
              const flipSide = -st.peckDir;
              st.peckDir = flipSide;
              st.peckPos = {
                x: clamp(st.spot.x - flipSide * BEAK_OFFSET_X * persp, 12, 88),
                y: st.spot.y + rnd(-0.6, 1.0),
              };
              st.hasWalkedUp = false;
            }
            enterWatch(now, false);
          } else {
            // 吃完一颗月光果，偶尔换一侧绕两步再伺机吃下一颗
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
          st.x += st.dir * dt * 0.011;
          st.y -= dt * 0.013;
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
          st.y -= dt * 0.009;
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

        const flapMs = st.mode === "victory_leave" ? 165 : 130;
        st.animAcc += dt;
        if (st.animAcc >= flapMs) {
          st.animAcc -= flapMs;
          st.animIdx = (st.animIdx + 1) % FLY_CYCLE.length;
          setFrame(FLY_CYCLE[st.animIdx]);
        }

        if (u >= 1) {
          st.birdEl.style.opacity = "0";
          st.shadowEl.style.opacity = "0";
          if (st.mode === "flee_circle" && ((st.gameMode === "daily" && inOpenVisit()) || (st.gameMode !== "daily" && remainingFruits() > 0)) && !st.roundEnded) {
            // 盘旋 3.8–5.2 秒后卷土重来（平时模式顺便换一株随机花或菜）
            if (st.gameMode === "daily") assignDailyTarget();
            st.mode = "away_circling";
            st.phaseStart = now;
            st.phaseDur = rnd(3800, 5200);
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
        if (st.animAcc >= 165) {
          st.animAcc -= 165;
          st.animIdx = 1 - st.animIdx;
          setFrame(st.animIdx === 0 ? "prep" : "land");
        }
        // 在网口里扑腾晃动
        st.rot = Math.sin(elapsed * 0.026) * 8;
        st.twitchY = Math.sin(elapsed * 0.036) * 3.0;
        break;
      }

      default:
        break;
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
    if (st.rafId || !st.active || st.paused) return;
    st.lastTime = 0;
    st.rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (st.rafId) {
      cancelAnimationFrame(st.rafId);
      st.rafId = 0;
    }
  }

  function setPaused(flag) {
    const next = !!flag;
    if (st.paused === next) return;
    st.paused = next;
    if (next) {
      st.pausedAt = performance.now();
      dropNet(true);
      stopLoop();
    } else {
      if (st.pausedAt) {
        const delta = performance.now() - st.pausedAt;
        st.phaseStart += delta;
        st.pausedAt = 0;
      }
      if (st.active) startLoop();
    }
  }

  function sync() {
    const wantMode = determineDesiredMode();
    if (wantMode && (!st.active || st.gameMode !== wantMode)) {
      if (st.active && st.roundEnded) return;
      ensureDom();
      if (!st.host) return;
      st.gameMode = wantMode;
      st.active = true;
      st.host.classList.add("show");
      startFreshRound();
      startLoop();
      if (wantMode === "moonfruit") syncSeagullBgm(true);
    } else if (!wantMode && st.active) {
      if (st.roundEnded && !st.inKitchen) return;
      if (!st.inKitchen && st.gameMode === "daily" && ["away_circling", "done", "flee_circle", "released_flee", "netted"].indexOf(st.mode) < 0) {
        triggerSpook(performance.now());
        return;
      }
      if (!st.inKitchen && st.gameMode === "daily" && (st.mode === "flee_circle" || st.mode === "released_flee" || st.mode === "netted")) return;
      st.active = false;
      st.hasAppearedOnce = false;
      clearTimeout(st.resetTimer);
      dropNet(true);
      stopLoop();
      if (st.host) st.host.classList.remove("show", "net-ready");
      syncSeagullBgm(false);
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
      else if (st.active && !st.paused) startLoop();
    });
  }

  window.SEAGULL = {
    sync,
    onViewChange,
    setPaused,
    wantsSnailBgm,
    isActive: () => st.active,
    isMoonfruitActive: () => st.active && st.gameMode === "moonfruit",
    isHoldingNet: () => !!(st.net && (st.net.held || st.swinging)),
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
