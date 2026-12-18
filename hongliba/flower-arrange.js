/* ==========================================================================
   红篱笆 · 海边厨房小圆桌花瓶 & 插花系统
   - Step 2：小圆桌错落摆放双花瓶 + 统一花束分层渲染器 + 虹彩玻璃瓶默认试插三枝玫瑰
   - Step 3：接入贝母插花交互弹窗（五格纯花头、拖出带茎自由插瓶、调角度与高低、Done保存）
   ========================================================================== */
(function () {
  "use strict";

  const LOCAL_KEY = "hongliba_table_vases_v1";

  // 桌面 852×1846 坐标：左后虹彩玻璃瓶（略高）、右前奶油蓝花瓷瓶（略矮近），黄金错落居中于雾蓝小圆桌
  const VASES = {
    glass: {
      id: "glass",
      name: "虹彩玻璃瓶",
      img: "img/flower/vase-glass.png",
      transparent: true,
      // 瓶底中心 (666, 1204)，宽 80px、高 120px（严格 2:3）
      table: { leftPct: 666 / 852 * 100, topPct: 1204 / 1846 * 100, wPct: 80 / 852 * 100, hPct: 120 / 1846 * 100, z: 2 },
    },
    porcelain: {
      id: "porcelain",
      name: "奶油蓝花瓷瓶",
      img: "img/flower/vase-porcelain.png",
      transparent: false,
      // 瓶底中心 (762, 1228)，宽 74px、高 111px（严格 2:3，右前略矮错落）
      table: { leftPct: 762 / 852 * 100, topPct: 1228 / 1846 * 100, wPct: 74 / 852 * 100, hPct: 111 / 1846 * 100, z: 3 },
    },
  };

  // 花材目录（带茎原图用于插瓶，无茎纯花头用于底部五格展示）
  const CATALOG = [
    {
      id: "rose-bud",
      name: "玫瑰花苞",
      stemImg: "img/flower/stem-rose-bud.png",
      headImg: "img/flower/head-rose-bud.webp",
      defaultScale: 1.48,
    },
    {
      id: "rose-greeneye",
      name: "绿心玫瑰",
      stemImg: "img/flower/stem-rose-greeneye.png",
      headImg: "img/flower/head-rose-greeneye.webp",
      defaultScale: 1.32,
    },
    {
      id: "rose-cup",
      name: "卷边粉玫瑰",
      stemImg: "img/flower/stem-rose-cup.png",
      headImg: "img/flower/head-rose-cup.webp",
      defaultScale: 1.32,
    },
  ];

  const CATALOG_MAP = Object.fromEntries(CATALOG.map(f => [f.id, f]));

  // 默认试插：三枝玫瑰呈经典法式高低三角插在虹彩玻璃瓶中（花苞居中高挑、卷边左低、绿心右展，三朵清晰不互遮）
  const DEFAULT_VASES = {
    glass: {
      by: "汐汐",
      stems: [
        { uid: "init-1", flowerId: "rose-bud",      x: 49.0, y: 74.0, angle: -2,  scale: 1.50, z: 1 },
        { uid: "init-2", flowerId: "rose-cup",      x: 46.5, y: 86.5, angle: -22, scale: 1.30, z: 2 },
        { uid: "init-3", flowerId: "rose-greeneye", x: 54.0, y: 81.5, angle: 18,  scale: 1.32, z: 3 },
      ],
    },
    porcelain: {
      by: null,
      stems: [],
    },
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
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
        glass: data.tableVases.glass || clone(DEFAULT_VASES.glass),
        porcelain: data.tableVases.porcelain || clone(DEFAULT_VASES.porcelain),
      };
    }
    const local = loadLocalVases();
    if (local && typeof local === "object") {
      return {
        glass: local.glass || clone(DEFAULT_VASES.glass),
        porcelain: local.porcelain || clone(DEFAULT_VASES.porcelain),
      };
    }
    return clone(DEFAULT_VASES);
  }

  async function persistVase(vaseId, stems, ownerName) {
    const cur = getVasesState();
    cur[vaseId] = {
      by: ownerName || (cur[vaseId] && cur[vaseId].by) || "汐汐",
      stems: clone(stems),
      updatedAt: new Date().toISOString().slice(0, 16),
    };
    saveLocalVases(cur);

    const K = window.KITCHEN;
    if (K && K.saveData) {
      await K.saveData(d => {
        if (!d.tableVases || typeof d.tableVases !== "object") {
          d.tableVases = clone(DEFAULT_VASES);
        }
        d.tableVases[vaseId] = clone(cur[vaseId]);
      }, `红篱笆：在${VASES[vaseId].name}插了 ${stems.length} 枝花`);
    }
    renderTableVases();
  }

  // 把单枝花定位到花瓶坐标系中（花茎底端落在 (x%, y%)，以穿瓶处 49.5% 86% 为支点旋转）
  function stemStyle(stem) {
    const sc = stem.scale || 1.6;
    const wPct = sc * 100;
    const hPct = sc * 100;
    const leftPct = stem.x - wPct * 0.495;
    const topPct = stem.y - hPct * 0.945;
    const z = stem.z || 1;
    return `left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%;width:${wPct.toFixed(2)}%;height:${hPct.toFixed(2)}%;z-index:${z};transform:rotate(${(stem.angle || 0).toFixed(1)}deg);`;
  }

  function renderStemsHtml(stems) {
    return (stems || []).map(s => {
      const item = CATALOG_MAP[s.flowerId];
      if (!item) return "";
      return `<div class="fa-stem-node" data-uid="${s.uid || ""}" style="${stemStyle(s)}"><img src="${item.stemImg}" alt="${item.name}" draggable="false"></div>`;
    }).join("");
  }

  // 统一渲染器：桌面小花瓶与插花弹窗大花瓶使用完全一致的分层逻辑
  function renderVaseHtml(vaseId, stems) {
    const v = VASES[vaseId];
    if (!v) return "";
    const stemsHtml = renderStemsHtml(stems);
    return `
      <div class="fa-vase-box" data-vase="${v.id}">
        <img class="fa-vase-img" src="${v.img}" alt="${v.name}" draggable="false">
        <div class="fa-stems-above">${stemsHtml}</div>
        ${v.transparent ? `<div class="fa-stems-neck">${stemsHtml}</div><div class="fa-stems-under">${stemsHtml}</div>` : ""}
      </div>
    `;
  }

  function renderTableVases() {
    const host = document.getElementById("k-table-vases");
    if (!host) return;
    const state = getVasesState();
    const order = ["glass", "porcelain"];

    host.innerHTML = order.map(id => {
      const v = VASES[id];
      const t = v.table;
      const stems = (state[id] && state[id].stems) || [];
      return `
        <button type="button" class="fa-table-slot" data-vase-id="${id}"
          aria-label="${v.name}"
          style="left:${t.leftPct.toFixed(3)}%;top:${t.topPct.toFixed(3)}%;width:${t.wPct.toFixed(3)}%;height:${t.hPct.toFixed(3)}%;z-index:${t.z};">
          <span class="fa-table-shadow"></span>
          ${renderVaseHtml(id, stems)}
        </button>
      `;
    }).join("");

    host.querySelectorAll(".fa-table-slot").forEach(btn => {
      btn.onclick = e => {
        e.stopPropagation();
        const id = btn.dataset.vaseId;
        if (window.KITCHEN && window.KITCHEN.sfx) window.KITCHEN.sfx.pop();
        if (typeof window.FLOWER_ARRANGE.openModal === "function") {
          window.FLOWER_ARRANGE.openModal(id);
        } else if (window.HONGLIBA && window.HONGLIBA.toast) {
          window.HONGLIBA.toast(`${VASES[id].name}摆好啦，插花台马上就位～`);
        }
      };
    });
  }

  function setOverviewVisible(show) {
    const host = document.getElementById("k-table-vases");
    if (!host) return;
    host.classList.toggle("show", !!show);
    if (show) renderTableVases();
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
    DEFAULT_VASES,
    getVasesState,
    persistVase,
    stemStyle,
    renderVaseHtml,
    renderTableVases,
    setOverviewVisible,
    openModal: null, // Step 3 接管贝母插花交互弹窗
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
