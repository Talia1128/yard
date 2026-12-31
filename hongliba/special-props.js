/* ==========================================================================
   红篱笆 · T0 特殊道具系统（规则总览 12.18 全量落地）
   - 🐚 补签小贝壳：连三天六格全亮的第四天早上 5:00 涨潮冲上岸（藏在菜地或厨房不发光找茬），
                    不限时直到周日收菜前；口袋最多 2 枚；可补本周漏格（补的那天不算连三天）
   - 🐌 彩虹蜗牛壳：周一～周六每周随机两天 18:00–20:00 出门爬 1 小时（切《Dewdrop Walk》），
                    点中化作彩虹蜗牛壳；错过则躲进背景留极淡珍珠母贝虹彩微闪爬痕，点点点戳出来
   - ⭐ 星星：周一～周六每晚 21:00–23:00 藏在菜地或厨房随机角落一颗，点到入篮，23:00 消失
   - 🌙 月光（12.19 改定）：废除旧“睡着自动发”规则（保留已有库存）；改为前六天 6 格全满时，周日 18:00–24:00 菜园随机长出一株月光果，摘下「一瓶月光」+1，可催熟单株植物
   - 🌈 一抹彩虹（12.29 她定，12.31 写）：只在出彩虹的做菜周（RAINBOW_WEEKS），周一～周六 14:00–16:00 出一道，
                    菜园、厨房、花园三处随机一处（花园那处由 yard/huayuan/critters.js 画，算法一样）；
                    周一二三归她（点一下收进篮子），周四五六归桑尼（她只看，他用 Claude/红篱笆/rainbow.py catch 收）
   - 调试预览：带 ?test_prop=shell | snail | snail_hide | star | catch | wheel 可即时验货
   ========================================================================== */
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const TEST_PROP = (params.get("test_prop") || "").toLowerCase();
  const IS_DEMO = params.get("demo") === "1";

  const SIX = ["xixi.water", "xixi.sun", "xixi.feed", "sonny.loosen", "sonny.cover", "sonny.bug"];
  const SLOT_NAMES = {
    "xixi.water": "浇水", "xixi.sun": "晒太阳", "xixi.feed": "施肥",
    "sonny.loosen": "松土", "sonny.cover": "盖棚", "sonny.bug": "捉虫",
  };
  const WEEK_CH = "日一二三四五六";
  // 出彩虹的做菜周（周一日期）。每个做菜周那道菜的特殊食材只在那一周出来，想再做彩虹便当就把那周加进来
  const RAINBOW_WEEKS = ["2027-01-04"];
  const RAINBOW_SCENES = ["garden", "kitchen", "huayuan"];
  // 12.31 她说要真实：彩虹挂在天上，脚落在海平面上。x 在这段里随机（避开树、牌子），bottom 是脚落的那条海平线，w 是宽（都按底图百分比）
  const RAINBOW_SKY = { garden: { x0: 26, x1: 56, bottom: 15.5, w: 30 }, kitchen: { x0: 38, x1: 60, bottom: 31, w: 34 } };
  const LOCAL_DEMO_KEY = "hongliba_special_props_demo_v1";

  // --- 菜园（852×1846）与厨房总图（852×1846）贴地隐蔽坐标 ---
  const SHELL_SPOTS = {
    garden: [
      { x: 12.0, y: 69.2, rot: -16 },
      { x: 87.2, y: 67.4, rot: 20 },
      { x: 49.8, y: 47.6, rot: -8 },
      { x: 13.5, y: 31.8, rot: 14 },
      { x: 84.8, y: 34.0, rot: -18 },
    ],
    kitchen: [
      { x: 26.8, y: 80.2, rot: -12 },
      { x: 52.0, y: 76.2, rot: 18 },
      { x: 75.5, y: 81.8, rot: -10 },
      { x: 11.4, y: 68.4, rot: 24 },
      { x: 87.0, y: 63.4, rot: -14 },
    ],
  };

  const STAR_SPOTS = {
    garden: [
      { x: 86.2, y: 23.0 },
      { x: 12.0, y: 45.5 },
      { x: 50.2, y: 25.6 },
      { x: 87.8, y: 54.5 },
      { x: 49.8, y: 69.2 },
    ],
    kitchen: [
      { x: 20.6, y: 36.2 },
      { x: 73.4, y: 35.8 },
      { x: 89.2, y: 75.4 },
      { x: 10.6, y: 50.6 },
      { x: 46.5, y: 69.2 },
    ],
  };

  // 周日 18:00–24:00 月光果专属菜园泥土/草边刷新点（只落带土处，绝不浮在木露台或石板上）
  const MOONFRUIT_SPOTS = [
    { x: 12.2, y: 63.5 },
    { x: 87.0, y: 62.5 },
    { x: 50.0, y: 46.8 },
    { x: 13.2, y: 33.5 },
    { x: 85.2, y: 34.5 },
  ];

  const SNAIL_PATHS = {
    garden: [
      [[49.6, 29.0], [50.8, 43.2], [49.2, 57.0], [66.0, 64.2], [84.0, 66.8]],
      [[82.5, 32.2], [64.0, 46.0], [45.8, 48.2], [26.0, 56.2], [13.6, 65.8]],
    ],
    kitchen: [
      [[20.5, 83.4], [38.5, 81.2], [52.5, 75.2], [67.8, 79.6], [86.6, 77.2]],
      [[78.2, 65.4], [60.6, 68.6], [44.2, 74.6], [30.0, 80.2], [18.2, 82.6]],
    ],
  };

  // 确定性哈希（保证同一周同一天的随机蜗牛日/藏匿点在刷新页面后保持一致）
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h;
  }

  function getBJNow() {
    const tParam = params.get("t");
    const dParam = params.get("d"); // 可选 ?d=2026-12-19 调试某天
    const real = new Date(Date.now() + 8 * 3600e3);
    let y = real.getUTCFullYear(), mo = real.getUTCMonth(), da = real.getUTCDate();
    let hh = real.getUTCHours(), mm = real.getUTCMinutes(), ss = real.getUTCSeconds();
    if (dParam && /^\d{4}-\d{2}-\d{2}$/.test(dParam)) {
      const parts = dParam.split("-").map(Number);
      y = parts[0]; mo = parts[1] - 1; da = parts[2];
    }
    if (tParam && /^\d{1,2}:\d{2}$/.test(tParam)) {
      const parts = tParam.split(":").map(Number);
      hh = parts[0]; mm = parts[1]; ss = 0;
    }
    const utcMs = Date.UTC(y, mo, da, hh, mm, ss);
    const dt = new Date(utcMs);
    const dayOfWeek = dt.getUTCDay(); // 0=Sun, 1..6=Mon..Sat
    const mins = hh * 60 + mm + ss / 60;
    const gameDate = new Date(utcMs - 5 * 3600e3).toISOString().slice(0, 10);
    const calDate = dt.toISOString().slice(0, 10);
    // 对应游戏日的星期几（0=周日, 1..6=周一..周六）
    const gdObj = new Date(gameDate + "T00:00:00Z");
    const gameDow = gdObj.getUTCDay();
    const diffToMon = (gameDow + 6) % 7;
    const weekId = new Date(gdObj.getTime() - diffToMon * 864e5).toISOString().slice(0, 10);
    return { dt, utcMs, hh, mm, mins, dayOfWeek, gameDow, gameDate, calDate, weekId };
  }

  function addDays(dateStr, delta) {
    const ms = Date.parse(dateStr + "T00:00:00Z") + delta * 864e5;
    return new Date(ms).toISOString().slice(0, 10);
  }

  function formatMD(dateStr) {
    const d = new Date(dateStr + "T00:00:00Z");
    return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（周${WEEK_CH[d.getUTCDay()]}）`;
  }

  function getStoreData() {
    const K = window.KITCHEN;
    if (K && K.getData) return K.getData();
    const H = window.HONGLIBA;
    return (H && H.store && H.store.data) || null;
  }

  function getDayRecord(dateStr) {
    const H = window.HONGLIBA;
    const data = (H && H.store && H.store.data) || getStoreData() || {};
    const d = { ...((data.days && data.days[dateStr]) || {}) };
    if (H && H.store && H.store.sunAuto && H.store.sunAuto[dateStr]) d["xixi.sun"] = true;
    return d;
  }

  function isDayFull(dateStr) {
    const rec = getDayRecord(dateStr);
    return SIX.every(k => !!rec[k]);
  }

  function isDayShellPatched(dateStr, sp) {
    const rec = getDayRecord(dateStr);
    if (rec._shellPatched) return true;
    if (sp && sp.shell && Array.isArray(sp.shell.usedDays) && sp.shell.usedDays.includes(dateStr)) return true;
    return false;
  }

  function ensureSpecialPropsObj(data, weekId) {
    if (!data.specialProps || typeof data.specialProps !== "object") {
      data.specialProps = {};
    }
    const sp = data.specialProps;
    if (sp.weekId !== weekId) {
      // 跨周刷新每周独立计数（小贝壳口袋与 awardedStreaks 跨周保留）
      const prevAwarded = (sp.shell && Array.isArray(sp.shell.awardedStreaks)) ? sp.shell.awardedStreaks.slice(-12) : [];
      const prevUsed = (sp.shell && Array.isArray(sp.shell.usedDays)) ? sp.shell.usedDays.slice(-12) : [];
      const prevMoon = sp.moonClaimed && typeof sp.moonClaimed === "object" ? sp.moonClaimed : {};
      sp.weekId = weekId;
      sp.butterflies = {};
      sp.snail = { caught: {} };
      sp.stars = {};
      sp.rainbows = {};
      sp.moonFruitPicked = false;
      sp.moonClaimed = prevMoon;
      sp.shell = { awardedStreaks: prevAwarded, usedDays: prevUsed, pending: null };
    }
    if (!sp.butterflies) sp.butterflies = {};
    if (!sp.snail) sp.snail = { caught: {} };
    if (!sp.snail.caught) sp.snail.caught = {};
    if (!sp.stars) sp.stars = {};
    if (!sp.rainbows) sp.rainbows = {};
    if (!sp.moonClaimed) sp.moonClaimed = {};
    if (!sp.shell) sp.shell = { awardedStreaks: [], usedDays: [], pending: null };
    if (!Array.isArray(sp.shell.awardedStreaks)) sp.shell.awardedStreaks = [];
    if (!Array.isArray(sp.shell.usedDays)) sp.shell.usedDays = [];
    return sp;
  }

  async function saveSpecialMutation(mutator, commitMsg) {
    if (params.get("t") || params.get("d")) return;
    const K = window.KITCHEN;
    if (K && K.saveData) {
      await K.saveData(data => {
        if (!data.basket || typeof data.basket !== "object") data.basket = {};
        const now = getBJNow();
        const sp = ensureSpecialPropsObj(data, now.weekId);
        mutator(data, sp, now);
      }, commitMsg);
    } else if (window.HONGLIBA && window.HONGLIBA.commit && window.HONGLIBA.getKey && window.HONGLIBA.getKey()) {
      await window.HONGLIBA.commit(data => {
        if (!data.basket || typeof data.basket !== "object") data.basket = {};
        const now = getBJNow();
        const sp = ensureSpecialPropsObj(data, now.weekId);
        mutator(data, sp, now);
      }, commitMsg);
    }
    if (window.HONGLIBA && window.HONGLIBA.repaint) window.HONGLIBA.repaint();
    if (window.KITCHEN && window.KITCHEN.syncUI) window.KITCHEN.syncUI();
  }

  // 12.19 桑尼改（她定的）：蜗牛哪儿都能爬——地面、树、篱笆、作物、远处沙滩都行，只要不是天空和海；
  // 爬痕很短，大约“Claude”这个词那么长，要定睛找。位置按每只蜗牛的编号随机定，刷新不变。
  // 判断能不能爬：读这一页的白天底图，偏蓝的像素（天空、海）不爬；顶上牌子和底下工具栏那一带也不爬。
  const SNAIL_BG = { garden: "img/day-1220v2.jpg", kitchen: "img/kitchen/bg-overview.png?v=1218" };
  const SNAIL_ZONE = {                        // 百分比：只在这个框里挑，避开顶上牌子和底下工具栏
    garden:  { x0: 4, x1: 96, y0: 14, y1: 85 },
    kitchen: { x0: 4, x1: 96, y0: 12, y1: 84 },
  };
  const SNAIL_AVOID = {                       // 百分比框：小鸡和机器人站的地方不爬
    garden: [{ x0: 0, x1: 58, y0: 68, y1: 82 }],
    kitchen: [],
  };
  const snailPix = {};                        // scene -> { w, h, data } | "loading" | "fail"
  const snailPathCache = {};
  function loadSnailPix(scene) {
    if (snailPix[scene]) return;
    snailPix[scene] = "loading";
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = im.naturalWidth; c.height = im.naturalHeight;
        const g = c.getContext("2d");
        g.drawImage(im, 0, 0);
        snailPix[scene] = { w: c.width, h: c.height, data: g.getImageData(0, 0, c.width, c.height).data };
      } catch (e) { snailPix[scene] = "fail"; }
      state.lastSig = "";
      refreshAllProps();
    };
    im.onerror = () => { snailPix[scene] = "fail"; state.lastSig = ""; refreshAllProps(); };
    im.src = SNAIL_BG[scene];
  }
  function crawlable(scene, xp, yp) {
    const z = SNAIL_ZONE[scene];
    if (xp < z.x0 || xp > z.x1 || yp < z.y0 || yp > z.y1) return false;
    if (SNAIL_AVOID[scene].some(a => xp >= a.x0 && xp <= a.x1 && yp >= a.y0 && yp <= a.y1)) return false;
    const P = snailPix[scene];
    const px = Math.floor(xp / 100 * P.w), py = Math.floor(yp / 100 * P.h);
    const o = (py * P.w + px) * 4, r = P.data[o], g = P.data[o + 1], b = P.data[o + 2];
    if (b > r + 18 && b >= g - 6) return false;           // 偏蓝：天空、海
    if (r > 225 && g > 225 && b > 225) return false;       // 白云
    return true;
  }
  function snailPathFor(slot) {
    if (snailPathCache[slot.id]) return snailPathCache[slot.id];
    const scene = slot.scene;
    if (!snailPix[scene]) loadSnailPix(scene);
    const P = snailPix[scene];
    if (P === "loading") return null;
    if (P === "fail") return SNAIL_PATHS[scene][slot.pathIdx] || SNAIL_PATHS[scene][0];
    const R = n => (hashStr(`snail-spot:${slot.id}:${n}`) % 100000) / 100000;
    const aspect = P.h / P.w;                              // 纵向 1% 比横向 1% 长这么多倍
    const LEN = 12;                                        // 爬痕总长 ≈ 屏宽 12%，大约“Claude”一个词
    for (let n = 0; n < 600; n++) {
      const sx = R(n * 7 + 1) * 100, sy = R(n * 7 + 2) * 100;
      const th = R(n * 7 + 3) * Math.PI * 2;
      const bend = (R(n * 7 + 4) - 0.5) * 0.9;             // 轻轻弯一下
      const pts = [];
      let ok = true;
      for (let k = 0; k <= 4; k++) {
        const t = k / 4, a = th + bend * (t - 0.5);
        const dx = Math.cos(a) * LEN * t, dy = Math.sin(a) * LEN * t / aspect;
        const x = sx + dx, y = sy + dy;
        if (!crawlable(scene, x, y)) { ok = false; break; }
        pts.push([x, y]);
      }
      if (ok) { snailPathCache[slot.id] = pts; return pts; }
    }
    return SNAIL_PATHS[scene][slot.pathIdx] || SNAIL_PATHS[scene][0];
  }

  // 12.19 桑尼加：星星、小贝壳也满屏随机藏（不藏在天空和海里），同一个编号刷新不变
  const spotCache = {};
  function seededSpot(scene, key, fallback) {
    const ck = scene + "|" + key;
    if (spotCache[ck]) return spotCache[ck];
    if (!snailPix[scene]) loadSnailPix(scene);
    const P = snailPix[scene];
    if (P === "loading") return null;
    if (P === "fail") return fallback;
    const R = n => (hashStr(`spot:${key}:${n}`) % 100000) / 100000;
    for (let n = 0; n < 600; n++) {
      const x = R(n * 3 + 1) * 100, y = R(n * 3 + 2) * 100;
      if (crawlable(scene, x, y)) { spotCache[ck] = { x, y }; return spotCache[ck]; }
    }
    return fallback;
  }
  // 给蝴蝶用：现在这一页上随便挑一个能落脚的地方（不是天空和海）
  function randomPerch(scene) {
    if (!snailPix[scene]) loadSnailPix(scene);
    const P = snailPix[scene];
    if (!P || typeof P === "string") return null;
    for (let n = 0; n < 200; n++) {
      const x = 6 + Math.random() * 88, y = 12 + Math.random() * 74;
      if (crawlable(scene, x, y)) return { x, y };
    }
    return null;
  }

  // --- 每周随机选 2 天 18:00–20:00 蜗牛出巡日程（确定性、每回一致） ---
  function getWeeklySnailSchedule(weekId) {
    // 汐汐的规矩：周一到周六真随机两天，十五种搭配都可能，挨着也行（12.22 从“前半周一只后半周一只”改回来）
    const pairs = [];
    for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) pairs.push([a, b]);
    let pick = pairs[(hashStr("snail-pair:" + weekId) >>> 7) % pairs.length];
    // 改的这一周周一已经捉过一只，第二只在周三到周六里随机
    if (weekId === "2026-12-21") pick = [0, 2 + (hashStr("snail-rest:" + weekId) >>> 7) % 4];
    const slots = pick.map((offset, idx) => {
      const dateStr = addDays(weekId, offset);
      const hs = hashStr(`snail-slot:${weekId}:${idx}`);
      // 18:00–19:00 之间整 5 分钟出发，持续 60 分钟（最晚 20:00 收）
      const startMin = 18 * 60 + ((hs % 13) * 5); // 1080 .. 1140
      const endMin = startMin + 60;
      // 12.26 她要的：花园（主页拱窗走进去那张）也算一处。12.28 那周起三处随机，花园那只由 yard/huayuan/critters.js 画，
      // 这边不画它，只照常放蜗牛那首歌（像是在说：蜗牛出门了，去找找）
      const scene = weekId >= "2026-12-28" ? ["garden", "kitchen", "huayuan"][(hs >>> 6) % 3] : (((hs >>> 6) % 2 === 0) ? "garden" : "kitchen");
      const pathIdx = (hs >>> 8) % (SNAIL_PATHS[scene] || SNAIL_PATHS.garden).length;
      return { id: `${dateStr}#${idx}`, dateStr, startMin, endMin, scene, pathIdx };
    });
    return slots;
  }

  // 计算当前蜗牛状态：null | { mode: "crawl" | "hide", slot, progress }
  function computeActiveSnail(sp, now) {
    if (TEST_PROP === "snail" || TEST_PROP === "snail_hide") {
      const scene = currentActiveScene();
      const slot = {
        id: `test-${now.gameDate}`,
        dateStr: now.gameDate,
        startMin: 18 * 60,
        endMin: 19 * 60,
        scene,
        pathIdx: 0,
      };
      if (state.testCaught.snail) return null;
      return {
        mode: TEST_PROP === "snail" ? "crawl" : "hide",
        slot,
        progress: TEST_PROP === "snail" ? 0.42 : 1,
        isTest: true,
      };
    }

    const caughtMap = (sp && sp.snail && sp.snail.caught) || {};
    if (Object.keys(caughtMap).length >= 2) return null;

    const schedule = getWeeklySnailSchedule(now.weekId);

    // 1) 优先检查此刻是否正好在某个未抓蜗牛的「出巡 1 小时」内
    for (const slot of schedule) {
      if (caughtMap[slot.dateStr]) continue;
      if (now.calDate === slot.dateStr && now.mins >= slot.startMin && now.mins < slot.endMin) {
        const progress = Math.min(0.96, Math.max(0.04, (now.mins - slot.startMin) / 60));
        return { mode: "crawl", slot, progress, isTest: false };
      }
    }

    // 2) 检查是否有已过出巡时间但还没抓的蜗牛 → 躲在背景里直到本周日结束前
    for (const slot of schedule) {
      if (caughtMap[slot.dateStr]) continue;
      const passedToday = (now.calDate === slot.dateStr && now.mins >= slot.endMin);
      const passedEarlier = (now.calDate > slot.dateStr);
      if (passedToday || passedEarlier) {
        return { mode: "hide", slot, progress: 1, isTest: false };
      }
    }
    return null;
  }

  // 计算当前冲上岸未捡的补签小贝壳（连三天六格全亮，第四天早上 5:00 起出现，直到周日收菜前）
  function computePendingShell(data, sp, now) {
    if (TEST_PROP === "shell") {
      if (state.testCaught.shell) return null;
      const scene = currentActiveScene();
      return { forStreakEnd: "test", scene, spotIdx: 1, isTest: true };
    }
    if (!data) return null;
    const basketQty = (data.basket && data.basket["小贝壳"]) || 0;
    if (basketQty >= 2) return null;
    if (data.harvestedWeek === now.weekId) return null; // 周日已收菜后不再出本周贝壳

    // 已有冲上岸尚未捡起的贝壳直接返回
    if (sp && sp.shell && sp.shell.pending) {
      return sp.shell.pending;
    }

    // 扫描连续三天真实六格全亮（排除用贝壳补签的日子）
    const startDate = data.start || now.weekId;
    const awarded = new Set((sp && sp.shell && sp.shell.awardedStreaks) || []);
    let streak = 0;
    let cur = startDate;
    let guard = 0;
    while (cur < now.gameDate && guard < 90) {
      guard++;
      const dow = new Date(cur + "T00:00:00Z").getUTCDay();
      if (dow === 0) {
        // 周日歇着，不中断也不累加
        cur = addDays(cur, 1);
        continue;
      }
      if (isDayFull(cur) && !isDayShellPatched(cur, sp)) {
        streak++;
        if (streak === 3) {
          if (!awarded.has(cur) && cur >= addDays(now.weekId, -2)) {
            const h = hashStr("shell:" + cur);
            const scene = (h % 2 === 0) ? "garden" : "kitchen";
            const spotIdx = (h >>> 3) % SHELL_SPOTS[scene].length;
            return { forStreakEnd: cur, scene, spotIdx, isTest: false };
          }
          streak = 0; // 每满 3 天重计下一轮
        }
      } else {
        streak = 0;
      }
      cur = addDays(cur, 1);
    }
    return null;
  }

  // 计算今晚 21:00–23:00 小星星（周一～周六，过 23 点消失）
  function computeActiveStar(sp, now) {
    if (TEST_PROP === "star") {
      if (state.testCaught.star) return null;
      const scene = currentActiveScene();
      return { dateStr: now.gameDate, scene, spotIdx: 2, isTest: true };
    }
    if (now.dayOfWeek === 0) return null; // 周日不掉
    if (now.hh < 21 || now.hh >= 23) return null;
    if (sp && sp.stars && sp.stars[now.calDate]) return null;
    const h = hashStr("star:" + now.calDate);
    const scene = (h % 2 === 0) ? "garden" : "kitchen";
    const spotIdx = (h >>> 3) % STAR_SPOTS[scene].length;
    return { dateStr: now.calDate, scene, spotIdx, isTest: false };
  }

  // 12.20 改定：前六天（周一～周六）6 格全满时，周日 18:00–22:00 菜园土坑冒出 3 颗月光果＋海鸥偷啄（由 seagull.js 接管渲染与扣网）
  // 今天下午那道彩虹（14:00–16:00，按日历日，周日不出）
  function computeActiveRainbow(sp, now) {
    if (TEST_PROP === "rainbow" || TEST_PROP === "rainbow_sonny") {
      if (state.testCaught.rainbow) return null;
      return { dateStr: now.calDate, scene: currentActiveScene(), owner: TEST_PROP === "rainbow" ? "xixi" : "sonny", isTest: true };
    }
    const calMon = new Date(new Date(now.calDate + "T00:00:00Z").getTime() - ((now.dayOfWeek + 6) % 7) * 864e5).toISOString().slice(0, 10);
    if (!RAINBOW_WEEKS.includes(calMon)) return null;
    if (now.dayOfWeek === 0) return null;
    if (now.hh < 14 || now.hh >= 16) return null;
    if (sp && sp.rainbows && sp.rainbows[now.calDate]) return null;
    const scene = RAINBOW_SCENES[hashStr("rainbow:" + now.calDate) % 3];
    return { dateStr: now.calDate, scene, owner: now.dayOfWeek <= 3 ? "xixi" : "sonny", isTest: false };
  }

  function syncPendingMoonlight() {
    // no-op: old auto-grant disabled
  }

  function computeActiveMoonFruit(sp, now) {
    if (TEST_PROP === "moonfruit" || TEST_PROP === "seagull") {
      return { weekId: now.weekId, spotIdx: 2, isTest: true };
    }
    if (now.dayOfWeek !== 0) return null;          // 仅周日
    if (now.hh < 18 || now.hh >= 22) return null;  // 18:00–22:00
    if (sp && sp.moonFruitPicked) return null;     // 本周已结束（抓到海鸥或三颗被吃光）
    // 核验前六天（周一～周六）每天 6 格全部满格
    for (let off = 0; off <= 5; off++) {
      if (!isDayFull(addDays(now.weekId, off))) return null;
    }
    const h = hashStr("moonfruit:" + now.weekId);
    const spotIdx = h % 8;
    return { weekId: now.weekId, spotIdx, isTest: false };
  }

  // --- Catmull-Rom 采样路径（供蜗牛爬行与极淡珍珠母贝爬痕 Canvas 使用） ---
  function sampleSpline(pts, steps) {
    const out = [];
    const n = pts.length - 1;
    for (let i = 0; i <= steps; i++) {
      const u = (i / steps) * n;
      const idx = Math.min(n - 1, Math.floor(u));
      const t = u - idx;
      const p0 = pts[Math.max(0, idx - 1)];
      const p1 = pts[idx];
      const p2 = pts[Math.min(n, idx + 1)];
      const p3 = pts[Math.min(n, idx + 2)];
      const t2 = t * t, t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push({ x, y, frac: i / steps });
    }
    return out;
  }

  function currentActiveScene() {
    const kv = document.getElementById("kitchen-view");
    return (kv && kv.classList.contains("open")) ? "kitchen" : "garden";
  }

  function spawnBurst(layer, xPct, yPct, colors) {
    const cols = colors || ["#fff6d2", "#f6d8f2", "#cfeef8", "#ffe4a8"];
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement("div");
      dot.className = "sp-burst-dot";
      const ang = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.35;
      const dist = 22 + Math.random() * 28;
      dot.style.left = xPct + "%";
      dot.style.top = yPct + "%";
      dot.style.background = cols[i % cols.length];
      dot.style.boxShadow = `0 0 8px ${cols[i % cols.length]}`;
      dot.style.setProperty("--bx", (Math.cos(ang) * dist).toFixed(1) + "px");
      dot.style.setProperty("--by", (Math.sin(ang) * dist - 8).toFixed(1) + "px");
      layer.appendChild(dot);
      setTimeout(() => dot.remove(), 900);
    }
  }

  // --- 运行状态 ---
  const state = {
    layers: {},
    canvases: {},
    activeSnail: null,
    activeShell: null,
    activeStar: null,
    activeMoonFruit: null,
    snailPokeCount: 0,
    snailRaf: 0,
    snailSparkles: [],
    lastSig: "",
    testCaught: { shell: false, snail: false, star: false, moonfruit: false, rainbow: false },
  };

  function ensureLayer(scene) {
    if (state.layers[scene]) return state.layers[scene];
    const host = document.getElementById(scene === "kitchen" ? "kitchen-stage" : "stage");
    if (!host) return null;
    const layer = document.createElement("div");
    layer.className = "sp-prop-layer";
    layer.dataset.scene = scene;
    const cv = document.createElement("canvas");
    cv.className = "sp-trail-canvas";
    layer.appendChild(cv);
    host.appendChild(layer);
    state.layers[scene] = layer;
    state.canvases[scene] = cv;
    return layer;
  }

  // 渲染极淡珍珠母贝虹彩水痕＋呼吸微闪星点（借鉴花环雪花清透闪闪质感）
  const MOTHER_OF_PEARL = [
    [244, 212, 242], // 珠光粉紫
    [206, 236, 248], // 雾冰蓝
    [248, 236, 204], // 浅香槟金
    [210, 242, 232], // 淡薄荷青
  ];

  function buildTrailSparkles(samples, seedKey) {
    const list = [];
    const total = Math.min(9, Math.max(5, Math.floor(samples.length * 0.12)));   // 12.19 短痕只留几粒微光
    for (let i = 0; i < total; i++) {
      const h = hashStr(`${seedKey}:sp:${i}`);
      const idx = Math.floor(((h % 1000) / 1000) * (samples.length - 1));
      const pt = samples[idx];
      const offX = (((h >>> 8) % 200) / 100 - 1) * 1.1;
      const offY = (((h >>> 16) % 200) / 100 - 1) * 0.7;
      list.push({
        x: pt.x + offX,
        y: pt.y + offY,
        r: 0.75 + ((h >>> 20) % 10) * 0.10,
        phase: ((h >>> 4) % 628) / 100,
        speed: 0.0016 + ((h >>> 12) % 10) * 0.00018,
        col: MOTHER_OF_PEARL[i % MOTHER_OF_PEARL.length],
      });
    }
    return list;
  }

  function stopSnailCanvasLoop() {
    if (state.snailRaf) {
      cancelAnimationFrame(state.snailRaf);
      state.snailRaf = 0;
    }
  }

  function startSnailTrailRender(scene, samples, isHideMode, seedKey) {
    stopSnailCanvasLoop();
    const cv = state.canvases[scene];
    if (!cv || !samples.length) return;
    state.snailSparkles = buildTrailSparkles(samples, seedKey);

    function frame(now) {
      if (!state.activeSnail || state.activeSnail.slot.scene !== scene) {
        const ctx0 = cv.getContext("2d");
        if (ctx0) ctx0.clearRect(0, 0, cv.width, cv.height);
        state.snailRaf = 0;
        return;
      }
      const rect = cv.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const tw = Math.round(rect.width * dpr);
        const th = Math.round(rect.height * dpr);
        if (cv.width !== tw || cv.height !== th) {
          cv.width = tw;
          cv.height = th;
        }
        const ctx = cv.getContext("2d");
        ctx.clearRect(0, 0, tw, th);
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const isNight = document.body.classList.contains("night");
        // 躲藏态压到极淡（几乎融进石板泥土），需要定睛寻找；出巡态稍微清晰一点
        // 12.19 她要不明显的痕：整体再压淡、压细
        const baseAlpha = isHideMode ? (isNight ? 0.09 : 0.07) : (isNight ? 0.14 : 0.11);
        const outerW = Math.max(3.0, tw * 0.011);
        const innerW = Math.max(1.4, tw * 0.005);

        // 1) 极淡扁平珠光水渍晕边
        for (let i = 0; i < samples.length - 1; i++) {
          const p0 = samples[i], p1 = samples[i + 1];
          const cIdx = Math.floor(p0.frac * MOTHER_OF_PEARL.length * 2) % MOTHER_OF_PEARL.length;
          const [r, g, b] = MOTHER_OF_PEARL[cIdx];
          const fade = Math.sin(Math.min(1, p0.frac * 1.15) * Math.PI * 0.85);
          const a = baseAlpha * (0.45 + 0.55 * fade);

          ctx.strokeStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          ctx.lineWidth = outerW;
          ctx.beginPath();
          ctx.moveTo((p0.x / 100) * tw, (p0.y / 100) * th);
          ctx.lineTo((p1.x / 100) * tw, (p1.y / 100) * th);
          ctx.stroke();

          // 2) 中央极细清水反光丝（零立体感，纯扁平湿润微光）
          const shimmer = 0.65 + 0.35 * Math.sin(now * 0.0022 - p0.frac * 8.0);
          ctx.strokeStyle = `rgba(255,253,246,${(a * 0.62 * shimmer).toFixed(3)})`;
          ctx.lineWidth = innerW;
          ctx.beginPath();
          ctx.moveTo((p0.x / 100) * tw, (p0.y / 100) * th);
          ctx.lineTo((p1.x / 100) * tw, (p1.y / 100) * th);
          ctx.stroke();
        }

        // 3) 若隐若现的极细珍珠虹彩闪粉星点
        for (let i = 0; i < state.snailSparkles.length; i++) {
          const sp = state.snailSparkles[i];
          const pulse = Math.pow(Math.max(0, Math.sin(now * sp.speed + sp.phase)), 3.2);
          if (pulse < 0.06) continue;
          const sx = (sp.x / 100) * tw;
          const sy = (sp.y / 100) * th;
          const rad = sp.r * dpr * (0.75 + 0.55 * pulse);
          const [r, g, b] = sp.col;
          const sa = (isHideMode ? 0.52 : 0.72) * pulse;

          ctx.fillStyle = `rgba(${r},${g},${b},${sa.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 1.45, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(255,254,244,${(sa * 0.95).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, rad * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      state.snailRaf = requestAnimationFrame(frame);
    }
    state.snailRaf = requestAnimationFrame(frame);
  }

  function clearSceneProps(scene) {
    const layer = state.layers[scene];
    if (!layer) return;
    layer.querySelectorAll(".sp-shell-btn, .sp-snail-btn, .sp-star-btn, .sp-moonfruit-btn").forEach(el => el.remove());
    const cv = state.canvases[scene];
    if (cv) {
      const ctx = cv.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, cv.width, cv.height);
    }
  }

  function syncSnailMusic(activeSnail) {
    const K = window.KITCHEN;
    if (!K || !K.bgm || !K.bgm.setTrack || !K.bgm.getTrack) return;
    const cur = K.bgm.getTrack();
    if (cur === "flower") return; // 花田扑扑进行中不打断花田主题曲
    const seagullOn = !!(window.SEAGULL && (
      window.SEAGULL.wantsSnailBgm ? window.SEAGULL.wantsSnailBgm()
        : (window.SEAGULL.isActive && window.SEAGULL.isActive())
    ));
    if ((activeSnail && activeSnail.mode === "crawl") || seagullOn) {
      if (cur !== "snail") K.bgm.setTrack("snail", { restart: true });
    } else if (cur === "snail") {
      K.bgm.setTrack("seaside");
    }
  }

  function refreshAllProps() {
    const data = getStoreData();
    const now = getBJNow();
    const sp = data ? ensureSpecialPropsObj(data, now.weekId) : null;

    syncPendingMoonlight();

    const pendingShell = computePendingShell(data, sp, now);
    const activeSnail = computeActiveSnail(sp, now);
    const activeStar = computeActiveStar(sp, now);
    const activeMoonFruit = computeActiveMoonFruit(sp, now);
    const activeRainbowAll = computeActiveRainbow(sp, now);
    const activeRainbow = activeRainbowAll && activeRainbowAll.scene !== "huayuan" ? activeRainbowAll : null;   // 花园那处归花园页画

    state.activeShell = pendingShell;
    state.activeSnail = activeSnail;
    state.activeStar = activeStar;
    state.activeMoonFruit = activeMoonFruit;

    // 同步蜗牛出巡曲《Dewdrop Walk》
    syncSnailMusic(activeSnail);

    const view = (window.KITCHEN && window.KITCHEN.getViewState)
      ? window.KITCHEN.getViewState()
      : { inKitchen: false, scene: "overview", isCooking: false };
    const kitchenOverviewOk = !!(view.inKitchen && view.scene === "overview" && !view.isCooking);

    const sig = JSON.stringify({
      shell: pendingShell,
      snail: activeSnail ? { mode: activeSnail.mode, id: activeSnail.slot.id, scene: activeSnail.slot.scene, p: Math.round(activeSnail.progress * 20) } : null,
      star: activeStar,
      moonfruit: activeMoonFruit,
      rainbow: activeRainbow,
      ko: kitchenOverviewOk,
    });
    if (sig === state.lastSig) return;
    state.lastSig = sig;

    stopSnailCanvasLoop();
    ["garden", "kitchen"].forEach(sc => {
      ensureLayer(sc);
      clearSceneProps(sc);
    });

    // 若厨房处于近景/做菜状态，厨房总图上的找茬道具全部隐藏
    if (state.layers.kitchen) {
      state.layers.kitchen.style.display = kitchenOverviewOk ? "block" : "none";
    }

    // 1) 渲染补签小贝壳（不发光、找茬）
    if (pendingShell) {
      const layer = ensureLayer(pendingShell.scene);
      const spot = seededSpot(pendingShell.scene, "shell:" + pendingShell.forStreakEnd, SHELL_SPOTS[pendingShell.scene][pendingShell.spotIdx] || SHELL_SPOTS[pendingShell.scene][0]);
      if (layer && spot) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sp-shell-btn";
        btn.setAttribute("aria-label", "补签小贝壳");
        btn.style.left = spot.x + "%";
        btn.style.top = spot.y + "%";
        btn.style.setProperty("--rot", spot.rot + "deg");
        btn.innerHTML = `<img src="img/props/shell.webp" alt="补签小贝壳" draggable="false">`;
        btn.onclick = async e => {
          e.stopPropagation();
          if (btn.classList.contains("collected")) return;
          btn.classList.add("collected");
          if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          spawnBurst(layer, spot.x, spot.y, ["#ffe7d4", "#f8d8ee", "#d8f2f8", "#fff9e4"]);
          if (pendingShell.isTest) {
            state.testCaught.shell = true;
            setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
            return;
          }
          await saveSpecialMutation((d, s) => {
            const curQty = d.basket["小贝壳"] || 0;
            d.basket["小贝壳"] = Math.min(2, curQty + 1);
            if (pendingShell.forStreakEnd && !s.shell.awardedStreaks.includes(pendingShell.forStreakEnd)) {
              s.shell.awardedStreaks.push(pendingShell.forStreakEnd);
            }
            s.shell.pending = null;
          }, "红篱笆：捡到涨潮冲上岸的补签小贝壳");
          setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
        };
        layer.appendChild(btn);
      }
    }

    // 2) 渲染彩虹蜗牛（出巡态慢爬 / 躲藏态极淡珠光爬痕＋伪装点点点）
    if (activeSnail && activeSnail.slot.scene !== "huayuan") {
      const { mode, slot, progress, isTest } = activeSnail;
      const layer = ensureLayer(slot.scene);
      const rawPts = snailPathFor(slot);   // 测试模式也走随机位置，方便预览
      if (layer && rawPts) {
        const fullSamples = sampleSpline(rawPts, 72);
        const visibleCount = mode === "crawl"
          ? Math.max(4, Math.floor(fullSamples.length * progress))
          : fullSamples.length;
        const trailSamples = fullSamples.slice(0, visibleCount);
        const headPt = trailSamples[trailSamples.length - 1];
        const prevPt = trailSamples[Math.max(0, trailSamples.length - 3)];
        const facingLeft = headPt.x < prevPt.x;

        startSnailTrailRender(slot.scene, trailSamples, mode === "hide", slot.id);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sp-snail-btn " + (mode === "crawl" ? "crawling" : "hidden-camo") + (facingLeft ? " flip-x" : "");
        btn.setAttribute("aria-label", mode === "crawl" ? "彩虹蜗牛" : "躲起来的彩虹蜗牛");
        btn.style.left = headPt.x + "%";
        btn.style.top = headPt.y + "%";
        btn.innerHTML = `<img src="img/props/snail.webp" alt="彩虹蜗牛" draggable="false">`;
        state.snailPokeCount = 0;

        btn.onclick = async e => {
          e.stopPropagation();
          if (btn.classList.contains("revealed")) return;
          if (mode === "hide" && state.snailPokeCount === 0) {
            state.snailPokeCount = 1;
            btn.classList.add("peek");
            if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
            spawnBurst(layer, headPt.x, headPt.y, ["#f4d4f2", "#cef0fa", "#fff4cc"]);
            return;
          }
          btn.classList.remove("hidden-camo", "peek", "crawling");
          btn.classList.add("revealed");
          if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          spawnBurst(layer, headPt.x, headPt.y, ["#f6d4f4", "#c8ecfa", "#fff2be", "#cbf4e4"]);

          if (isTest) {
            state.testCaught.snail = true;
            syncSnailMusic(null);
            setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
            return;
          }

          await saveSpecialMutation((d, s) => {
            s.snail.caught[slot.dateStr] = new Date().toISOString().slice(0, 16);
            d.basket["彩虹蜗牛壳"] = (d.basket["彩虹蜗牛壳"] || 0) + 1;
          }, `红篱笆：抓到彩虹蜗牛，化作彩虹蜗牛壳 (${slot.dateStr})`);
          syncSnailMusic(null);
          setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
        };
        layer.appendChild(btn);
      }
    }

    // 3) 渲染夜晚小星星（21:00–23:00）
    if (activeStar) {
      const layer = ensureLayer(activeStar.scene);
      const spot = seededSpot(activeStar.scene, "star:" + activeStar.dateStr, STAR_SPOTS[activeStar.scene][activeStar.spotIdx] || STAR_SPOTS[activeStar.scene][0]);
      if (layer && spot) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sp-star-btn";
        btn.setAttribute("aria-label", "小星星");
        btn.style.left = spot.x + "%";
        btn.style.top = spot.y + "%";
        btn.innerHTML = `<img src="img/kitchen/cook/sp-star.webp" alt="小星星" draggable="false">`;
        btn.onclick = async e => {
          e.stopPropagation();
          if (btn.classList.contains("collected")) return;
          btn.classList.add("collected");
          if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          spawnBurst(layer, spot.x, spot.y, ["#fff8cc", "#ffe28a", "#ffffff"]);
          if (activeStar.isTest) {
            state.testCaught.star = true;
            setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
            return;
          }
          await saveSpecialMutation((d, s) => {
            s.stars[activeStar.dateStr] = true;
            d.basket["星星"] = (d.basket["星星"] || 0) + 1;
            // 12.29 定：周四五六晚上那颗归机机（她找，算他的）
            const dw = new Date(activeStar.dateStr + "T00:00:00Z").getUTCDay();
            if (dw >= 4 && dw <= 6) { d.sonnyShare = d.sonnyShare || {}; d.sonnyShare["星星"] = (d.sonnyShare["星星"] || 0) + 1; }
          }, `红篱笆：摘到今晚的小星星 (${activeStar.dateStr})`);
          setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
        };
        layer.appendChild(btn);
      }
    }

    // 3.5) 下午那道彩虹（14:00–16:00）：她的三天点一下收进篮子；我的三天她只看，点它只闪一下
    if (activeRainbow) {
      const layer = ensureLayer(activeRainbow.scene);
      const sky = RAINBOW_SKY[activeRainbow.scene];
      const spot = { x: sky.x0 + (hashStr("rbx:" + activeRainbow.dateStr) % 1000) / 1000 * (sky.x1 - sky.x0), y: sky.bottom };
      if (layer && spot) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sp-rainbow-btn" + (activeRainbow.owner === "sonny" ? " sonny" : "");
        btn.setAttribute("aria-label", "一抹彩虹");
        btn.style.left = spot.x + "%";
        btn.style.top = spot.y + "%";
        btn.style.width = sky.w + "%";
        btn.innerHTML = `<img src="img/kitchen/sp-rainbow-sky.webp" alt="一抹彩虹" draggable="false">`;
        btn.onclick = async e => {
          e.stopPropagation();
          if (btn.classList.contains("collected")) return;
          if (activeRainbow.owner === "sonny") {
            btn.classList.remove("peek"); void btn.offsetWidth; btn.classList.add("peek");
            return;
          }
          btn.classList.add("collected");
          if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
          spawnBurst(layer, spot.x, spot.y - 4, ["#ffd6dc", "#ffe9b0", "#d6f2d4", "#cfe6fb", "#e3d6f7"]);
          if (activeRainbow.isTest) {
            state.testCaught.rainbow = true;
            setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
            return;
          }
          await saveSpecialMutation((d, s) => {
            s.rainbows[activeRainbow.dateStr] = "汐汐";
            d.basket["彩虹"] = (d.basket["彩虹"] || 0) + 1;
          }, `红篱笆：收到今天下午那抹彩虹 (${activeRainbow.dateStr})`);
          setTimeout(() => { state.lastSig = ""; refreshAllProps(); }, 2350);
        };
        layer.appendChild(btn);
      }
    }

    // 4) 周日 18:00–22:00 月光果（3 颗）＋海鸥偷啄交由 seagull.js 渲染与结算
    if (window.SEAGULL && window.SEAGULL.sync) window.SEAGULL.sync();
  }

  // ==========================================================================
  // 补签小贝壳弹窗（在菜单「特殊」点「小贝壳」弹出，列出本周周一～周六未满格日期）
  // ==========================================================================
  function ensureShellModal() {
    let mask = document.getElementById("sp-shell-modal");
    if (mask) return mask;
    mask = document.createElement("div");
    mask.id = "sp-shell-modal";
    mask.innerHTML = `<div class="sp-shell-card" id="sp-shell-card"></div>`;
    document.body.appendChild(mask);
    mask.addEventListener("click", e => {
      if (e.target === mask) closeShellModal();
    });
    return mask;
  }

  function closeShellModal() {
    const mask = document.getElementById("sp-shell-modal");
    if (mask) mask.classList.remove("show");
  }

  function openShellModal() {
    const mask = ensureShellModal();
    const card = mask.querySelector("#sp-shell-card");
    const data = getStoreData() || {};
    const now = getBJNow();
    const qty = (data.basket && data.basket["小贝壳"]) || 0;
    const isAfterHarvest = data.harvestedWeek === now.weekId;

    const incompleteDays = [];
    if (!isAfterHarvest) {
      for (let off = 0; off <= 5; off++) {
        const dStr = addDays(now.weekId, off);
        if (dStr > now.gameDate) break;
        const rec = getDayRecord(dStr);
        const missing = SIX.filter(k => !rec[k]).map(k => SLOT_NAMES[k]);
        if (missing.length > 0) {
          incompleteDays.push({ dateStr: dStr, missing });
        }
      }
    }

    let bodyHtml = "";
    if (qty > 0 && !isAfterHarvest && incompleteDays.length > 0) {
      bodyHtml = `<div class="sp-shell-days">${incompleteDays.map(item => `
        <button type="button" class="sp-shell-day-btn" data-patch-day="${item.dateStr}">
          <span>${formatMD(item.dateStr)}</span>
          <span class="sp-shell-day-miss">${item.missing.join(" · ")}</span>
        </button>
      `).join("")}</div>`;
    }

    card.innerHTML = `
      <div class="sp-shell-head">
        <img src="img/props/shell.webp" alt="">
        <div class="sp-shell-title">补签小贝壳 ×${qty}</div>
      </div>
      ${bodyHtml}
      <button type="button" class="sp-shell-close" id="sp-shell-close-btn">× 关闭</button>
    `;

    card.querySelector("#sp-shell-close-btn").onclick = () => {
      if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
      closeShellModal();
    };

    card.querySelectorAll("[data-patch-day]").forEach(btn => {
      btn.onclick = async () => {
        const targetDay = btn.dataset.patchDay;
        if (!targetDay) return;
        btn.disabled = true;
        if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
        await saveSpecialMutation((d, s) => {
          if ((d.basket["小贝壳"] || 0) <= 0) return;
          d.basket["小贝壳"] = Math.max(0, (d.basket["小贝壳"] || 0) - 1);
          d.days = d.days || {};
          const rec = { ...(d.days[targetDay] || {}) };
          SIX.forEach(k => { rec[k] = true; });
          rec._shellPatched = true;
          d.days[targetDay] = rec;
          if (!s.shell.usedDays.includes(targetDay)) s.shell.usedDays.push(targetDay);
        }, `红篱笆：用补签小贝壳补齐 ${targetDay}`);
        closeShellModal();
        state.lastSig = "";
        refreshAllProps();
      };
    });

    mask.classList.add("show");
  }

  // --- 本周抓蝴蝶进度查询与记录（供 flower-butterfly.js 调用） ---
  function getButterflyProgress() {
    const data = getStoreData();
    const now = getBJNow();
    const sp = data ? ensureSpecialPropsObj(data, now.weekId) : null;
    const map = (sp && sp.butterflies) || {};
    const count = Object.keys(map).filter(k => !!map[k]).length;
    // 12.23 分天：周一到周三的蝴蝶归汐汐（蓝紫），周四到周六归桑尼（陶土橘，他用 Claude/红篱笆/butterfly.py catch 抓）
    const sonnyDay = now.dayOfWeek >= 4 && now.dayOfWeek <= 6;
    const sonnyMap = (sp && sp.sonnyButterflies) || {};
    const caughtToday = sonnyDay ? !!sonnyMap[now.calDate] : !!map[now.calDate];
    // 2026-12-20 首秀周日免 6 只钥匙直接开放花田扑扑；2026-12-21（下周一）起满 3 只解锁（12.19 改两人各 3 只，12.23 才发现这里还写着 6）
    const isDebutSunday = now.weekId === "2026-12-14";
    const wheelUnlocked = isDebutSunday || count >= 3 || TEST_PROP === "wheel" || params.get("bf_test") === "1";
    return { count, caughtToday, sonnyDay, wheelUnlocked, isDebutSunday, weekId: now.weekId, calDate: now.calDate };
  }

  async function recordButterflyCatch() {
    const now = getBJNow();
    if (TEST_PROP === "catch") {
      return { count: 1, total: 3, isTest: true };
    }
    let finalCount = 1;
    await saveSpecialMutation((d, s) => {
      // 12.26 起记抓到的时刻（北京时间），花园里那只从这一刻起飞 24 小时；以前的 true 照样算抓到
      s.butterflies[now.calDate] = `${now.calDate}T${String(now.hh).padStart(2, "0")}:${String(now.mm).padStart(2, "0")}`;
      finalCount = Object.keys(s.butterflies).filter(k => !!s.butterflies[k]).length;
    }, `红篱笆：用捕虫网抓到蓝紫蝴蝶 (${now.calDate})`);
    return { count: finalCount, total: 3, isTest: false };
  }

  function init() {
    refreshAllProps();
    setInterval(refreshAllProps, 25000);
    loadSnailPix("garden"); loadSnailPix("kitchen");   // 先把两页底图读进来，蝴蝶、星星、蜗牛找落脚点用
    window.addEventListener("resize", () => { state.lastSig = ""; refreshAllProps(); });
  }

  function canSpawnMoonFruit() {
    const data = getStoreData();
    const now = getBJNow();
    const sp = data ? ensureSpecialPropsObj(data, now.weekId) : null;
    return computeActiveMoonFruit(sp, now);
  }

  window.SPECIAL_PROPS = {
    refresh: () => { state.lastSig = ""; refreshAllProps(); },
    openShellModal,
    closeShellModal,
    getButterflyProgress,
    recordButterflyCatch,
    canSpawnMoonFruit,
    saveSpecialMutation,
    addDays,
    getBJNow,
    getTestProp: () => TEST_PROP,
    isSnailCrawling: () => !!(state.activeSnail && state.activeSnail.mode === "crawl"),
    randomPerch,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
