/* ===== 红篱笆 · 海边厨房（集市、篮子、图鉴、烤火鸡、花环沙拉） ===== */
(function () {
  "use strict";

  const BG_SPECS = {
    overview: { src: "img/kitchen/bg-overview.webp", w: 852, h: 1846, label: "海边厨房总图", tip: "" },
    board:    { src: "img/kitchen/bg-board.webp",    w: 878, h: 1792, label: "案板", tip: "木砧板：洗好的菜放左篮，切完拨进右边小碗" },
    plate:    { src: "img/kitchen/bg-plate.webp",    w: 878, h: 1792, label: "摆盘", tip: "摆盘空木桌：做花环、装盘、裱花都在这里" },
    sink:     { src: "img/kitchen/bg-sink.webp",     w: 852, h: 1740, label: "水槽", tip: "不锈钢大水槽：底下两层木架就是碗盘的家" },
    stove:    { src: "img/kitchen/bg-stove.webp",    w: 852, h: 1720, label: "炉灶与烤箱", tip: "上面双头蓝火煮炒，下面双层黑烤箱烤大餐" },
    oven:     { src: "img/kitchen/bg-stove.webp",    w: 852, h: 1720, label: "黑烤箱", tip: "双层烤网黑烤箱：烤火鸡、烤蛋糕都在这里盯火候" },
    brick:    { src: "img/kitchen/bg-brick.webp",    w: 852, h: 1846, label: "砖砌烤炉", tip: "海边柴火砖窑：留着以后做窑烤披萨和海边烧烤" },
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

  // 全部物品图标与 5/6 倍数价目表（12.14 汐汐定）
  const ITEMS = {
    "土豆":   { icon: "img/crops/potato-7.png",         cat: "veg",  sell: 5,  keepHint: 2 },
    "胡萝卜": { icon: "img/crops/carrot-7.png",         cat: "veg",  sell: 5,  keepHint: 2 },
    "西兰花": { icon: "img/crops/broccoli-7.png",       cat: "veg",  sell: 6,  keepHint: 3 },
    "小番茄": { icon: "img/crops/tomato-7.png",         cat: "veg",  sell: 6,  keepHint: 2 },
    "草莓":   { icon: "img/crops/strawberry-6.png",     cat: "veg",  sell: 6,  keepHint: 0 },
    "南瓜":   { icon: "img/crops/pumpkin-6.png",        cat: "veg",  sell: 6,  keepHint: 0 },
    "虾":     { icon: "img/kitchen/meat-shrimp.png",    cat: "meat", buy: 12 },
    "鱼":     { icon: "img/kitchen/meat-fish.png",      cat: "meat", buy: 12 },
    "鸡":     { icon: "img/kitchen/meat-chicken.png",   cat: "meat", buy: 15 },
    "蟹":     { icon: "img/kitchen/meat-crab.png",      cat: "meat", buy: 18 },
    "牛排":   { icon: "img/kitchen/meat-steak.png",     cat: "meat", buy: 20 },
    "羊排":   { icon: "img/kitchen/meat-lamb.png",      cat: "meat", buy: 20 },
    "火鸡":   { icon: "img/kitchen/meat-turkey.png",    cat: "meat", buy: 24 },
    "星星":   { icon: "img/kitchen/sp-star.png",        cat: "sp" },
    "月光":   { icon: "img/kitchen/sp-moonlight.png",   cat: "sp" },
    "雪花":   { icon: "img/kitchen/sp-snowflake.png",   cat: "sp" },
    "蜂蜜":   { icon: "img/kitchen/sp-honey.png",       cat: "sp" },
    "香草":   { icon: "img/kitchen/sp-herbs.png",       cat: "sp" },
  };

  const VEG_SELL_ORDER = ["土豆", "胡萝卜", "西兰花", "小番茄", "草莓", "南瓜"];
  const MEAT_BUY_ORDER = ["火鸡", "虾", "鱼", "鸡", "蟹", "牛排", "羊排"];
  const SP_ORDER = ["星星", "月光", "雪花", "蜂蜜", "香草"];

  const RECIPES = [
    {
      id: "turkey",
      name: "会飞星星的烤火鸡",
      desc: "塞料、限时8秒刷酱、盯双层黑烤箱翻面出炉。出炉时星星会飞向小金桂！",
      need: { "火鸡": 1, "土豆": 2, "胡萝卜": 2, "星星": 1 },
      imgDone: "img/kitchen/dish-turkey-done.png",
      imgCoal: "img/kitchen/dish-turkey-coal.png",
      coalName: "火鸡炭",
    },
    {
      id: "wreath",
      name: "挂在篱笆上的花环沙拉",
      desc: "掰8朵西兰花、手画花环、点6颗小番茄、挂3只虾铃铛，做好直接挂红篱笆门上直到元旦。",
      need: { "西兰花": 3, "小番茄": 2, "虾": 1 },
      imgDone: "img/kitchen/dish-wreath-done.png",
      imgCoal: "img/kitchen/dish-wreath-coal.png",
      coalName: "沙拉炭",
    },
  ];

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
    coin: () => { tone(1175, 0.09, "triangle", 0.09, 0); tone(1568, 0.18, "triangle", 0.09, 0.07); },
    pop:  () => { tone(520, 0.08, "sine", 0.08, 0); tone(740, 0.1, "sine", 0.06, 0.04); },
    snap: () => { tone(360, 0.06, "triangle", 0.09, 0); tone(620, 0.07, "sine", 0.07, 0.03); },
    ding: () => { tone(880, 0.2, "sine", 0.09, 0); tone(1320, 0.35, "sine", 0.08, 0.09); },
    win:  () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "triangle", 0.08, i * 0.09)); },
    coal: () => { tone(280, 0.18, "sawtooth", 0.05, 0); tone(195, 0.32, "sawtooth", 0.05, 0.15); },
  };

  // ===== 状态管理（支持 ?demo=1 沙盒体验模式，不污染真实仓库） =====
  const params = new URLSearchParams(location.search);
  const IS_DEMO = params.get("demo") === "1";

  const DEMO_DATA = {
    coins: 60,
    basket: { "土豆": 6, "胡萝卜": 6, "西兰花": 6, "小番茄": 6, "火鸡": 1, "虾": 2, "星星": 2, "月光": 1 },
    cookbook: {},
    tableDish: null,
    doorWreath: null,
    cookLog: [],
    practiceUsed: null,
    harvestedWeek: null,
  };

  let inKitchen = false;
  let currentScene = "overview";
  let currentModal = null;
  let marketTab = "sell";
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

  function fitKitchen() {
    const spec = BG_SPECS[currentScene] || BG_SPECS.overview;
    const st = document.getElementById("kitchen-stage");
    const view = document.getElementById("kitchen-view");
    if (!st || !view) return;
    const sw = window.innerWidth, sh = window.innerHeight;
    const top = window.HONGLIBA ? window.HONGLIBA.safeTop() : 0;
    const avail = sh - top;
    const scale = Math.max(sw / spec.w, avail / spec.h);
    const w = spec.w * scale, h = spec.h * scale;
    Object.assign(st.style, {
      width: w + "px",
      height: h + "px",
      left: (sw - w) / 2 + "px",
      top: top + "px",
    });
    st.style.setProperty("--kw", w + "px");
    view.style.setProperty("--top", top + "px");
    const f = document.getElementById("kitchen-fade");
    f.style.top = top + "px";
    f.style.height = (h * 0.035) + "px";
  }

  // ===== 切换田 / 厨房 & 切换工位近景 =====
  function openKitchen(scene = "overview") {
    inKitchen = true;
    document.getElementById("kitchen-view").classList.add("open");
    setScene(scene);
    syncUI();
  }

  function closeKitchen() {
    if (cookState) {
      confirmExitCook(() => { stopCook(); closeKitchen(); });
      return;
    }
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
    document.getElementById("k-back-overview").classList.toggle("show", !isOverview && !cookState);
    document.getElementById("btn-to-garden").style.display = cookState ? "none" : "flex";
    document.getElementById("kitchen-top-right").style.display = cookState ? "none" : "flex";
    document.getElementById("k-dock").classList.toggle("hidden", !!cookState);

    const bar = document.getElementById("k-station-bar");
    if (!isOverview && !cookState && spec.tip) {
      bar.textContent = spec.tip;
      bar.classList.add("show");
    } else {
      bar.classList.remove("show");
    }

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

    // 如果弹窗开着，刷新弹窗内容
    if (currentModal) renderModalContent(currentModal);
  }

  // ===== 弹窗管理 =====
  function openModal(type) {
    currentModal = type;
    renderModalContent(type);
    document.getElementById("k-modal-mask").classList.add("show");
  }
  function closeModal() {
    currentModal = null;
    document.getElementById("k-modal-mask").classList.remove("show");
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

  function renderModalContent(type) {
    const titleEl = document.getElementById("k-modal-title");
    const bd = document.getElementById("k-modal-bd");
    const d = getData();
    const basket = d.basket || {};

    if (type === "market") {
      titleEl.innerHTML = `<img src="img/kitchen/ui-coins.png" alt="">海边集市`;
      let html = `
        <div class="k-wallet-bar">
          <span>我的小蜗牛钱包${IS_DEMO ? "（体验模式）" : ""}</span>
          <span class="k-wallet-coins"><img src="img/kitchen/ui-coin.png" alt="">${d.coins || 0}</span>
        </div>
        <div class="k-tabs">
          <div class="k-tab ${marketTab === "sell" ? "active" : ""}" data-mtab="sell">卖菜换金币</div>
          <div class="k-tab ${marketTab === "buy" ? "active" : ""}" data-mtab="buy">买肉和海鲜</div>
        </div>
      `;
      if (marketTab === "sell") {
        html += `<div class="k-grid">`;
        VEG_SELL_ORDER.forEach(name => {
          const it = ITEMS[name];
          const qty = basket[name] || 0;
          if (qty === 0 && it.keepHint === 0) return; // 未种的草莓南瓜有库存才显示
          const warn = it.keepHint > 0 ? `<div class="k-card-warn">圣诞菜需留 ${it.keepHint} 份</div>` : "";
          html += `
            <div class="k-card">
              <img src="${it.icon}" alt="${name}">
              <div class="k-card-name">${name}</div>
              <div class="k-card-sub">篮子里有 ${qty} 份</div>
              ${warn}
              <button class="k-btn" data-sell="${name}" ${qty <= 0 ? "disabled" : ""}>
                卖1份 +${it.sell}<img class="mini-coin" src="img/kitchen/ui-coin.png" alt="">
              </button>
            </div>
          `;
        });
        html += `</div>`;
      } else {
        html += `<div class="k-grid">`;
        MEAT_BUY_ORDER.forEach(name => {
          const it = ITEMS[name];
          const qty = basket[name] || 0;
          const canBuy = (d.coins || 0) >= it.buy;
          html += `
            <div class="k-card">
              <img src="${it.icon}" alt="${name}">
              <div class="k-card-name">${name}</div>
              <div class="k-card-sub">篮子里有 ${qty} 份</div>
              <button class="k-btn" data-buy="${name}" ${!canBuy ? "disabled" : ""}>
                买1份 ${it.buy}<img class="mini-coin" src="img/kitchen/ui-coin.png" alt="">
              </button>
            </div>
          `;
        });
        html += `</div>`;
      }
      bd.innerHTML = html;

      bd.querySelectorAll("[data-mtab]").forEach(el => {
        el.onclick = () => { marketTab = el.dataset.mtab; SFX.pop(); renderModalContent("market"); };
      });
      bd.querySelectorAll("[data-sell]").forEach(btn => {
        btn.onclick = async () => {
          const name = btn.dataset.sell;
          const price = ITEMS[name].sell;
          if ((getData().basket[name] || 0) <= 0) return;
          SFX.coin();
          await saveData(data => {
            data.basket[name] = Math.max(0, (data.basket[name] || 0) - 1);
            data.coins = (data.coins || 0) + price;
          }, `红篱笆集市：卖出 1 份${name}，得 ${price} 金币`);
          window.HONGLIBA && window.HONGLIBA.toast(`卖掉1份${name}，+${price}小蜗牛金币`);
        };
      });
      bd.querySelectorAll("[data-buy]").forEach(btn => {
        btn.onclick = async () => {
          const name = btn.dataset.buy;
          const price = ITEMS[name].buy;
          if ((getData().coins || 0) < price) return;
          SFX.coin();
          await saveData(data => {
            data.coins = Math.max(0, (data.coins || 0) - price);
            data.basket[name] = (data.basket[name] || 0) + 1;
          }, `红篱笆集市：花 ${price} 金币买入 1 份${name}`);
          window.HONGLIBA && window.HONGLIBA.toast(`买到1份${name}，放进共用篮子啦`);
        };
      });
      return;
    }

    if (type === "basket") {
      titleEl.innerHTML = `<img src="img/kitchen/ui-basket.png" alt="">共用篮子`;
      const weekId = getWeekId();
      const stage = (window.HONGLIBA && window.HONGLIBA.growthStage && window.HONGLIBA.growthStage()) || 1;
      const alreadyHarvested = d.harvestedWeek === weekId;
      const canHarvest = (isSunday() || IS_DEMO) && !alreadyHarvested;
      const harvestYield = stage >= 6 ? 6 : Math.max(2, stage);

      let html = `
        <div class="k-wallet-bar">
          <span>${alreadyHarvested ? "本周的菜已经收进篮子啦" : (isSunday() ? "今天周日，可以把田里的菜收进篮子！" : `作物生长期：第 ${stage}/6 格（周日收菜）`)}</span>
          ${canHarvest ? `<button class="k-btn" id="btn-harvest" style="width:auto;padding:1.4vw 3vw;">收菜(+${harvestYield})</button>` : ""}
        </div>
      `;

      const groups = [
        ["地里收的蔬菜", VEG_SELL_ORDER],
        ["集市买的净肉", MEAT_BUY_ORDER],
        ["稀有特殊食材", SP_ORDER],
      ];
      groups.forEach(([label, keys]) => {
        const list = keys.filter(k => (basket[k] || 0) > 0 || label !== "地里收的蔬菜" || (ITEMS[k].keepHint > 0));
        html += `<div style="font-family:var(--sign-font);font-size:3.8vw;margin:2.6vw 0 1.6vw;">${label}</div><div class="k-grid-3">`;
        list.forEach(name => {
          const it = ITEMS[name], qty = basket[name] || 0;
          html += `
            <div class="k-card" style="${qty === 0 ? "opacity:.5;" : ""}">
              <img src="${it.icon}" alt="${name}">
              <div class="k-card-name">${name}</div>
              <div class="k-card-sub">× ${qty}</div>
            </div>
          `;
        });
        html += `</div>`;
      });
      bd.innerHTML = html;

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
            // 周日冒出特殊食材：星星（圣诞周保底 1 颗）
            data.basket["星星"] = (data.basket["星星"] || 0) + 1;
            data.harvestedWeek = weekId;
          }, `红篱笆周日收菜：每块地收 ${harvestYield} 份＋1颗星星`);
          window.HONGLIBA && window.HONGLIBA.toast(`收菜啦！四样菜各+${harvestYield}，还捡到1颗小星星！`);
        };
      }
      return;
    }

    if (type === "menu") {
      titleEl.innerHTML = `<img src="img/kitchen/tool-knife.png" alt="">今日菜单`;
      const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";
      const practiceLeft = IS_DEMO || d.practiceUsed !== today;

      let html = `<div class="k-wallet-bar" style="font-size:3.2vw;">
        <span>练习模式每天1次：不扣食材、没有炭，用来练手感</span>
      </div>`;

      RECIPES.forEach(rec => {
        const entry = (d.cookbook && d.cookbook[rec.id]) || {};
        const isGold = (entry.bestStars || 0) >= 3;
        let canCook = true;
        let chips = "";
        Object.entries(rec.need).forEach(([k, v]) => {
          const have = basket[k] || 0;
          if (have < v) canCook = false;
          chips += `<span class="ing-chip ${have < v ? "miss" : ""}">${k} ${have}/${v}</span>`;
        });
        html += `
          <div class="recipe-card ${isGold ? "gold" : ""}">
            <div class="recipe-top">
              <img class="recipe-thumb" src="${rec.imgDone}" alt="${rec.name}">
              <div class="recipe-info">
                <div class="recipe-name">${rec.name}</div>
                <div class="recipe-desc">${rec.desc}</div>
              </div>
            </div>
            <div class="recipe-ings">${chips}</div>
            <div class="recipe-actions">
              <button class="k-btn" data-cook="${rec.id}" data-mode="real" ${!canCook ? "disabled" : ""}>正式开做</button>
              <button class="k-btn secondary" data-cook="${rec.id}" data-mode="practice" ${!practiceLeft ? "disabled" : ""}>
                ${practiceLeft ? "练习一次" : "明天再来练"}
              </button>
            </div>
          </div>
        `;
      });
      bd.innerHTML = html;

      bd.querySelectorAll("[data-cook]").forEach(btn => {
        btn.onclick = async () => {
          const id = btn.dataset.cook;
          const isPractice = btn.dataset.mode === "practice";
          const rec = RECIPES.find(r => r.id === id);
          if (!rec) return;
          if (!isPractice) {
            // 正式开做立即扣食材
            const ok = await saveData(data => {
              Object.entries(rec.need).forEach(([k, v]) => {
                data.basket[k] = Math.max(0, (data.basket[k] || 0) - v);
              });
            }, `红篱笆厨房：开做《${rec.name}》，扣食材`);
            if (!ok) return;
          }
          closeModal();
          startCook(rec, isPractice);
        };
      });
      return;
    }

    if (type === "cookbook") {
      titleEl.innerHTML = `<img src="img/kitchen/ui-book.png" alt="">美食图鉴`;
      let html = "";
      RECIPES.forEach(rec => {
        const entry = (d.cookbook && d.cookbook[rec.id]) || { bestStars: 0, count: 0, coal: [] };
        const unlocked = entry.count > 0;
        const isGold = entry.bestStars >= 3;
        html += `
          <div class="recipe-card ${isGold ? "gold" : ""}">
            <div class="recipe-top">
              <img class="recipe-thumb" src="${rec.imgDone}" alt="${rec.name}" style="${unlocked ? "" : "filter:brightness(.18) opacity(.55);"}">
              <div class="recipe-info">
                <div class="recipe-name">${rec.name}${isGold ? " ✨" : ""}</div>
                <div style="margin:1.2vw 0;">${starsHtml(entry.bestStars || 0)}</div>
                <div class="recipe-desc">${unlocked ? `已做成 ${entry.count} 次${isGold ? " · 三星金边已点亮！" : ""}` : "还没做出来呢，快去厨房试试吧"}</div>
              </div>
            </div>
            ${entry.coal && entry.coal.length ? `
              <div class="coal-box">
                <img src="${rec.imgCoal}" alt="${rec.coalName}">
                <div>
                  <div style="font-family:var(--sign-font);font-size:3.5vw;margin-bottom:.4vw;">${rec.coalName} × ${entry.coal.length}</div>
                  <div>最近一次：${entry.coal[entry.coal.length - 1].by} · ${entry.coal[entry.coal.length - 1].date} 做糊的</div>
                </div>
              </div>
            ` : ""}
          </div>
        `;
      });

      const logs = (d.cookLog || []).slice(-6).reverse();
      if (logs.length) {
        html += `<div style="font-family:var(--sign-font);font-size:3.8vw;margin:2.8vw 0 1.4vw;">最近下厨记录</div>`;
        logs.forEach(lg => {
          html += `<div class="k-wallet-bar" style="padding:1.6vw 2.8vw;margin-bottom:1.6vw;font-size:3vw;">
            <span>${lg.date} · ${lg.by} · ${lg.dish}${lg.practice ? "（练习）" : ""}</span>
            <span>${lg.coal ? "🔥变炭了" : "⭐".repeat(lg.stars || 1)}</span>
          </div>`;
        });
      }
      bd.innerHTML = html;
    }
  }

  // ===== 做菜小游戏引擎 =====
  function updateCookHud() {
    if (!cookState) return;
    const hud = document.getElementById("cook-stars-hud");
    hud.innerHTML = starsHtml(cookState.stars);
  }

  function setBanner(title, hint) {
    document.getElementById("cook-step-title").textContent = title;
    document.getElementById("cook-step-hint").textContent = hint;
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
    setScene("overview");
  }

  function confirmExitCook(onConfirm) {
    const titleEl = document.getElementById("k-modal-title");
    const bd = document.getElementById("k-modal-bd");
    titleEl.textContent = "现在离开吗？";
    bd.innerHTML = `
      <div class="result-center">
        <div class="result-note">${cookState && cookState.isPractice ? "练习模式随时可以退出，明天还能再来练哦。" : "现在走，锅里的东西就不要了哦（食材不会退回篮子）。"}</div>
        <div class="recipe-actions">
          <button class="k-btn secondary" id="exit-stay">继续做菜</button>
          <button class="k-btn danger" id="exit-leave">还是走吧</button>
        </div>
      </div>
    `;
    currentModal = "confirm";
    document.getElementById("k-modal-mask").classList.add("show");
    document.getElementById("exit-stay").onclick = () => closeModal();
    document.getElementById("exit-leave").onclick = () => { closeModal(); onConfirm(); };
  }

  async function finishCook(isCoal, extraMsg = "") {
    if (!cookState) return;
    clearCookTimers();
    const { recipe, isPractice, stars } = cookState;
    const finalStars = isCoal ? 0 : Math.max(1, stars);
    const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";

    if (isCoal) SFX.coal();
    else SFX.win();

    // 记录进仓库（练习模式只记 cookLog + practiceUsed，不进图鉴不上桌）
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
        cb.count = (cb.count || 0) + 1;
        cb.bestStars = Math.max(cb.bestStars || 0, finalStars);
        if (recipe.id === "wreath") {
          data.doorWreath = { active: true, stars: finalStars, date: today, until: "2027-01-01" };
        } else {
          data.tableDish = { name: recipe.name, img: recipe.imgDone, stars: finalStars, isCoal: false, by: "汐汐", date: today, note: "刚出炉的圣诞烤火鸡，肚子里的星星已经飞去小金桂啦！" };
        }
      }
    }, `红篱笆厨房：${isPractice ? "练习" : "完成"}《${recipe.name}》${isCoal ? "（变炭）" : `（${finalStars}星）`}`);

    // 如果是烤火鸡成功，调用给桑尼预留的飞星口子
    if (!isCoal && recipe.id === "turkey") {
      try { window.onTurkeyServed && window.onTurkeyServed(finalStars); } catch (_) {}
    }

    // 弹出结算卡片
    const titleEl = document.getElementById("k-modal-title");
    const bd = document.getElementById("k-modal-bd");
    titleEl.textContent = isCoal ? `糟了，变成${recipe.coalName}啦！` : (isPractice ? "练习完成！" : "大餐出炉啦！");
    const imgSrc = isCoal ? recipe.imgCoal : recipe.imgDone;
    const noteText = isPractice
      ? `这次练习的手感能拿到 ${finalStars} 颗星！${extraMsg ? " " + extraMsg : ""}（练习不扣食材、不进图鉴）`
      : isCoal
        ? `已经收进图鉴的“炭宝宝”角落了，下次一定行！`
        : recipe.id === "wreath"
          ? `已经稳稳挂到红篱笆上啦，一直挂到元旦！回田里看看吧。`
          : `星星飞向小金桂啦！烤火鸡已经摆上露台小桌，回田里点它就能吃掉～`;

    bd.innerHTML = `
      <div class="result-center">
        <img class="result-hero" src="${imgSrc}" alt="">
        ${isCoal ? "" : `<div style="margin:1.6vw 0;">${starsHtml(finalStars)}</div>`}
        <div class="result-note">${noteText}</div>
        <div class="recipe-actions">
          <button class="k-btn" id="res-ok">${!isPractice && !isCoal ? "回田里看看" : "回厨房"}</button>
        </div>
      </div>
    `;
    currentModal = "result";
    document.getElementById("k-modal-mask").classList.add("show");
    document.getElementById("res-ok").onclick = () => {
      const goGarden = !isPractice && !isCoal;
      closeModal();
      stopCook();
      if (goGarden) closeKitchen();
    };
  }

  // ---------- 菜谱1：会飞星星的烤火鸡 ----------
  function startTurkeyStep1() {
    setScene("plate");
    setBanner("第一步 · 给火鸡塞料", "把下方 5 样食材拖进火鸡肚子（也可以轻点放入）");
    const area = document.getElementById("cook-play-area");
    const stuffList = [
      { id: "p1", name: "土豆",   img: "img/kitchen/bit-potato.png" },
      { id: "p2", name: "土豆",   img: "img/kitchen/bit-potato.png" },
      { id: "c1", name: "胡萝卜", img: "img/kitchen/bit-carrot.png" },
      { id: "c2", name: "胡萝卜", img: "img/kitchen/bit-carrot.png" },
      { id: "s1", name: "星星",   img: "img/kitchen/sp-star.png" },
    ];
    let stuffed = 0;

    area.innerHTML = `
      <div class="turkey-board-wrap" id="turkey-wrap">
        <img class="turkey-img" src="img/kitchen/dish-turkey-raw.png" alt="">
        <div class="turkey-belly-ring" id="belly-ring"></div>
      </div>
      <div id="cook-tray">
        ${stuffList.map(it => `<div class="drag-item" data-sid="${it.id}" data-img="${it.img}"><img src="${it.img}" alt="${it.name}"></div>`).join("")}
      </div>
    `;

    const acceptItem = (el, cx, cy) => {
      if (el.classList.contains("used")) return;
      el.classList.add("used");
      stuffed++;
      SFX.pop();
      spawnSteamBurst(cx, cy, 4);
      setBanner("第一步 · 给火鸡塞料", `已经塞进去了 ${stuffed}/5 样！`);
      if (stuffed >= 5) {
        cookState.timers.push(setTimeout(() => startTurkeyStep2(), 550));
      }
    };

    area.querySelectorAll(".drag-item").forEach(el => {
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
        const ring = document.getElementById("belly-ring");
        if (!ring) return;
        const r = ring.getBoundingClientRect();
        // 判定区宽松一些（外扩 35px）且支持轻点直接放入
        const hit = (e.clientX >= r.left - 35 && e.clientX <= r.right + 35 && e.clientY >= r.top - 35 && e.clientY <= r.bottom + 35);
        if (hit || !moved) {
          acceptItem(el, r.left + r.width / 2, r.top + r.height / 2);
        } else {
          window.HONGLIBA && window.HONGLIBA.toast("拖到火鸡肚子发光的圈里哦");
        }
      });
    });
  }

  function startTurkeyStep2() {
    setScene("plate");
    setBanner("第二步 · 给火鸡刷酱（限时8秒）", "用手指在火鸡上来回涂抹，刷得越匀越油亮！");
    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="turkey-board-wrap" id="sauce-wrap">
        <img class="turkey-img" src="img/kitchen/dish-turkey-raw.png" alt="">
        <canvas class="sauce-canvas" id="sauce-cv"></canvas>
      </div>
      <div class="meter-box">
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
      cookState.timers.push(setTimeout(() => startTurkeyStep3(), 900));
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

  function startTurkeyStep3() {
    setScene("oven");
    setBanner("第三步 · 盯烤箱、翻面、出炉", "看着火鸡变金黄，指针进亮框（55%~65%）立刻点按钮！");

    const rig = document.getElementById("oven-rig");
    const door = document.getElementById("oven-door-3d");
    const turkey = document.getElementById("oven-turkey");
    rig.classList.add("show");
    turkey.className = "";
    turkey.src = "img/kitchen/dish-turkey-raw.png";
    turkey.style.filter = "brightness(1.06) saturate(0.85)";
    door.classList.add("open");

    const area = document.getElementById("cook-play-area");
    area.innerHTML = `
      <div class="meter-box" style="bottom:calc(env(safe-area-inset-bottom) + 4vw);">
        <div class="meter-row">
          <span id="oven-phase">第 1 面烘烤中…</span>
          <span id="oven-status">还没上色</span>
        </div>
        <div class="oven-bar-track" style="margin-bottom:2.6vw;">
          <div class="oven-gold-zone"></div>
          <div class="oven-needle" id="oven-needle"></div>
        </div>
        <button class="k-btn" id="oven-action-btn" disabled>正在放进烤箱…</button>
      </div>
    `;

    let side = 1; // 1 = 翻面, 2 = 出炉
    let prog = 0; // 0..100 (10秒走完)
    let running = false;
    let lastT = 0;

    function updateTurkeyVisual(p) {
      const needle = document.getElementById("oven-needle");
      const st = document.getElementById("oven-status");
      if (needle) needle.style.left = Math.min(100, p) + "%";
      if (p < 35) {
        turkey.style.filter = "brightness(1.05) saturate(0.85)";
        if (st) st.textContent = "浅白未上色";
      } else if (p < 45) {
        turkey.style.filter = "sepia(0.25) saturate(1.25) brightness(1.02)";
        if (st) st.textContent = "淡淡浅黄";
      } else if (p <= 75) {
        turkey.style.filter = "sepia(0.55) saturate(1.9) hue-rotate(-10deg) brightness(0.96)";
        if (st) st.textContent = p >= 55 && p <= 65 ? "✨ 完美金黄！" : "金黄边缘";
      } else if (p < 90) {
        turkey.style.filter = "sepia(0.75) saturate(1.5) brightness(0.62) contrast(1.15)";
        if (st) st.textContent = "快焦褐了！快按！";
      } else {
        turkey.style.filter = "grayscale(0.85) brightness(0.28) contrast(1.4)";
        if (st) st.textContent = "糊成黑炭啦！";
      }
    }

    function startSide(s) {
      side = s;
      prog = 0;
      running = true;
      lastT = performance.now();
      const btn = document.getElementById("oven-action-btn");
      const ph = document.getElementById("oven-phase");
      if (ph) ph.textContent = s === 1 ? "第 1 面烘烤中…" : "第 2 面烘烤中…";
      if (btn) {
        btn.disabled = false;
        btn.textContent = s === 1 ? "🔥 翻面" : "✨ 出炉！";
      }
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
          turkey.src = "img/kitchen/dish-turkey-coal.png";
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
        turkey.src = "img/kitchen/dish-turkey-done.png";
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
        window.HONGLIBA && window.HONGLIBA.toast("还没上色呢，再烤两秒！");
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
    setScene("board");
    setBanner("第一步 · 掰西兰花", "点一下大西兰花，掰够 8 朵小花备用！");
    const area = document.getElementById("cook-play-area");
    let count = 0;
    area.innerHTML = `
      <img class="broc-source" id="broc-src" src="img/crops/broccoli-7.png" alt="西兰花">
      <div class="broc-counter" id="broc-cnt">0 / 8 朵</div>
    `;
    const srcEl = document.getElementById("broc-src");
    srcEl.onclick = e => {
      if (count >= 8) return;
      count++;
      SFX.snap();
      document.getElementById("broc-cnt").textContent = `${count} / 8 朵`;
      // 飞出一小朵西兰花
      const bit = document.createElement("img");
      bit.src = "img/kitchen/bit-broccoli.png";
      bit.className = "fly-star";
      bit.style.left = e.clientX + "px";
      bit.style.top = e.clientY + "px";
      bit.style.filter = "drop-shadow(0 3px 6px rgba(20,10,2,.3))";
      document.body.appendChild(bit);
      requestAnimationFrame(() => {
        bit.style.left = (window.innerWidth * (0.2 + Math.random() * 0.6)) + "px";
        bit.style.top = (window.innerHeight * 0.32) + "px";
        bit.style.transform = `scale(.75) rotate(${(Math.random() - 0.5) * 90}deg)`;
        bit.style.opacity = "0";
      });
      setTimeout(() => bit.remove(), 750);
      if (count >= 8) {
        SFX.ding();
        cookState.timers.push(setTimeout(() => startWreathStep2(), 520));
      }
    };
  }

  function startWreathStep2() {
    setScene("plate");
    setBanner("第二步 · 在白盘子上画花环", "用手指一笔画一个闭合的圆圈（三次没合上会变沙拉炭哦）");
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
            startWreathStep3(fallback, cv.width * 0.5, cv.height * 0.5, cv.width * 0.3);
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
      startWreathStep3(ringPts, cx, cy, meanR);
    });
  }

  function startWreathStep3(ringPts, cx, cy, meanR) {
    setBanner("第三步 · 点上 6 颗小番茄", "在西兰花环上均匀点 6 下，放上红彤彤的小番茄！");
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
      setBanner("第三步 · 点上 6 颗小番茄", `已放 ${tomAngles.length}/6 颗小番茄`);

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
        cookState.timers.push(setTimeout(() => startWreathStep4(zone, cx, cy, meanR, w, h), 650));
      }
    };
    zone.addEventListener("pointerdown", onTap);
  }

  function startWreathStep4(zone, cx, cy, meanR, w, h) {
    setBanner("第四步 · 挂上 3 只虾铃铛", "把下方 3 盘甜虾依次拖到（或轻点挂到）花环上！");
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
      setBanner("第四步 · 挂上 3 只虾铃铛", `已挂 ${hung}/3 只虾铃铛！`);

      if (hung >= 3) {
        tray.remove();
        SFX.win();
        const r = zone.getBoundingClientRect();
        spawnSteamBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
        // 华丽变身完整红格蝴蝶结花环！
        zone.innerHTML = `<img class="base-plate" src="img/kitchen/dish-wreath-done.png" alt="" style="animation:piece-pop .45s ease;">`;
        cookState.timers.push(setTimeout(() => finishCook(false), 1100));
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
        const titleEl = document.getElementById("k-modal-title");
        const bd = document.getElementById("k-modal-bd");
        titleEl.textContent = "挂在篱笆上的花环沙拉";
        bd.innerHTML = `
          <div class="result-center">
            <img class="result-hero" src="img/kitchen/dish-wreath-done.png" alt="">
            <div style="margin:1.4vw 0;">${starsHtml(w.stars || 3)}</div>
            <div class="result-note">${w.date || "圣诞节"} 做好的圣诞花环，稳稳挂在咱俩的红篱笆上，一直挂到元旦！</div>
          </div>
        `;
        currentModal = "wreath-info";
        document.getElementById("k-modal-mask").classList.add("show");
      };
    }

    const tableEl = document.getElementById("table-dish");
    if (tableEl) {
      tableEl.onclick = () => {
        const td = getData().tableDish;
        if (!td) return;
        SFX.pop();
        const titleEl = document.getElementById("k-modal-title");
        const bd = document.getElementById("k-modal-bd");
        titleEl.textContent = td.name;
        bd.innerHTML = `
          <div class="result-center">
            <img class="result-hero" src="${td.img}" alt="">
            ${td.isCoal ? "" : `<div style="margin:1.4vw 0;">${starsHtml(td.stars || 3)}</div>`}
            <div class="result-note">${td.by || "汐汐"} · ${td.date || ""}<br>${td.note || "刚端上露台小桌，趁热吃掉吧！"}</div>
            <button class="k-btn" id="eat-dish-btn">啊呜一口吃掉！</button>
          </div>
        `;
        currentModal = "eat-dish";
        document.getElementById("k-modal-mask").classList.add("show");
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
    document.getElementById("btn-to-garden").onclick = () => { SFX.pop(); closeKitchen(); };
    document.getElementById("k-back-overview").onclick = () => { SFX.pop(); setScene("overview"); };
    document.getElementById("k-coin-pill").onclick = () => { SFX.pop(); marketTab = "buy"; openModal("market"); };
    document.getElementById("k-dock-basket").onclick = () => { SFX.pop(); openModal("basket"); };
    document.getElementById("k-dock-market").onclick = () => { SFX.pop(); marketTab = "sell"; openModal("market"); };
    document.getElementById("k-dock-menu").onclick = () => { SFX.pop(); openModal("menu"); };
    document.getElementById("k-dock-book").onclick = () => { SFX.pop(); openModal("cookbook"); };
    document.getElementById("k-modal-close").onclick = () => closeModal();
    document.getElementById("k-modal-mask").onclick = e => { if (e.target.id === "k-modal-mask") closeModal(); };
    document.getElementById("cook-exit").onclick = () => confirmExitCook(() => stopCook());

    addEventListener("resize", () => { if (inKitchen) fitKitchen(); });
    addEventListener("orientationchange", () => setTimeout(() => { if (inKitchen) fitKitchen(); }, 300));

    window.KITCHEN = { syncUI, openKitchen, closeKitchen };
    syncUI();

    if (params.get("view") === "kitchen") openKitchen("overview");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
