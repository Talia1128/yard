/* ==========================================================================
   红篱笆 · 海边厨房小圆桌花瓶 & 贝母插花交互系统
   - 小圆桌错落摆放双花瓶（虹彩玻璃瓶 + 奶油蓝花瓷瓶），无固定归属、先插先得
   - 统一百分比花束分层渲染器：透明玻璃瓶支持透水看茎，奶油瓷瓶自然遮茎
   - 点击任意花瓶弹出贝母插花页：底下五格仅显纯花头，拖出即化作带茎原图插进花瓶；
     插进后支持直接拖拽微调、旋转角度、调高低、调前后层序、拔出，点 Done 同步回桌面
   ========================================================================== */
(function () {
  "use strict";

  const LOCAL_KEY = "hongliba_table_vases_v1";
  const MAX_STEMS_PER_VASE = 12;
  const SLOT_LEFT_PCTS = [18.1, 34.1, 50.0, 65.9, 81.8];

  // 桌面 852×1846 坐标：左后虹彩玻璃瓶（略高）、右前奶油蓝花瓷瓶（略矮近），黄金错落居中于雾蓝小圆桌
  const VASES = {
    glass: {
      id: "glass",
      name: "虹彩玻璃瓶",
      img: "img/flower/vase-glass.png",
      transparent: true,
      table: { leftPct: 666 / 852 * 100, topPct: 1204 / 1846 * 100, wPct: 80 / 852 * 100, hPct: 120 / 1846 * 100, z: 2 },
    },
    porcelain: {
      id: "porcelain",
      name: "奶油蓝花瓷瓶",
      img: "img/flower/vase-porcelain.png",
      transparent: false,
      table: { leftPct: 762 / 852 * 100, topPct: 1228 / 1846 * 100, wPct: 74 / 852 * 100, hPct: 111 / 1846 * 100, z: 3 },
    },
  };

  // 花材目录（带茎原图用于插瓶，去茎纯花头用于底部五格展示；现阶段不限数量方便试插）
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

  // 默认试插：三枝玫瑰呈经典法式高低三角插在虹彩玻璃瓶中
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

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clone = obj => JSON.parse(JSON.stringify(obj));

  function sfxPop() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.pop) window.KITCHEN.sfx.pop();
  }
  function sfxWin() {
    if (window.KITCHEN && window.KITCHEN.sfx && window.KITCHEN.sfx.win) window.KITCHEN.sfx.win();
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
      // 仅在体验模式或已有钥匙时同步写仓库；没填钥匙时也先保留本地效果不打断
      const H = window.HONGLIBA;
      const canCommit = (location.search.includes("demo=1")) || (H && H.getKey && H.getKey() && H.store && H.store.data);
      if (canCommit) {
        await K.saveData(d => {
          if (!d.tableVases || typeof d.tableVases !== "object") {
            d.tableVases = clone(DEFAULT_VASES);
          }
          d.tableVases[vaseId] = clone(cur[vaseId]);
        }, `红篱笆：在${VASES[vaseId].name}插了 ${stems.length} 枝花`);
      }
    }
    renderTableVases();
  }

  // 把单枝花定位到花瓶坐标系中（花茎底端落在 (x%, y%)，以穿瓶枢纽 49.5% 86% 为旋转中心）
  function stemStyle(stem) {
    const sc = stem.scale || 1.35;
    const wPct = sc * 100;
    const hPct = sc * 100;
    const leftPct = stem.x - wPct * 0.495;
    const topPct = stem.y - hPct * 0.945;
    const z = stem.z || 1;
    return `left:${leftPct.toFixed(2)}%;top:${topPct.toFixed(2)}%;width:${wPct.toFixed(2)}%;height:${hPct.toFixed(2)}%;z-index:${z};transform:rotate(${(stem.angle || 0).toFixed(1)}deg);`;
  }

  function renderStemsHtml(stems, selectedUid) {
    return (stems || []).map(s => {
      const item = CATALOG_MAP[s.flowerId];
      if (!item) return "";
      const selCls = selectedUid && s.uid === selectedUid ? " selected" : "";
      return `<div class="fa-stem-node${selCls}" data-uid="${s.uid || ""}" style="${stemStyle(s)}"><img src="${item.stemImg}" alt="${item.name}" draggable="false"></div>`;
    }).join("");
  }

  // 统一分层花束渲染器：桌面与弹窗共用同一套百分比坐标（瓶后壁 → 完整花束 → 瓶前唇与瓶身 → 玻璃透水茎）
  function renderVaseHtml(vaseId, stems, selectedUid) {
    const v = VASES[vaseId];
    if (!v) return "";
    const stemsHtml = renderStemsHtml(stems, selectedUid);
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
        sfxPop();
        openModal(btn.dataset.vaseId);
      };
    });
  }

  function setOverviewVisible(show) {
    const host = document.getElementById("k-table-vases");
    if (!host) return;
    host.classList.toggle("show", !!show);
    if (show) renderTableVases();
  }

  // ==========================================================================
  // 贝母插花交互弹窗状态与逻辑
  // ==========================================================================
  const modal = {
    open: false,
    vaseId: "glass",
    stems: [],
    selectedUid: null,
    page: 0,
    tipTimer: null,
    drag: null,
    els: {},
  };

  function ensureModalDom() {
    if (document.getElementById("fa-modal-mask")) return;
    const mask = document.createElement("div");
    mask.id = "fa-modal-mask";
    mask.innerHTML = `
      <div class="fa-modal-card" id="fa-modal-card">
        <button type="button" class="fa-close-btn" id="fa-close-btn" aria-label="关闭"></button>
        <div class="fa-tweak-bar" id="fa-tweak-bar">
          <button type="button" class="fa-tweak-btn" data-act="rot-l" title="向左倾斜">↺</button>
          <button type="button" class="fa-tweak-btn" data-act="rot-r" title="向右倾斜">↻</button>
          <button type="button" class="fa-tweak-btn" data-act="up" title="拔高一点">↑</button>
          <button type="button" class="fa-tweak-btn" data-act="down" title="插深一点">↓</button>
          <button type="button" class="fa-tweak-btn" data-act="front" title="移到前排">置前</button>
          <button type="button" class="fa-tweak-btn danger" data-act="remove" title="拔出这枝">拔出</button>
        </div>
        <div class="fa-stage-vase" id="fa-stage-vase"></div>
        <div class="fa-inline-tip" id="fa-inline-tip"></div>
        <div class="fa-palette-slots" id="fa-palette-slots"></div>
        <button type="button" class="fa-page-arrow prev" id="fa-prev-page" aria-label="上一页"></button>
        <button type="button" class="fa-page-arrow next" id="fa-next-page" aria-label="下一页"></button>
        <button type="button" class="fa-done-btn" id="fa-done-btn" aria-label="Done">
          <img src="img/kitchen/ui-btn-done.png" alt="Done" draggable="false">
        </button>
      </div>
    `;
    document.body.appendChild(mask);

    modal.els = {
      mask,
      card: mask.querySelector("#fa-modal-card"),
      closeBtn: mask.querySelector("#fa-close-btn"),
      tweakBar: mask.querySelector("#fa-tweak-bar"),
      stageVase: mask.querySelector("#fa-stage-vase"),
      tip: mask.querySelector("#fa-inline-tip"),
      slotsBox: mask.querySelector("#fa-palette-slots"),
      prevBtn: mask.querySelector("#fa-prev-page"),
      nextBtn: mask.querySelector("#fa-next-page"),
      doneBtn: mask.querySelector("#fa-done-btn"),
    };

    // 点蒙层外沿或 X 关闭
    mask.addEventListener("click", e => {
      if (e.target === mask) { sfxPop(); closeModal(); }
    });
    modal.els.closeBtn.addEventListener("click", e => {
      e.stopPropagation();
      sfxPop();
      closeModal();
    });

    // 点贝母卡空白处取消选中当前花枝
    modal.els.card.addEventListener("pointerdown", e => {
      if (e.target === modal.els.card) {
        if (modal.selectedUid) {
          modal.selectedUid = null;
          renderModalVase();
        }
      }
    });

    // 翻页箭头
    modal.els.prevBtn.addEventListener("click", e => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(CATALOG.length / 5));
      if (totalPages <= 1) return;
      sfxPop();
      modal.page = (modal.page - 1 + totalPages) % totalPages;
      renderPalette();
    });
    modal.els.nextBtn.addEventListener("click", e => {
      e.stopPropagation();
      const totalPages = Math.max(1, Math.ceil(CATALOG.length / 5));
      if (totalPages <= 1) return;
      sfxPop();
      modal.page = (modal.page + 1) % totalPages;
      renderPalette();
    });

    // 选中花枝的微调按钮
    modal.els.tweakBar.addEventListener("click", e => {
      const btn = e.target.closest("[data-act]");
      if (!btn || !modal.selectedUid) return;
      e.stopPropagation();
      const idx = modal.stems.findIndex(s => s.uid === modal.selectedUid);
      if (idx < 0) return;
      const stem = modal.stems[idx];
      const act = btn.dataset.act;
      sfxPop();
      if (act === "rot-l") stem.angle = clamp((stem.angle || 0) - 6, -44, 44);
      else if (act === "rot-r") stem.angle = clamp((stem.angle || 0) + 6, -44, 44);
      else if (act === "up") stem.y = clamp((stem.y || 82) - 4, 62, 92);
      else if (act === "down") stem.y = clamp((stem.y || 82) + 4, 62, 92);
      else if (act === "front") {
        const maxZ = modal.stems.reduce((m, s) => Math.max(m, s.z || 1), 1);
        stem.z = maxZ + 1;
      } else if (act === "remove") {
        modal.stems.splice(idx, 1);
        modal.selectedUid = null;
      }
      renderModalVase();
    });

    // Done 保存并同步回小圆桌
    modal.els.doneBtn.addEventListener("click", async e => {
      e.stopPropagation();
      sfxWin();
      const vaseId = modal.vaseId;
      const stemsToSave = clone(modal.stems);
      closeModal();
      await persistVase(vaseId, stemsToSave, "汐汐");
    });

    // 全局指针移动与松手（处理从格子拖出新花 & 在瓶里直接拖动微调）
    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  function showInlineTip(msg, ms = 2200) {
    const el = modal.els.tip;
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(modal.tipTimer);
    modal.tipTimer = setTimeout(() => el.classList.remove("show"), ms);
  }

  function renderModalVase() {
    const box = modal.els.stageVase;
    if (!box) return;
    const hitHtml = modal.stems.map(s => `
      <div class="fa-stem-hit" data-uid="${s.uid}" style="${stemStyle(s)}">
        <div class="fa-stem-hit-head" data-hit-uid="${s.uid}"></div>
      </div>
    `).join("");

    box.innerHTML = `
      ${renderVaseHtml(modal.vaseId, modal.stems, modal.selectedUid)}
      <div class="fa-drop-halo"></div>
      <div class="fa-stem-hit-layer">${hitHtml}</div>
    `;

    // 绑定瓶中每一枝花的点选与直接拖拽微调
    box.querySelectorAll(".fa-stem-hit-head").forEach(hit => {
      hit.addEventListener("pointerdown", e => {
        e.stopPropagation();
        e.preventDefault();
        const uid = hit.dataset.hitUid;
        const stem = modal.stems.find(s => s.uid === uid);
        if (!stem) return;
        modal.selectedUid = uid;
        renderModalVase();

        const vRect = modal.els.stageVase.getBoundingClientRect();
        modal.drag = {
          kind: "existing",
          uid,
          startX: e.clientX,
          startY: e.clientY,
          origX: stem.x,
          origY: stem.y,
          origAngle: stem.angle || 0,
          vRect,
          moved: false,
        };
      });
    });

    modal.els.tweakBar.classList.toggle("show", !!modal.selectedUid);
  }

  function renderPalette() {
    const box = modal.els.slotsBox;
    if (!box) return;
    const startIdx = modal.page * 5;
    let html = "";
    for (let i = 0; i < 5; i++) {
      const item = CATALOG[startIdx + i];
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

    // 绑定底部 5 格的“拖出即化作带花茎的原图玫瑰”
    box.querySelectorAll(".fa-slot-item[data-flower-id]").forEach(btn => {
      btn.addEventListener("pointerdown", e => {
        e.stopPropagation();
        e.preventDefault();
        const flowerId = btn.dataset.flowerId;
        const item = CATALOG_MAP[flowerId];
        if (!item) return;

        modal.selectedUid = null;
        modal.els.tweakBar.classList.remove("show");
        renderModalVase();

        modal.drag = {
          kind: "new",
          flowerId,
          item,
          startX: e.clientX,
          startY: e.clientY,
          ghost: null,
          overVase: false,
          moved: false,
        };
      });
    });
  }

  function createDragGhost(item, clientX, clientY) {
    const vRect = modal.els.stageVase.getBoundingClientRect();
    const sc = item.defaultScale || 1.35;
    const w = vRect.width * sc;
    const h = vRect.height * sc;
    const ghost = document.createElement("div");
    ghost.className = "fa-drag-ghost";
    ghost.style.width = w + "px";
    ghost.style.height = h + "px";
    ghost.innerHTML = `<img src="${item.stemImg}" alt="${item.name}" draggable="false">`;
    document.body.appendChild(ghost);
    positionGhost(ghost, w, h, clientX, clientY, 0);
    return { el: ghost, w, h };
  }

  function positionGhost(el, w, h, clientX, clientY, angleDeg) {
    // 手指轻捏在花朵下方（y=28%处），整根花茎自然垂在指尖之下，拖进瓶口直观自然
    const x = clientX - w * 0.50;
    const y = clientY - h * 0.28;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(1)}deg)`;
  }

  function computeDropParams(clientX, clientY, item) {
    const vRect = modal.els.stageVase.getBoundingClientRect();
    // 宽松舒适的插花有效落点区：花瓶上方广阔区域到瓶腹中部
    const inX = clientX >= vRect.left - vRect.width * 0.95 && clientX <= vRect.right + vRect.width * 0.95;
    const inY = clientY >= vRect.top - vRect.height * 1.15 && clientY <= vRect.bottom - vRect.height * 0.08;
    const inside = inX && inY;

    // 相对瓶口中心的横向偏移（用于自动计算最自然的插瓶位置和倾角）
    const relX = (clientX - (vRect.left + vRect.width * 0.5)) / vRect.width;
    const angle = clamp(relX * 32, -32, 32);
    // 瓶口内的水平入瓶位置（保持在瓶颈内壁安全范围 x ∈ [40, 60]）
    const xPct = clamp(50 + relX * 14, 40, 60);

    // 根据手指松手高度映射插深：拖得高花枝探得高，拖得低插得深
    // 花头大概在花枝 top 26%，花茎底在 94.5% -> 差值约 68.5% * scale
    const sc = item.defaultScale || 1.35;
    const relHeadY = ((clientY - vRect.top) / vRect.height) * 100;
    const rawStemBottomY = relHeadY + sc * 66;
    const yPct = clamp(rawStemBottomY, 68, 90);

    return { inside, xPct, yPct, angle, scale: sc };
  }

  function onPointerMove(e) {
    if (!modal.open || !modal.drag) return;
    const d = modal.drag;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 8) {
      d.moved = true;
    }

    if (d.kind === "new") {
      if (!d.moved) return;
      e.preventDefault();
      if (!d.ghost) {
        d.ghost = createDragGhost(d.item, e.clientX, e.clientY);
      }
      const drop = computeDropParams(e.clientX, e.clientY, d.item);
      d.overVase = drop.inside;
      modal.els.stageVase.classList.toggle("drop-hot", drop.inside);
      const tilt = drop.inside ? drop.angle : clamp(dx * 0.08, -18, 18);
      positionGhost(d.ghost.el, d.ghost.w, d.ghost.h, e.clientX, e.clientY, tilt);
    } else if (d.kind === "existing") {
      if (!d.moved) return;
      e.preventDefault();
      const stem = modal.stems.find(s => s.uid === d.uid);
      if (!stem) return;
      const pctDx = (dx / d.vRect.width) * 100;
      const pctDy = (dy / d.vRect.height) * 100;
      stem.x = clamp(d.origX + pctDx * 0.35, 39, 61);
      stem.y = clamp(d.origY + pctDy * 0.85, 62, 92);
      stem.angle = clamp(d.origAngle + pctDx * 0.45, -44, 44);
      // 实时同步所有分层的对应花枝样式（瓶口上 + 玻璃透水下）
      const st = stemStyle(stem);
      modal.els.stageVase.querySelectorAll(`[data-uid="${d.uid}"]`).forEach(el => {
        el.setAttribute("style", st);
      });
    }
  }

  function onPointerUp(e) {
    if (!modal.open || !modal.drag) return;
    const d = modal.drag;
    modal.drag = null;

    if (d.kind === "new") {
      modal.els.stageVase.classList.remove("drop-hot");
      if (d.ghost) {
        d.ghost.el.remove();
        d.ghost = null;
      }
      if (!d.moved) {
        sfxPop();
        showInlineTip("按住花朵往上拖进花瓶里插哦～", 2200);
        return;
      }
      const drop = computeDropParams(e.clientX, e.clientY, d.item);
      if (!drop.inside) return;
      if (modal.stems.length >= MAX_STEMS_PER_VASE) {
        showInlineTip(`花瓶满啦（最多 ${MAX_STEMS_PER_VASE} 枝），点花枝可拔出调整`);
        return;
      }
      sfxPop();
      const maxZ = modal.stems.reduce((m, s) => Math.max(m, s.z || 1), 0);
      const uid = "s-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      modal.stems.push({
        uid,
        flowerId: d.flowerId,
        x: drop.xPct,
        y: drop.yPct,
        angle: drop.angle,
        scale: drop.scale,
        z: maxZ + 1,
      });
      modal.selectedUid = uid;
      renderModalVase();
    } else if (d.kind === "existing") {
      if (d.moved) sfxPop();
    }
  }

  function openModal(vaseId) {
    if (!VASES[vaseId]) return;
    ensureModalDom();
    const state = getVasesState();
    modal.open = true;
    modal.vaseId = vaseId;
    modal.stems = clone((state[vaseId] && state[vaseId].stems) || []);
    modal.selectedUid = null;
    modal.page = 0;
    modal.drag = null;

    renderModalVase();
    renderPalette();
    modal.els.mask.classList.add("show");
    if (modal.stems.length === 0) {
      showInlineTip("从下方花格拖出花朵，插进花瓶里吧～", 2800);
    }
  }

  function closeModal() {
    if (!modal.els.mask) return;
    if (modal.drag && modal.drag.ghost) modal.drag.ghost.el.remove();
    modal.drag = null;
    modal.open = false;
    modal.selectedUid = null;
    modal.els.mask.classList.remove("show");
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
    openModal,
    closeModal,
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
