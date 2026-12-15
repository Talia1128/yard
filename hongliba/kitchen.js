/* ===== 红篱笆 · 海边厨房（集市、篮子、图鉴、烤火鸡、花环沙拉） ===== */
(function () {
  "use strict";

  const BG_SPECS = {
    overview: { src: "img/kitchen/bg-overview.png", w: 852, h: 1846, label: "海边厨房总图", tip: "" },
    board:    { src: "img/kitchen/bg-board.png",    w: 878, h: 1792, label: "案板", tip: "木砧板：洗好的菜放左篮，切完拨进右边小碗" },
    plate:    { src: "img/kitchen/bg-plate.png",    w: 878, h: 1792, label: "摆盘", tip: "摆盘空木桌：做花环、装盘、裱花都在这里" },
    sink:     { src: "img/kitchen/bg-sink.png",     w: 852, h: 1740, label: "水槽", tip: "不锈钢大水槽：底下两层木架就是碗盘的家" },
    stove:    { src: "img/kitchen/bg-stove.png",    w: 852, h: 1720, label: "炉灶与烤箱", tip: "上面双头蓝火煮炒，下面双层黑烤箱烤大餐" },
    oven:     { src: "img/kitchen/bg-stove.png",    w: 852, h: 1720, label: "黑烤箱", tip: "双层烤网黑烤箱：烤火鸡、烤蛋糕都在这里盯火候" },
    brick:    { src: "img/kitchen/bg-brick.jpeg",   w: 852, h: 1846, label: "砖砌烤炉", tip: "海边柴火砖窑：留着以后做窑烤披萨和海边烧烤" },
  };

  // 总图热区（按 852×1846 像素量取）
  const OVERVIEW_SPOTS = [
    { id: "stove",  name: "炉灶",     x: 130, y: 825, w: 190, h: 95,  cls: "" },
    { id: "board",  name: "案板",     x: 325, y: 845, w: 130, h: 75,  cls: "" },
    { id: "sink",   name: "水槽",     x: 455, y: 810, w: 92,  h: 95,  cls: "" },
    { id: "plate",  name: "摆盘",     x: 545, y: 838, w: 68,  h: 65,  cls: "" },
    { id: "oven",   name: "烤箱",     x: 242, y: 920, w: 120, h: 142, cls: "" },
    { id: "brick",  name: "砖灶",     x: 368, y: 918, w: 128, h: 140, cls: "" },
    { id: "market", name: "海边集市", x: 675, y: 660, w: 155, h: 118, cls: "spot-market" },
    { id: "menu",   name: "今日菜单", x: 572, y: 968, w: 108, h: 130, cls: "spot-menu" },
  ];

  // 全部物品图标、展示名与 5/6 倍数价目表（内部键名保持兼容 garden.json）
  const ITEMS = {
    "土豆":   { display: "土豆",     icon: "img/crops/potato-7.png?v=2",       cat: "veg",  sell: 5,  keepHint: 2 },
    "胡萝卜": { display: "胡萝卜",   icon: "img/crops/carrot-7.png?v=2",       cat: "veg",  sell: 5,  keepHint: 2, scale: 1.15 },
    "西兰花": { display: "西兰花",   icon: "img/crops/broccoli-7.png?v=2",     cat: "veg",  sell: 6,  keepHint: 3 },
    "小番茄": { display: "小番茄",   icon: "img/crops/tomato-7.png?v=2",       cat: "veg",  sell: 6,  keepHint: 2 },
    "草莓":   { display: "奶油草莓", icon: "img/crops/strawberry-6.png",       cat: "veg",  sell: 6,  keepHint: 0 },
    "南瓜":   { display: "贝贝南瓜", icon: "img/crops/pumpkin-6.png",          cat: "veg",  sell: 6,  keepHint: 0 },
    "虾":     { display: "鲜甜虾",   icon: "img/kitchen/meat-shrimp.png?v=4",  cat: "meat", buy: 12 },
    "鱼":     { display: "海鲷鱼",   icon: "img/kitchen/meat-fish.png?v=4",    cat: "meat", buy: 12 },
    "鸡":     { display: "走地鸡",   icon: "img/kitchen/meat-chicken.png?v=4", cat: "meat", buy: 15 },
    "蟹":     { display: "鲜青蟹",   icon: "img/kitchen/meat-crab.png?v=4",    cat: "meat", buy: 18 },
    "牛排":   { display: "菲力牛排", icon: "img/kitchen/meat-steak.png?v=4",   cat: "meat", buy: 20 },
    "羊排":   { display: "法式羊排", icon: "img/kitchen/meat-lamb.png?v=4",    cat: "meat", buy: 20 },
    "火鸡":   { display: "整只火鸡", icon: "img/kitchen/meat-turkey.png?v=6",  cat: "meat", buy: 24 },
    "星星":   { display: "小星星",   icon: "img/kitchen/sp-star.png?v=3",      cat: "sp" },
    "月光":   { display: "一瓶月光", icon: "img/kitchen/sp-moonlight.png?v=3", cat: "sp" },
    "雪花":   { display: "初雪霜",   icon: "img/kitchen/sp-snowflake.png?v=3", cat: "sp" },
    "蜂蜜":   { display: "槐花蜜",   icon: "img/kitchen/sp-honey.png?v=3",     cat: "sp" },
    "香草":   { display: "迷迭香",   icon: "img/kitchen/sp-herbs.png?v=3",     cat: "sp" },
  };
  const itemLabel = k => (ITEMS[k] && ITEMS[k].display) || k;

  const VEG_SELL_ORDER = ["土豆", "胡萝卜", "西兰花", "小番茄", "草莓", "南瓜"];
  const MEAT_BUY_ORDER = ["火鸡", "虾", "鱼", "鸡", "蟹", "牛排", "羊排"];
  const SP_ORDER = ["星星", "月光", "雪花", "蜂蜜", "香草"];

  const RECIPES = [
    {
      id: "turkey",
      code: "001",
      shortCode: "01",
      name: "会飞星星的烤火鸡",
      favorite: "桑尼爱吃",
      story: "圣诞夜刚出炉的金黄火鸡，腹中藏着小土豆、胡萝卜与一颗星星。出炉时星光会飞向小金桂。",
      need: { "火鸡": 1, "土豆": 2, "胡萝卜": 2, "星星": 1 },
      imgDone: "img/kitchen/dish-turkey-done.png?v=2",
      imgCoal: "img/kitchen/dish-turkey-coal.png?v=2",
      coalName: "火鸡炭",
    },
    {
      id: "wreath",
      code: "002",
      shortCode: "02",
      name: "挂在篱笆上的花环沙拉",
      favorite: "汐汐爱吃",
      story: "西兰花围成冬日花环，点缀红彤彤的小番茄与鲜甜虾铃铛。做好挂在红篱笆门上，一直挂到元旦。",
      need: { "西兰花": 3, "小番茄": 2, "虾": 1 },
      imgDone: "img/kitchen/dish-wreath-done.png?v=2",
      imgCoal: "img/kitchen/dish-wreath-coal.png?v=2",
      coalName: "沙拉炭",
    },
  ];

  // 通用切菜刀数规矩（12.14 汐汐定：片状一律 5 刀，块状一律 4 刀）
  const CUT_COUNTS = { slice: 5, chunk: 4 };

  // ===== 极轻 WebAudio 合成音效（零外部音频文件） =====
  let actx = null;
  function tone(freq, dur = 0.12, type = "sine", vol = 0.08, delay = 0) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      const t0 = actx.currentTime + delay;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (_) {}
  }
  const SFX = {
    coin:   () => { tone(1175, 0.09, "triangle", 0.09, 0); tone(1568, 0.18, "triangle", 0.09, 0.07); },
    pop:    () => { tone(520, 0.08, "sine", 0.08, 0); tone(740, 0.1, "sine", 0.06, 0.04); },
    snap:   () => { tone(360, 0.06, "triangle", 0.09, 0); tone(620, 0.07, "sine", 0.07, 0.03); },
    splash: () => { tone(460, 0.06, "sine", 0.055, 0); tone(720, 0.08, "sine", 0.05, 0.03); },
    slash:  () => { tone(980, 0.045, "triangle", 0.075, 0); tone(480, 0.06, "sawtooth", 0.04, 0.02); },
    chop:   () => { tone(240, 0.035, "triangle", 0.14, 0); tone(760, 0.03, "square", 0.05, 0.008); tone(150, 0.055, "sine", 0.11, 0.015); },
    bad:    () => { tone(250, 0.09, "triangle", 0.065, 0); tone(185, 0.12, "triangle", 0.055, 0.05); },
    ding:   () => { tone(880, 0.2, "sine", 0.09, 0); tone(1320, 0.35, "sine", 0.08, 0.09); },
    win:    () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, i * 0.09)); },
    coal:   () => { tone(280, 0.18, "sawtooth", 0.05, 0); tone(195, 0.32, "sawtooth", 0.05, 0.15); },
  };

  // ===== 状态管理（支持 ?demo=1 沙盒体验模式，不污染真实仓库） =====
  const params = new URLSearchParams(location.search);
  const IS_DEMO = params.get("demo") === "1";
  // 临时调试开关：放开做菜/练习入口限制，方便逐步骤看 UI（不扣真实食材、不写仓库）
  const DEV_UNLOCK_COOK = true;

  const DEMO_DATA = {
    coins: 60,
    basket: { "土豆": 6, "胡萝卜": 6, "西兰花": 6, "小番茄": 6, "火鸡": 1, "虾": 2, "星星": 2, "月光": 1 },
    cookbook: {
      turkey: { bestStars: 2, count: 1, firstDate: "2026-12-14", firstBy: "汐汐", coal: [{ date: "2026-12-14", by: "汐汐" }] },
    },
    tableDish: null,
    doorWreath: null,
    cookLog: [],
    practiceUsed: null,
    harvestedWeek: null,
  };

  let inKitchen = false;
  let currentScene = "overview";
  let currentModal = null;
  let menuFilter = "all"; // all | done
  let menuPage = 1;
  let basketTab = "all";  // all | veg | meat | sp
  let basketPage = 1;
  let marketTab = "sell"; // sell | buy
  let marketPage = 1;
  let activePearlId = null;
  let cookState = null; // 正在做的菜状态机

  function ensureKitchenData(d) {
    if (!d) return DEMO_DATA;
    if (typeof d.coins !== "number") d.coins = 0;
    if (!d.basket || typeof d.basket !== "object") d.basket = {};
    if (!d.cookbook || typeof d.cookbook !== "object") d.cookbook = {};
    if (!Array.isArray(d.cookLog)) d.cookLog = [];
    return d;
  }

  function getData() {
    if (IS_DEMO) return DEMO_DATA;
    const H = window.HONGLIBA;
    return ensureKitchenData((H && H.store && H.store.data) || DEMO_DATA);
  }

  async function saveData(mutateFn, message) {
    if (IS_DEMO) {
      mutateFn(DEMO_DATA);
      syncUI();
      return true;
    }
    const H = window.HONGLIBA;
    if (!H || !H.getKey()) {
      H && H.showKeybox();
      return false;
    }
    if (!H.store.data) {
      H.toast("仓库还没连上，等一下再试");
      return false;
    }
    mutateFn(ensureKitchenData(H.store.data));
    syncUI();
    try {
      await H.commit(d => { mutateFn(ensureKitchenData(d)); }, message);
      syncUI();
      return true;
    } catch (e) {
      H.toast("没存上，再试一次看看");
      await H.refresh();
      syncUI();
      return false;
    }
  }

  // ===== 桑尼 12.24 圣诞飞星钩子（留好口子，默认有星星飞出动效） =====
  if (typeof window.onTurkeyServed !== "function") {
    window.onTurkeyServed = function (stars) {
      spawnFlyingStar();
    };
  }

  function spawnFlyingStar(fromX, fromY) {
    const img = document.createElement("img");
    img.src = "img/kitchen/sp-star.png";
    img.className = "fly-star";
    img.style.left = (fromX ?? window.innerWidth * 0.5) + "px";
    img.style.top = (fromY ?? window.innerHeight * 0.62) + "px";
    document.body.appendChild(img);
    requestAnimationFrame(() => {
      img.style.left = (window.innerWidth * 0.88) + "px";
      img.style.top = (window.innerHeight * 0.14) + "px";
      img.style.transform = "scale(1.45) rotate(220deg)";
      img.style.opacity = "0";
    });
    setTimeout(() => img.remove(), 1250);
  }

  function spawnSteamBurst(cx, cy, count = 10) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const s = document.createElement("div");
        s.className = "steam-puff";
        s.style.left = (cx + (Math.random() - 0.5) * 90) + "px";
        s.style.top = (cy + (Math.random() - 0.5) * 28) + "px";
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1350);
      }, i * 75);
    }
  }

  function spawnSoapBubble(x, y) {
    const b = document.createElement("div");
    b.className = "soap-bubble";
    const sz = 12 + Math.random() * 14;
    b.style.width = sz + "px";
    b.style.height = sz + "px";
    b.style.left = (x + (Math.random() - 0.5) * 24) + "px";
    b.style.top = (y + (Math.random() - 0.5) * 18) + "px";
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 780);
  }

  function spawnKnifeSlash(x, y, angleDeg = -32) {
    const k = document.createElement("img");
    k.src = "img/kitchen/tool-knife.png";
    k.className = "cut-knife-fx";
    k.style.left = x + "px";
    k.style.top = y + "px";
    k.style.transform = `translate(-50%, -50%) rotate(${angleDeg - 18}deg) scale(1.08)`;
    document.body.appendChild(k);
    requestAnimationFrame(() => {
      k.style.transform = `translate(-46%, -42%) rotate(${angleDeg + 14}deg) scale(0.92)`;
      k.style.opacity = "0";
    });
    setTimeout(() => k.remove(), 260);
  }

  function spawnSparkleDrop(imgSrc, fx, fy, tx, ty) {
    const sp = document.createElement("img");
    sp.src = imgSrc;
    sp.className = "sparkle-drop";
    sp.style.left = fx + "px";
    sp.style.top = fy + "px";
    sp.style.transform = "translate(-50%, -50%) scale(0.7) rotate(0deg)";
    document.body.appendChild(sp);
    requestAnimationFrame(() => {
      sp.style.left = (tx + (Math.random() - 0.5) * 38) + "px";
      sp.style.top = (ty + (Math.random() - 0.5) * 26) + "px";
      sp.style.transform = `translate(-50%, -50%) scale(1.18) rotate(${(Math.random() - 0.5) * 260}deg)`;
      sp.style.opacity = "0";
    });
    setTimeout(() => sp.remove(), 720);
  }

  // ===== 舞台适配（同 index.html 的 fit()，顶上纯色状态栏无缝渐变） =====
  const kitchenTopColors = {};
  function measureKitchenTopColor(sceneKey, img) {
    if (kitchenTopColors[sceneKey]) { applyKitchenSky(kitchenTopColors[sceneKey]); return; }
    try {
      const c = document.createElement("canvas");
      const nw = img.naturalWidth || 120;
      c.width = 120; c.height = 1;
      const g = c.getContext("2d");
      // overview 左上是绿树叶，取右半边纯蓝天区域采样更融合
      const sx = sceneKey === "overview" ? Math.round(nw * 0.55) : 0;
      const sw = sceneKey === "overview" ? Math.round(nw * 0.40) : nw;
      g.drawImage(img, sx, 2, sw, 1, 0, 0, 120, 1);
      const d = g.getImageData(0, 0, 120, 1).data;
      let r = 0, gr = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; gr += d[i+1]; b += d[i+2]; n++; }
      const rgb = [Math.round(r/n), Math.round(gr/n), Math.round(b/n)];
      kitchenTopColors[sceneKey] = rgb;
      if (inKitchen && currentScene === sceneKey) applyKitchenSky(rgb);
    } catch (_) {}
  }

  function applyKitchenSky(rgb) {
    if (!inKitchen) return;
    const str = `rgb(${rgb.join(",")})`;
    document.getElementById("kitchen-view").style.background = str;
    document.documentElement.style.background = str;
    document.body.style.background = str;
    document.getElementById("kitchen-fade").style.background = `linear-gradient(${str}, rgba(${rgb.join(",")},0))`;
  }

  function syncCookStageFrame() {
    const st = document.getElementById("kitchen-stage");
    const frame = document.getElementById("cook-stage-frame");
    if (!st || !frame) return;
    frame.style.left = st.style.left;
    frame.style.top = st.style.top;
    frame.style.width = st.style.width;
    frame.style.height = st.style.height;
  }

  function fitKitchen() {
    const spec = BG_SPECS[currentScene] || BG_SPECS.overview;
    const st = document.getElementById("kitchen-stage");
    const view = document.getElementById("kitchen-view");
    const floorExt = document.getElementById("oven-floor-ext");
    if (!st || !view) return;
    const sw = window.innerWidth, sh = window.innerHeight;
    const top = window.HONGLIBA ? window.HONGLIBA.safeTop() : 0;
    const avail = sh - top;
    const scale = Math.max(sw / spec.w, avail / spec.h);
    const w = spec.w * scale, h = spec.h * scale;
    const isOvenCook = currentScene === "oven" && !!cookState;
    const ovenShift = isOvenCook ? Math.round(h * 0.125) : 0;
    Object.assign(st.style, {
      width: w + "px",
      height: h + "px",
      left: (sw - w) / 2 + "px",
      top: (top - ovenShift) + "px",
    });
    st.style.setProperty("--kw", w + "px");
    view.style.setProperty("--top", top + "px");
    const f = document.getElementById("kitchen-fade");
    f.style.top = top + "px";
    f.style.height = (h * 0.035) + "px";
    if (floorExt) {
      floorExt.classList.toggle("show", isOvenCook);
      if (isOvenCook) {
        const stageBottom = top - ovenShift + h;
        const needH = Math.max(0, sh - stageBottom + 4);
        const stripH = Math.max(24, Math.floor(h * 0.060));
        Object.assign(floorExt.style, {
          left: (sw - w) / 2 + "px",
          width: w + "px",
          top: (stageBottom - 1) + "px",
          height: needH + "px",
        });
        floorExt.style.setProperty("--strip-h", stripH + "px");
        floorExt.style.setProperty("--bg-h", h + "px");
      }
    }
    syncCookStageFrame();
  }

  // ===== 切换田 / 厨房 & 切换工位近景 =====
  function openKitchen(scene = "overview") {
    inKitchen = true;
    document.getElementById("kitchen-view").classList.add("open");
    setScene(scene);
    syncUI();
  }

  function closeKitchen() {
    if (cookState) stopCook();
    inKitchen = false;
    document.getElementById("kitchen-view").classList.remove("open");
    if (window.HONGLIBA && window.HONGLIBA.repaint) window.HONGLIBA.repaint();
  }

  function setScene(sceneKey) {
    currentScene = sceneKey;
    const spec = BG_SPECS[sceneKey] || BG_SPECS.overview;
    const bg = document.getElementById("kitchen-bg");
    bg.onload = () => measureKitchenTopColor(sceneKey, bg);
    if (!bg.src.endsWith(spec.src)) bg.src = spec.src;
    else if (bg.complete) measureKitchenTopColor(sceneKey, bg);

    fitKitchen();

    const isOverview = sceneKey === "overview";
    document.getElementById("k-hotspots").style.display = isOverview && !cookState ? "block" : "none";
    const backSign = document.getElementById("btn-to-garden");
    backSign.textContent = isOverview ? "去菜园" : "回厨房";
    backSign.style.display = cookState ? "none" : "flex";
    document.getElementById("kitchen-top-right").style.display = cookState ? "none" : "flex";
    // 工具栏只在厨房院子总图显示，进入近景和做菜时一律隐藏
    document.getElementById("k-dock").classList.toggle("hidden", !isOverview || !!cookState);
    document.getElementById("k-station-bar").classList.remove("show");

    // 烤箱模式微压暗角
    const isOvenView = sceneKey === "oven";
    document.getElementById("oven-dim").classList.toggle("show", isOvenView);
    const rig = document.getElementById("oven-rig");
    if (!cookState) {
      rig.classList.remove("show");
    }
  }

  function buildHotspots() {
    const box = document.getElementById("k-hotspots");
    box.innerHTML = "";
    const W = 852, H = 1846;
    OVERVIEW_SPOTS.forEach(s => {
      const el = document.createElement("div");
      el.className = "k-spot " + (s.cls || "");
      el.style.left = (s.x / W * 100) + "%";
      el.style.top = (s.y / H * 100) + "%";
      el.style.width = (s.w / W * 100) + "%";
      el.style.height = (s.h / H * 100) + "%";
      el.setAttribute("aria-label", s.name);
      el.onclick = () => {
        SFX.pop();
        if (s.id === "market") openModal("market");
        else if (s.id === "menu") openModal("menu");
        else setScene(s.id);
      };
      box.appendChild(el);
    });
  }

  // ===== 同步田页联动（花环挂篱笆、露台桌菜）与厨房 HUD =====
  function syncUI() {
    const d = getData();
    const coinEl = document.getElementById("k-coin-val");
    if (coinEl) coinEl.textContent = d.coins || 0;

    // 篮子总数角标
    const totalItems = Object.values(d.basket || {}).reduce((s, n) => s + (n > 0 ? n : 0), 0);
    const badge = document.getElementById("k-basket-badge");
    if (badge) {
      badge.textContent = totalItems;
      badge.classList.toggle("show", totalItems > 0);
    }

    // 田页：花环沙拉挂红篱笆（挂到 2027-01-01）
    const wreathEl = document.getElementById("garden-wreath");
    if (wreathEl) {
      const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";
      const showWreath = !!(d.doorWreath && d.doorWreath.active && (!d.doorWreath.until || today <= d.doorWreath.until));
      wreathEl.classList.toggle("show", showWreath);
    }

    // 田页：露台小桌成品菜
    const tableEl = document.getElementById("table-dish");
    if (tableEl) {
      const td = d.tableDish;
      if (td && td.img) {
        tableEl.querySelector("img").src = td.img;
        tableEl.classList.add("show");
      } else {
        tableEl.classList.remove("show");
      }
    }

    // 如果弹窗或贝母详情浮层开着，刷新内容
    if (currentModal) renderModalContent(currentModal);
    if (activePearlId) openPearlDetail(activePearlId, true);
  }

  // ===== 贝母珠宝盒手账弹窗（Recipes / Pantry / Market：统一 6 格 2×3 浮雕卡槽）＋ 独立贝母详情浮层 =====
  const BOOK6_SLOTS = [
    [7.7, 17.5, 40.2, 21.3], [49.8, 17.5, 40.3, 21.3],
    [7.7, 40.3, 40.2, 21.3], [49.8, 40.3, 40.3, 21.3],
    [7.7, 63.1, 40.2, 21.3], [49.8, 63.1, 40.3, 21.3],
  ];
  const PG5_CFG = { top: 88.2, h: 5.4, w: 7.4, prev: 19.3, next: 71.9, pages: [29.1, 37.8, 46.1, 54.3, 62.7] };
  const LACE_MAT_URL = "img/kitchen/ui-lace-mat-white.png?v=3";
  const BRASS_SNAIL_URL = "img/kitchen/ui-snail-brass.png?v=3";

  function openModal(type) {
    if (type === "cookbook" || type === "menu") {
      currentModal = "menu";
      menuFilter = "all";
      menuPage = 1;
    } else {
      currentModal = type;
    }
    renderModalContent(currentModal);
    document.getElementById("k-modal-mask").classList.add("show");
  }

  function closePearlDetail() {
    activePearlId = null;
    const mask = document.getElementById("pearl-mask");
    if (mask) mask.classList.remove("show");
  }

  function closeModal() {
    currentModal = null;
    document.getElementById("k-modal-mask").classList.remove("show");
    closePearlDetail();
  }

  function renderDialog(title, bodyHtml) {
    const shell = document.getElementById("k-modal-shell");
    shell.innerHTML = `
      <div class="dialog-sheet">
        <div class="dialog-hd">
          <span>${title}</span>
          <button class="k-x" data-close aria-label="关闭">×</button>
        </div>
        <div class="dialog-bd">${bodyHtml}</div>
      </div>
    `;
    const cx = shell.querySelector("[data-close]");
    if (cx) cx.onclick = () => closeModal();
    document.getElementById("k-modal-mask").classList.add("show");
  }

  function starsHtml(n, max = 3) {
    let h = `<span class="stars-row">`;
    for (let i = 0; i < max; i++) {
      h += `<img src="img/kitchen/${i < n ? "ui-star-on" : "ui-star-off"}.png" alt="">`;
    }
    return h + `</span>`;
  }

  function getWeekId() {
    const now = new Date(Date.now() + 8 * 3600e3 - 5 * 3600e3);
    const day = now.getUTCDay(); // 0=Sun
    const diffToMon = (day + 6) % 7;
    const mon = new Date(now.getTime() - diffToMon * 864e5);
    return mon.toISOString().slice(0, 10);
  }

  function isSunday() {
    const now = new Date(Date.now() + 8 * 3600e3 - 5 * 3600e3);
    return now.getUTCDay() === 0;
  }

  function renderBookChrome(pageType, opts) {
    const { sideTabs = [], miniStrip = "", slotsHtml = "", extraHtml = "", page = 1, totalPages = 1, pgCfg = PG5_CFG } = opts;
    const sideHtml = [0, 1, 2, 3].map(i => {
      const t = sideTabs[i];
      if (!t) return "";
      const chars = Array.from(t.label).map(ch => `<span>${ch}</span>`).join("");
      return `<div class="book-side-tab s${i + 1} ${t.active ? "active" : ""}" data-stab="${t.key}">${chars}</div>`;
    }).join("");

    const pgHtml = [
      `<div class="book-pg-btn ${page <= 1 ? "disabled" : ""}" data-pg="prev" aria-label="上一页" style="left:${pgCfg.prev}%;top:${pgCfg.top}%;width:${pgCfg.w}%;height:${pgCfg.h}%;"></div>`,
      ...pgCfg.pages.map((left, idx) => {
        const p = idx + 1;
        const active = p === page ? "active" : "";
        const disabled = p > totalPages ? "disabled" : "";
        return `<div class="book-pg-btn ${active} ${disabled}" data-pg="${p}" style="left:${left}%;top:${pgCfg.top}%;width:${pgCfg.w}%;height:${pgCfg.h}%;">${p}</div>`;
      }),
      `<div class="book-pg-btn ${page >= totalPages ? "disabled" : ""}" data-pg="next" aria-label="下一页" style="left:${pgCfg.next}%;top:${pgCfg.top}%;width:${pgCfg.w}%;height:${pgCfg.h}%;"></div>`,
    ].join("");

    const plaqueImg = tab => `<img src="img/kitchen/plaque-${tab}-${pageType === tab ? "on" : "off"}.png" alt="">`;

    return `
      <div class="book-canvas page-${pageType}">
        <button class="book-close-x" data-close aria-label="关闭">×</button>
        <div class="book-top-hit hit-menu" data-book-tab="menu" aria-label="菜单">${plaqueImg("menu")}</div>
        <div class="book-top-hit hit-basket" data-book-tab="basket" aria-label="菜篮">${plaqueImg("basket")}</div>
        <div class="book-top-hit hit-market" data-book-tab="market" aria-label="集市">${plaqueImg("market")}</div>
        ${sideHtml}
        ${miniStrip ? `<div class="book-mini-strip">${miniStrip}</div>` : ""}
        ${slotsHtml}
        ${extraHtml}
        ${pgHtml}
      </div>
    `;
  }

  function bindBookCommon(shell, onPageChange) {
    const closeBtn = shell.querySelector("[data-close]");
    if (closeBtn) closeBtn.onclick = () => closeModal();
    shell.querySelectorAll("[data-book-tab]").forEach(el => {
      el.onclick = () => {
        const target = el.dataset.bookTab;
        if (target === currentModal) return;
        SFX.pop();
        currentModal = target;
        renderModalContent(target);
      };
    });
    shell.querySelectorAll("[data-pg]").forEach(el => {
      el.onclick = () => {
        if (el.classList.contains("disabled")) return;
        const v = el.dataset.pg;
        SFX.pop();
        onPageChange(v);
      };
    });
  }

  // ===== 独立贝母详情浮层（浮在打开的手账本上方，不共用任何外框） =====
  function openPearlDetail(recId, silent = false) {
    const rec = RECIPES.find(r => r.id === recId);
    if (!rec) return;
    activePearlId = rec.id;

    const d = getData();
    const basket = d.basket || {};
    const entry = (d.cookbook && d.cookbook[rec.id]) || { bestStars: 0, count: 0, coal: [] };
    const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";
    const practiceLeft = IS_DEMO || DEV_UNLOCK_COOK || d.practiceUsed !== today;

    // 首次解锁日期与谁做的
    let firstDate = entry.firstDate || "";
    let firstBy = entry.firstBy || "汐汐";
    if (!firstDate && entry.count > 0 && Array.isArray(d.cookLog)) {
      const firstLog = d.cookLog.find(lg => lg.dish === rec.name && !lg.practice && !lg.coal);
      if (firstLog) {
        firstDate = firstLog.date || "";
        firstBy = firstLog.by || "汐汐";
      }
    }
    const dateText = firstDate ? `${firstDate.replace(/-/g, ".")} · ${firstBy}` : "待解锁";
    const panText = entry.count > 0 ? `做过 ${entry.count} 次` : "还没下过锅";
    const coalList = Array.isArray(entry.coal) ? entry.coal : [];
    const coalBadgeHtml = coalList.length > 0
      ? `<button class="pearl-coal-badge" id="pearl-coal-btn" title="做糊记录"><img src="${rec.imgCoal}" alt="${rec.coalName}"><span>×${coalList.length}</span></button>`
      : "";

    // 五个波浪瓷碟（只放食材图片！）
    const needEntries = Object.entries(rec.need);
    let canCook = true;
    const missingNames = [];
    const platesHtml = [0, 1, 2, 3, 4].map(i => {
      const pair = needEntries[i];
      if (!pair) return `<div class="pearl-plate p${i + 1} empty"></div>`;
      const [k, v] = pair;
      const have = basket[k] || 0;
      const miss = have < v;
      if (miss) {
        canCook = false;
        missingNames.push(itemLabel(k));
      }
      const it = ITEMS[k] || {};
      return `
        <div class="pearl-plate p${i + 1} ${miss ? "miss" : ""}" data-ing="${k}" data-need="${v}" data-have="${have}" aria-label="${itemLabel(k)}">
          <img src="${it.icon}" alt="${itemLabel(k)}">
          ${miss ? `<span class="pearl-plate-miss">${have}/${v}</span>` : ""}
        </div>
      `;
    }).join("");
    if (DEV_UNLOCK_COOK) canCook = true;

    const card = document.getElementById("pearl-card");
    const mask = document.getElementById("pearl-mask");
    if (!card || !mask) return;

    card.innerHTML = `
      <div class="pearl-dish-box">
        <img src="${rec.imgDone}" alt="${rec.name}">
      </div>
      <div class="pearl-title">${rec.name}</div>
      <div class="pearl-story">${rec.story}</div>

      <div class="pearl-line l-date"><span>${dateText}</span></div>
      <div class="pearl-line l-stars">${starsHtml(entry.bestStars || 0)}</div>
      <div class="pearl-line l-pan"><span>${panText}</span>${coalBadgeHtml}</div>
      <div class="pearl-line l-heart"><span>${rec.favorite || "都爱吃"}</span></div>

      ${platesHtml}

      <button class="pearl-btn btn-cook ${canCook ? "" : "disabled"}" id="pearl-btn-cook" aria-label="Start Cooking"></button>
      <button class="pearl-btn btn-prac ${practiceLeft ? "" : "disabled"}" id="pearl-btn-prac" aria-label="Practice"></button>
    `;

    // 仅在首次打开时播轻柔弹出动画
    if (silent) {
      card.style.animation = "none";
    } else {
      card.style.animation = "";
    }
    mask.classList.add("show");

    // 绑定炭宝宝徽章点击
    const coalBtn = document.getElementById("pearl-coal-btn");
    if (coalBtn) {
      coalBtn.onclick = e => {
        e.stopPropagation();
        SFX.pop();
        const last = coalList[coalList.length - 1];
        window.HONGLIBA && window.HONGLIBA.toast(`${rec.coalName} ×${coalList.length}（最近：${last.by} · ${last.date}）`);
      };
    }

    // 绑定 5 个波浪瓷碟点击（含第 10 节缺料跨页联动）
    card.querySelectorAll(".pearl-plate[data-ing]").forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        const k = el.dataset.ing;
        const need = Number(el.dataset.need || 1);
        const have = Number(el.dataset.have || 0);
        const it = ITEMS[k] || {};
        SFX.pop();
        if (have >= need) {
          window.HONGLIBA && window.HONGLIBA.toast(`${itemLabel(k)} · 菜篮里有 ${have}/${need}`);
          return;
        }
        if (it.cat === "meat") {
          closePearlDetail();
          marketTab = "buy";
          marketPage = 1;
          currentModal = "market";
          renderModalContent("market");
          window.HONGLIBA && window.HONGLIBA.toast(`缺${itemLabel(k)}，带你去海边集市买～`);
        } else if (it.cat === "veg") {
          window.HONGLIBA && window.HONGLIBA.toast(`${itemLabel(k)}还在菜园里长，周日收菜～`);
        } else {
          const how = k === "月光" ? "零点半前开睡眠模式睡着得" : "周日菜园收菜时会冒出来～";
          window.HONGLIBA && window.HONGLIBA.toast(`${itemLabel(k)}（缺 ${need - have}）：${how}`);
        }
      };
    });

    // Start Cooking
    const cookBtn = document.getElementById("pearl-btn-cook");
    if (cookBtn) {
      cookBtn.onclick = async e => {
        e.stopPropagation();
        if (!canCook) {
          SFX.bad();
          window.HONGLIBA && window.HONGLIBA.toast(`还缺：${missingNames.join("、")}，点灰掉的瓷碟看看～`);
          return;
        }
        SFX.pop();
        if (!DEV_UNLOCK_COOK) {
          const ok = await saveData(data => {
            Object.entries(rec.need).forEach(([k, v]) => {
              data.basket[k] = Math.max(0, (data.basket[k] || 0) - v);
            });
          }, `红篱笆厨房：开做《${rec.name}》，扣食材`);
          if (!ok) return;
        }
        closeModal();
        startCook(rec, false);
      };
    }

    // Practice
    const pracBtn = document.getElementById("pearl-btn-prac");
    if (pracBtn) {
      pracBtn.onclick = e => {
        e.stopPropagation();
        if (!practiceLeft) {
          SFX.bad();
          window.HONGLIBA && window.HONGLIBA.toast("今天已经练习过一次啦，明天再来练手感～");
          return;
        }
        SFX.pop();
        closeModal();
        startCook(rec, true);
      };
    }
  }

  function renderModalContent(type) {
    const shell = document.getElementById("k-modal-shell");
    const d = getData();
    const basket = d.basket || {};

    // 1) 菜单页（手绘 6 格 2×3；右侧布书签切“赏味 / 炭碳”；点菜弹出独立贝母详情卡）
    if (type === "menu") {
      const isCoalTab = menuFilter === "coal";
      const list = isCoalTab
        ? RECIPES.filter(r => {
            const c = d.cookbook && d.cookbook[r.id] && d.cookbook[r.id].coal;
            return Array.isArray(c) && c.length > 0;
          })
        : RECIPES;
      const totalPages = Math.max(1, Math.ceil(list.length / 6));
      if (menuPage > totalPages) menuPage = totalPages;
      const pageItems = list.slice((menuPage - 1) * 6, menuPage * 6);

      const slotsHtml = BOOK6_SLOTS.map(([l, t, w, h], idx) => {
        const rec = pageItems[idx];
        if (!rec) {
          return `<div class="menu-slot empty" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;"></div>`;
        }
        const entry = (d.cookbook && d.cookbook[rec.id]) || { bestStars: 0, count: 0, coal: [] };
        if (isCoalTab) {
          const coalCnt = (entry.coal || []).length;
          return `
            <div class="menu-slot" data-open-coal="${rec.id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
              <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
              <div class="menu-slot-pic">
                <img class="slot-item-fg" src="${rec.imgCoal}" alt="${rec.coalName}">
              </div>
              <div class="menu-slot-name">${rec.coalName}×${coalCnt}</div>
            </div>
          `;
        }
        const unlocked = entry.count > 0;
        const dishStyles = [];
        if (rec.id === "turkey") dishStyles.push("transform:scale(1.08);");
        if (!unlocked) dishStyles.push("filter:saturate(.85) opacity(.92) drop-shadow(0 4px 8px rgba(74,50,32,.22));");
        const dishStyleAttr = dishStyles.length ? ` style="${dishStyles.join("")}"` : "";
        return `
          <div class="menu-slot" data-open-pearl="${rec.id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
            <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
            ${entry.bestStars > 0 ? `<div class="menu-slot-stars">${starsHtml(entry.bestStars)}</div>` : ""}
            <div class="menu-slot-pic">
              <img class="slot-item-fg" src="${rec.imgDone}" alt="${rec.name}"${dishStyleAttr}>
            </div>
            <div class="menu-slot-name">${rec.name}</div>
          </div>
        `;
      }).join("");

      const miniStrip = isCoalTab && list.length === 0
        ? `<div class="book-mini-pills"><span class="book-pill">还没烤出炭碳呢，手艺真稳～</span></div>`
        : "";

      shell.innerHTML = renderBookChrome("menu", {
        sideTabs: [
          { key: "all", label: "赏味", active: !isCoalTab },
          { key: "coal", label: "炭碳", active: isCoalTab },
        ],
        miniStrip,
        slotsHtml,
        page: menuPage,
        totalPages,
        pgCfg: PG5_CFG,
      });

      bindBookCommon(shell, v => {
        if (v === "prev") menuPage = Math.max(1, menuPage - 1);
        else if (v === "next") menuPage = Math.min(totalPages, menuPage + 1);
        else menuPage = Number(v);
        renderModalContent("menu");
      });

      shell.querySelectorAll("[data-stab]").forEach(el => {
        el.onclick = () => {
          menuFilter = el.dataset.stab;
          menuPage = 1;
          SFX.pop();
          renderModalContent("menu");
        };
      });

      shell.querySelectorAll("[data-open-pearl]").forEach(el => {
        el.onclick = () => {
          SFX.pop();
          openPearlDetail(el.dataset.openPearl, false);
        };
      });

      shell.querySelectorAll("[data-open-coal]").forEach(el => {
        el.onclick = () => {
          const rec = RECIPES.find(r => r.id === el.dataset.openCoal);
          if (!rec) return;
          const coalList = (d.cookbook && d.cookbook[rec.id] && d.cookbook[rec.id].coal) || [];
          const last = coalList[coalList.length - 1];
          SFX.pop();
          if (last) {
            window.HONGLIBA && window.HONGLIBA.toast(`${rec.coalName} ×${coalList.length}（最近一次：${last.by} · ${last.date}）`);
          }
          openPearlDetail(rec.id, false);
        };
      });
      return;
    }

    // 2) 菜篮页 Pantry（贝母 6 格 2×3；右侧 4 枚贝母侧签切“全部 / 蔬菜 / 肉类 / 特殊”）
    if (type === "basket") {
      const weekId = getWeekId();
      const stage = (window.HONGLIBA && window.HONGLIBA.growthStage && window.HONGLIBA.growthStage()) || 1;
      const alreadyHarvested = d.harvestedWeek === weekId;
      const canHarvest = (isSunday() || IS_DEMO) && !alreadyHarvested;
      const harvestYield = stage >= 6 ? 6 : Math.max(2, stage);

      let list = [];
      if (basketTab === "veg") list = VEG_SELL_ORDER;
      else if (basketTab === "meat") list = MEAT_BUY_ORDER;
      else if (basketTab === "sp") list = SP_ORDER;
      else list = [...VEG_SELL_ORDER, ...MEAT_BUY_ORDER, ...SP_ORDER];

      const totalPages = Math.max(1, Math.ceil(list.length / 6));
      if (basketPage > totalPages) basketPage = totalPages;
      const pageItems = list.slice((basketPage - 1) * 6, basketPage * 6);

      const slotsHtml = BOOK6_SLOTS.map(([l, t, w, h], idx) => {
        const name = pageItems[idx];
        if (!name) return "";
        const it = ITEMS[name];
        const qty = basket[name] || 0;
        const scStyle = it.scale ? ` style="transform:scale(${it.scale});"` : "";
        const catCls = it.cat ? `is-${it.cat}` : "";
        return `
          <div class="grid6-slot ${catCls} ${qty === 0 ? "dim" : ""}" data-bitem="${name}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
            <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
            <div class="grid6-pic">
              <img class="slot-item-fg" src="${it.icon}" alt="${itemLabel(name)}"${scStyle}>
            </div>
            <div class="grid6-cap">${itemLabel(name)}×${qty}</div>
          </div>
        `;
      }).join("");

      const miniStrip = canHarvest
        ? `<button class="book-pill green" id="btn-harvest">周日收菜 +${harvestYield}</button>`
        : "";

      shell.innerHTML = renderBookChrome("basket", {
        sideTabs: [
          { key: "all", label: "全部", active: basketTab === "all" },
          { key: "veg", label: "蔬菜", active: basketTab === "veg" },
          { key: "meat", label: "肉类", active: basketTab === "meat" },
          { key: "sp", label: "特殊", active: basketTab === "sp" },
        ],
        miniStrip,
        slotsHtml,
        page: basketPage,
        totalPages,
        pgCfg: PG5_CFG,
      });

      bindBookCommon(shell, v => {
        if (v === "prev") basketPage = Math.max(1, basketPage - 1);
        else if (v === "next") basketPage = Math.min(totalPages, basketPage + 1);
        else basketPage = Number(v);
        renderModalContent("basket");
      });

      shell.querySelectorAll("[data-stab]").forEach(el => {
        el.onclick = () => {
          basketTab = el.dataset.stab;
          basketPage = 1;
          SFX.pop();
          renderModalContent("basket");
        };
      });

      shell.querySelectorAll("[data-bitem]").forEach(el => {
        el.onclick = () => {
          const name = el.dataset.bitem;
          const it = ITEMS[name] || {};
          SFX.pop();
          let origin = "";
          if (it.cat === "veg") origin = "红篱笆菜园种的，周日收进篮子";
          else if (it.cat === "meat") origin = "海边集市用小蜗牛金币买的";
          else origin = name === "月光" ? "零点半前开睡眠模式睡着得" : "周日菜园冒出的稀有食材";
          window.HONGLIBA && window.HONGLIBA.toast(`${itemLabel(name)}：${origin}`);
        };
      });

      const hBtn = document.getElementById("btn-harvest");
      if (hBtn) {
        hBtn.onclick = async () => {
          const rows = (window.HONGLIBA && window.HONGLIBA.store.data && window.HONGLIBA.store.data.rows) ||
            [{ crop: "胡萝卜" }, { crop: "西兰花" }, { crop: "土豆" }, { crop: "小番茄" }];
          SFX.win();
          await saveData(data => {
            rows.forEach(r => {
              if (r.crop) data.basket[r.crop] = (data.basket[r.crop] || 0) + harvestYield;
            });
            data.basket["星星"] = (data.basket["星星"] || 0) + 1;
            data.harvestedWeek = weekId;
          }, `红篱笆周日收菜：每块地收 ${harvestYield} 份＋1颗星星`);
          window.HONGLIBA && window.HONGLIBA.toast(`收菜成功！各 +${harvestYield}，拾到小星星 ×1`);
        };
      }
      return;
    }

    // 3) 集市页 Market（贝母 6 格 2×3；立体黄铜小蜗牛余额落在 Market 标牌正下方）
    if (type === "market") {
      const openNow = isSunday() || IS_DEMO;
      const list = marketTab === "sell" ? VEG_SELL_ORDER : MEAT_BUY_ORDER;
      const totalPages = Math.max(1, Math.ceil(list.length / 6));
      if (marketPage > totalPages) marketPage = totalPages;
      const pageItems = list.slice((marketPage - 1) * 6, marketPage * 6);
      const coins = d.coins || 0;

      const slotsHtml = BOOK6_SLOTS.map(([l, t, w, h], idx) => {
        const name = pageItems[idx];
        if (!name) return "";
        const it = ITEMS[name];
        const qty = basket[name] || 0;
        const isSell = marketTab === "sell";
        const capHtml = isSell
          ? `${itemLabel(name)}×${qty}`
          : `<span>${itemLabel(name)}</span><span class="grid6-mprice"><img src="${BRASS_SNAIL_URL}" alt="">${it.buy}</span>`;
        const scStyle = it.scale ? ` style="transform:scale(${it.scale});"` : "";
        const catCls = it.cat ? `is-${it.cat}` : "";

        return `
          <div class="grid6-slot ${catCls} ${isSell && qty === 0 ? "dim" : ""}" data-mact="${isSell ? "sell" : "buy"}" data-mitem="${name}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
            <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
            <div class="grid6-pic">
              <img class="slot-item-fg" src="${it.icon}" alt="${itemLabel(name)}"${scStyle}>
            </div>
            <div class="grid6-cap">${capHtml}</div>
          </div>
        `;
      }).join("");

      const cornerCoinHtml = `
        <div class="book-corner-coin" aria-label="小蜗牛币余额">
          <img src="${BRASS_SNAIL_URL}" alt="">
          <span>${coins}</span>
        </div>
      `;

      shell.innerHTML = renderBookChrome("market", {
        sideTabs: [
          { key: "sell", label: "卖菜", active: marketTab === "sell" },
          { key: "buy", label: "买肉", active: marketTab === "buy" },
        ],
        slotsHtml,
        extraHtml: cornerCoinHtml,
        page: marketPage,
        totalPages,
        pgCfg: PG5_CFG,
      });

      bindBookCommon(shell, v => {
        if (v === "prev") marketPage = Math.max(1, marketPage - 1);
        else if (v === "next") marketPage = Math.min(totalPages, marketPage + 1);
        else marketPage = Number(v);
        renderModalContent("market");
      });

      const switchMarketTab = tab => {
        marketTab = tab;
        marketPage = 1;
        SFX.pop();
        renderModalContent("market");
      };
      shell.querySelectorAll("[data-stab]").forEach(el => { el.onclick = () => switchMarketTab(el.dataset.stab); });

      shell.querySelectorAll("[data-mitem]").forEach(el => {
        el.onclick = async () => {
          const name = el.dataset.mitem;
          const act = el.dataset.mact;
          const it = ITEMS[name];
          if (!openNow) {
            SFX.pop();
            window.HONGLIBA && window.HONGLIBA.toast("海边集市周日开张，今天先逛逛～");
            return;
          }
          if (act === "sell") {
            if ((getData().basket[name] || 0) <= 0) {
              SFX.bad();
              window.HONGLIBA && window.HONGLIBA.toast(`菜篮里没有${itemLabel(name)}啦`);
              return;
            }
            SFX.coin();
            await saveData(data => {
              data.basket[name] = Math.max(0, (data.basket[name] || 0) - 1);
              data.coins = (data.coins || 0) + it.sell;
            }, `红篱笆集市：卖出 1 份${itemLabel(name)}，得 ${it.sell} 金币`);
            window.HONGLIBA && window.HONGLIBA.toast(`卖出${itemLabel(name)} +${it.sell} 金币`);
          } else {
            const curCoins = getData().coins || 0;
            if (curCoins < it.buy) {
              SFX.bad();
              window.HONGLIBA && window.HONGLIBA.toast(`还差 ${it.buy - curCoins} 枚小蜗牛金币，先卖点菜～`);
              return;
            }
            SFX.coin();
            await saveData(data => {
              data.coins = Math.max(0, (data.coins || 0) - it.buy);
              data.basket[name] = (data.basket[name] || 0) + 1;
            }, `红篱笆集市：花 ${it.buy} 金币买入 1 份${itemLabel(name)}`);
            window.HONGLIBA && window.HONGLIBA.toast(`买到${itemLabel(name)} ×1`);
          }
        };
      });
    }
  }

  // ===== 做菜小游戏引擎 =====
  function updateCookHud() {
    if (!cookState) return;
    const hud = document.getElementById("cook-stars-hud");
    hud.innerHTML = starsHtml(cookState.stars);
  }

  function setBanner() {
    // 顶部步骤介绍横条已移除
  }

  function startCook(recipe, isPractice) {
    cookState = {
      recipe,
      isPractice,
      stars: 3,
      timers: [],
      raf: null,
    };
    document.getElementById("cook-layer").classList.add("show");
    updateCookHud();
    if (recipe.id === "turkey") startTurkeyStep1();
    else if (recipe.id === "wreath") startWreathStep1();
  }

  function clearCookTimers() {
    if (!cookState) return;
    cookState.timers.forEach(t => clearTimeout(t));
    cookState.timers = [];
    if (cookState.raf) cancelAnimationFrame(cookState.raf);
    cookState.raf = null;
  }

  function stopCook() {
    clearCookTimers();
    cookState = null;
    document.getElementById("cook-layer").classList.remove("show");
    document.getElementById("cook-play-area").innerHTML = "";
    document.getElementById("oven-rig").classList.remove("show");
    document.getElementById("oven-dim").classList.remove("show");
    const floorExt = document.getElementById("oven-floor-ext");
    if (floorExt) floorExt.classList.remove("show");
    setScene("overview");
  }

  async function finishCook(isCoal, extraMsg = "") {
    if (!cookState) return;
    clearCookTimers();
    const { recipe, isPractice, stars } = cookState;
    const finalStars = isCoal ? 0 : Math.max(1, stars);
    const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";

    if (isCoal) SFX.coal();
    else SFX.win();

    // 记录进仓库（临时放开做菜看 UI 时不写仓库，免污染真实数据）
    if (!DEV_UNLOCK_COOK) {
      await saveData(data => {
        if (isPractice) {
          if (!IS_DEMO) data.practiceUsed = today;
          data.cookLog.push({ date: today, by: "汐汐", dish: recipe.name, stars: finalStars, coal: false, practice: true });
          return;
        }
        data.cookLog.push({ date: today, by: "汐汐", dish: recipe.name, stars: finalStars, coal: isCoal, practice: false });
        const cb = data.cookbook[recipe.id] || (data.cookbook[recipe.id] = { bestStars: 0, count: 0, coal: [] });
        if (isCoal) {
          cb.coal.push({ date: today, by: "汐汐" });
          if (recipe.id === "turkey") {
            data.tableDish = { name: recipe.coalName, img: recipe.imgCoal, stars: 0, isCoal: true, by: "汐汐", date: today, note: "烤过头啦，火鸡炭委屈巴巴看着你呢。" };
          }
        } else {
          if (!cb.firstDate) { cb.firstDate = today; cb.firstBy = "汐汐"; }
          cb.count = (cb.count || 0) + 1;
          cb.bestStars = Math.max(cb.bestStars || 0, finalStars);
          if (recipe.id === "wreath") {
            data.doorWreath = { active: true, stars: finalStars, date: today, until: "2027-01-01" };
          } else {
            data.tableDish = { name: recipe.name, img: recipe.imgDone, stars: finalStars, isCoal: false, by: "汐汐", date: today, note: "刚出炉的圣诞烤火鸡，肚子里的星星已经飞去小金桂啦！" };
          }
        }
      }, `红篱笆厨房：${isPractice ? "练习" : "完成"}《${recipe.name}》${isCoal ? "（变炭）" : `（${finalStars}星）`}`);
    }

    // 如果是烤火鸡成功，调用给桑尼预留的飞星口子
    if (!isCoal && recipe.id === "turkey") {
      try { window.onTurkeyServed && window.onTurkeyServed(finalStars); } catch (_) {}
    }

    // 使用汐汐上传的贝母结算卡（1122×1402 原图无损，全页苹方细体，“回厨房”写在玫瑰花条纹下面）
    const resTitle = isCoal ? `变成${recipe.coalName}啦` : (isPractice ? "练习完成" : "大餐出炉");
    const imgSrc = isCoal ? recipe.imgCoal : recipe.imgDone;
    const noteHtml = isPractice
      ? `<span>这次练习的手感能拿到 ${finalStars} 颗星！${extraMsg ? " " + extraMsg : ""}</span><span>练习不扣食材、不进图鉴</span>`
      : isCoal
        ? `<span>糊了……这盘炭也记进本子里了</span>`
        : recipe.id === "wreath"
          ? `<span>已经稳稳挂到红篱笆上啦</span><span>一直挂到元旦，回田里看看吧</span>`
          : `<span>星星飞向小金桂啦</span><span>烤火鸡已摆上露台小桌</span>`;
    const actionText = !isPractice && !isCoal ? "回田里看看" : "回厨房";

    currentModal = "result";
    const shell = document.getElementById("k-modal-shell");
    shell.innerHTML = `
      <div class="result-pearl-card">
        <button class="result-pearl-close" id="res-x" aria-label="关闭"></button>
        <div class="result-pearl-title">${resTitle}</div>
        <div class="result-pearl-hero"><img src="${imgSrc}" alt="${recipe.name}"></div>
        ${isCoal ? "" : `<div class="result-pearl-stars">${starsHtml(finalStars)}</div>`}
        <div class="result-pearl-note">${noteHtml}</div>
        <button class="result-pearl-action" id="res-ok">${actionText}</button>
      </div>
    `;
    document.getElementById("k-modal-mask").classList.add("show");

    const finishExit = (goGarden) => {
      SFX.pop();
      closeModal();
      stopCook();
      if (goGarden) closeKitchen();
    };
    document.getElementById("res-ok").onclick = () => finishExit(!isPractice && !isCoal);
    document.getElementById("res-x").onclick = () => finishExit(false);
  }

  // ===== 通用工位步骤：水槽搓洗（半透明流动细水流＋不规则棕色污渍＋白泡泡渐淡＋闪光滑向沥水板，不扣星不变炭） =====
  const MUD_PATHS = [
    "M13,18 C11,11 19,6 27,9 C32,5 42,7 45,14 C51,18 49,28 42,31 C40,38 30,41 23,37 C15,40 8,34 10,27 C6,24 8,19 13,18 Z",
    "M10,21 C14,12 24,8 34,11 C40,7 49,13 47,21 C51,27 44,36 35,34 C29,41 18,39 15,32 C8,31 7,25 10,21 Z",
    "M16,12 C23,6 34,8 38,14 C46,14 50,23 44,29 C46,36 37,41 30,37 C22,42 12,37 13,29 C7,25 9,15 16,12 Z",
    "M12,15 C19,9 30,11 36,8 C44,10 49,19 44,26 C48,33 39,39 31,36 C25,40 16,37 14,30 C7,28 7,19 12,15 Z",
    "M18,10 C27,6 38,10 42,17 C49,21 47,32 39,34 C34,41 22,40 18,33 C10,33 7,24 12,18 C11,14 14,11 18,10 Z",
  ];
  const MUD_SKIN_PRESETS = {
    "土豆": [
      { l: 24, t: 40, s: 21 },
      { l: 55, t: 31, s: 16 },
      { l: 39, t: 55, s: 24 },
      { l: 72, t: 54, s: 18 },
      { l: 28, t: 70, s: 17 },
      { l: 56, t: 73, s: 20 },
    ],
    "胡萝卜": [
      { l: 47, t: 54, s: 18 },
      { l: 33, t: 62, s: 22 },
      { l: 49, t: 67, s: 16 },
      { l: 26, t: 74, s: 19 },
      { l: 39, t: 79, s: 17 },
      { l: 21, t: 85, s: 15 },
    ],
    default: [
      { l: 34, t: 38, s: 20 },
      { l: 61, t: 35, s: 18 },
      { l: 48, t: 54, s: 23 },
      { l: 34, t: 65, s: 17 },
      { l: 62, t: 62, s: 19 },
    ],
  };

  function makeMudSvg(pathIdx, uid) {
    const d = MUD_PATHS[pathIdx % MUD_PATHS.length];
    const fid = `mud-blur-${uid}`;
    return `
      <svg viewBox="0 0 56 48" preserveAspectRatio="none">
        <defs>
          <filter id="${fid}" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.35"></feGaussianBlur>
          </filter>
        </defs>
        <g filter="url(#${fid})">
          <path d="${d}" fill="rgba(96, 58, 26, 0.62)"></path>
          <path d="${d}" fill="rgba(72, 42, 18, 0.44)" transform="translate(5,4) scale(0.76)"></path>
        </g>
        <circle cx="17" cy="19" r="1.9" fill="rgba(68, 38, 16, 0.46)"></circle>
        <circle cx="37" cy="25" r="1.5" fill="rgba(68, 38, 16, 0.42)"></circle>
        <circle cx="28" cy="33" r="1.3" fill="rgba(68, 38, 16, 0.38)"></circle>
        <circle cx="43" cy="16" r="1.1" fill="rgba(78, 46, 20, 0.36)"></circle>
      </svg>
    `;
  }

  function startWashStep(items, stepTitle, onDone) {
    clearCookTimers();
    setScene("sink");
    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="cook-stage-frame" id="cook-stage-frame">
        <canvas class="water-fx-canvas" id="water-fx-cv"></canvas>
        <div class="drain-slot" id="wash-drain"></div>
        <div class="wash-zone" id="wash-zone"></div>
      </div>
    `;
    syncCookStageFrame();

    const frame = document.getElementById("cook-stage-frame");
    const waterCv = document.getElementById("water-fx-cv");
    const wctx = waterCv.getContext("2d");
    const zone = document.getElementById("wash-zone");
    const drain = document.getElementById("wash-drain");

    let idx = 0;
    let scrubbing = false;
    let lastPtr = null;
    let lastBubbleT = 0;
    let lastSoundT = 0;
    let transitioning = false;
    let activeSpots = [];

    // 流动半透明细水流＋落到菜上溅出的小水花
    const splashes = [];
    let waterPhase = 0;
    let prevWaterT = performance.now();

    function syncWaterCanvas() {
      const r = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.max(1, Math.round(r.width * dpr));
      const th = Math.max(1, Math.round(r.height * dpr));
      if (waterCv.width !== tw || waterCv.height !== th) {
        waterCv.width = tw;
        waterCv.height = th;
      }
      return { w: r.width, h: r.height, dpr };
    }

    function tickWater(now) {
      if (!cookState || !document.getElementById("water-fx-cv")) return;
      const dt = Math.min(0.05, (now - prevWaterT) / 1000);
      prevWaterT = now;
      waterPhase += dt * 11;

      const { w, h, dpr } = syncWaterCanvas();
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wctx.clearRect(0, 0, w, h);

      // 精确对齐水龙头弯嘴出口 (65.6%, 47.2%)
      const sx = w * 0.656;
      const sy = h * 0.472;
      let hitY = h * 0.575;
      const vegEl = document.getElementById("wash-veg");
      if (vegEl && !transitioning) {
        const fr = frame.getBoundingClientRect();
        const vr = vegEl.getBoundingClientRect();
        if (vr.height > 10) {
          const yFrac = vegEl.alt === "胡萝卜" ? 0.54 : 0.28;
          hitY = Math.max(sy + 18, Math.min(h * 0.64, (vr.top - fr.top) + vr.height * yFrac));
        }
      } else if (transitioning) {
        hitY = h * 0.635;
      }
      const len = Math.max(20, hitY - sy);
      const baseHalf = Math.max(2.2, w * 0.0085);

      // 外层半透明水膜（有轻微摆动和收腰流动感）
      wctx.save();
      const grad = wctx.createLinearGradient(sx, sy, sx, hitY);
      grad.addColorStop(0, "rgba(235, 250, 255, 0.48)");
      grad.addColorStop(0.55, "rgba(195, 236, 252, 0.34)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0.52)");
      wctx.fillStyle = grad;
      wctx.beginPath();
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const f = i / steps;
        const y = sy + len * f;
        const wobble = Math.sin(waterPhase - f * 6.5) * (0.9 + f * 1.1);
        const hw = baseHalf * (1.08 - f * 0.22 + Math.sin(waterPhase * 1.3 - f * 9) * 0.12);
        if (i === 0) wctx.moveTo(sx - hw + wobble, y);
        else wctx.lineTo(sx - hw + wobble, y);
      }
      for (let i = steps; i >= 0; i--) {
        const f = i / steps;
        const y = sy + len * f;
        const wobble = Math.sin(waterPhase - f * 6.5) * (0.9 + f * 1.1);
        const hw = baseHalf * (1.08 - f * 0.22 + Math.cos(waterPhase * 1.2 - f * 8.5) * 0.12);
        wctx.lineTo(sx + hw + wobble, y);
      }
      wctx.closePath();
      wctx.fill();

      // 内部两道流动银白水丝
      wctx.lineCap = "round";
      for (let s = 0; s < 2; s++) {
        const offset = (s === 0 ? -0.35 : 0.32) * baseHalf;
        wctx.strokeStyle = s === 0 ? "rgba(255, 255, 255, 0.62)" : "rgba(220, 246, 255, 0.45)";
        wctx.lineWidth = s === 0 ? 1.35 : 1.0;
        wctx.setLineDash([len * 0.22, len * 0.16]);
        wctx.lineDashOffset = -(waterPhase * 10 + s * 14);
        wctx.beginPath();
        for (let i = 0; i <= 10; i++) {
          const f = i / 10;
          const y = sy + len * f;
          const wobble = Math.sin(waterPhase - f * 6.5 + s) * (0.7 + f * 0.9);
          if (i === 0) wctx.moveTo(sx + offset + wobble, y);
          else wctx.lineTo(sx + offset + wobble, y);
        }
        wctx.stroke();
      }
      wctx.setLineDash([]);

      // 落水点薄水雾与轻溅水环
      const halo = wctx.createRadialGradient(sx, hitY, 1, sx, hitY, baseHalf * 3.8);
      halo.addColorStop(0, "rgba(255, 255, 255, 0.62)");
      halo.addColorStop(0.55, "rgba(218, 246, 255, 0.26)");
      halo.addColorStop(1, "rgba(218, 246, 255, 0)");
      wctx.fillStyle = halo;
      wctx.beginPath();
      wctx.ellipse(sx, hitY, baseHalf * 3.8, baseHalf * 1.9, 0, 0, Math.PI * 2);
      wctx.fill();

      // 持续溅出细小水花颗粒
      if (Math.random() < 0.72) {
        const side = Math.random() < 0.5 ? -1 : 1;
        splashes.push({
          x: sx + (Math.random() - 0.5) * baseHalf * 2.2,
          y: hitY,
          vx: side * (16 + Math.random() * 36),
          vy: -(28 + Math.random() * 44),
          r: 1.2 + Math.random() * 1.9,
          life: 0,
          maxLife: 0.26 + Math.random() * 0.22,
        });
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const p = splashes[i];
        p.life += dt;
        if (p.life >= p.maxLife) { splashes.splice(i, 1); continue; }
        p.vy += 210 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = (1 - p.life / p.maxLife) * 0.72;
        wctx.fillStyle = `rgba(240, 252, 255, ${alpha.toFixed(3)})`;
        wctx.beginPath();
        wctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        wctx.fill();
      }
      wctx.restore();

      cookState.raf = requestAnimationFrame(tickWater);
    }

    function spawnShineGlints(wrapEl) {
      const pts = [
        { l: 24, t: 28, d: 0 },
        { l: 74, t: 26, d: 70 },
        { l: 52, t: 50, d: 130 },
        { l: 34, t: 72, d: 180 },
      ];
      pts.forEach(p => {
        cookState.timers.push(setTimeout(() => {
          if (!wrapEl || !wrapEl.isConnected) return;
          const g = document.createElement("div");
          g.className = "wash-shine-glint";
          g.style.left = p.l + "%";
          g.style.top = p.t + "%";
          g.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="#fffdf0" opacity="0.95"/></svg>`;
          wrapEl.appendChild(g);
          setTimeout(() => g.remove(), 480);
        }, p.d));
      });
    }

    function loadVeg() {
      if (!cookState) return;
      if (idx >= items.length) {
        if (cookState.raf) { cancelAnimationFrame(cookState.raf); cookState.raf = null; }
        window.HONGLIBA && window.HONGLIBA.toast("洗得干干净净，去案板备菜啦！");
        cookState.timers.push(setTimeout(() => onDone(), 460));
        return;
      }
      transitioning = false;
      zone.style.transition = "none";
      zone.classList.remove("sliding-out");
      void zone.offsetWidth;
      zone.style.transition = "";

      const it = items[idx];
      setBanner(stepTitle, `来回搓掉${it.name}表皮的泥渍（第 ${idx + 1}/${items.length} 样）`);
      zone.classList.toggle("is-carrot", it.name === "胡萝卜");

      const preset = MUD_SKIN_PRESETS[it.name] || MUD_SKIN_PRESETS.default;
      const count = Math.min(preset.length, 4 + Math.floor(Math.random() * 3)); // 4~6 处
      const picked = preset.slice().sort(() => Math.random() - 0.5).slice(0, count);

      zone.innerHTML = `
        <div class="wash-veg-wrap" id="wash-veg-wrap">
          <img class="wash-veg" id="wash-veg" src="${it.img}" alt="${it.name}">
          ${picked.map((p, i) => {
            const jx = (Math.random() - 0.5) * 3.5;
            const jy = (Math.random() - 0.5) * 3.5;
            const szW = p.s * (0.88 + Math.random() * 0.28);
            const szH = szW * (0.68 + Math.random() * 0.34);
            const rot = Math.round(Math.random() * 360);
            const baseOp = +(0.68 + Math.random() * 0.16).toFixed(2);
            return `<div class="mud-smudge" data-mud="${i}" data-baseop="${baseOp}" style="left:${(p.l + jx).toFixed(1)}%;top:${(p.t + jy).toFixed(1)}%;width:${szW.toFixed(1)}%;height:${szH.toFixed(1)}%;opacity:${baseOp};transform:translate(-50%,-50%) rotate(${rot}deg);">${makeMudSvg(i + Math.floor(Math.random() * 3), `${idx}-${i}`)}</div>`;
          }).join("")}
        </div>
      `;

      activeSpots = Array.from(zone.querySelectorAll(".mud-smudge")).map(el => ({
        el,
        dirt: 1,
        baseOp: Number(el.dataset.baseop || 0.68),
      }));
    }

    function scrubAt(clientX, clientY, moveDist) {
      if (transitioning || !cookState) return;
      const now = performance.now();
      let touchedDirty = false;
      let dirtyLeft = 0;

      activeSpots.forEach(sp => {
        if (sp.dirt <= 0) return;
        const r = sp.el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const hitR = Math.max(28, Math.max(r.width, r.height) * 0.95);
        if (Math.hypot(clientX - cx, clientY - cy) <= hitR) {
          touchedDirty = true;
          const delta = moveDist > 0 ? Math.min(0.28, moveDist / 105) : 0.16;
          sp.dirt = Math.max(0, sp.dirt - delta);
          sp.el.style.opacity = (sp.dirt * sp.baseOp).toFixed(3);
          if (sp.dirt < 0.35) {
            sp.el.style.filter = `blur(${((1 - sp.dirt / 0.35) * 1.4).toFixed(1)}px)`;
          }
          if (sp.dirt <= 0) {
            sp.el.style.opacity = "0";
          }
        }
        if (sp.dirt > 0) dirtyLeft++;
      });

      if (touchedDirty) {
        if (now - lastBubbleT > 48) {
          lastBubbleT = now;
          spawnSoapBubble(clientX, clientY);
          if (Math.random() < 0.55) spawnSoapBubble(clientX + (Math.random() - 0.5) * 16, clientY + (Math.random() - 0.5) * 12);
        }
        if (now - lastSoundT > 140) {
          lastSoundT = now;
          SFX.splash();
        }
      } else if (now - lastBubbleT > 110 && moveDist > 6) {
        lastBubbleT = now;
        spawnSoapBubble(clientX, clientY);
      }

      if (dirtyLeft === 0 && !transitioning) {
        transitioning = true;
        scrubbing = false;
        const wrap = document.getElementById("wash-veg-wrap");
        if (wrap) {
          wrap.classList.add("clean");
          spawnShineGlints(wrap);
        }
        SFX.ding();
        const doneItem = items[idx];

        // 菜先闪一下光，再平滑滑到左边木沥水板
        cookState.timers.push(setTimeout(() => {
          if (!cookState) return;
          zone.classList.add("sliding-out");
        }, 360));

        cookState.timers.push(setTimeout(() => {
          if (!cookState) return;
          const img = document.createElement("img");
          img.src = doneItem.img;
          img.alt = doneItem.name;
          drain.appendChild(img);
          idx++;
          loadVeg();
        }, 900));
      }
    }

    zone.addEventListener("pointerdown", e => {
      if (transitioning) return;
      e.preventDefault();
      zone.setPointerCapture(e.pointerId);
      scrubbing = true;
      lastPtr = { x: e.clientX, y: e.clientY };
      scrubAt(e.clientX, e.clientY, 0);
    });
    zone.addEventListener("pointermove", e => {
      if (!scrubbing) return;
      const dist = lastPtr ? Math.hypot(e.clientX - lastPtr.x, e.clientY - lastPtr.y) : 0;
      lastPtr = { x: e.clientX, y: e.clientY };
      scrubAt(e.clientX, e.clientY, dist);
    });
    zone.addEventListener("pointerup", () => { scrubbing = false; lastPtr = null; });
    zone.addEventListener("pointercancel", () => { scrubbing = false; lastPtr = null; });

    loadVeg();
    cookState.raf = requestAnimationFrame(tickWater);
  }

  // ===== 通用工位步骤：案板金色收窄切线＋真实厨刀（不扣星上限1星，不变炭） =====
  function startCutStep(tasks, opts, onDone) {
    clearCookTimers();
    setScene("board");
    const area = document.getElementById("cook-play-area");
    const stepTitle = (opts && opts.title) || "第二步 · 案板切菜";
    let bowlIndex = (opts && opts.startBowlIndex) || 1;

    area.innerHTML = `
      <div class="cook-stage-frame" id="cook-stage-frame">
        <div class="cut-counter-float" id="cut-counter"></div>
        <div class="board-basket-peek" id="cut-basket"></div>
        ${opts && opts.initialBowl1Img ? `<img class="board-bowl-peek board-bowl-1" src="${opts.initialBowl1Img}" alt="">` : ""}
        <div class="cut-stage" id="cut-stage">
          <img class="cut-veg-img" id="cut-veg-img" src="" alt="">
          <canvas class="cut-canvas" id="cut-cv"></canvas>
          <div class="cut-feedback" id="cut-fb"></div>
        </div>
        <img class="board-knife" id="cut-knife" src="img/kitchen/tool-knife.png?v=2" alt="厨刀">
      </div>
    `;
    syncCookStageFrame();

    const frame = document.getElementById("cook-stage-frame");
    const stage = document.getElementById("cut-stage");
    const vegImg = document.getElementById("cut-veg-img");
    const cv = document.getElementById("cut-cv");
    const ctx = cv.getContext("2d");
    const fbEl = document.getElementById("cut-fb");
    const counterEl = document.getElementById("cut-counter");
    const basketEl = document.getElementById("cut-basket");
    const knifeEl = document.getElementById("cut-knife");

    const SHRINK_DUR = 1500; // 发光范围 1.5 秒收窄到与切线同宽
    const PEAK_GRACE = 180;  // 最窄瞬间闪亮一下，提示最佳下刀时机
    const PAUSE_MS = 500;    // 每刀之间停 0.5 秒

    let taskIdx = 0;
    let cutIdx = 0;
    let mistakes = 0;
    let starDeducted = false;
    let phase = "idle"; // idle | active | pause | done
    let cutStartT = 0;
    let curLine = null;
    let slicing = false;
    let judgedThisStroke = false;
    let swipePts = [];
    let glintTrail = []; // 很淡的银白刀光轨迹
    let bowlEls = {};

    function updateCutCounter(task) {
      if (!counterEl || !task) return;
      const kindLabel = task.mode === "slice" ? "片" : "块";
      const curNum = Math.min(cutIdx + 1, task.cuts || 4);
      counterEl.textContent = `切${task.name}${kindLabel} ${curNum} / ${task.cuts || 4} 刀`;
    }

    function syncCutCanvas() {
      const r = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(220, Math.round(r.width));
      const ch = Math.max(120, Math.round(r.height));
      if (cv.width !== Math.round(cw * dpr) || cv.height !== Math.round(ch * dpr)) {
        cv.width = Math.round(cw * dpr);
        cv.height = Math.round(ch * dpr);
      }
      return { cw, ch, dpr };
    }

    function showFeedback(text, kind = "ok") {
      if (!fbEl) return;
      fbEl.textContent = text;
      fbEl.style.color = kind === "perfect" ? "#ffe680" : (kind === "bad" ? "#ffd2c2" : "#fff7dc");
      clearTimeout(fbEl._t);
      fbEl._t = setTimeout(() => { if (fbEl) fbEl.textContent = ""; }, 780);
    }

    function recordMistake(msg) {
      mistakes++;
      SFX.bad();
      showFeedback(msg, "bad");
      vegImg.classList.remove("shake");
      void vegImg.offsetWidth;
      vegImg.classList.add("shake");
      if (mistakes === 3 && !starDeducted) {
        starDeducted = true;
        cookState.stars = Math.max(1, cookState.stars - 1);
        updateCookHud();
        window.HONGLIBA && window.HONGLIBA.toast("失误累计 3 次，扣 1 颗星");
      }
    }

    function placeKnifeRest() {
      if (!knifeEl) return;
      knifeEl.classList.remove("active", "chopping");
      knifeEl.style.left = "";
      knifeEl.style.top = "";
    }

    function moveKnifeToPointer(clientX, clientY) {
      if (!knifeEl || !frame) return;
      const fr = frame.getBoundingClientRect();
      if (!fr.width || !fr.height) return;
      const lx = ((clientX - fr.left) / fr.width) * 100;
      const ly = ((clientY - fr.top) / fr.height) * 100;
      knifeEl.style.left = lx.toFixed(2) + "%";
      knifeEl.style.top = ly.toFixed(2) + "%";
    }

    function updateBowlFill(task, doneCuts) {
      const key = "bowl-" + taskIdx;
      const bowlCls = bowlIndex <= 1 ? "board-bowl-1" : "board-bowl-2";
      let el = bowlEls[key];
      if (!el) {
        el = document.createElement("img");
        el.src = task.cutImg;
        el.alt = task.name;
        el.className = `board-bowl-peek ${bowlCls}`;
        frame.appendChild(el);
        bowlEls[key] = el;
      }
      const ratio = Math.min(1, doneCuts / (task.cuts || 4));
      const sc = 0.56 + ratio * 0.44;
      el.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)})`;
    }

    function makeCutLine(task, idx) {
      const { cw, ch } = syncCutCanvas();
      const angles = [-12, 10, -8, 13, -10];
      const deg = angles[idx % angles.length];
      const rad = (deg * Math.PI) / 180;
      const isCarrot = task.name === "胡萝卜";
      const cx = cw * (isCarrot ? 0.39 : 0.44) + ((idx % 2 === 0 ? -1 : 1) * cw * 0.025);
      const cy = ch * (isCarrot ? 0.60 : 0.52);
      const len = Math.min(cw * 0.34, ch * 0.72);
      const ux = Math.sin(rad);
      const uy = Math.cos(rad);
      const half = len * 0.5;
      return {
        ax: cx - ux * half,
        ay: cy - uy * half,
        bx: cx + ux * half,
        by: cy + uy * half,
        cx, cy, ux, uy, len,
        maxHalfW: Math.max(38, Math.min(64, cw * 0.17)),
      };
    }

    // 线段相交判定（手指划过切线即可，不要求描线）
    function segCross(a, b, c, d) {
      const ccw = (p1, p2, p3) => (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
      return (ccw(a, c, d) !== ccw(b, c, d)) && (ccw(a, b, c) !== ccw(a, b, d));
    }

    function checkSwipeCrossed(pts, ln) {
      if (!ln || pts.length < 2) return false;
      let totalLen = 0;
      for (let i = 1; i < pts.length; i++) {
        totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      }
      if (totalLen < 20) return false;

      // 切线两端适度外扩，便于手机手指利落划过
      const pad = 22;
      const extA = { x: ln.ax - ln.ux * pad, y: ln.ay - ln.uy * pad };
      const extB = { x: ln.bx + ln.ux * pad, y: ln.by + ln.uy * pad };

      for (let i = 1; i < pts.length; i++) {
        if (segCross(pts[i - 1], pts[i], extA, extB)) return true;
      }

      // 顺着切线方向直接划过菜身同样生效
      let nearCount = 0;
      let minT = Infinity, maxT = -Infinity;
      for (const p of pts) {
        const vx = p.x - ln.ax, vy = p.y - ln.ay;
        const proj = vx * ln.ux + vy * ln.uy;
        const perp = Math.abs(vx * (-ln.uy) + vy * ln.ux);
        if (perp <= 30 && proj >= -20 && proj <= ln.len + 20) {
          nearCount++;
          if (proj < minT) minT = proj;
          if (proj > maxT) maxT = proj;
        }
      }
      return nearCount >= 2 && (maxT - minT) >= 26;
    }

    function spawnNextCut() {
      if (!cookState || phase === "done") return;
      const task = tasks[taskIdx];
      if (!task) return;
      vegImg.src = task.wholeImg;
      vegImg.alt = task.name;
      vegImg.classList.remove("cut-pop", "shake");
      curLine = makeCutLine(task, cutIdx);
      cutStartT = performance.now();
      phase = "active";
      updateCutCounter(task);
    }

    function loadTask() {
      if (!cookState) return;
      if (taskIdx >= tasks.length) {
        phase = "done";
        placeKnifeRest();
        if (cookState.raf) { cancelAnimationFrame(cookState.raf); cookState.raf = null; }
        cookState.timers.push(setTimeout(() => onDone(), 420));
        return;
      }
      const task = tasks[taskIdx];
      task.cuts = task.cuts || CUT_COUNTS[task.mode || "chunk"] || 4;
      cutIdx = 0;
      basketEl.innerHTML = tasks.slice(taskIdx + 1)
        .map(t => `<img src="${t.wholeImg}" alt="${t.name}">`).join("");
      vegImg.src = task.wholeImg;
      vegImg.alt = task.name;
      updateCutCounter(task);
      phase = "pause";
      curLine = null;
      cookState.timers.push(setTimeout(() => spawnNextCut(), 320));
    }

    function handleCutAttempt(now) {
      if (phase !== "active" || !curLine || !cookState) return;
      const elapsed = now - cutStartT;
      const ratio = elapsed / SHRINK_DUR;
      const task = tasks[taskIdx];

      // 太早划
      if (ratio < 0.36) {
        phase = "pause";
        curLine = null;
        recordMistake("太早啦");
        cookState.timers.push(setTimeout(() => placeKnifeRest(), 150));
        cookState.timers.push(setTimeout(() => spawnNextCut(), PAUSE_MS));
        return;
      }

      // 完美或还行：换上汐汐画的切开原图，无白线，播咔嚓声，刀落回右边
      phase = "pause";
      curLine = null;
      const isPerfect = ratio >= 0.72;
      SFX.chop();
      if (isPerfect) tone(1180, 0.11, "sine", 0.055, 0.03);
      showFeedback(isPerfect ? "完美！" : "还行", isPerfect ? "perfect" : "ok");

      if (knifeEl) {
        knifeEl.classList.add("chopping");
        cookState.timers.push(setTimeout(() => placeKnifeRest(), 140));
      }

      // 立刻切换为汐汐画的对应切开素材
      vegImg.src = task.cutImg;
      vegImg.classList.remove("cut-pop");
      void vegImg.offsetWidth;
      vegImg.classList.add("cut-pop");

      cutIdx++;
      updateBowlFill(task, cutIdx);

      if (cutIdx >= task.cuts) {
        SFX.ding();
        bowlIndex++;
        cookState.timers.push(setTimeout(() => {
          taskIdx++;
          loadTask();
        }, PAUSE_MS + 120));
      } else {
        cookState.timers.push(setTimeout(() => spawnNextCut(), PAUSE_MS));
      }
    }

    function renderCutFrame(now) {
      if (!cookState || phase === "done" || !document.getElementById("cut-cv")) return;
      const { cw, ch, dpr } = syncCutCanvas();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // 1) 柔和珍珠白微带粉半透明光带（无细线描边，边缘模糊发散）＋深金棕色中心切线＋收窄到最窄瞬间闪亮
      if (phase === "active" && curLine) {
        const elapsed = now - cutStartT;
        if (elapsed > SHRINK_DUR + PEAK_GRACE) {
          phase = "pause";
          curLine = null;
          recordMistake("错过了");
          cookState.timers.push(setTimeout(() => spawnNextCut(), PAUSE_MS));
        } else {
          const progress = Math.min(1, elapsed / SHRINK_DUR);
          const halfW = Math.max(2.2, curLine.maxHalfW * (1 - progress));
          const halfL = curLine.len * 0.5;
          const angle = Math.atan2(curLine.uy, curLine.ux);
          // 收窄到与切线同宽瞬间的闪亮脉冲（0..1）
          let peakFlash = 0;
          if (elapsed >= SHRINK_DUR * 0.86) {
            const fp = Math.min(1, (elapsed - SHRINK_DUR * 0.86) / (SHRINK_DUR * 0.14 + PEAK_GRACE));
            peakFlash = Math.sin(fp * Math.PI);
          }

          ctx.save();
          ctx.translate(curLine.cx, curLine.cy);
          ctx.rotate(angle);

          // 外层发散柔和光晕（无任何描边，靠多层径向渐变自然模糊羽化）
          ctx.save();
          ctx.scale(halfL * 1.18, Math.max(12, halfW * 1.52));
          const outerG = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          outerG.addColorStop(0, `rgba(255, 246, 250, ${(0.62 + peakFlash * 0.30).toFixed(3)})`);
          outerG.addColorStop(0.45, `rgba(255, 222, 236, ${(0.44 + peakFlash * 0.24).toFixed(3)})`);
          outerG.addColorStop(0.78, `rgba(255, 208, 228, ${(0.18 + peakFlash * 0.12).toFixed(3)})`);
          outerG.addColorStop(1, "rgba(255, 208, 228, 0)");
          ctx.fillStyle = outerG;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 主体收窄光带（珍珠白微带粉，边缘柔软发散，在土豆和胡萝卜上都清晰可见）
          ctx.save();
          ctx.scale(halfL * 1.02, Math.max(4.5, halfW));
          const coreG = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
          coreG.addColorStop(0, `rgba(255, 253, 254, ${(0.84 + peakFlash * 0.16).toFixed(3)})`);
          coreG.addColorStop(0.58, `rgba(255, 234, 243, ${(0.68 + peakFlash * 0.18).toFixed(3)})`);
          coreG.addColorStop(0.86, `rgba(255, 218, 234, ${(0.28 + peakFlash * 0.14).toFixed(3)})`);
          coreG.addColorStop(1, "rgba(255, 218, 234, 0)");
          ctx.fillStyle = coreG;
          ctx.beginPath();
          ctx.arc(0, 0, 1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // 中心深金棕色细切线
          ctx.lineCap = "round";
          ctx.strokeStyle = "#6e441f";
          ctx.lineWidth = 2.0;
          ctx.shadowColor = "rgba(255, 244, 248, 0.85)";
          ctx.shadowBlur = 5;
          ctx.beginPath();
          ctx.moveTo(-halfL * 0.90, 0);
          ctx.lineTo(halfL * 0.90, 0);
          ctx.stroke();

          // 收窄到最窄瞬间：沿切线闪亮一下，提示最佳下刀时机
          if (peakFlash > 0.05) {
            ctx.strokeStyle = `rgba(255, 250, 252, ${(peakFlash * 0.95).toFixed(3)})`;
            ctx.lineWidth = 2.4 + peakFlash * 2.6;
            ctx.shadowColor = "rgba(255, 230, 242, 0.98)";
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(-halfL * 0.96, 0);
            ctx.lineTo(halfL * 0.96, 0);
            ctx.stroke();

            // 切线中心一闪小小的珍珠星芒
            const sr = 6 + peakFlash * 9;
            ctx.fillStyle = `rgba(255, 252, 254, ${(peakFlash * 0.95).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(0, -sr);
            ctx.quadraticCurveTo(0, 0, sr * 0.72, 0);
            ctx.quadraticCurveTo(0, 0, 0, sr);
            ctx.quadraticCurveTo(0, 0, -sr * 0.72, 0);
            ctx.quadraticCurveTo(0, 0, 0, -sr);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      // 2) 随真实厨刀滑过菜身留下的很淡银白刀光
      glintTrail = glintTrail.filter(p => now - p.t < 210);
      if (glintTrail.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 1; i < glintTrail.length; i++) {
          const p0 = glintTrail[i - 1], p1 = glintTrail[i];
          const age = (now - p1.t) / 210;
          const a = Math.max(0, (1 - age) * 0.34);
          ctx.strokeStyle = `rgba(240, 248, 255, ${a.toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, (1 - age) * 3.4);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      cookState.raf = requestAnimationFrame(renderCutFrame);
    }

    function getPt(e) {
      const r = cv.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
    }

    cv.addEventListener("pointerdown", e => {
      if (!cookState || phase === "done") return;
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      slicing = true;
      judgedThisStroke = false;
      const pt = getPt(e);
      swipePts = [pt];
      glintTrail = [pt];
      knifeEl.classList.remove("chopping");
      knifeEl.classList.add("active");
      moveKnifeToPointer(e.clientX, e.clientY);
    });

    cv.addEventListener("pointermove", e => {
      if (!slicing || !cookState) return;
      const pt = getPt(e);
      swipePts.push(pt);
      glintTrail.push(pt);
      moveKnifeToPointer(e.clientX, e.clientY);
      if (phase === "active" && !judgedThisStroke && checkSwipeCrossed(swipePts, curLine)) {
        judgedThisStroke = true;
        handleCutAttempt(performance.now());
      }
    });

    function endStroke(e) {
      if (!slicing) return;
      if (e && phase === "active" && !judgedThisStroke) {
        const pt = getPt(e);
        swipePts.push(pt);
        if (checkSwipeCrossed(swipePts, curLine)) {
          judgedThisStroke = true;
          handleCutAttempt(performance.now());
        }
      }
      slicing = false;
      if (!judgedThisStroke) placeKnifeRest();
    }
    cv.addEventListener("pointerup", endStroke);
    cv.addEventListener("pointercancel", () => { slicing = false; placeKnifeRest(); });

    loadTask();
    cookState.raf = requestAnimationFrame(renderCutFrame);
  }

  // ---------- 菜谱1：会飞星星的烤火鸡 ----------
  function startTurkeyStep1() {
    startWashStep(
      [
        { name: "土豆",   img: "img/kitchen/veg-potato.png?v=2" },
        { name: "胡萝卜", img: "img/kitchen/veg-carrot.png?v=2" },
      ],
      "第一步 · 水槽洗菜",
      () => startTurkeyStep2()
    );
  }

  function startTurkeyStep2() {
    startCutStep(
      [
        { name: "土豆",   wholeImg: "img/kitchen/veg-potato.png?v=2", cutImg: "img/kitchen/cut-potato.png?v=2", mode: "chunk", cuts: CUT_COUNTS.chunk },
        { name: "胡萝卜", wholeImg: "img/kitchen/veg-carrot.png?v=2", cutImg: "img/kitchen/cut-carrot.png?v=2", mode: "chunk", cuts: CUT_COUNTS.chunk },
      ],
      { title: "第二步 · 案板切块", startBowlIndex: 1 },
      () => startTurkeyStep3()
    );
  }

  function startTurkeyStep3() {
    clearCookTimers();
    setScene("plate");
    setBanner("第三步 · 给火鸡塞料", "从台面两只花瓣小碗里把土豆块、胡萝卜块拖进火鸡肚子");
    const area = document.getElementById("cook-play-area");

    const bowls = {
      potato: { name: "土豆",   img: "img/kitchen/cut-potato.png?v=2", left: 4, total: 4 },
      carrot: { name: "胡萝卜", img: "img/kitchen/cut-carrot.png?v=2", left: 4, total: 4 },
    };
    const pileScaleMap = [0, 0.46, 0.64, 0.82, 1.0];
    const pileShiftMap = [22, 16, 10, 5, 0];

    area.innerHTML = `
      <div class="cook-stage-frame" id="cook-stage-frame">
        <div class="stuff-bowl bowl-potato" data-bowl="potato">
          <img class="stuff-bowl-pile" id="pile-potato" src="${bowls.potato.img}" alt="切好的土豆块">
        </div>
        <div class="stuff-bowl bowl-carrot" data-bowl="carrot">
          <img class="stuff-bowl-pile" id="pile-carrot" src="${bowls.carrot.img}" alt="切好的胡萝卜块">
        </div>
        <div class="stuff-turkey-wrap" id="turkey-wrap">
          <img class="turkey-img" src="img/kitchen/dish-turkey-raw.png?v=2" alt="">
          <div class="turkey-belly-ring" id="belly-ring"></div>
        </div>
      </div>
    `;
    syncCookStageFrame();

    function spawnStarSprinkle() {
      let starTaps = 0;
      setBanner("第三步 · 撒入星光", "轻点上方浮着的星星，点一下撒一颗，连点 3 下藏进火鸡肚子！（0/3）");
      const orb = document.createElement("div");
      orb.className = "special-tap-orb";
      orb.id = "star-orb";
      orb.innerHTML = `<img src="img/kitchen/sp-star.png" alt="星星">`;
      area.appendChild(orb);

      orb.onclick = () => {
        if (starTaps >= 3 || !cookState) return;
        starTaps++;
        SFX.ding();
        const or = orb.getBoundingClientRect();
        const br = document.getElementById("belly-ring").getBoundingClientRect();
        const fx = or.left + or.width / 2, fy = or.top + or.height / 2;
        const tx = br.left + br.width / 2, ty = br.top + br.height / 2;
        spawnSparkleDrop("img/kitchen/sp-star.png", fx, fy, tx, ty);
        spawnSparkleDrop("img/kitchen/sp-star.png", fx + 12, fy - 6, tx, ty);
        setBanner("第三步 · 撒入星光", `已经撒进去了 ${starTaps}/3 颗小星星！`);
        if (starTaps >= 3) {
          orb.style.pointerEvents = "none";
          orb.style.opacity = "0";
          window.HONGLIBA && window.HONGLIBA.toast("三颗星光都藏进火鸡肚子啦！");
          cookState.timers.push(setTimeout(() => startTurkeyStep4(), 650));
        }
      };
    }

    function updateBowlVisual(key) {
      const b = bowls[key];
      const bowlEl = area.querySelector(`.stuff-bowl[data-bowl="${key}"]`);
      const pileEl = document.getElementById(`pile-${key}`);
      if (!pileEl || !bowlEl) return;
      if (b.left <= 0) {
        pileEl.style.opacity = "0";
        pileEl.style.transform = "translateY(22%) scale(0.2)";
        bowlEl.classList.add("empty");
      } else {
        const sc = pileScaleMap[b.left] ?? 1;
        const dy = pileShiftMap[b.left] ?? 0;
        pileEl.style.opacity = "1";
        pileEl.style.transform = `translateY(${dy}%) scale(${sc})`;
      }
      const doneCnt = (bowls.potato.total - bowls.potato.left) + (bowls.carrot.total - bowls.carrot.left);
      const totalCnt = bowls.potato.total + bowls.carrot.total;
      setBanner("第三步 · 给火鸡塞料", `已塞进 ${doneCnt}/${totalCnt} 份（土豆余 ${bowls.potato.left} · 胡萝卜余 ${bowls.carrot.left}）`);
    }

    function launchIntoBelly(key, fromX, fromY) {
      const b = bowls[key];
      if (!b || b.left <= 0) return;
      b.left--;
      updateBowlVisual(key);

      const ring = document.getElementById("belly-ring");
      const r = ring.getBoundingClientRect();
      const tx = r.left + r.width / 2;
      const ty = r.top + r.height / 2;

      const fly = document.createElement("img");
      fly.src = b.img;
      fly.className = "stuff-fly-piece flying";
      fly.style.left = fromX + "px";
      fly.style.top = fromY + "px";
      fly.style.transform = "translate(-50%, -50%) scale(0.92)";
      document.body.appendChild(fly);

      requestAnimationFrame(() => {
        fly.style.left = tx + "px";
        fly.style.top = ty + "px";
        fly.style.transform = `translate(-50%, -50%) scale(0.32) rotate(${(Math.random() - 0.5) * 80}deg)`;
        fly.style.opacity = "0";
      });
      setTimeout(() => fly.remove(), 380);

      SFX.pop();
      cookState.timers.push(setTimeout(() => {
        if (!cookState) return;
        spawnSteamBurst(tx, ty, 3);
      }, 220));

      if (bowls.potato.left <= 0 && bowls.carrot.left <= 0) {
        cookState.timers.push(setTimeout(() => spawnStarSprinkle(), 460));
      }
    }

    area.querySelectorAll(".stuff-bowl").forEach(bowlEl => {
      const key = bowlEl.dataset.bowl;
      let dragging = false, ghost = null, sx = 0, sy = 0;

      bowlEl.addEventListener("pointerdown", e => {
        if (bowls[key].left <= 0) return;
        e.preventDefault();
        bowlEl.setPointerCapture(e.pointerId);
        dragging = true;
        sx = e.clientX;
        sy = e.clientY;
        ghost = document.createElement("img");
        ghost.src = bowls[key].img;
        ghost.className = "stuff-fly-piece";
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";
        document.body.appendChild(ghost);
      });

      bowlEl.addEventListener("pointermove", e => {
        if (!dragging || !ghost) return;
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";
      });

      function finishDrag(e) {
        if (!dragging) return;
        dragging = false;
        if (ghost) { ghost.remove(); ghost = null; }
        if (!e || bowls[key].left <= 0) return;

        const wrap = document.getElementById("turkey-wrap");
        const wr = wrap ? wrap.getBoundingClientRect() : null;
        const dy = e.clientY - sy;
        const dist = Math.hypot(e.clientX - sx, dy);
        const overTurkey = wr && e.clientX >= wr.left - 25 && e.clientX <= wr.right + 25 && e.clientY >= wr.top - 25 && e.clientY <= wr.bottom + 25;

        // 拖进火鸡区域，或从碗里朝火鸡方向向下拖出一段即飞入肚子
        if (overTurkey || (dy >= 28 && dist >= 32)) {
          launchIntoBelly(key, e.clientX, e.clientY);
        } else {
          window.HONGLIBA && window.HONGLIBA.toast("从碗里往火鸡肚子里拖哦～");
        }
      }

      bowlEl.addEventListener("pointerup", finishDrag);
      bowlEl.addEventListener("pointercancel", () => {
        dragging = false;
        if (ghost) { ghost.remove(); ghost = null; }
      });
    });
  }

  function startTurkeyStep4() {
    setScene("plate");
    setBanner("第三步 · 给火鸡刷酱（限时8秒）", "用手指在火鸡上来回涂抹，刷得越匀越油亮！");
    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="turkey-board-wrap" id="sauce-wrap">
        <img class="turkey-img" src="img/kitchen/dish-turkey-raw.png" alt="">
        <canvas class="sauce-canvas" id="sauce-cv"></canvas>
      </div>
      <div class="meter-box" style="bottom:calc(env(safe-area-inset-bottom) + 5vw);">
        <div class="meter-row">
          <span>刷酱覆盖：<b id="sauce-pct">0%</b></span>
          <span>剩余：<b id="sauce-sec">8.0</b> 秒</span>
        </div>
        <div class="meter-track"><div class="meter-fill" id="sauce-fill"></div></div>
      </div>
    `;

    const wrap = document.getElementById("sauce-wrap");
    const cv = document.getElementById("sauce-cv");
    const ctx = cv.getContext("2d");
    const rect = wrap.getBoundingClientRect();
    cv.width = Math.max(200, Math.round(rect.width));
    cv.height = Math.max(150, Math.round(rect.height));

    // 用 20×14 椭圆火鸡网格精准统计覆盖率
    const GW = 20, GH = 14;
    const totalCells = [], hitSet = new Set();
    for (let gy = 0; gy < GH; gy++) {
      for (let gx = 0; gx < GW; gx++) {
        const nx = (gx + 0.5) / GW - 0.5;
        const ny = (gy + 0.5) / GH - 0.48;
        if ((nx * nx) / (0.36 * 0.36) + (ny * ny) / (0.34 * 0.34) <= 1) {
          totalCells.push(gy * GW + gx);
        }
      }
    }

    let painting = false, started = false, finished = false;
    let timeLeft = 8.0, lastT = 0;

    function paintAt(clientX, clientY) {
      if (finished) return;
      if (!started) {
        started = true;
        lastT = performance.now();
        tick();
      }
      const r = cv.getBoundingClientRect();
      const x = (clientX - r.left) * (cv.width / r.width);
      const y = (clientY - r.top) * (cv.height / r.height);
      const rad = cv.width * 0.085;
      const g = ctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
      g.addColorStop(0, "rgba(218, 128, 28, 0.34)");
      g.addColorStop(1, "rgba(218, 128, 28, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();

      // 标记覆盖网格
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const gx = Math.floor((x / cv.width) * GW) + dx;
          const gy = Math.floor((y / cv.height) * GH) + dy;
          if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) {
            const key = gy * GW + gx;
            if (totalCells.includes(key)) hitSet.add(key);
          }
        }
      }
      const pctVal = Math.min(100, Math.round(hitSet.size / totalCells.length * 100));
      document.getElementById("sauce-pct").textContent = pctVal + "%";
      document.getElementById("sauce-fill").style.width = pctVal + "%";
      if (pctVal >= 96) finishSauce(pctVal);
    }

    function finishSauce(pctVal) {
      if (finished) return;
      finished = true;
      if (cookState.raf) cancelAnimationFrame(cookState.raf);
      let msg = "刷得油亮亮的，满分！";
      if (pctVal < 60) {
        cookState.stars = Math.max(1, cookState.stars - 1);
        msg = "有一块干巴巴的，扣 1 颗星";
      } else if (pctVal < 90) {
        cookState.stars = Math.max(1, cookState.stars - 1);
        msg = `覆盖了 ${pctVal}%，差一点就满星啦`;
      }
      updateCookHud();
      window.HONGLIBA && window.HONGLIBA.toast(msg);
      SFX.ding();
      cookState.timers.push(setTimeout(() => startTurkeyStep5(), 900));
    }

    function tick() {
      if (finished || !cookState) return;
      const now = performance.now();
      timeLeft = Math.max(0, timeLeft - (now - lastT) / 1000);
      lastT = now;
      const secEl = document.getElementById("sauce-sec");
      if (secEl) secEl.textContent = timeLeft.toFixed(1);
      if (timeLeft <= 0) {
        const pctVal = Math.min(100, Math.round(hitSet.size / totalCells.length * 100));
        finishSauce(pctVal);
        return;
      }
      cookState.raf = requestAnimationFrame(tick);
    }

    cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); painting = true; paintAt(e.clientX, e.clientY); });
    cv.addEventListener("pointermove", e => { if (painting) paintAt(e.clientX, e.clientY); });
    cv.addEventListener("pointerup", () => { painting = false; });
  }

  function startTurkeyStep5() {
    clearCookTimers();
    setScene("oven");

    const rig = document.getElementById("oven-rig");
    const door = document.getElementById("oven-door-3d");
    const turkey = document.getElementById("oven-turkey");
    rig.classList.add("show");
    turkey.className = "";
    turkey.src = "img/kitchen/dish-turkey-raw.png?v=2";
    turkey.style.filter = "brightness(1.06) saturate(0.85)";
    door.classList.add("open");

    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="oven-hud">
        <div class="oven-status-line" id="oven-status-line">正在放进烤箱…</div>
        <div class="oven-ribbon-stage">
          <img class="oven-ribbon-bg" src="img/kitchen/ui-oven-banner.png" alt="">
          <div class="oven-lace-zone" id="oven-lace-zone">
            <img src="img/kitchen/ui-oven-lace.png" alt="">
          </div>
          <img class="oven-rose-pin" id="oven-rose-pin" src="img/kitchen/ui-oven-rose.png" alt="">
        </div>
        <button class="oven-blue-btn" id="oven-action-btn" disabled>翻面</button>
      </div>
    `;

    let side = 1; // 1 = 翻面, 2 = 出炉
    let prog = 0; // 0..100 (10秒走完)
    let running = false;
    let lastT = 0;

    function updateTurkeyVisual(p) {
      const pin = document.getElementById("oven-rose-pin");
      const lace = document.getElementById("oven-lace-zone");
      const st = document.getElementById("oven-status-line");
      const clamped = Math.max(0, Math.min(100, p));
      // 粉玫瑰金针从珍珠横幅左端(26.5%)匀速移到右端(85.5%)
      if (pin) pin.style.left = (26.5 + clamped * 0.59).toFixed(2) + "%";

      const inGold = p >= 55 && p <= 65;
      if (lace) lace.classList.toggle("lit", inGold);
      if (st) {
        st.textContent = inGold ? "完美金黄！" : (side === 1 ? "第 1 面烘烤中…" : "第 2 面烘烤中…");
        st.classList.toggle("perfect", inGold);
      }

      if (p < 35) {
        turkey.style.filter = "brightness(1.05) saturate(0.85)";
      } else if (p < 45) {
        turkey.style.filter = "sepia(0.25) saturate(1.25) brightness(1.02)";
      } else if (p <= 75) {
        turkey.style.filter = "sepia(0.55) saturate(1.9) hue-rotate(-10deg) brightness(0.96)";
      } else if (p < 90) {
        turkey.style.filter = "sepia(0.75) saturate(1.5) brightness(0.62) contrast(1.15)";
      } else {
        turkey.style.filter = "grayscale(0.85) brightness(0.28) contrast(1.4)";
      }
    }

    function startSide(s) {
      side = s;
      prog = 0;
      running = true;
      lastT = performance.now();
      const btn = document.getElementById("oven-action-btn");
      if (btn) {
        btn.disabled = false;
        btn.textContent = s === 1 ? "翻面" : "出炉";
      }
      updateTurkeyVisual(0);
      tickOven();
    }

    function tickOven() {
      if (!running || !cookState) return;
      const now = performance.now();
      prog += ((now - lastT) / 1000) * 10; // 10秒走100
      lastT = now;
      updateTurkeyVisual(prog);
      if (prog >= 90) {
        running = false;
        if (cookState.isPractice) {
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
          window.HONGLIBA && window.HONGLIBA.toast("差点烤成火鸡炭！练习模式帮你抢救下来啦");
          handleOvenAdvance();
        } else {
          door.classList.add("open");
          turkey.src = "img/kitchen/dish-turkey-coal.png?v=2";
          turkey.style.filter = "none";
          const r = rig.getBoundingClientRect();
          spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.4, 8);
          cookState.timers.push(setTimeout(() => finishCook(true), 850));
        }
        return;
      }
      cookState.raf = requestAnimationFrame(tickOven);
    }

    function handleOvenAdvance() {
      const btn = document.getElementById("oven-action-btn");
      if (btn) btn.disabled = true;
      door.classList.add("open");
      const r = rig.getBoundingClientRect();
      spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.45, 7);
      if (side === 1) {
        SFX.ding();
        cookState.timers.push(setTimeout(() => {
          turkey.classList.add("flipped");
        }, 280));
        cookState.timers.push(setTimeout(() => {
          door.classList.remove("open");
          startSide(2);
        }, 850));
      } else {
        SFX.win();
        turkey.src = "img/kitchen/dish-turkey-done.png?v=2";
        turkey.style.filter = "none";
        turkey.classList.add("out");
        spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.35, 14);
        cookState.timers.push(setTimeout(() => finishCook(false), 1100));
      }
    }

    document.getElementById("oven-action-btn").onclick = () => {
      if (!running) return;
      if (prog < 45) {
        SFX.pop();
        window.HONGLIBA && window.HONGLIBA.toast("还没上色呢");
        return;
      }
      running = false;
      if (cookState.raf) cancelAnimationFrame(cookState.raf);
      if (prog >= 55 && prog <= 65) {
        window.HONGLIBA && window.HONGLIBA.toast(side === 1 ? "第一面完美金黄！" : "第二面完美金黄！出炉！");
      } else {
        cookState.stars = Math.max(1, cookState.stars - 1);
        updateCookHud();
        window.HONGLIBA && window.HONGLIBA.toast(prog < 55 ? "稍微早了一点点，扣1星" : "边上微焦了一点，扣1星");
      }
      handleOvenAdvance();
    };

    // 开场关门开烤
    cookState.timers.push(setTimeout(() => {
      door.classList.remove("open");
      SFX.pop();
      startSide(1);
    }, 700));
  }

  // ---------- 菜谱2：挂在篱笆上的花环沙拉 ----------
  function startWreathStep1() {
    startWashStep(
      [
        { name: "西兰花", img: "img/crops/broccoli-7.png" },
        { name: "小番茄", img: "img/crops/tomato-7.png" },
      ],
      "第一步 · 水槽洗菜",
      () => startWreathStep2a()
    );
  }

  function startWreathStep2a() {
    setScene("board");
    setBanner("第二步 · 案板掰西兰花", "点一下大西兰花，掰够 8 朵小花放进右边第一只花瓣小碗！");
    const area = document.getElementById("cook-play-area");
    let count = 0;
    area.innerHTML = `
      <div class="board-basket-peek"><img src="img/kitchen/veg-tomato.png?v=2" alt="小番茄"></div>
      <img class="broc-source" id="broc-src" src="img/kitchen/veg-broccoli.png?v=2" alt="西兰花">
      <div class="broc-counter" id="broc-cnt">0 / 8 朵</div>
    `;
    const srcEl = document.getElementById("broc-src");
    srcEl.onclick = e => {
      if (count >= 8) return;
      count++;
      SFX.snap();
      document.getElementById("broc-cnt").textContent = `${count} / 8 朵`;
      // 飞出一小朵西兰花落进右边第一只小碗
      const bit = document.createElement("img");
      bit.src = "img/kitchen/bit-broccoli.png";
      bit.className = "fly-star";
      bit.style.left = e.clientX + "px";
      bit.style.top = e.clientY + "px";
      bit.style.filter = "drop-shadow(0 3px 6px rgba(20,10,2,.3))";
      document.body.appendChild(bit);
      requestAnimationFrame(() => {
        bit.style.left = (window.innerWidth * 0.585) + "px";
        bit.style.top = (window.innerHeight * 0.43) + "px";
        bit.style.transform = `scale(.75) rotate(${(Math.random() - 0.5) * 90}deg)`;
        bit.style.opacity = "0";
      });
      setTimeout(() => bit.remove(), 750);
      if (count >= 8) {
        SFX.ding();
        const bowlImg = document.createElement("img");
        bowlImg.src = "img/kitchen/cut-broccoli.png?v=2";
        bowlImg.className = "board-bowl-peek board-bowl-1";
        area.appendChild(bowlImg);
        cookState.timers.push(setTimeout(() => startWreathStep2b(), 540));
      }
    };
  }

  function startWreathStep2b() {
    startCutStep(
      [
        { name: "小番茄", wholeImg: "img/kitchen/veg-tomato.png?v=2", cutImg: "img/kitchen/cut-tomato.png?v=2", mode: "chunk", cuts: CUT_COUNTS.chunk },
      ],
      { title: "第二步 · 案板切小番茄", initialBowl1Img: "img/kitchen/cut-broccoli.png?v=2", startBowlIndex: 2 },
      () => startWreathStep3()
    );
  }

  function startWreathStep3() {
    setScene("plate");
    setBanner("第三步 · 在白盘子上画花环", "用手指一笔画一个闭合的圆圈（三次没合上会变沙拉炭哦）");
    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="wreath-plate-zone" id="wreath-zone">
        <img class="base-plate" src="img/kitchen/tool-plate.png" alt="">
        <canvas class="wreath-canvas" id="wreath-cv"></canvas>
      </div>
    `;
    const zone = document.getElementById("wreath-zone");
    const cv = document.getElementById("wreath-cv");
    const ctx = cv.getContext("2d");
    const rect = zone.getBoundingClientRect();
    cv.width = Math.round(rect.width);
    cv.height = Math.round(rect.height);

    let drawing = false, pts = [], failCount = 0;

    function getPt(e) {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    }

    cv.addEventListener("pointerdown", e => {
      e.preventDefault();
      cv.setPointerCapture(e.pointerId);
      drawing = true;
      pts = [getPt(e)];
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = "rgba(74, 152, 62, 0.85)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
    });

    cv.addEventListener("pointermove", e => {
      if (!drawing) return;
      const p = getPt(e);
      pts.push(p);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    });

    cv.addEventListener("pointerup", () => {
      if (!drawing) return;
      drawing = false;
      if (pts.length < 14) {
        window.HONGLIBA && window.HONGLIBA.toast("画大一点的圈哦！");
        ctx.clearRect(0, 0, cv.width, cv.height);
        return;
      }
      const p0 = pts[0], p1 = pts[pts.length - 1];
      const closeDist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      // 计算重心和半径波动
      const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
      const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
      const radii = pts.map(p => Math.hypot(p.x - cx, p.y - cy));
      const meanR = radii.reduce((s, v) => s + v, 0) / radii.length;
      const stdR = Math.sqrt(radii.reduce((s, v) => s + (v - meanR) ** 2, 0) / radii.length);
      const cvR = meanR > 1 ? stdR / meanR : 1;

      const isClosed = closeDist < Math.max(cv.width * 0.24, meanR * 0.85) && meanR > cv.width * 0.14;
      if (!isClosed) {
        failCount++;
        ctx.clearRect(0, 0, cv.width, cv.height);
        if (failCount >= 3) {
          if (cookState.isPractice) {
            cookState.stars = Math.max(1, cookState.stars - 1);
            updateCookHud();
            window.HONGLIBA && window.HONGLIBA.toast("三次没合上！练习模式帮你收成圆圈啦");
            const fallback = Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return { x: cv.width * 0.5 + Math.cos(a) * cv.width * 0.3, y: cv.height * 0.5 + Math.sin(a) * cv.height * 0.3 };
            });
            startWreathStep4(fallback, cv.width * 0.5, cv.height * 0.5, cv.width * 0.3);
          } else {
            finishCook(true);
          }
          return;
        }
        SFX.pop();
        window.HONGLIBA && window.HONGLIBA.toast(`圈没合上，再画一次（还剩 ${3 - failCount} 次）`);
        return;
      }

      // 闭合成功！判定圆度
      if (cvR > 0.22) {
        cookState.stars = Math.max(1, cookState.stars - 1);
        updateCookHud();
        window.HONGLIBA && window.HONGLIBA.toast("有点歪歪的，西兰花就照着你画的摆啦～");
      } else {
        window.HONGLIBA && window.HONGLIBA.toast("画得好圆！满分花环底座！");
      }
      SFX.ding();

      // 沿用户轨迹均匀采样 8 个点放西兰花！
      const ringPts = [];
      for (let i = 0; i < 8; i++) {
        const idx = Math.floor((i / 8) * pts.length);
        ringPts.push(pts[idx]);
      }
      startWreathStep4(ringPts, cx, cy, meanR);
    });
  }

  function startWreathStep4(ringPts, cx, cy, meanR) {
    setBanner("第四步 · 点上 6 颗小番茄", "在西兰花环上均匀点 6 下，放上切好的红彤彤小番茄！");
    const zone = document.getElementById("wreath-zone");
    const cv = document.getElementById("wreath-cv");
    const w = cv.width, h = cv.height;
    cv.remove();

    // 摆上 8 朵西兰花
    ringPts.forEach((p, i) => {
      const b = document.createElement("img");
      b.src = "img/kitchen/bit-broccoli.png";
      b.className = "wreath-piece";
      b.style.left = (p.x / w * 100) + "%";
      b.style.top = (p.y / h * 100) + "%";
      b.style.width = "23%";
      b.style.transform = `translate(-50%,-50%) rotate(${i * 45}deg)`;
      zone.appendChild(b);
    });

    const tomAngles = [];
    const onTap = e => {
      const r = zone.getBoundingClientRect();
      const x = (e.clientX - r.left) * (w / r.width);
      const y = (e.clientY - r.top) * (h / r.height);
      const dist = Math.hypot(x - cx, y - cy);
      if (dist < meanR * 0.45 || dist > meanR * 1.55) {
        window.HONGLIBA && window.HONGLIBA.toast("点在西兰花环上哦！");
        return;
      }
      SFX.pop();
      const ang = Math.atan2(y - cy, x - cx);
      tomAngles.push(ang);
      const t = document.createElement("img");
      t.src = "img/kitchen/bit-tomato.png";
      t.className = "wreath-piece";
      t.style.left = (x / w * 100) + "%";
      t.style.top = (y / h * 100) + "%";
      t.style.width = "13%";
      zone.appendChild(t);
      setBanner("第四步 · 点上 6 颗小番茄", `已放 ${tomAngles.length}/6 颗小番茄`);

      if (tomAngles.length >= 6) {
        zone.removeEventListener("pointerdown", onTap);
        // 算相邻角度间距是否均匀
        const sorted = tomAngles.slice().sort((a, b) => a - b);
        const gaps = [];
        for (let i = 0; i < sorted.length; i++) {
          const g = i < sorted.length - 1 ? sorted[i + 1] - sorted[i] : (sorted[0] + Math.PI * 2 - sorted[i]);
          gaps.push(g);
        }
        const ideal = (Math.PI * 2) / 6;
        const maxDev = Math.max(...gaps.map(g => Math.abs(g - ideal)));
        if (maxDev > ideal * 0.85) {
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
          window.HONGLIBA && window.HONGLIBA.toast("小番茄有点挤在一块儿了，扣1星");
        } else {
          window.HONGLIBA && window.HONGLIBA.toast("红果子点得真匀称！");
        }
        SFX.ding();
        cookState.timers.push(setTimeout(() => startWreathStep5(zone, cx, cy, meanR, w, h), 650));
      }
    };
    zone.addEventListener("pointerdown", onTap);
  }

  function startWreathStep5(zone, cx, cy, meanR, w, h) {
    setBanner("第五步 · 挂上 3 只虾铃铛", "把下方 3 盘甜虾依次拖到（或轻点挂到）花环上！");
    const area = document.getElementById("cook-play-area");
    const tray = document.createElement("div");
    tray.id = "cook-tray";
    tray.innerHTML = [0, 1, 2].map(i => `
      <div class="drag-item" data-shrimp="${i}" data-img="img/kitchen/meat-shrimp.png">
        <img src="img/kitchen/meat-shrimp.png" alt="虾">
      </div>
    `).join("");
    area.appendChild(tray);

    let hung = 0;
    const spots = [
      { a: -Math.PI * 0.2 },
      { a: Math.PI * 0.5 },
      { a: Math.PI * 1.15 },
    ];

    function spawnSnowFinish() {
      setBanner("第五步 · 撒一层初雪霜", "轻点上方的大雪花，给花环撒上亮晶晶的初雪霜、系红蝴蝶结！");
      const orb = document.createElement("div");
      orb.className = "special-tap-orb";
      orb.id = "snow-orb";
      orb.innerHTML = `<img src="img/kitchen/sp-snowflake.png" alt="雪花">`;
      area.appendChild(orb);

      orb.onclick = () => {
        if (!cookState) return;
        orb.style.pointerEvents = "none";
        orb.remove();
        SFX.win();
        const r = zone.getBoundingClientRect();
        const zx = r.left + r.width / 2, zy = r.top + r.height / 2;
        for (let k = 0; k < 6; k++) {
          setTimeout(() => {
            spawnSparkleDrop("img/kitchen/sp-snowflake.png", zx + (Math.random() - 0.5) * 60, r.top - 30, zx, zy);
          }, k * 70);
        }
        spawnSteamBurst(zx, zy, 10);
        // 华丽变身完整红格蝴蝶结花环！
        zone.innerHTML = `<img class="base-plate" src="img/kitchen/dish-wreath-done.png" alt="" style="animation:piece-pop .45s ease;">`;
        cookState.timers.push(setTimeout(() => finishCook(false), 1150));
      };
    }

    function hangShrimp(el) {
      if (el.classList.contains("used")) return;
      el.classList.add("used");
      const sp = spots[hung++];
      SFX.pop();
      const s = document.createElement("img");
      s.src = "img/kitchen/meat-shrimp.png";
      s.className = "wreath-piece";
      s.style.left = ((cx + Math.cos(sp.a) * meanR) / w * 100) + "%";
      s.style.top = ((cy + Math.sin(sp.a) * meanR) / h * 100) + "%";
      s.style.width = "19%";
      zone.appendChild(s);
      setBanner("第五步 · 挂上 3 只虾铃铛", `已挂 ${hung}/3 只虾铃铛！`);

      if (hung >= 3) {
        tray.remove();
        SFX.ding();
        cookState.timers.push(setTimeout(() => spawnSnowFinish(), 360));
      }
    }

    tray.querySelectorAll(".drag-item").forEach(el => {
      let dragging = false, moved = false, ghost = null, sx = 0, sy = 0;
      el.addEventListener("pointerdown", e => {
        if (el.classList.contains("used")) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
        ghost = document.createElement("img");
        ghost.src = el.dataset.img;
        ghost.className = "floating-drag";
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";
        document.body.appendChild(ghost);
      });
      el.addEventListener("pointermove", e => {
        if (!dragging || !ghost) return;
        if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) moved = true;
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";
      });
      el.addEventListener("pointerup", e => {
        if (!dragging) return;
        dragging = false;
        if (ghost) { ghost.remove(); ghost = null; }
        const r = zone.getBoundingClientRect();
        const hit = e.clientX >= r.left - 25 && e.clientX <= r.right + 25 && e.clientY >= r.top - 25 && e.clientY <= r.bottom + 25;
        if (hit || !moved) hangShrimp(el);
      });
    });
  }

  // ===== 露台桌菜“吃掉” & 红篱笆花环点击弹窗 =====
  function setupGardenInteractions() {
    const wreathEl = document.getElementById("garden-wreath");
    if (wreathEl) {
      wreathEl.onclick = () => {
        const w = getData().doorWreath;
        if (!w) return;
        SFX.pop();
        currentModal = "wreath-info";
        renderDialog("挂在篱笆上的花环沙拉", `
          <div class="result-center">
            <img class="result-hero" src="img/kitchen/dish-wreath-done.png" alt="">
            <div style="margin:1.4vw 0;">${starsHtml(w.stars || 3)}</div>
            <div class="result-note">${w.date || "圣诞节"} 做好的圣诞花环，稳稳挂在咱俩的红篱笆上，一直挂到元旦！</div>
          </div>
        `);
      };
    }

    const tableEl = document.getElementById("table-dish");
    if (tableEl) {
      tableEl.onclick = () => {
        const td = getData().tableDish;
        if (!td) return;
        SFX.pop();
        currentModal = "eat-dish";
        renderDialog(td.name, `
          <div class="result-center">
            <img class="result-hero" src="${td.img}" alt="">
            ${td.isCoal ? "" : `<div style="margin:1.4vw 0;">${starsHtml(td.stars || 3)}</div>`}
            <div class="result-note">${td.by || "汐汐"} · ${td.date || ""}<br>${td.note || "刚端上露台小桌，趁热吃掉吧！"}</div>
            <button class="k-btn" id="eat-dish-btn">啊呜一口吃掉！</button>
          </div>
        `);
        document.getElementById("eat-dish-btn").onclick = async () => {
          SFX.win();
          await saveData(data => { data.tableDish = null; }, `红篱笆：吃掉了露台小桌上的《${td.name}》`);
          closeModal();
          window.HONGLIBA && window.HONGLIBA.toast("吃光光啦，美味已记进图鉴！");
        };
      };
    }
  }

  // ===== 初始化绑定 =====
  function init() {
    if (IS_DEMO) document.getElementById("demo-pill").classList.add("show");
    buildHotspots();
    setupGardenInteractions();

    document.getElementById("btn-to-kitchen").onclick = () => { SFX.pop(); openKitchen("overview"); };
    document.getElementById("btn-to-garden").onclick = () => {
      SFX.pop();
      if (currentScene !== "overview") setScene("overview");
      else closeKitchen();
    };
    document.getElementById("k-coin-pill").onclick = () => { SFX.pop(); marketTab = "buy"; openModal("market"); };
    document.getElementById("k-dock-menu").onclick = () => { SFX.pop(); openModal("menu"); };
    document.getElementById("k-dock-basket").onclick = () => { SFX.pop(); openModal("basket"); };
    document.getElementById("k-dock-market").onclick = () => { SFX.pop(); marketTab = "sell"; openModal("market"); };
    document.getElementById("k-modal-mask").onclick = e => { if (e.target.id === "k-modal-mask") closeModal(); };
    const pearlMask = document.getElementById("pearl-mask");
    if (pearlMask) pearlMask.onclick = e => { if (e.target.id === "pearl-mask") { SFX.pop(); closePearlDetail(); } };
    document.getElementById("cook-exit").onclick = () => { SFX.pop(); stopCook(); };

    addEventListener("resize", () => { if (inKitchen) fitKitchen(); });
    addEventListener("orientationchange", () => setTimeout(() => { if (inKitchen) fitKitchen(); }, 300));

    window.KITCHEN = { syncUI, openKitchen, closeKitchen };
    syncUI();

    if (params.get("view") === "kitchen") openKitchen("overview");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
