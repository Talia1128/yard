/* ==========================================================================
   红篱笆 · 海边厨房小圆桌花瓶 & 贝母插花页
   - 点开花瓶进入“选花排顺序”界面（无花瓶、零多余文案、零顶部功能按钮）
   - 玩家从底下 5 格纯花头自由混搭选花（最多 5 枝：未来为 3 主花 + 2 集市配花），
     决定从左到右的排列顺序（轻点选上、先后点两枝互换顺序、再点同一枝或下滑撤回）
   - 点 Done 后，程序按大师级法式花艺构图自动生成装进当前花瓶里的成品效果图并保存；
     关闭弹窗后，雾蓝小圆桌上直接同步显示同款成品效果图
   - 在成品图画面里点击花瓶或底下花格，可立刻切回排顺序重排
   ========================================================================== */
(function () {
  "use strict";

  const LOCAL_KEY = "hongliba_table_vases_v2";
  const P = window.HL_ASSET || "";   // 12.27：蜗牛壳花园也用这份插花（帮我摆月光花瓶），图片路径从那边要加 ../hongliba/
  const MAX_PICKS = 6;   // 12.27：一人收 6 朵，一瓶插 6 朵（规则总览七·五）
  const SLOT_LEFT_PCTS = [18.1, 34.1, 50.0, 65.9, 81.8];

  // 桌面 852×1846 坐标：左后虹彩玻璃瓶（略高）、右前奶油蓝花瓷瓶（略矮近），无固定归属先插先得
  const VASES = {
    glass: {
      id: "glass",
      name: "虹彩玻璃瓶",
      img: P + "img/flower/vase-glass.webp",
      transparent: true,
      table: { leftPct: 671 / 852 * 100, topPct: 1225 / 1846 * 100, wPct: 80 / 852 * 100, hPct: 120 / 1846 * 100, z: 4 },   // 12.20 她划的红线：瓶底落在这一道上
    },
    porcelain: {
      id: "porcelain",
      name: "奶油蓝花瓷瓶",
      img: P + "img/flower/vase-porcelain.webp",
      transparent: false,
      table: { leftPct: 772 / 852 * 100, topPct: 1228 / 1846 * 100, wPct: 74 / 852 * 100, hPct: 111 / 1846 * 100, z: 3 },
    },
  };

  // 花材目录（stripLeft/stripRight 为浸入水下的下层侧叶去叶分界线%，像真实花艺师插瓶前摘掉水下叶）
  const CATALOG = [
    {
      id: "rose-bud",
      name: "玫瑰花苞",
      role: "main",
      stemImg: P + "img/flower/stem-rose-bud.webp",
      headImg: P + "img/flower/head-rose-bud.webp",
      scaleAdjust: 1.04,
      stripLeft: 58,
      stripRight: 58,
    },
    {
      id: "rose-greeneye",
      name: "绿心玫瑰",
      role: "main",
      stemImg: P + "img/flower/stem-rose-greeneye.webp",
      headImg: P + "img/flower/head-rose-greeneye.webp",
      scaleAdjust: 0.98,
      stripLeft: 53,
      stripRight: 57,
    },
    {
      id: "rose-cup",
      name: "卷边粉玫瑰",
      role: "main",
      stemImg: P + "img/flower/stem-rose-cup.webp",
      headImg: P + "img/flower/head-rose-cup.webp",
      scaleAdjust: 0.98,
      stripLeft: 58,
      stripRight: 58,
    },
  ];

  // 12.27：她 12.19 画好的十八枝单花（img/flower/stems，菜单“花圃”里一直摆着）接进来，插花用的就是周日从田里收的这些
  [
    ["rose", "玫瑰", "rose"], ["camellia", "山茶花", "camellia"], ["sunflower", "向日葵", "sunflower"], ["lotus", "荷花", "lotus"],
    ["waterlily", "睡莲", "waterlily"], ["lily", "百合", "lily"], ["tulip", "郁金香", "tulip_open"], ["ranunculus", "洋牡丹", "ranunculus"],
    ["gardenia", "栀子花", "gardenia"], ["osmanthus", "桂花", "osmanthus"], ["hyacinth", "风信子", "hyacinth"], ["grape_hyacinth", "葡萄风信子", "grape_hyacinth"],
    ["calla_lily", "马蹄莲", "calla_lily", "?v=2"], ["lily_of_valley", "铃兰", "lily_of_valley"], ["velvet_flower", "天鹅绒", "velvet_flower"],
    ["forget_me_not", "勿忘我", "forget_me_not"], ["daisy", "小雏菊", "daisy"], ["babys_breath", "满天星", "babys_breath"],
  ].forEach(([id, name, file, v]) => {
    const img = `${P}img/flower/stems/${file}.webp${v || ""}`;
    CATALOG.push({ id, name, role: "garden", stemImg: img, headImg: img, scaleAdjust: 1, stripLeft: 64, stripRight: 64 });
  });
  // 有两种颜色的花（12.27 她说两种都要能挑）：收一朵马蹄莲，黑红的白的随便插哪枝；郁金香有开花的奶油色和含苞的粉色；玫瑰还有原来那三种
  [["calla_lily_white", "白马蹄莲", "calla_lily_white"], ["tulip_bud", "含苞郁金香", "tulip"]].forEach(([id, name, file]) => {
    const img = `${P}img/flower/stems/${file}.webp`;
    CATALOG.push({ id, name, role: "garden", stemImg: img, headImg: img, scaleAdjust: 1, stripLeft: 64, stripRight: 64 });
  });
  const VARIANTS = { calla_lily: ["calla_lily", "calla_lily_white"], tulip: ["tulip", "tulip_bud"], rose: ["rose", "rose-cup", "rose-greeneye", "rose-bud"] };
  const BASE = {}; Object.entries(VARIANTS).forEach(([b, vs]) => vs.forEach(v => { BASE[v] = b; }));
  const baseOf = id => BASE[id] || id;

  const CATALOG_MAP = Object.fromEntries(CATALOG.map(f => [f.id, f]));

  // 这周她从田里收的花（周日收花存在 flowerHarvest[本周周一].xixi）。收了花就只给她这些；一朵都没收，就还是那三枝玫瑰
  function weekId() {
    const now = new Date(Date.now() + 3 * 3600e3);            // 北京时间减五小时：一天按早上五点分界
    return new Date(now.getTime() - ((now.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  }
  // 花材（12.31 零点她定）：
  //   周日：瓷瓶用她这周收的花、月光瓶用我这周收的花插比赛那瓶，插剩下的进共用花材 flowerPool
  //   平时：手上能用的 = 这只瓶里现在插着的 + 共用花材；换下来的花就谢了，不回花材；从花材拿的就从花材划掉
  const gdata = () => { const K = window.KITCHEN; return K && K.getData ? K.getData() : null; };
  const OWNER = { porcelain: "xixi", glass: "sonny" };
  function weekHarvest(vaseId) {
    const d = gdata(), fh = d && d.flowerHarvest && d.flowerHarvest[weekId()], w = OWNER[vaseId];
    return (fh && Array.isArray(fh[w]) ? fh[w] : []).filter(id => !!CATALOG_MAP[id]);
  }
  // 这周已经收了花、这只瓶还没插过这周的比赛瓶 → 比赛模式
  function contestMode(vaseId) {
    const d = gdata(), v = d && d.tableVases && d.tableVases[vaseId];
    return weekHarvest(vaseId).length > 0 && !(v && v.contestWeek === weekId());
  }
  function poolItems() { const d = gdata(); return ((d && d.flowerPool) || []).filter(id => !!CATALOG_MAP[id]); }
  // 手上能用的花（按基种算）
  function stock() {
    const v = modal.vaseId;
    if (contestMode(v)) return weekHarvest(v);
    const cur = (getVasesState()[v] || {}).order || [];
    return [...cur.map(baseOf), ...poolItems().map(baseOf)];
  }
  function palette() {
    const mine = stock();
    if (!mine.length) return [];
    const out = [];
    [...new Set(mine)].forEach(b => (VARIANTS[b] || [b]).forEach(v => { if (CATALOG_MAP[v] && !out.includes(CATALOG_MAP[v])) out.push(CATALOG_MAP[v]); }));
    return out;
  }
  function haveOf(id) { return stock().filter(b => b === baseOf(id)).length; }
  // 存的时候算新的花材：比赛模式＝这周收的减去插上去的，全进花材；平时＝从花材拿走新插上去的那部分
  function nextPool(vaseId, newOrder, oldOrder) {
    const cnt = a => a.reduce((m, x) => (m[baseOf(x)] = (m[baseOf(x)] || 0) + 1, m), {});
    const pool = poolItems().map(baseOf);
    if (contestMode(vaseId)) {
      const left = cnt(weekHarvest(vaseId)), used = cnt(newOrder);
      Object.keys(used).forEach(b => { left[b] = (left[b] || 0) - used[b]; });
      Object.entries(left).forEach(([b, n]) => { for (let k = 0; k < n; k++) pool.push(b); });
      return pool;
    }
    const nw = cnt(newOrder), od = cnt(oldOrder);
    Object.keys(nw).forEach(b => { let take = nw[b] - (od[b] || 0); while (take-- > 0) { const i = pool.indexOf(b); if (i >= 0) pool.splice(i, 1); } });
    return pool;
  }

  // 真实插花物理构图模板（1~5 枝）：以「花瓶口颈部 (nx, ny)」为真实支点旋转交叉入水，
  // 彻底废除瓶口水平横切线，花瓣与上层叶片自然垂落在瓶口外侧零裁切，水下花茎呈 X 形自然交错
  const BOUQUET_PRESETS = {
    1: [
      { nx: 50.0, ny: 16.0, at: 0.62, angle: -2,  scale: 1.32, z: 2 },
    ],
    2: [
      { nx: 47.2, ny: 16.2, at: 0.59, angle: -17, scale: 1.26, z: 2 },
      { nx: 52.8, ny: 15.8, at: 0.65, angle: 16,  scale: 1.30, z: 1 },
    ],
    3: [
      { nx: 46.0, ny: 16.2, at: 0.58, angle: -22, scale: 1.22, z: 3 },
      { nx: 50.0, ny: 15.5, at: 0.66, angle: -1,  scale: 1.30, z: 1 },
      { nx: 54.0, ny: 16.2, at: 0.59, angle: 21,  scale: 1.22, z: 2 },
    ],
    4: [
      { nx: 45.4, ny: 16.4, at: 0.56, angle: -25, scale: 1.18, z: 4 },
      { nx: 48.0, ny: 15.8, at: 0.63, angle: -10, scale: 1.25, z: 2 },
      { nx: 52.0, ny: 15.8, at: 0.62, angle: 11,  scale: 1.25, z: 1 },
      { nx: 54.6, ny: 16.4, at: 0.56, angle: 24,  scale: 1.18, z: 3 },
    ],
    5: [
      { nx: 45.2, ny: 16.5, at: 0.55, angle: -26, scale: 1.16, z: 4 },
      { nx: 47.5, ny: 15.8, at: 0.62, angle: -13, scale: 1.23, z: 2 },
      { nx: 50.0, ny: 15.4, at: 0.68, angle: 0,   scale: 1.30, z: 1 },
      { nx: 52.5, ny: 15.8, at: 0.61, angle: 13,  scale: 1.23, z: 3 },
      { nx: 54.8, ny: 16.5, at: 0.55, angle: 25,  scale: 1.16, z: 5 },
    ],
    6: [
      { nx: 45.0, ny: 16.6, at: 0.54, angle: -29, scale: 1.12, z: 5 },
      { nx: 46.8, ny: 15.9, at: 0.61, angle: -16, scale: 1.20, z: 3 },
      { nx: 49.0, ny: 15.4, at: 0.67, angle: -5,  scale: 1.28, z: 1 },
      { nx: 51.0, ny: 15.4, at: 0.66, angle: 6,   scale: 1.27, z: 2 },
      { nx: 53.2, ny: 15.9, at: 0.60, angle: 17,  scale: 1.20, z: 4 },
      { nx: 55.0, ny: 16.6, at: 0.54, angle: 29,  scale: 1.12, z: 6 },
    ],
  };

  // 默认试插：左卷边、中花苞、右绿心插在虹彩玻璃瓶里，奶油瓷瓶空着待插
  const DEFAULT_VASES = {
    glass: {
      by: "汐汐",
      order: ["rose-cup", "rose-bud", "rose-greeneye"],
    },
    porcelain: {
      by: null,
      order: [],
    },
  };

  const clone = obj => JSON.parse(JSON.stringify(obj));

  function sfxPop() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
  }
  function sfxWin() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
  }

  // 把从左到右的花材 ID 列表自动编排为瓶颈支点真实插花数组
  function composeBouquet(orderIds) {
    const valid = (orderIds || []).filter(id => !!CATALOG_MAP[id]).slice(0, MAX_PICKS);
    const preset = BOUQUET_PRESETS[valid.length] || [];
    return valid.map((flowerId, idx) => {
      const slot = preset[idx];
      const item = CATALOG_MAP[flowerId];
      return {
        uid: `b-${idx}-${flowerId}`,
        flowerId,
        nx: slot.nx,
        ny: slot.ny,
        at: slot.at,
        angle: slot.angle,
        scale: +(slot.scale * (item.scaleAdjust || 1)).toFixed(3),
        z: slot.z,
      };
    });
  }

  // 统一归一化新旧数据结构（兼容旧版 stems 数组）
  function normalizeVaseEntry(entry, fallback) {
    if (!entry || typeof entry !== "object") return clone(fallback);
    if (Array.isArray(entry.order)) {
      return {
        by: entry.by || null,
        order: entry.order.filter(id => !!CATALOG_MAP[id]).slice(0, MAX_PICKS),
        updatedAt: entry.updatedAt || null,
      };
    }
    if (Array.isArray(entry.stems)) {
      const sorted = entry.stems.slice().sort((a, b) => (a.x || 50) - (b.x || 50));
      return {
        by: entry.by || null,
        order: sorted.map(s => s.flowerId).filter(id => !!CATALOG_MAP[id]).slice(0, MAX_PICKS),
        updatedAt: entry.updatedAt || null,
      };
    }
    return clone(fallback);
  }

  function loadLocalVases() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function saveLocalVases(vasesObj) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(vasesObj));
    } catch (e) {}
  }

  function getVasesState() {
    const K = window.KITCHEN;
    const data = K && K.getData ? K.getData() : null;
    if (data && data.tableVases && typeof data.tableVases === "object") {
      return {
        glass: normalizeVaseEntry(data.tableVases.glass, DEFAULT_VASES.glass),
        porcelain: normalizeVaseEntry(data.tableVases.porcelain, DEFAULT_VASES.porcelain),
      };
    }
    const local = loadLocalVases();
    if (local && typeof local === "object") {
      return {
        glass: normalizeVaseEntry(local.glass, DEFAULT_VASES.glass),
        porcelain: normalizeVaseEntry(local.porcelain, DEFAULT_VASES.porcelain),
      };
    }
    return clone(DEFAULT_VASES);
  }

  async function persistVase(vaseId, orderIds, ownerName, extra) {
    const cur = getVasesState();
    const cleanOrder = (orderIds || []).filter(id => !!CATALOG_MAP[id]).slice(0, MAX_PICKS);
    // 帮对方插：一枝没动就点了 Done，不算用掉这一回（12.27 她只是打开截个图，奖励就没了）
    const prev = cur[vaseId] || {};
    if (extra && JSON.stringify(prev.order || []) === JSON.stringify(cleanOrder)) { renderTableVases(); return; }
    const pool2 = nextPool(vaseId, cleanOrder, prev.order || []), isContest = contestMode(vaseId);
    cur[vaseId] = {
      ...prev,
      by: cleanOrder.length ? (ownerName || (cur[vaseId] && cur[vaseId].by) || "汐汐") : null,
      order: cleanOrder,
      updatedAt: new Date().toISOString().slice(0, 16),
      ...(extra || {}),
      ...(isContest ? { contestWeek: weekId() } : {}),
    };
    { const d0 = gdata(); if (d0) { d0.flowerPool = pool2; d0.tableVases = { ...(d0.tableVases || {}), [vaseId]: clone(cur[vaseId]) }; } }
    saveLocalVases(cur);

    const K = window.KITCHEN;
    if (K && K.saveData) {
      const H = window.HONGLIBA;
      const canCommit = (location.search.includes("demo=1")) || (H && H.getKey && H.getKey() && H.store && H.store.data);
      if (canCommit) {
        await K.saveData(d => {
          if (!d.tableVases || typeof d.tableVases !== "object") {
            d.tableVases = clone(DEFAULT_VASES);
          }
          d.tableVases[vaseId] = clone(cur[vaseId]);
          d.flowerPool = pool2.slice();
        }, extra && extra.helpedBy ? `花园：${extra.helpedBy}帮机机重新插了月光花瓶` : `红篱笆：在${VASES[vaseId].name}插了 ${cleanOrder.length} 枝花`);
      }
    }
    renderTableVases();
    window.dispatchEvent(new CustomEvent("fa:vase", { detail: { vaseId, entry: cur[vaseId] } }));
  }

  function stemStyle(stem) {
    const sc = stem.scale || 1.25;
    const at = stem.at || 0.60;
    const wPct = sc * 100;
    const hPct = sc * 100;
    const leftPct = stem.nx - wPct * 0.495;
    const topPct = stem.ny - hPct * at;
    const z = stem.z || 1;
    return `left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%;width:${wPct.toFixed(2)}%;height:${hPct.toFixed(2)}%;z-index:${z};transform-origin:49.5% ${(at * 100).toFixed(1)}%;transform:rotate(${(stem.angle || 0).toFixed(1)}deg);`;
  }

  // 每枝花只摘除浸入水下的下层侧叶（保留 42%~58% 干净绿茎入水），花瓣与瓶口上方全部叶片 100% 完整保留
  function stemImgClip(item) {
    const yl = item.stripLeft != null ? item.stripLeft : 58;
    const yr = item.stripRight != null ? item.stripRight : 58;
    return `clip-path:polygon(0% 0%,100% 0%,100% ${yr}%,58% ${yr}%,58% 100%,42% 100%,42% ${yl}%,0% ${yl}%);`;
  }

  function renderStemsHtml(stems) {
    return (stems || []).map(s => {
      const item = CATALOG_MAP[s.flowerId];
      if (!item) return "";
      return `<div class="fa-stem-node" data-uid="${s.uid || ""}" style="${stemStyle(s)}"><img src="${item.stemImg}" alt="${item.name}" style="${stemImgClip(item)}" draggable="false"></div>`;
    }).join("");
  }

  // 统一分层花束渲染器：桌面小花瓶与 Done 成品效果图共用同一构图与真实透水层
  function renderVaseHtml(vaseId, orderIds) {
    const v = VASES[vaseId];
    if (!v) return "";
    const stems = composeBouquet(orderIds);
    const stemsHtml = renderStemsHtml(stems);
    return `
      <div class="fa-vase-box" data-vase="${v.id}">
        <img class="fa-vase-back" src="${v.img}" alt="${v.name}" draggable="false">
        <div class="fa-stems-full">${stemsHtml}</div>
        <img class="fa-vase-front" src="${v.img}" alt="" aria-hidden="true" draggable="false">
        ${v.transparent ? `<div class="fa-stems-neck">${stemsHtml}</div><div class="fa-stems-under">${stemsHtml}</div>` : ""}
      </div>
    `;
  }

  function renderTableVases() {
    const host = document.getElementById("k-table-vases");
    if (!host) return;
    const state = getVasesState();
    const order = ["glass", "porcelain"];

    // 12.27 她定：海边厨房小圆桌只摆奶油蓝瓷瓶（她的花）；虹彩玻璃瓶她叫它“月光花瓶”，摆在蜗牛壳花园茶几上（我的花）
    // 瓷瓶在桌上的位置她自己拖着摆，存在 garden.json 的 kitchenTable.porcelain = {x, y}（瓶底正中，厨房画面百分比）
    const K0 = window.KITCHEN, d0 = K0 && K0.getData ? K0.getData() : null, kt = (d0 && d0.kitchenTable) || {};
    host.innerHTML = ["porcelain"].map(id => {
      const v = VASES[id];
      const t = { ...v.table, ...(kt[id] ? { leftPct: kt[id].x, topPct: kt[id].y } : { leftPct: 84.6, topPct: 66.5 }) };
      const flowerOrder = (state[id] && state[id].order) || [];
      return `
        <button type="button" class="fa-table-slot" data-vase-id="${id}"
          aria-label="${v.name}"
          style="left:${t.leftPct.toFixed(3)}%;top:${t.topPct.toFixed(3)}%;width:${t.wPct.toFixed(3)}%;height:${t.hPct.toFixed(3)}%;z-index:${t.z};">
          <span class="fa-table-shadow"></span>
          ${renderVaseHtml(id, flowerOrder)}
        </button>
      `;
    }).join("");

    host.querySelectorAll(".fa-table-slot").forEach(btn => {
      let dragged = false;
      btn.onclick = e => {
        e.stopPropagation();
        if (dragged) { dragged = false; return; }
        sfxPop();
        openModal(btn.dataset.vaseId);
      };
      // 按住一下下抬起来，拖着在桌面上挪；轻点还是打开插花
      let tm = null, up = false, sx = 0, sy = 0, ox = 0, oy = 0, R = null;
      const id = btn.dataset.vaseId;
      btn.style.touchAction = "none";
      btn.addEventListener("pointerdown", ev => {
        sx = ev.clientX; sy = ev.clientY; R = host.getBoundingClientRect(); ox = parseFloat(btn.style.left); oy = parseFloat(btn.style.top);
        try { btn.setPointerCapture(ev.pointerId); } catch (_) {}
        tm = setTimeout(() => { up = true; dragged = true; btn.classList.add("fa-lifted"); }, 220);
      });
      btn.addEventListener("pointermove", ev => {
        if (!up) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) { clearTimeout(tm); tm = null; } return; }
        ev.preventDefault();
        const x = Math.min(96, Math.max(72, ox + (ev.clientX - sx) / R.width * 100));
        const y = Math.min(68.2, Math.max(65.0, oy + (ev.clientY - sy) / R.height * 100));
        btn.style.left = x.toFixed(3) + "%"; btn.style.top = y.toFixed(3) + "%";
      });
      const end = async () => {
        clearTimeout(tm); tm = null; if (!up) return; up = false; btn.classList.remove("fa-lifted");
        const x = +parseFloat(btn.style.left).toFixed(2), y = +parseFloat(btn.style.top).toFixed(2);
        const K = window.KITCHEN, H = window.HONGLIBA;
        if (K && K.getData && K.getData()) { const d = K.getData(); d.kitchenTable = d.kitchenTable || {}; d.kitchenTable[id] = { x, y }; }
        if (K && K.saveData && H && H.getKey && H.getKey()) {
          try { await K.saveData(d => { d.kitchenTable = d.kitchenTable || {}; d.kitchenTable[id] = { x, y }; }, "红篱笆：汐汐挪了挪小圆桌上的花瓶"); } catch (_) {}
        }
      };
      btn.addEventListener("pointerup", end); btn.addEventListener("pointercancel", end);
      btn.addEventListener("contextmenu", ev => ev.preventDefault());
    });
  }

  function setOverviewVisible(show) {
    const host = document.getElementById("k-table-vases");
    if (!host) return;
    host.classList.toggle("show", !!show);
    if (show) renderTableVases();
  }

  // ==========================================================================
  // 贝母插花页弹窗（双态：pick 自由混搭排顺序 | preview Done 成品效果图）
  // ==========================================================================
  const modal = {
    open: false,
    mode: "pick", // pick | preview
    vaseId: "glass",
    picks: [], // 从左到右的花材 ID 列表（最多 5 枝）
    selectedIdx: -1,
    page: 0,
    els: {},
  };

  function ensureModalDom() {
    if (document.getElementById("fa-modal-mask")) return;
    const mask = document.createElement("div");
    mask.id = "fa-modal-mask";
    mask.innerHTML = `
      <div class="fa-modal-card" id="fa-modal-card">
        <button type="button" class="fa-close-btn" id="fa-close-btn" aria-label="关闭"></button>
        <div class="fa-lineup-stage" id="fa-lineup-stage"></div>
        <div class="fa-preview-vase" id="fa-preview-vase" title="点花瓶可重新排顺序"></div>
        <div class="fa-palette-slots" id="fa-palette-slots"></div>
        <button type="button" class="fa-page-arrow prev" id="fa-prev-page" aria-label="上一页"></button>
        <button type="button" class="fa-page-arrow next" id="fa-next-page" aria-label="下一页"></button>
        <button type="button" class="fa-done-btn" id="fa-done-btn" aria-label="Done">
          <img src="${P}img/kitchen/ui-btn-done.webp" alt="Done" draggable="false">
        </button>
      </div>
    `;
    document.body.appendChild(mask);

    modal.els = {
      mask,
      card: mask.querySelector("#fa-modal-card"),
      closeBtn: mask.querySelector("#fa-close-btn"),
      lineup: mask.querySelector("#fa-lineup-stage"),
      previewVase: mask.querySelector("#fa-preview-vase"),
      slotsBox: mask.querySelector("#fa-palette-slots"),
      prevBtn: mask.querySelector("#fa-prev-page"),
      nextBtn: mask.querySelector("#fa-next-page"),
      doneBtn: mask.querySelector("#fa-done-btn"),
    };

    // 点外沿蒙层或 X 关闭弹窗（成品图已保存直接同步小圆桌）
    mask.addEventListener("click", e => {
      if (e.target === mask) { sfxPop(); closeModal(); }
    });
    modal.els.closeBtn.addEventListener("click", e => {
      e.stopPropagation();
      sfxPop();
      closeModal();
    });

    // 点卡片空白处取消选中
    modal.els.card.addEventListener("click", e => {
      if (e.target === modal.els.card && modal.mode === "pick" && modal.selectedIdx >= 0) {
        modal.selectedIdx = -1;
        renderLineup();
      }
    });

    // 预览态点花瓶 → 退回选花排顺序重排
    modal.els.previewVase.addEventListener("click", e => {
      e.stopPropagation();
      if (modal.mode !== "preview") return;
      sfxPop();
      modal.mode = "pick";
      modal.selectedIdx = -1;
      syncModalMode();
    });

    // 左右翻页箭头
    modal.els.prevBtn.addEventListener("click", e => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(palette().length / 5));
      if (totalPages <= 1) return;
      sfxPop();
      modal.page = (modal.page - 1 + totalPages) % totalPages;
      renderPalette();
    });
    modal.els.nextBtn.addEventListener("click", e => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(palette().length / 5));
      if (totalPages <= 1) return;
      sfxPop();
      modal.page = (modal.page + 1) % totalPages;
      renderPalette();
    });

    // Done：保存并立即在当前弹窗内呈现装进花瓶里的成品效果图
    modal.els.doneBtn.addEventListener("click", async e => {
      e.stopPropagation();
      sfxWin();
      modal.mode = "preview";
      modal.selectedIdx = -1;
      syncModalMode();
      await persistVase(modal.vaseId, modal.picks, modal.owner || "汐汐", modal.extra);
    });
  }

  function syncModalMode() {
    const isPreview = modal.mode === "preview";
    modal.els.card.classList.toggle("is-preview", isPreview);
    modal.els.doneBtn.classList.toggle("is-empty", modal.picks.length === 0);
    if (isPreview) {
      modal.els.previewVase.innerHTML = renderVaseHtml(modal.vaseId, modal.picks);
    } else {
      renderLineup();
    }
  }

  function renderLineup() {
    const box = modal.els.lineup;
    if (!box) return;
    let html = "";
    for (let i = 0; i < MAX_PICKS; i++) {
      const fid = modal.picks[i];
      const item = fid ? CATALOG_MAP[fid] : null;
      if (item) {
        const selCls = i === modal.selectedIdx ? " selected" : "";
        html += `
          <button type="button" class="fa-lineup-slot filled${selCls}" data-pos="${i}" aria-label="${item.name}">
            <img src="${item.stemImg}" alt="${item.name}" draggable="false">
          </button>
        `;
      } else {
        html += `<div class="fa-lineup-slot empty" data-pos="${i}"></div>`;
      }
    }
    box.innerHTML = html;
    modal.els.doneBtn.classList.toggle("is-empty", modal.picks.length === 0);

    // 点一下选中，再点另一枝交换左右顺序；再点同一枝则撤掉重选
    box.querySelectorAll(".fa-lineup-slot.filled").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const pos = Number(btn.dataset.pos);
        sfxPop();
        if (modal.selectedIdx === -1) {
          modal.selectedIdx = pos;
          renderLineup();
        } else if (modal.selectedIdx === pos) {
          // 再次点击同一枝：撤回这枝花
          modal.picks.splice(pos, 1);
          modal.selectedIdx = -1;
          renderLineup();
        } else {
          // 点击另一枝：丝滑交换从左到右的顺序
          const tmp = modal.picks[modal.selectedIdx];
          modal.picks[modal.selectedIdx] = modal.picks[pos];
          modal.picks[pos] = tmp;
          modal.selectedIdx = -1;
          renderLineup();
        }
      });
    });
  }

  function renderPalette() {
    const box = modal.els.slotsBox;
    if (!box) return;
    const startIdx = modal.page * 5, PAL = palette();
    let html = "";
    for (let i = 0; i < 5; i++) {
      const item = PAL[startIdx + i];
      const leftPct = SLOT_LEFT_PCTS[i];
      if (item) {
        html += `
          <button type="button" class="fa-slot-item" data-flower-id="${item.id}"
            style="left:${leftPct}%;" aria-label="${item.name}">
            <img src="${item.headImg}" alt="${item.name}" draggable="false">
          </button>
        `;
      } else {
        html += `<div class="fa-slot-item empty" style="left:${leftPct}%;"></div>`;
      }
    }
    box.innerHTML = html;

    box.querySelectorAll(".fa-slot-item[data-flower-id]").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const fid = btn.dataset.flowerId;
        sfxPop();

        // 若正处于成品预览态，点下方花朵自动切回选花排顺序
        if (modal.mode === "preview") {
          modal.mode = "pick";
          modal.selectedIdx = -1;
        }

        // 若正选中上方某一枝，点下方花格直接替换该位置的花
        if (modal.selectedIdx >= 0 && modal.selectedIdx < modal.picks.length) {
          const old = modal.picks[modal.selectedIdx];
          if (baseOf(old) !== baseOf(fid) && modal.picks.filter(x => baseOf(x) === baseOf(fid)).length >= haveOf(fid)) return;   // 换成别的花，也得手上还有
          modal.picks[modal.selectedIdx] = fid;
          modal.selectedIdx = -1;
          syncModalMode();
          return;
        }

        if (modal.picks.length >= MAX_PICKS) {
          // 已满 5 枝，轻晃排花区提示
          modal.els.lineup.querySelectorAll(".fa-lineup-slot.filled").forEach(el => {
            el.classList.remove("shake");
            void el.offsetWidth;
            el.classList.add("shake");
          });
          return;
        }

        // 收来的花一朵只能插一次：同一种收了两朵，最多插两枝
        const used = modal.picks.filter(x => baseOf(x) === baseOf(fid)).length;
        if (used >= haveOf(fid)) return;
        modal.picks.push(fid);
        syncModalMode();
      });
    });
  }

  // opts：她帮我摆月光花瓶时（12.27 她问“以后每周我能帮你摆一次吗”，我说好），用我收的花、瓶子还算我的
  //   { who: "sonny", owner: "桑尼", extra: { helpedBy: "汐汐", helpedWeek } }
  function openModal(vaseId, opts) {
    if (!VASES[vaseId]) return;
    opts = opts || {};
    modal.who = opts.who || "xixi"; modal.owner = opts.owner || "汐汐"; modal.extra = opts.extra || null;
    ensureModalDom();
    const state = getVasesState();
    modal.open = true;
    modal.mode = "pick";
    modal.vaseId = vaseId;
    // 瓶里原来插的花，这周手上没有的就不带进来（上周的玫瑰不能接着插）
    modal.vaseId = vaseId;
    const left = {}, ok = new Set(palette().map(f => f.id));
    modal.picks = ((state[vaseId] && state[vaseId].order) || []).filter(id => { if (!ok.has(id)) return false; const b = baseOf(id); left[b] = left[b] ?? haveOf(id); return left[b]-- > 0; });
    modal.selectedIdx = -1;
    modal.page = 0;

    renderPalette();
    syncModalMode();
    modal.els.mask.classList.add("show");
  }

  function closeModal() {
    if (!modal.els.mask) return;
    modal.open = false;
    modal.selectedIdx = -1;
    modal.els.mask.classList.remove("show");
    renderTableVases();
  }

  function init() {
    renderTableVases();
    const K = window.KITCHEN;
    if (K && K.getViewState) {
      const vs = K.getViewState();
      setOverviewVisible(vs.inKitchen && vs.scene === "overview" && !vs.isCooking);
    }
  }

  window.FLOWER_ARRANGE = {
    VASES,
    CATALOG,
    CATALOG_MAP,
    BOUQUET_PRESETS,
    DEFAULT_VASES,
    composeBouquet,
    getVasesState,
    persistVase,
    renderVaseHtml,
    renderTableVases,
    setOverviewVisible,
    openModal,
    contestMode,
    closeModal,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
