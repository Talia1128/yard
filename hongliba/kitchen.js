/* ===== 红篱笆 · 海边厨房（集市、篮子、图鉴、烤火鸡、花环沙拉） ===== */
(function () {
  "use strict";

  const BG_SPECS = {
    overview: { src: "img/kitchen/bg-overview.png?v=1218", nightSrc: (window.HL_XMAS ? "img/kitchen/bg-overview-night-xmas.png" : "img/kitchen/bg-overview-night.png?v=1218"), w: 852, h: 1846, label: "海边厨房总图", tip: "" },
    board:    { src: "img/kitchen/bg-board.png?v=1217", w: 878, h: 1792, label: "案板", tip: "木砧板：洗好的菜放左篮，切完拨进右边小碗" },
    plate:    { src: "img/kitchen/bg-plate.jpeg",       w: 878, h: 1792, label: "摆盘", tip: "摆盘空木桌：做花环、装盘、裱花都在这里" },
    sink:     { src: "img/kitchen/bg-sink.png",         w: 852, h: 1740, label: "水槽", tip: "不锈钢大水槽：底下两层木架就是碗盘的家" },
    stove:    { src: "img/kitchen/bg-stove.png",        w: 852, h: 1720, label: "炉灶与烤箱", tip: "上面双头蓝火煮炒，下面双层黑烤箱烤大餐" },
    oven:     { src: "img/kitchen/bg-stove.png",        w: 852, h: 1720, label: "黑烤箱", tip: "双层烤网黑烤箱：烤火鸡、烤蛋糕都在这里盯火候" },
    brick:    { src: "img/kitchen/bg-brick.jpeg",       w: 852, h: 1846, label: "砖砌烤炉", tip: "海边柴火砖窑：留着以后做窑烤披萨和海边烧烤" },
    spice:    { src: "img/kitchen/bg-spice.png",        nightSrc: "img/kitchen/bg-spice-night.png?v=1219", w: 852, h: 1720, label: "调料柜", tip: "" },
  };

  // 总图热区（按 852×1846 像素量取；spice 置于 menu 前，确保黑板左下小角不冲突）
  const OVERVIEW_SPOTS = [
    { id: "stove",  name: "炉灶",     x: 130, y: 825, w: 190, h: 95,  cls: "" },
    { id: "board",  name: "案板",     x: 325, y: 845, w: 130, h: 75,  cls: "" },
    { id: "sink",   name: "水槽",     x: 455, y: 810, w: 92,  h: 95,  cls: "" },
    { id: "plate",  name: "摆盘",     x: 545, y: 838, w: 68,  h: 65,  cls: "" },
    { id: "oven",   name: "烤箱",     x: 242, y: 920, w: 120, h: 142, cls: "" },
    { id: "brick",  name: "砖灶",     x: 368, y: 918, w: 128, h: 140, cls: "" },
    { id: "spice",  name: "调料柜",   x: 642, y: 788, w: 202, h: 280, cls: "spot-spice" },
    { id: "market", name: "海边集市", x: 675, y: 660, w: 155, h: 118, cls: "spot-market" },
    { id: "menu",   name: "今日菜单", x: 572, y: 968, w: 108, h: 130, cls: "spot-menu" },
  ];

  // 全部物品图标、展示名与 5/6 倍数价目表（内部键名保持兼容 garden.json）
  const ITEMS = {
    "土豆":   { display: "土豆",     icon: "img/crops/potato-7.webp?v=2",       cat: "veg",  sell: 5,  keepHint: 2 },
    "胡萝卜": { display: "胡萝卜",   icon: "img/crops/carrot-7.webp?v=2",       cat: "veg",  sell: 5,  keepHint: 2, scale: 1.15 },
    "西兰花": { display: "西兰花",   icon: "img/crops/broccoli-7.webp?v=2",     cat: "veg",  sell: 6,  keepHint: 3 },
    "小番茄": { display: "小番茄",   icon: "img/crops/tomato-7.webp?v=2",       cat: "veg",  sell: 6,  keepHint: 2 },
    "草莓":   { display: "奶油草莓", icon: "img/crops/strawberry-6.webp",       cat: "veg",  sell: 6,  keepHint: 0 },
    "南瓜":   { display: "贝贝南瓜", icon: "img/crops/pumpkin-6.webp",          cat: "veg",  sell: 6,  keepHint: 0 },
    "黄瓜":   { display: "黄瓜",     icon: "img/crops/cucumber-7.webp",         cat: "veg",  sell: 5,  keepHint: 2 },
    "牛油果": { display: "牛油果",   icon: "img/crops/avocado-7.webp",          cat: "veg",  sell: 6,  keepHint: 1 },
    "虾":     { display: "鲜甜虾",   icon: "img/kitchen/meat-shrimp.webp?v=1217",  cat: "meat", buy: 12 },
    "鸡":     { display: "走地鸡",   icon: "img/kitchen/meat-chicken.webp?v=1217", cat: "meat", buy: 15, scale: 1.18 },
    "牛排":   { display: "菲力牛排", icon: "img/kitchen/meat-steak.webp?v=1217",   cat: "meat", buy: 20 },
    "羊排":   { display: "法式羊排", icon: "img/kitchen/meat-lamb.webp?v=1217",    cat: "meat", buy: 20, scale: 1.24 },
    "火鸡":   { display: "整只火鸡", icon: "img/kitchen/meat-turkey.webp?v=1217",  cat: "meat", buy: 24 },
    "三文鱼": { display: "三文鱼",   icon: "img/kitchen/meat-salmon.webp",         cat: "meat", buy: 18 },
    "星星":       { display: "小星星",     icon: "img/kitchen/sp-star.webp?v=3",      cat: "sp" },
    "彩虹":       { display: "一抹彩虹",   icon: "img/kitchen/sp-rainbow.webp",       cat: "sp" },
    "月光":       { display: "一瓶月光",   icon: "img/kitchen/sp-moonlight.webp?v=3", cat: "sp" },
    "月光果":     { display: "月光果",     icon: "img/props/moonfruit.webp",         cat: "sp", scale: 1.06 },
    "小贝壳":     { display: "补签小贝壳", icon: "img/props/shell.webp",             cat: "sp", scale: 1.06 },
    "彩虹蜗牛壳": { display: "彩虹蜗牛壳", icon: "img/props/snail.webp",             cat: "sp", scale: 1.06 },
    "雪花":       { display: "初雪霜",     icon: "img/kitchen/sp-snowflake.webp?v=3", cat: "sp" },
    "蜂蜜":       { display: "槐花蜜",     icon: "img/kitchen/sp-honey.webp?v=3",     cat: "sp" },
    "香草":       { display: "迷迭香",     icon: "img/kitchen/sp-herbs.webp?v=3",     cat: "sp" },
    "橄榄油":       { display: "橄榄油",       icon: "img/kitchen/spice-olive-oil.webp",     cat: "spice", noQty: true, scale: 1.12 },
    "黄油":         { display: "黄油",         icon: "img/kitchen/spice-butter.webp",        cat: "spice", noQty: true, scale: 0.88 },
    "海盐":         { display: "海盐",         icon: "img/kitchen/spice-sea-salt.webp",      cat: "spice", noQty: true, scale: 0.96 },
    "黑胡椒":       { display: "黑胡椒",       icon: "img/kitchen/spice-black-pepper.webp",  cat: "spice", noQty: true, scale: 1.12 },
    "烧烤酱":       { display: "烧烤酱",       icon: "img/kitchen/spice-bbq-sauce.webp",     cat: "spice", noQty: true, scale: 1.24 },
    "帕玛森芝士雪": { display: "帕玛森芝士雪", icon: "img/kitchen/spice-parmesan.webp",      cat: "spice", noQty: true, scale: 1.10 },
    "细糖霜":       { display: "细糖霜",       icon: "img/kitchen/spice-icing-sugar.webp",   cat: "spice", noQty: true, scale: 1.12 },
    "酱油":         { display: "酱油",         icon: "img/kitchen/spice-soy-sauce.webp",     cat: "spice", noQty: true, scale: 1.10 },
    "香醋":         { display: "香醋",         icon: "img/kitchen/spice-vinegar.webp",       cat: "spice", noQty: true, scale: 1.08 },
    "辣椒粉":       { display: "辣椒粉",       icon: "img/kitchen/spice-chili-powder.webp",  cat: "spice", noQty: true, scale: 1.10 },
    "豆瓣酱":       { display: "豆瓣酱",       icon: "img/kitchen/spice-doubanjiang.webp",   cat: "spice", noQty: true, scale: 1.20 },
    "料酒":         { display: "料酒",         icon: "img/kitchen/spice-cooking-wine.webp",  cat: "spice", noQty: true, scale: 1.10 },
  };
  const itemLabel = k => (ITEMS[k] && ITEMS[k].display) || k;

  const VEG_SELL_ORDER = ["土豆", "胡萝卜", "西兰花", "小番茄", "草莓", "南瓜", "黄瓜", "牛油果"];
  const MEAT_BUY_ORDER = ["火鸡", "虾", "鸡", "牛排", "羊排", "三文鱼"];
  const SPLIT_ITEMS = ["星星", "彩虹"];   // 一人一份的特殊食材（周一二三的归她，周四五六的归机机）
  const SP_ORDER = ["小贝壳", "彩虹蜗牛壳", "星星", "彩虹", "月光", "月光果", "雪花", "蜂蜜", "香草"];
  const SPICE_ORDER = [
    "橄榄油", "黄油", "海盐", "黑胡椒",
    "烧烤酱", "帕玛森芝士雪", "细糖霜", "酱油",
    "香醋", "辣椒粉", "豆瓣酱", "料酒",
  ];
  const FLOWER_GALLERY_ORDER = [
    { id: "rose",           name: "玫瑰",       img: "img/flower/stems/rose.webp",               scale: 1.04 },
    { id: "camellia",       name: "山茶花",     img: "img/flower/stems/camellia.webp",           scale: 1.04 },
    { id: "sunflower",      name: "向日葵",     img: "img/flower/stems/sunflower.webp",          scale: 1.04 },
    { id: "lotus",          name: "荷花",       img: "img/flower/stems/lotus.webp",              scale: 1.06 },
    { id: "waterlily",      name: "睡莲",       img: "img/flower/stems/waterlily.webp",          scale: 1.06 },
    { id: "lily",           name: "百合",       img: "img/flower/stems/lily.webp",               scale: 1.04 },
    { id: "tulip",          name: "郁金香",     img: "img/flower/stems/tulip_open.webp",         scale: 1.04 },
    { id: "ranunculus",     name: "洋牡丹",     img: "img/flower/stems/ranunculus.webp",         scale: 1.04 },
    { id: "gardenia",       name: "栀子花",     img: "img/flower/stems/gardenia.webp",           scale: 1.04 },
    { id: "osmanthus",      name: "桂花",       img: "img/flower/stems/osmanthus.webp",          scale: 1.06 },
    { id: "hyacinth",       name: "风信子",     img: "img/flower/stems/hyacinth.webp",           scale: 1.04 },
    { id: "grape_hyacinth", name: "葡萄风信子", img: "img/flower/stems/grape_hyacinth.webp",     scale: 1.04 },
    { id: "calla_lily",     name: "马蹄莲",     img: "img/flower/stems/calla_lily.webp?v=2",     scale: 1.04 },
    { id: "lily_of_valley", name: "铃兰",       img: "img/flower/stems/lily_of_valley.webp",     scale: 1.06 },
    { id: "velvet_flower",  name: "天鹅绒",     img: "img/flower/stems/velvet_flower.webp",      scale: 1.06 },
    { id: "forget_me_not",  name: "勿忘我",     img: "img/flower/stems/forget_me_not.webp",      scale: 1.06 },
    { id: "daisy",          name: "小雏菊",     img: "img/flower/stems/daisy.webp",              scale: 1.04 },
    { id: "babys_breath",   name: "满天星",     img: "img/flower/stems/babys_breath.webp",       scale: 1.06 },
  ];

  // 调料柜 3 层 × 4 瓶贴板排版（按 bg-spice 852×1720 实测层板木面坐标）
  const SPICE_SHELF_ROWS = [61.3, 73.1, 84.9];
  const SPICE_SHELF_COLS = [21.8, 41.7, 61.6, 81.5];
  const SPICE_SHELF_ITEMS = [
    { name: "橄榄油",       slug: "olive-oil",    row: 0, col: 0, h: 8.9 },
    { name: "黄油",         slug: "butter",       row: 0, col: 1, h: 4.9 },
    { name: "海盐",         slug: "sea-salt",     row: 0, col: 2, h: 6.3 },
    { name: "黑胡椒",       slug: "black-pepper", row: 0, col: 3, h: 8.6 },
    { name: "烧烤酱",       slug: "bbq-sauce",    row: 1, col: 0, h: 8.2 },
    { name: "帕玛森芝士雪", slug: "parmesan",     row: 1, col: 1, h: 7.9 },
    { name: "细糖霜",       slug: "icing-sugar",  row: 1, col: 2, h: 8.6 },
    { name: "酱油",         slug: "soy-sauce",    row: 1, col: 3, h: 8.2 },
    { name: "香醋",         slug: "vinegar",      row: 2, col: 0, h: 7.9 },
    { name: "辣椒粉",       slug: "chili-powder", row: 2, col: 1, h: 8.0 },
    { name: "豆瓣酱",       slug: "doubanjiang",  row: 2, col: 2, h: 7.5 },
    { name: "料酒",         slug: "cooking-wine", row: 2, col: 3, h: 8.4 },
  ];

  // 12 瓶调料的三类手感与视觉参数（倾倒液体 / 倒扣撒粉短丝 / 刷酱抹黄油；薄釉专为 multiply 正片叠底调校）
  const SPICE_FX_SPECS = {
    "橄榄油": {
      slug: "olive-oil", kind: "pour", aspect: 0.49, floatH: 96, spout: [0.13, 0.15], isOil: true,
      outerColor: "rgba(232, 204, 72, 0.28)", bodyColor: "rgba(216, 184, 44, 0.62)",
      dropColor: "rgba(228, 198, 56, 0.78)",
      glazeInner: "rgba(222, 194, 52, 0.22)", glazeMid: "rgba(228, 202, 68, 0.08)",
      sheenColor: "rgba(255, 248, 196, 0.44)", sheenDot: "rgba(255, 255, 236, 0.92)",
      poolInner: "rgba(216, 188, 44, 0.34)", poolMid: "rgba(232, 208, 76, 0.18)",
      poolRim: "rgba(182, 152, 26, 0.34)", beadColor: "rgba(234, 206, 56, 0.62)",
    },
    "酱油": {
      slug: "soy-sauce", kind: "pour", aspect: 0.52, floatH: 94, spout: [0.13, 0.15],
      outerColor: "rgba(158, 78, 28, 0.28)", bodyColor: "rgba(116, 52, 18, 0.62)",
      dropColor: "rgba(130, 58, 22, 0.76)",
      glazeInner: "rgba(118, 48, 18, 0.26)", glazeMid: "rgba(150, 70, 30, 0.10)",
      sheenColor: "rgba(255, 232, 202, 0.30)", sheenDot: "rgba(255, 248, 236, 0.78)",
      poolInner: "rgba(84, 32, 12, 0.48)", poolMid: "rgba(124, 54, 22, 0.26)",
      poolRim: "rgba(62, 22, 8, 0.40)", beadColor: "rgba(108, 44, 16, 0.54)",
    },
    "香醋": {
      slug: "vinegar", kind: "pour", aspect: 0.62, floatH: 90, spout: [0.13, 0.20],
      outerColor: "rgba(178, 72, 38, 0.28)", bodyColor: "rgba(132, 42, 22, 0.62)",
      dropColor: "rgba(146, 48, 24, 0.76)",
      glazeInner: "rgba(136, 44, 22, 0.24)", glazeMid: "rgba(166, 66, 36, 0.09)",
      sheenColor: "rgba(255, 228, 204, 0.32)", sheenDot: "rgba(255, 246, 236, 0.80)",
      poolInner: "rgba(112, 30, 14, 0.44)", poolMid: "rgba(150, 52, 26, 0.24)",
      poolRim: "rgba(86, 20, 10, 0.38)", beadColor: "rgba(138, 42, 20, 0.52)",
    },
    "料酒": {
      slug: "cooking-wine", kind: "pour", aspect: 0.57, floatH: 94, spout: [0.14, 0.24],
      outerColor: "rgba(245, 220, 146, 0.26)", bodyColor: "rgba(230, 196, 104, 0.54)",
      dropColor: "rgba(238, 208, 120, 0.70)",
      glazeInner: "rgba(226, 198, 112, 0.18)", glazeMid: "rgba(238, 214, 138, 0.07)",
      sheenColor: "rgba(255, 252, 228, 0.38)", sheenDot: "rgba(255, 255, 248, 0.86)",
      poolInner: "rgba(226, 194, 98, 0.26)", poolMid: "rgba(240, 214, 134, 0.14)",
      poolRim: "rgba(196, 162, 72, 0.26)", beadColor: "rgba(238, 210, 126, 0.44)",
    },
    "海盐": {
      slug: "sea-salt", kind: "sprinkle", deskCls: "is-salt", aspect: 1.04, floatH: 66, cap: [0.50, 0.12],
      pType: "crystal", colors: ["rgba(255,255,255,0.95)", "rgba(244,250,255,0.90)", "rgba(232,243,254,0.86)"],
    },
    "黑胡椒": {
      slug: "black-pepper", kind: "sprinkle", aspect: 0.45, floatH: 88, cap: [0.50, 0.10],
      pType: "pepper", colors: ["#281a11", "#3e2b1d", "#5b4230", "#775943"],
    },
    "帕玛森芝士雪": {
      slug: "parmesan", kind: "sprinkle", aspect: 0.53, floatH: 86, cap: [0.47, 0.10],
      pType: "shred", colors: ["#fffef6", "#fff8e2", "#f9ecc4", "#f3e0a8"],
    },
    "细糖霜": {
      slug: "icing-sugar", kind: "sprinkle", aspect: 0.50, floatH: 90, cap: [0.50, 0.10],
      pType: "dust", colors: ["rgba(255,255,255,0.94)", "rgba(255,252,248,0.86)"],
    },
    "辣椒粉": {
      slug: "chili-powder", kind: "sprinkle", aspect: 0.56, floatH: 84, cap: [0.48, 0.11],
      pType: "chili", colors: ["#c92412", "#df4420", "#a6180c", "#ed6232"],
    },
    "黄油": {
      slug: "butter", kind: "brush", deskCls: "is-wide",
      toolImg: "img/kitchen/cook/tool-butter-block.webp", isButter: true, toolW: 70, anchor: [0.44, 0.72],
      glazeInner: "rgba(246, 206, 86, 0.18)", glazeMid: "rgba(244, 198, 72, 0.07)",
      sheenColor: "rgba(255, 250, 212, 0.34)", sheenDot: "rgba(255, 254, 236, 0.76)",
    },
    "烧烤酱": {
      slug: "bbq-sauce", kind: "brush", deskCls: "is-jar",
      toolImg: "img/kitchen/cook/tool-brush-bbq.webp", toolW: 88, anchor: [0.19, 0.88],
      glazeInner: "rgba(176, 72, 22, 0.24)", glazeMid: "rgba(208, 102, 34, 0.10)",
      sheenColor: "rgba(255, 226, 186, 0.26)", sheenDot: "rgba(255, 242, 220, 0.68)",
    },
    "豆瓣酱": {
      slug: "doubanjiang", kind: "brush", deskCls: "is-jar",
      toolImg: "img/kitchen/cook/tool-brush-chili.webp", toolW: 90, anchor: [0.19, 0.88], hasChiliSeeds: true,
      glazeInner: "rgba(194, 42, 20, 0.24)", glazeMid: "rgba(224, 76, 30, 0.10)",
      sheenColor: "rgba(255, 204, 168, 0.24)", sheenDot: "rgba(255, 234, 214, 0.64)",
    },
  };

  // 通用食材洗菜/切菜素材注册表（做菜环节全部用轻量高清 WebP，秒加载不卡倒计时）
  const WASH_ASSETS = {
    "土豆":   { dirty: "img/kitchen/cook/wash-potato-dirty.webp?v=1217",     clean: "img/kitchen/cook/wash-potato-clean.webp?v=1217",     whole: "img/kitchen/cook/veg-potato.webp?v=1217",   cut: "img/kitchen/cook/cut-potato.webp",   bit: "img/kitchen/cook/bit-potato.webp?v=2" },
    "胡萝卜": { dirty: "img/kitchen/cook/wash-carrot-dirty.webp?v=1217",     clean: "img/kitchen/cook/wash-carrot-clean.webp?v=1217",     whole: "img/kitchen/cook/veg-carrot.webp?v=1217",   cut: "img/kitchen/cook/cut-carrot.webp",   bit: "img/kitchen/cook/bit-carrot.webp?v=1218" },
    "西兰花": { dirty: "img/kitchen/cook/wash-broccoli-dirty.webp?v=1217",   clean: "img/kitchen/cook/wash-broccoli-clean.webp?v=1217",   whole: "img/kitchen/cook/veg-broccoli.webp?v=1217",     cut: "img/kitchen/cook/cut-broccoli.webp?v=1217", bit: "img/kitchen/cook/bit-broccoli.webp?v=1217" },
    "小番茄": { dirty: "img/kitchen/cook/wash-tomato-dirty.webp?v=1217",     clean: "img/kitchen/cook/wash-tomato-clean.webp?v=1217",     whole: "img/kitchen/cook/veg-tomato.webp?v=1217",   cut: "img/kitchen/cook/cut-tomato.webp?v=1217",   bit: "img/kitchen/cook/bit-tomato.webp?v=1217" },
    "草莓":   { dirty: "img/kitchen/cook/wash-strawberry-dirty.webp", clean: "img/kitchen/cook/wash-strawberry-clean.webp", whole: "img/kitchen/cook/veg-strawberry.webp?v=2" },
    "南瓜":   { dirty: "img/kitchen/cook/wash-pumpkin-dirty.webp",    clean: "img/kitchen/cook/wash-pumpkin-clean.webp",    whole: "img/kitchen/cook/wash-pumpkin-clean.webp" },
    "黄瓜":   { dirty: "img/kitchen/cook/wash-cucumber-dirty.webp", clean: "img/kitchen/cook/wash-cucumber-clean.webp", whole: "img/kitchen/cook/veg-cucumber.webp", cut: "img/kitchen/cook/strip-cucumber.webp", bit: "img/kitchen/cook/strip-cucumber.webp" },
    "牛油果": { dirty: "img/kitchen/cook/wash-avocado-dirty.webp",  clean: "img/kitchen/cook/wash-avocado-clean.webp",  whole: "img/kitchen/cook/veg-avocado.webp",  cut: "img/kitchen/cook/cut-avocado-half.webp",  bit: "img/kitchen/cook/cut-avocado-half-pit.webp" },
    "三文鱼": { clean: "img/kitchen/meat-salmon.webp", whole: "img/kitchen/meat-salmon.webp", cut: "img/kitchen/cook/strip-salmon.webp", bit: "img/kitchen/cook/strip-salmon.webp" },
  };

  // 通用切菜刀数与单颗限时规矩（12.16 汐汐定 Sara 玩法：长条类至少 5 刀 12s，对半切类 1 刀 3s）
  const CUT_COUNTS = { slice: 5, chunk: 5, half: 1 };
  const CUT_TIME_LIMITS = { slice: 12, chunk: 12, half: 3 };

  // 菜谱配置表：每道菜由 steps 数组驱动通用组件，以后新增菜谱只加配置和素材，不改组件代码
  const RECIPES = [
    {
      id: "turkey",
      code: "001",
      shortCode: "01",
      name: "会飞星星的烤火鸡",
      favorite: "桑尼爱吃",
      story: "圣诞夜刚出炉的金黄火鸡，腹中藏着小土豆、胡萝卜与一颗星星。出炉时星光会飞向小金桂。",
      need: { "火鸡": 1, "土豆": 2, "胡萝卜": 2, "星星": 1 },
      imgDone: "img/kitchen/dish-turkey-done.webp?v=1217",
      imgCoal: "img/kitchen/dish-turkey-coal.webp?v=2",
      coalName: "火鸡炭",
      steps: [
        {
          type: "wash",
          scene: "sink",
          cleanThreshold: 0.8,
          items: [
            { id: "potato", name: "土豆" },
            { id: "carrot", name: "胡萝卜" },
          ],
        },
        {
          type: "cut",
          scene: "board",
          dragFromBasket: true,
          tasks: [
            { id: "potato", name: "土豆", mode: "chunk", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -26.7, bowlIndex: 1 },
            { id: "carrot", name: "胡萝卜", mode: "chunk", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -26.3, bowlIndex: 2 },
          ],
        },
        {
          type: "dragDrop",
          scene: "plate",
          layout: "bowls",
          targetImg: "img/kitchen/cook/dish-turkey-raw.webp?v=1217",
          targetRing: { left: 71, top: 58, width: 30, height: 44 },
          hintToast: "从碗里往火鸡肚子里拖哦～",
          sources: [
            { id: "potato", name: "土豆", img: "img/kitchen/cook/cut-potato.webp", flyImg: "img/kitchen/cook/bit-potato.webp?v=2", count: 4, slot: 1 },
            { id: "carrot", name: "胡萝卜", img: "img/kitchen/cook/cut-carrot.webp", flyImg: "img/kitchen/cook/bit-carrot.webp?v=1218", count: 4, slot: 2 },
          ],
        },
        {
          type: "drawShape",
          scene: "plate",
          keepStage: true,
          shape: "wingedStar",
          hintText: "顺着水痕，自由一笔画完羽翼飞星",
          orbId: "star-orb",
          orbImg: "img/kitchen/cook/sp-star.webp",
          orbAlt: "羽翼星星",
          targetId: "belly-ring",
          dropPerTap: 6,
          toastDone: "羽翼星光飞进火鸡肚子啦！",
          finishDelayMs: 920,
        },
        {
          type: "season",
          scene: "plate",
          keepStage: false,
          targetType: "turkey",
          targetImg: "img/kitchen/cook/dish-turkey-raw.webp?v=1217",
          durationSec: 12,
          requiredSpices: ["黄油", "烧烤酱", "海盐", "黑胡椒"],
        },
        {
          type: "oven",
          scene: "oven",
          rawImg: "img/kitchen/cook/dish-turkey-raw.webp?v=1217",
          doneImg: "img/kitchen/cook/dish-turkey-done.webp?v=1217",
          coalImg: "img/kitchen/cook/dish-turkey-coal.webp",
          durationSec: 1.5,
          laceWidth: 8,
          perfectRange: [55, 65],
          okRange: [45, 75],
          coalAt: 90,
          earlyMsg: "还没上色呢",
          perfectText: "完美金黄！",
          practiceRescueMsg: "差点烤成火鸡炭！练习模式帮你抢救下来啦",
          sides: [
            { bakingText: "第 1 面烘烤中…", btnText: "翻面", perfectToast: "第一面完美金黄！" },
            { bakingText: "第 2 面烘烤中…", btnText: "出炉", perfectToast: "第二面完美金黄！出炉！" },
          ],
        },
      ],
    },
    {
      id: "wreath",
      code: "002",
      shortCode: "02",
      name: "挂在篱笆上的花环沙拉",
      favorite: "汐汐爱吃",
      story: "西兰花围成冬日花环，点缀红彤彤的小番茄与鲜甜虾铃铛。做好挂在红篱笆门上，一直挂到元旦。",
      need: { "西兰花": 3, "小番茄": 2, "虾": 1, "星星": 1 },   // 12.31：星星是每道菜的门票（向机机许愿），沙拉也要一颗
      imgDone: "img/kitchen/dish-wreath-done.webp?v=1217",
      imgCoal: "img/kitchen/dish-wreath-coal.webp?v=2",
      coalName: "沙拉炭",
      steps: [
        {
          type: "wash",
          scene: "sink",
          cleanThreshold: 0.8,
          items: [
            { id: "broccoli", name: "西兰花" },
            { id: "tomato", name: "小番茄" },
          ],
        },
        {
          type: "cut",
          scene: "board",
          dragFromBasket: true,
          tasks: [
            { id: "broccoli", name: "西兰花", mode: "half", cuts: 1, itemsCount: 3, timeLimitSec: 3, axisDeg: -10, bowlIndex: 1 },
          ],
        },
        {
          type: "oven",
          scene: "oven",
          trayImg: "img/kitchen/cook/tool-tray.webp",
          rawImg: "img/kitchen/cook/wash-tomato-clean.webp?v=1217",
          doneImg: "img/kitchen/cook/wash-tomato-clean.webp?v=1217",
          coalImg: "img/kitchen/cook/dish-wreath-coal.webp",
          durationSec: 1.5,
          laceWidth: 8,
          perfectRange: [55, 65],
          okRange: [45, 75],
          coalAt: 90,
          earlyMsg: "还没烤香呢",
          perfectText: "烤得刚刚好！",
          practiceRescueMsg: "差点烤焦啦！练习模式帮你抢救下来了",
          sides: [
            { bakingText: "小番茄烘烤中…", btnText: "翻面", perfectToast: "第一轮刚刚好！" },
            { bakingText: "小番茄收汁中…", btnText: "出炉", perfectToast: "小番茄烤得香喷喷！" },
          ],
        },
        {
          type: "plateArrange",
          scene: "plate",
          plateImg: "img/kitchen/cook/tool-plate.webp?v=2",
          refCardImg: "img/kitchen/cook/ui-plating-card.webp?v=1217",
          refDishImg: "img/kitchen/cook/dish-wreath-done.webp?v=1217",
          durationSec: 30,
          basketItem: {
            id: "broccoli",
            name: "西兰花",
            img: "img/kitchen/cook/bit-broccoli.webp?v=1217",
            count: 8,
            pieceW: 29,
            zIndex: 4,
          },
          trayItems: [
            { id: "shrimp", name: "虾", img: "img/kitchen/cook/meat-shrimp.webp?v=1217", count: 3, groupCls: "group-shrimp", pieceW: 25, zIndex: 8 },
            { id: "tomato", name: "小番茄", img: "img/kitchen/cook/veg-tomato.webp?v=1217", count: 6, groupCls: "group-tomato", pieceW: 13.5, zIndex: 7 },
          ],
          scoring: { mode: "wreath" },
          // 仅在超时还没摆完时用于自动补齐剩余食材，平时完全自由空盘不显示虚线
          fallbackSlots: [
            { type: "broccoli", x: 49,   y: 22.5, w: 29,   rot: -16 },
            { type: "broccoli", x: 71.5, y: 30,   w: 29,   rot: 34  },
            { type: "broccoli", x: 77.5, y: 49.5, w: 29,   rot: 82  },
            { type: "broccoli", x: 71.5, y: 69.5, w: 29,   rot: 128 },
            { type: "broccoli", x: 51,   y: 77,   w: 29,   rot: 168 },
            { type: "broccoli", x: 30,   y: 69.5, w: 29,   rot: -136 },
            { type: "broccoli", x: 22.5, y: 49,   w: 29,   rot: -80 },
            { type: "broccoli", x: 28.5, y: 29.5, w: 29,   rot: -42 },
            { type: "tomato",   x: 36,   y: 26,   w: 13.5, rot: -18 },
            { type: "tomato",   x: 67,   y: 29,   w: 13.5, rot: 24  },
            { type: "tomato",   x: 77,   y: 45,   w: 13.5, rot: -12 },
            { type: "tomato",   x: 63,   y: 74,   w: 13.5, rot: 34  },
            { type: "tomato",   x: 43,   y: 77,   w: 13.5, rot: -26 },
            { type: "tomato",   x: 23,   y: 45,   w: 13.5, rot: 14  },
            { type: "shrimp",   x: 52,   y: 23,   w: 25,   rot: -14 },
            { type: "shrimp",   x: 76,   y: 59,   w: 25,   rot: 36  },
            { type: "shrimp",   x: 26,   y: 64,   w: 25,   rot: -40 },
          ],
          goodToast: "摆得和餐单卡一样精致，太有冬日花环的松弛感啦！",
          timeoutToast: "时间到啦，帮你把剩下的摆好，扣 1 颗星～",
        },
        {
          type: "season",
          scene: "plate",
          keepStage: true,
          targetType: "wreath",
          durationSec: 9,
          requiredSpices: ["橄榄油", "香醋", "帕玛森芝士雪"],
        },
        {
          type: "drawShape",
          scene: "plate",
          keepStage: true,
          shape: "snowflake",
          hintText: "顺着水痕，自由一笔画完雪花",
          orbId: "snow-orb",
          orbImg: "img/kitchen/cook/sp-snowflake.webp",
          orbAlt: "雪花",
          dropPerTap: 7,
          transformToImg: "img/kitchen/cook/dish-wreath-done.webp?v=1217",
          finishDelayMs: 1150,
        },
      ],
    },
    {
      id: "sushi",
      code: "003",
      shortCode: "03",
      name: "彩虹寿司便当",
      favorite: "汐汐爱吃",
      story: "三文鱼、黄瓜、牛油果卷进醋饭和海苔，一块一块挤进木便当盒。向机机许个愿，便当上就落下一道彩虹。",
      need: { "三文鱼": 1, "黄瓜": 2, "牛油果": 1, "胡萝卜": 1, "小番茄": 1, "彩虹": 1, "星星": 1 },
      imgDone: "img/kitchen/dish-sushi-done.webp",
      imgCoal: "img/kitchen/dish-sushi-coal.webp",
      coalName: "散掉的寿司",
      steps: [
        { type: "wash", scene: "sink", cleanThreshold: 0.8,
          items: [ { id: "cucumber", name: "黄瓜" }, { id: "avocado", name: "牛油果" }, { id: "carrot", name: "胡萝卜" }, { id: "tomato", name: "小番茄" } ] },
        { type: "sushiRice", scene: "board", part: "scoop" },
        { type: "season", scene: "board", keepStage: true, targetType: "tub", durationSec: 6, requiredSpices: ["香醋"] },
        { type: "sushiRice", scene: "board", part: "mix", mixSec: 15 },   // 12.31 改切拌＋力道线，拌一次扇一次，15 秒
        { type: "cut", scene: "board", dragFromBasket: true,
          tasks: [
            { id: "avocado", name: "牛油果", mode: "half", cuts: 1, itemsCount: 1, timeLimitSec: 3, axisDeg: -8, bowlIndex: 1, halfPair: true,   /* 12.31 师爷重画成竖着的，刀从中间竖着下去；切开一半带核一半没核 */
              cutImg: "img/kitchen/cook/cut-avocado-half.webp", bitImg: "img/kitchen/cook/cut-avocado-half-pit.webp" },
            { id: "cucumber", name: "黄瓜", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -8, bowlIndex: 2, pieceScale: 2.3, bowlPile: true, bitRot: 80,
              wholeImg: "img/kitchen/cook/veg-cucumber-spear.webp" },   // 12.31 砧板上是师爷画的粗黄瓜条，竖着切成细条；切片那步还用整根黄瓜
          ] },
        { type: "cut", scene: "board", dragFromBasket: true,
          tasks: [
            { id: "avocado2", name: "牛油果", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -8, bitRot: 80, bowlIndex: 1, pieceScale: 2.0, bowlPile: true,
              cleanImg: "img/kitchen/cook/cut-avocado-half.webp", wholeImg: "img/kitchen/cook/cut-avocado-half.webp",
              cutImg: "img/kitchen/cook/strip-avocado.webp", bitImg: "img/kitchen/cook/strip-avocado.webp" },
            { id: "salmon", name: "三文鱼", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -20, bowlIndex: 2, pieceScale: 2.3, bowlPile: true },
          ] },
        { type: "sushiRoll", scene: "board" },
        { type: "cut", scene: "board", dragFromBasket: true,
          tasks: [
            { id: "roll", name: "寿司卷", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 14, axisDeg: -24, bowlIndex: 1,   /* 12.31 她说蘸水那步省掉：时间太短、刀飞过去怪 */
              cleanImg: "img/kitchen/cook/sushi-sushi-roll.webp", wholeImg: "img/kitchen/cook/sushi-sushi-roll.webp",
              cutImg: "img/kitchen/cook/sushi-sushi-cut.webp", bitImg: "img/kitchen/cook/sushi-sushi-cut.webp",
              slicePile: true, pileBox: 76, pileW: 36, pile: [[22, 34, -4], [50, 30, 3], [78, 34, -3], [25, 64, 2], [53, 62, -2], [80, 66, 4]] },
          ] },
        { type: "cut", scene: "board", dragFromBasket: true,
          tasks: [
            { id: "carrot", name: "胡萝卜", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -26.3, bowlIndex: 1, slicePile: true,
              cutImg: "img/kitchen/cook/cut-carrot-flower.webp", bitImg: "img/kitchen/cook/cut-carrot-flower.webp" },
            { id: "cucumber2", name: "黄瓜", mode: "slice", cuts: 5, itemsCount: 1, timeLimitSec: 12, axisDeg: -26.7, bowlIndex: 2, slicePile: true,
              cutImg: "img/kitchen/cook/cut-cucumber-slice.webp", bitImg: "img/kitchen/cook/cut-cucumber-slice.webp" },
          ] },
        { type: "bentoPack", scene: "plate", durationSec: 40 },   // 12.31 她想摆好看忘了时间，30 秒只剩 1 秒，放到 40
        { type: "drawCottonCandy", scene: "plate", keepStage: true, orbId: "star-orb", orbImg: "img/kitchen/cook/sp-star.webp", orbAlt: "星星", targetId: "bp-box", dropPerTap: 6, finishDelayMs: 700 },
        { type: "rainbowDrop", scene: "plate" },
      ],
    },
  ];

  // ===== WebAudio 合成音效（提亮清脆度，稳稳浮在背景音乐之上） =====
  let actx = null;
  const SFX_GAIN = 3.2;
  function tone(freq, dur = 0.12, type = "sine", vol = 0.08, delay = 0) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = freq;
      const peak = Math.max(0.001, Math.min(0.48, vol * SFX_GAIN));
      const t0 = actx.currentTime + delay;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak, t0 + 0.015);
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

  // ===== 背景音乐（主页面双主题曲自动轮播＋花田扑扑专属曲＋彩虹蜗牛出巡曲；全轨统一 -28 LUFS） =====
  const BGM = (() => {
    const STORE_KEY = "hlb_bgm_on";
    const MAIN_PLAYLIST = [
      "audio/bgm-seaside.mp3?v=3",
      "audio/bgm-seaside-2.mp3?v=1",
    ];
    const FLOWER_SRC = "audio/bgm-flower.mp3?v=2";
    const SNAIL_SRC = "audio/bgm-snail.mp3?v=1";
    const UNI_SRC = "audio/bgm-garden.mp3?v=1";   // 1.1 她定：独角兽来的时候放花园那首慢悠悠的
    const VOL_NORMAL = 0.95;
    const VOL_DUCK = 0.65;

    let enabled = true;
    try { enabled = localStorage.getItem(STORE_KEY) !== "0"; } catch (_) {}
    let mainAudio = null;
    let flowerAudio = null;
    let snailAudio = null;
    let uniAudio = null;
    let mainIdx = 0;
    let currentTrack = "seaside"; // "seaside" | "flower" | "snail"
    let ducked = false;
    let unlocked = false;
    let rampTimer = null;

    function getMainAudio() {
      if (mainAudio) return mainAudio;
      mainAudio = new Audio(MAIN_PLAYLIST[mainIdx]);
      mainAudio.loop = false;
      mainAudio.preload = "auto";
      mainAudio.playsInline = true;
      try { mainAudio.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
      mainAudio.addEventListener("play", syncButtons);
      mainAudio.addEventListener("pause", syncButtons);
      // 复用同一个已解锁的 Audio 实例顺序切下一首，兼容 iOS Safari 不断流轮播
      mainAudio.addEventListener("ended", () => {
        mainIdx = (mainIdx + 1) % MAIN_PLAYLIST.length;
        mainAudio.src = MAIN_PLAYLIST[mainIdx];
        mainAudio.currentTime = 0;
        if (enabled && currentTrack === "seaside" && document.visibilityState !== "hidden") {
          try { mainAudio.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
          mainAudio.play().catch(() => {});
        }
      });
      return mainAudio;
    }

    function getFlowerAudio() {
      if (flowerAudio) return flowerAudio;
      flowerAudio = new Audio(FLOWER_SRC);
      flowerAudio.loop = true;
      flowerAudio.preload = "metadata";
      flowerAudio.playsInline = true;
      try { flowerAudio.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
      flowerAudio.addEventListener("play", syncButtons);
      flowerAudio.addEventListener("pause", syncButtons);
      return flowerAudio;
    }

    function getSnailAudio() {
      if (snailAudio) return snailAudio;
      snailAudio = new Audio(SNAIL_SRC);
      snailAudio.loop = true;
      snailAudio.preload = "metadata";
      snailAudio.playsInline = true;
      try { snailAudio.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
      snailAudio.addEventListener("play", syncButtons);
      snailAudio.addEventListener("pause", syncButtons);
      return snailAudio;
    }

    function getUniAudio() {
      if (uniAudio) return uniAudio;
      uniAudio = new Audio(UNI_SRC);
      uniAudio.loop = true;
      uniAudio.preload = "metadata";
      uniAudio.playsInline = true;
      try { uniAudio.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
      uniAudio.addEventListener("play", syncButtons);
      uniAudio.addEventListener("pause", syncButtons);
      return uniAudio;
    }

    function activeAudio() {
      if (currentTrack === "unicorn") return uniAudio;
      if (currentTrack === "flower") return flowerAudio;
      if (currentTrack === "snail") return snailAudio;
      return mainAudio;
    }

    function getOrCreateActive() {
      if (currentTrack === "unicorn") return getUniAudio();
      if (currentTrack === "flower") return getFlowerAudio();
      if (currentTrack === "snail") return getSnailAudio();
      return getMainAudio();
    }

    function pauseAll() {
      if (mainAudio && !mainAudio.paused) mainAudio.pause();
      if (flowerAudio && !flowerAudio.paused) flowerAudio.pause();
      if (snailAudio && !snailAudio.paused) snailAudio.pause();
      if (uniAudio && !uniAudio.paused) uniAudio.pause();
    }

    function isPlaying() {
      const a = activeAudio();
      return !!(a && !a.paused && !a.ended);
    }

    function syncButtons() {
      const playing = isPlaying();
      ["btn-bgm-garden", "btn-bgm-kitchen"].forEach(id => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.classList.toggle("muted", !enabled);
        btn.classList.toggle("playing", enabled && playing);
        btn.setAttribute("aria-pressed", enabled ? "true" : "false");
        btn.title = enabled ? (playing ? "点击静音" : "点一下开启音乐") : "点击开启音乐";
      });
    }

    function rampTo(target, targetAudio) {
      const a = targetAudio || activeAudio();
      if (!a) return;
      if (rampTimer) { clearInterval(rampTimer); rampTimer = null; }
      const start = typeof a.volume === "number" ? a.volume : target;
      const steps = 10;
      let i = 0;
      rampTimer = setInterval(() => {
        i++;
        const v = start + (target - start) * (i / steps);
        try { a.volume = Math.max(0, Math.min(1, v)); } catch (_) {}
        if (i >= steps) { clearInterval(rampTimer); rampTimer = null; }
      }, 32);
    }

    function tryPlay() {
      if (!enabled || document.visibilityState === "hidden") return;
      const a = getOrCreateActive();
      try { a.volume = ducked ? VOL_DUCK : VOL_NORMAL; } catch (_) {}
      const p = a.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          unlocked = true;
          syncButtons();
        }).catch(() => {
          syncButtons();
        });
      } else {
        unlocked = true;
        syncButtons();
      }
    }

    function setTrack(trackName, opts) {
      const nextKey = (trackName === "flower" || trackName === "snail" || trackName === "unicorn") ? trackName : "seaside";
      const restart = !!(opts && opts.restart);
      if (nextKey === currentTrack) {
        if (enabled && !isPlaying()) tryPlay();
        return;
      }
      pauseAll();
      currentTrack = nextKey;
      const nextAudio = getOrCreateActive();
      if (restart) {
        try { nextAudio.currentTime = 0; } catch (_) {}
      }
      if (enabled && document.visibilityState !== "hidden") {
        tryPlay();
      } else {
        syncButtons();
      }
    }

    function onFirstGesture(e) {
      if (!enabled) return;
      if (e && e.target && e.target.closest && e.target.closest(".bgm-btn")) return;
      if (!isPlaying()) tryPlay();
    }

    function toggle() {
      SFX.pop();
      if (enabled && !isPlaying()) {
        // 已是开启意向但尚未解锁：这一脚直接解锁播起来，不反向关掉
        tryPlay();
        return;
      }
      enabled = !enabled;
      try { localStorage.setItem(STORE_KEY, enabled ? "1" : "0"); } catch (_) {}
      if (enabled) {
        tryPlay();
      } else {
        pauseAll();
        syncButtons();
      }
    }

    // 12.24 桑尼的八音盒放曲子时先让海边的歌停一停，放完再接上
    function hush(on) {
      if (on) pauseAll(); else tryPlay();
    }

    function setDuck(isDuck) {
      ducked = !!isDuck;
      if (isPlaying()) rampTo(ducked ? VOL_DUCK : VOL_NORMAL);
    }

    function init() {
      syncButtons();
      ["btn-bgm-garden", "btn-bgm-kitchen"].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", e => { e.stopPropagation(); toggle(); });
      });
      document.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
      document.addEventListener("click", onFirstGesture, { capture: true, passive: true });
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") {
          pauseAll();
        } else if (enabled && unlocked) {
          tryPlay();
        }
      });
      window.addEventListener("pagehide", () => {
        pauseAll();
      });
    }

    return {
      init,
      toggle,
      setDuck,
      hush,
      setTrack,
      getTrack: () => currentTrack,
      getMainIndex: () => mainIdx,
      isPlaying,
      isEnabled: () => enabled,
    };
  })();

  // ===== 状态管理（支持 ?demo=1 沙盒体验模式，不污染真实仓库） =====
  const params = new URLSearchParams(location.search);
  const IS_DEMO = params.get("demo") === "1";
  // 正式上线默认关闭调试免存开关（只有网址显式加 ?dev_cook=1 才开启免扣食材测试）
  const DEV_UNLOCK_COOK = params.get("dev_cook") === "1";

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
  let activePearlPage = 0; // 0=主料页, 1=调料页
  let cookState = null; // 正在做的菜状态机
  let pickedSpices = new Set(); // 调料柜当前选中的调料

  function ensureKitchenData(d) {
    if (!d) return DEMO_DATA;
    if (typeof d.coins !== "number") d.coins = 0;
    if (!d.basket || typeof d.basket !== "object") d.basket = {};
    if (!d.flowerSeeds || typeof d.flowerSeeds !== "object") d.flowerSeeds = {};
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
    img.src = "img/kitchen/cook/sp-star.webp";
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
    k.src = "img/kitchen/tool-knife.webp";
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

  // ===== 舞台适配（菜园/厨房总图/全部近景统一法式浅雾蓝 #659fa3，不盖顶部朦胧渐隐雾） =====
  const UNIFIED_TOP_COLOR = "#659fa3";
  let _kitchenBgPreloaded = false;

  function preloadKitchenSceneBgs() {
    if (_kitchenBgPreloaded) return;
    _kitchenBgPreloaded = true;
    const urls = ["board", "plate", "sink", "stove", "spice"].map(k => BG_SPECS[k] && BG_SPECS[k].src).filter(Boolean);
    setTimeout(() => {
      urls.forEach((u, idx) => {
        setTimeout(() => preloadImage(u), idx * 140);
      });
    }, 350);
  }

  function applyUnifiedTopBar() {
    document.documentElement.style.background = UNIFIED_TOP_COLOR;
    document.body.style.background = UNIFIED_TOP_COLOR;
    const kv = document.getElementById("kitchen-view");
    if (kv) kv.style.background = UNIFIED_TOP_COLOR;
    const tb = document.getElementById("kitchen-topbar");
    if (tb) tb.style.background = UNIFIED_TOP_COLOR;
    const fadeEl = document.getElementById("kitchen-fade");
    if (fadeEl) fadeEl.style.display = "none";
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
    const isOvenCook = currentScene === "oven" && !!cookState && !cookState.suspended;
    // 保证无论真机顶部刘海 safeTop 多高，烤箱门底沿(93%)永远稳在屏幕 76.5% 之上，底部石砖区绝不挤进黑门
    // 12.20 桑尼改（她定）：烤箱不再整张往上推、也不再用代码接一截地砖；画面跟别的场景一样铺满，菜盘改小、抬高，避开底下的珍珠进度条
    const ovenShift = 0;
    Object.assign(st.style, {
      width: w + "px",
      height: h + "px",
      left: (sw - w) / 2 + "px",
      top: (top - ovenShift) + "px",
    });
    st.style.setProperty("--kw", w + "px");
    view.style.setProperty("--top", top + "px");
    if (floorExt) {
      floorExt.classList.remove("show");
      if (false) {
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

  // ===== 调料柜 3 层 × 4 瓶渲染（无文字无提示；做菜挂起且已选 ≥1 瓶时底部浮现蓝贝母 Done 键直回工位） =====
  function syncSpiceDoneBtn() {
    const btn = document.getElementById("spice-done-btn");
    if (!btn) return;
    const canDone = !!(cookState && cookState.suspended && pickedSpices.size > 0);
    btn.classList.toggle("show", canDone);
  }

  function renderSpiceShelf() {
    const layer = document.getElementById("spice-shelf-layer");
    if (!layer) return;
    if (!layer.dataset.built) {
      const bottlesHtml = SPICE_SHELF_ITEMS.map(item => {
        const left = SPICE_SHELF_COLS[item.col];
        const top = SPICE_SHELF_ROWS[item.row];
        return `
          <div class="shelf-bottle" data-spice="${item.name}" style="left:${left}%;top:${top}%;height:${item.h}%;">
            <img src="img/kitchen/cook/spice-${item.slug}.webp" alt="">
          </div>
        `;
      }).join("");
      layer.innerHTML = `${bottlesHtml}<button type="button" class="spice-done-btn" id="spice-done-btn" aria-label="Done"><img src="img/kitchen/ui-btn-done.webp" alt=""></button>`;
      layer.querySelectorAll(".shelf-bottle").forEach(el => {
        el.onclick = () => {
          const name = el.dataset.spice;
          if (!name) return;
          if (pickedSpices.has(name)) {
            pickedSpices.delete(name);
            el.classList.remove("selected");
          } else {
            pickedSpices.add(name);
            el.classList.add("selected");
          }
          SFX.pop();
          syncSpiceDoneBtn();
        };
      });
      const doneBtn = document.getElementById("spice-done-btn");
      if (doneBtn) {
        doneBtn.onclick = () => {
          if (!cookState || !cookState.suspended || pickedSpices.size === 0) return;
          SFX.pop();
          resumeCook();
        };
      }
      layer.dataset.built = "1";
    }
    layer.querySelectorAll(".shelf-bottle").forEach(el => {
      el.classList.toggle("selected", pickedSpices.has(el.dataset.spice));
    });
    syncSpiceDoneBtn();
  }

  // ===== 切换田 / 厨房 & 切换工位近景 =====
  function openKitchen(scene = "overview") {
    inKitchen = true;
    document.getElementById("kitchen-view").classList.add("open");
    applyUnifiedTopBar();
    setScene(scene);
    syncUI();
    preloadKitchenSceneBgs();
  }

  function closeKitchen() {
    if (cookState) stopCook();
    inKitchen = false;
    document.getElementById("kitchen-view").classList.remove("open");
    BGM.setDuck(false);
    if (window.FLOWER_ARRANGE && window.FLOWER_ARRANGE.setOverviewVisible) window.FLOWER_ARRANGE.setOverviewVisible(false);
    { const deco = document.getElementById("k-overview-deco"); if (deco) deco.classList.remove("show"); }
    if (window.FLOWER_BUTTERFLY && window.FLOWER_BUTTERFLY.onViewChange) window.FLOWER_BUTTERFLY.onViewChange({ inKitchen: false, scene: currentScene, isCooking: false });
    if (window.SEAGULL && window.SEAGULL.onViewChange) window.SEAGULL.onViewChange({ inKitchen: false });
    if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.refresh) window.SPECIAL_PROPS.refresh();
    if (window.HONGLIBA && window.HONGLIBA.repaint) window.HONGLIBA.repaint();
  }

  function setScene(sceneKey) {
    currentScene = sceneKey;
    const spec = BG_SPECS[sceneKey] || BG_SPECS.overview;
    const bg = document.getElementById("kitchen-bg");
    if (!bg.src.endsWith(spec.src)) bg.src = spec.src;
    applyUnifiedTopBar();

    fitKitchen();

    const isOverview = sceneKey === "overview";
    const isSpice = sceneKey === "spice";
    const isCookingActive = !!(cookState && !cookState.suspended);
    const isSuspended = !!(cookState && cookState.suspended);

    const kStage = document.getElementById("kitchen-stage");
    if (kStage) kStage.classList.toggle("is-overview", isOverview);
    const kNight = document.getElementById("kitchen-bg-night");
    if (kNight) {
      const hasNight = !!spec.nightSrc;
      kNight.classList.toggle("hidden", !hasNight);
      if (hasNight) {
        if (!kNight.src.endsWith(spec.nightSrc)) kNight.src = spec.nightSrc;
        if (window.HONGLIBA && window.HONGLIBA.getNightLevel) {
          kNight.style.opacity = window.HONGLIBA.getNightLevel();
        }
      }
    }

    document.getElementById("k-hotspots").style.display = isOverview && !isCookingActive ? "block" : "none";
    if (window.FLOWER_ARRANGE && window.FLOWER_ARRANGE.setOverviewVisible) window.FLOWER_ARRANGE.setOverviewVisible(isOverview && !isCookingActive);
    { const deco = document.getElementById("k-overview-deco"); if (deco) deco.classList.toggle("show", !!(isOverview && !isCookingActive)); }
    if (window.FLOWER_BUTTERFLY && window.FLOWER_BUTTERFLY.onViewChange) window.FLOWER_BUTTERFLY.onViewChange({ inKitchen, scene: sceneKey, isCooking: isCookingActive });
    if (window.SEAGULL && window.SEAGULL.onViewChange) window.SEAGULL.onViewChange({ inKitchen });
    if (window.SPECIAL_PROPS && window.SPECIAL_PROPS.refresh) window.SPECIAL_PROPS.refresh();
    const resumeGlow = document.getElementById("k-resume-glow");
    if (resumeGlow) resumeGlow.classList.toggle("show", isOverview && isSuspended);

    const spiceLayer = document.getElementById("spice-shelf-layer");
    if (spiceLayer) {
      spiceLayer.classList.toggle("show", isSpice);
      if (isSpice) renderSpiceShelf();
    }

    const backSign = document.getElementById("btn-to-garden");
    if (isCookingActive || (isSuspended && isOverview)) {
      backSign.style.display = "none";
    } else {
      backSign.textContent = isOverview ? "去菜园" : "回厨房";
      backSign.style.display = "flex";
    }
    document.getElementById("kitchen-top-right").style.display = (isOverview && !cookState) ? "flex" : "none";
    BGM.setDuck(isCookingActive);
    // 工具栏只在平时厨房总图显示；做菜及挂起期间一律隐藏（不可翻菜篮查调料名）
    document.getElementById("k-dock").classList.toggle("hidden", !isOverview || !!cookState);
    document.getElementById("k-station-bar").classList.remove("show");

    // 烤箱模式微压暗角
    const isOvenView = sceneKey === "oven" && !isSuspended;
    document.getElementById("oven-dim").classList.toggle("show", isOvenView);
    const rig = document.getElementById("oven-rig");
    if (!isCookingActive) {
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
        if (cookState && cookState.suspended) {
          if (s.id === "spice") {
            setScene("spice");
          } else if (s.id === "market" || s.id === "menu") {
            window.HONGLIBA && window.HONGLIBA.toast("菜还做到一半呢，挑完调料快回去吧～");
          } else {
            resumeCook();
          }
          return;
        }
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

    // 田页：花环沙拉挂红篱笆（挂到 2027-01-31，1.2 她要回来）
    const wreathEl = document.getElementById("garden-wreath");
    if (wreathEl) {
      const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";
      const showWreath = !!(d.doorWreath && d.doorWreath.active && (!d.doorWreath.until || today <= d.doorWreath.until)) || /[?&]test_prop=wreath/.test(location.search);
      wreathEl.classList.toggle("show", showWreath);
    }

    // 田页：露台小桌成品菜
    const tableEl = document.getElementById("table-dish");
    if (tableEl) {
      const td = d.tableDish;
      if (td && td.img && td.by === "桑尼") {
        tableEl.querySelector("img").src = td.img;
        tableEl.classList.add("show");
      } else {
        tableEl.classList.remove("show");
      }
    }

    // 如果弹窗或贝母详情浮层开着，刷新内容
    if (currentModal) renderModalContent(currentModal);
    if (activePearlId) openPearlDetail(activePearlId, true);
    if (window.FLOWER_ARRANGE && window.FLOWER_ARRANGE.renderTableVases) window.FLOWER_ARRANGE.renderTableVases();
  }

  // ===== 贝母珠宝盒手账弹窗（Recipes / Pantry / Market：统一 6 格 2×3 浮雕卡槽）＋ 独立贝母详情浮层 =====
  const BOOK6_SLOTS = [
    [7.7, 17.5, 40.2, 21.3], [49.8, 17.5, 40.3, 21.3],
    [7.7, 40.3, 40.2, 21.3], [49.8, 40.3, 40.3, 21.3],
    [7.7, 63.1, 40.2, 21.3], [49.8, 63.1, 40.3, 21.3],
  ];
  const PG5_CFG = { top: 88.2, h: 5.4, w: 7.4, prev: 19.3, next: 71.9, pages: [29.1, 37.8, 46.1, 54.3, 62.7] };
  const LACE_MAT_URL = "img/kitchen/ui-lace-mat-white.webp?v=3";
  const BRASS_SNAIL_URL = "img/kitchen/ui-snail-brass.webp?v=3";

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
    activePearlPage = 0;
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
      h += `<img src="img/kitchen/${i < n ? "ui-star-on" : "ui-star-off"}.webp" alt="">`;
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

    const plaqueImg = tab => `<img src="img/kitchen/plaque-${tab}-${pageType === tab ? "on" : "off"}.webp" alt="">`;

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
    if (!silent || activePearlId !== rec.id) {
      activePearlPage = 0;
    }
    activePearlId = rec.id;

    const d = getData();
    const basket = d.basket || {};
    // 12.31：星星、彩虹一人一份。篮子里是总数，sonnyShare 记着里头有几颗是机机的，她做菜只能用她那份
    const sonnyShare = d.sonnyShare || {};
    const herQty = k => Math.max(0, (basket[k] || 0) - (SPLIT_ITEMS.includes(k) ? (sonnyShare[k] || 0) : 0));
    const entry = (d.cookbook && d.cookbook[rec.id]) || { bestStars: 0, count: 0, coal: [] };
    const today = window.HONGLIBA ? window.HONGLIBA.todayKey() : "2026-12-14";
    const practiceLeft = IS_DEMO || DEV_UNLOCK_COOK || d.practiceUsed !== today;

    // 提取本道菜所需的正选调料（用于五个小瓷碟第 2 页翻页展示）
    const seasonStep = (rec.steps || []).find(st => st.type === "season" && Array.isArray(st.requiredSpices) && st.requiredSpices.length > 0);
    const reqSpices = seasonStep ? seasonStep.requiredSpices : [];
    // 12.31 她说：瓷碟顺着排，食材排完接着排调料，五个一页往后翻（寿司有七样食材，第一页放不下）
    const plateItems = Object.entries(rec.need).map(([k, v]) => ({ k, v })).concat(reqSpices.map(s => ({ k: s, spice: true })));
    const pageCount = Math.max(1, Math.ceil(plateItems.length / 5));
    const hasSpicePage = pageCount > 1;
    if (activePearlPage > pageCount - 1) activePearlPage = 0;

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

    // 先校验主料库存（无论当前停在第 1 页还是第 2 页，Start Cooking 可用状态始终准确）
    const needEntries = Object.entries(rec.need);
    let canCook = true;
    const missingNames = [];
    needEntries.forEach(([k, v]) => {
      const have = herQty(k);
      if (have < v) {
        canCook = false;
        missingNames.push(itemLabel(k));
      }
    });
    if (DEV_UNLOCK_COOK) canCook = true;

    // 五个波浪瓷碟（第 1 页放主料，第 2 页放所需调料瓶）
    const platesHtml = [0, 1, 2, 3, 4].map(i => {
          const item = plateItems[activePearlPage * 5 + i];
          if (!item) return `<div class="pearl-plate p${i + 1} empty"></div>`;
          if (!item.spice) return ingPlate(i, item.k, item.v);
          const spName = item.k;
          const it = ITEMS[spName] || {};
          const fxSpec = SPICE_FX_SPECS[spName] || {};
          const wideCls = fxSpec.deskCls === "is-wide" ? "is-wide" : "";
          return `
            <div class="pearl-plate p${i + 1} is-spice ${wideCls}" data-spice="${spName}" aria-label="${itemLabel(spName)}">
              <img src="${it.icon}" alt="${itemLabel(spName)}">
            </div>
          `;
        }).join("");
    function ingPlate(i, k, v) {
          const have = herQty(k);
          const miss = have < v;
          const it = ITEMS[k] || {};
          return `
            <div class="pearl-plate p${i + 1} ${miss ? "miss" : ""}" data-ing="${k}" data-need="${v}" data-have="${have}" aria-label="${itemLabel(k)}">
              <img src="${it.icon}" alt="${itemLabel(k)}">
              ${miss ? `<span class="pearl-plate-miss">${have}/${v}</span>` : ""}
            </div>
          `;
    }

    // 右上方并排两枚贝母小箭头（与左侧 Ingredients 齐平，第 1 页亮 >，第 2 页亮 <）
    const arrowHtml = !hasSpicePage
      ? ""
      : `
        <div class="pearl-plate-nav">
          <button type="button" class="pearl-plate-arrow prev ${activePearlPage === 0 ? "disabled" : ""}" id="pearl-plates-prev" aria-label="返回主料">
            <img src="img/kitchen/ui-pearl-prev.webp" alt="">
          </button>
          <button type="button" class="pearl-plate-arrow next ${activePearlPage >= pageCount - 1 ? "disabled" : ""}" id="pearl-plates-next" aria-label="查看所需调料">
            <img src="img/kitchen/ui-pearl-next.webp" alt="">
          </button>
        </div>
      `;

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
      ${arrowHtml}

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

    // 绑定五个瓷碟左右翻页小箭头
    const nextArrow = document.getElementById("pearl-plates-next");
    if (nextArrow) {
      nextArrow.onclick = e => {
        e.stopPropagation();
        SFX.pop();
        if (activePearlPage >= pageCount - 1) return;
        activePearlPage++;
        openPearlDetail(rec.id, true);
      };
    }
    const prevArrow = document.getElementById("pearl-plates-prev");
    if (prevArrow) {
      prevArrow.onclick = e => {
        e.stopPropagation();
        SFX.pop();
        if (activePearlPage <= 0) return;
        activePearlPage--;
        openPearlDetail(rec.id, true);
      };
    }

    // 绑定调料小瓷碟点击提示名字
    card.querySelectorAll(".pearl-plate[data-spice]").forEach(el => {
      el.onclick = e => {
        e.stopPropagation();
        const spName = el.dataset.spice;
        SFX.pop();
        window.HONGLIBA && window.HONGLIBA.toast(`所需调料：${itemLabel(spName)}`);
      };
    });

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
          const how = k === "月光" ? "前六天全满、周日 18:00–22:00 扣住偷吃月光果的海鸥得"
            : k === "星星" ? "每晚 21:00–23:00 藏在菜园或厨房，周一二三那颗是你的"
            : k === "彩虹" ? "做菜周的下午 14:00–16:00 出来，周一二三那抹是你的"
            : "周日菜园收菜时会冒出来～";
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

    // 1) 菜单页（手绘 6 格 2×3；右侧布书签切“赏味 / 炭碳 / 特殊 / 花圃”；点菜弹出独立贝母详情卡）
    if (type === "menu") {
      const isCoalTab = menuFilter === "coal";
      const isSpecialTab = menuFilter === "sp";
      const isFlowerTab = menuFilter === "flower";
      // 12.31 她定：花圃每种花都摆着，数字只数共用花材里剩的（插剩的、还能拿来插的），没剩就是 0；田里种着的不算
      const poolCnt = {};
      (Array.isArray(d.flowerPool) ? d.flowerPool : []).forEach(id => { const b = id === "calla_lily_white" ? "calla_lily" : id === "tulip_bud" ? "tulip" : id; poolCnt[b] = (poolCnt[b] || 0) + 1; });
      const list = isFlowerTab
        ? FLOWER_GALLERY_ORDER
        : isSpecialTab
          ? SP_ORDER
          : isCoalTab
            ? RECIPES.filter(r => {
                const c = d.cookbook && d.cookbook[r.id] && d.cookbook[r.id].coal;
                return Array.isArray(c) && c.length > 0;
              })
            : RECIPES;
      const totalPages = Math.max(1, Math.ceil(list.length / 6));
      if (menuPage > totalPages) menuPage = totalPages;
      const pageItems = list.slice((menuPage - 1) * 6, menuPage * 6);

      const flowerSeeds = d.flowerSeeds || {};
      const slotsHtml = BOOK6_SLOTS.map(([l, t, w, h], idx) => {
        if (isFlowerTab) {
          const fl = pageItems[idx];
          if (!fl) return "";
          const qty = poolCnt[fl.id] || 0;
          const scStyle = fl.scale ? ` style="transform:scale(${fl.scale});"` : "";
          return `
            <div class="grid6-slot is-flower" data-flitem="${fl.id}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
              <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
              <div class="grid6-pic">
                <img class="slot-item-fg" src="${fl.img}" alt="${fl.name}"${scStyle}>
              </div>
              <div class="grid6-cap">${fl.name}×${qty}</div>
            </div>
          `;
        }
        if (isSpecialTab) {
          const name = pageItems[idx];
          if (!name) return "";
          const it = ITEMS[name];
          const qty = basket[name] || 0;
          const noQty = !!it.noQty;
          const scStyle = it.scale ? ` style="transform:scale(${it.scale});"` : "";
          const dimCls = !noQty && qty === 0 ? "dim" : "";
          const capText = noQty ? itemLabel(name) : `${itemLabel(name)}×${qty}`;
          return `
            <div class="grid6-slot is-sp ${dimCls}" data-spitem="${name}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
              <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
              <div class="grid6-pic">
                <img class="slot-item-fg" src="${it.icon}" alt="${itemLabel(name)}"${scStyle}>
              </div>
              <div class="grid6-cap">${capText}</div>
            </div>
          `;
        }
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
          { key: "all",    label: "赏味", active: menuFilter === "all" },
          { key: "coal",   label: "炭碳", active: isCoalTab },
          { key: "sp",     label: "特殊", active: isSpecialTab },
          { key: "flower", label: "花圃", active: isFlowerTab },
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

      shell.querySelectorAll("[data-flitem]").forEach(el => {
        el.onclick = () => {
          SFX.pop();
        };
      });

      shell.querySelectorAll("[data-spitem]").forEach(el => {
        el.onclick = () => {
          const name = el.dataset.spitem;
          SFX.pop();
          if (name === "小贝壳" && window.SPECIAL_PROPS && window.SPECIAL_PROPS.openShellModal) {
            window.SPECIAL_PROPS.openShellModal();
          }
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
          SFX.pop();
          openPearlDetail(rec.id, false);
        };
      });
      return;
    }

    // 2) 菜篮页 Pantry（贝母 6 格 2×3；右侧 4 枚贝母侧签切“全部 / 蔬菜 / 肉类 / 调料”）
    if (type === "basket") {
      const weekId = getWeekId();
      const stage = Number(params.get("stage")) || (window.HONGLIBA && window.HONGLIBA.growthStage && window.HONGLIBA.growthStage()) || (IS_DEMO ? 6 : 1);
      const rows = (window.HONGLIBA && window.HONGLIBA.store && window.HONGLIBA.store.data && window.HONGLIBA.store.data.rows) ||
        [{ crop: "鸡鸡", type: "flower", owner: "xixi" }, { crop: "机机", type: "flower", owner: "sonny" },
         { crop: "蔬菜", crops: ["土豆", "胡萝卜"] }, { crop: "蔬菜", crops: ["西兰花", "小番茄"] }];
      // 12.21 桑尼：一畦左右两排各种一样菜（rows[i].crops），株号偶数是左排、奇数是右排，每排 3 棵收满 12
      const vegPlants = (r) => {
        if (!r || r.type === "flower") return [];
        if (Array.isArray(r.crops) && r.crops.length === 2 && r.crops[0] !== r.crops[1]) {
          const out = [];
          for (let p = 0; p < 6; p++) if (ITEMS[r.crops[p % 2]]) out.push({ pIdx: p, crop: r.crops[p % 2], yIdx: Math.floor(p / 2), per: 3 });
          return out;
        }
        const c = (Array.isArray(r.crops) && r.crops[0]) || r.crop;
        if (!c || !ITEMS[c]) return [];
        return [0, 1, 2, 3, 4, 5].map(p => ({ pIdx: p, crop: c, yIdx: p }));
      };
      const harvestedArr = (d.harvestedPlants && Array.isArray(d.harvestedPlants[weekId])) ? d.harvestedPlants[weekId] : [];
      const harvestedSet = new Set(harvestedArr);
      const calcPlantYield = (pIdx) => (window.HONGLIBA && window.HONGLIBA.plantYield)
        ? window.HONGLIBA.plantYield(stage, pIdx, 6)
        : (() => {
            const total = stage >= 6 ? 12 : Math.max(4, stage * 2);
            return Math.floor(total / 6) + (pIdx < (total % 6) ? 1 : 0);
          })();
      const lineYield = (i, per) => (window.HONGLIBA && window.HONGLIBA.plantYield)
        ? window.HONGLIBA.plantYield(stage, i, per)
        : (() => { const total = stage >= 6 ? 12 : Math.max(4, stage * 2); return Math.floor(total / per) + (i < (total % per) ? 1 : 0); })();
      let remainingPlants = 0;
      let remainingTotal = 0;
      rows.forEach((r, rowIdx) => {
        vegPlants(r).forEach(({ pIdx, yIdx, per }) => {
          if (!harvestedSet.has(`${rowIdx}-${pIdx}`)) {
            remainingPlants++;
            remainingTotal += per ? lineYield(yIdx, per) : calcPlantYield(yIdx);
          }
        });
      });
      const todayStr = window.HONGLIBA && window.HONGLIBA.todayKey ? window.HONGLIBA.todayKey() : "";
      const isFreshNextWeek = !!(d && d.start && todayStr && d.start > todayStr);
      const alreadyHarvested = isFreshNextWeek || d.harvestedWeek === weekId || remainingPlants === 0;
      const canHarvest = (isSunday() || IS_DEMO) && !alreadyHarvested;

      let list = [];
      if (basketTab === "veg") list = VEG_SELL_ORDER;
      else if (basketTab === "meat") list = MEAT_BUY_ORDER;
      else if (basketTab === "sp") list = SPICE_ORDER;
      else list = [...VEG_SELL_ORDER, ...MEAT_BUY_ORDER, ...SPICE_ORDER];

      const totalPages = Math.max(1, Math.ceil(list.length / 6));
      if (basketPage > totalPages) basketPage = totalPages;
      const pageItems = list.slice((basketPage - 1) * 6, basketPage * 6);

      const slotsHtml = BOOK6_SLOTS.map(([l, t, w, h], idx) => {
        const name = pageItems[idx];
        if (!name) return "";
        const it = ITEMS[name];
        const qty = basket[name] || 0;
        const isSpice = !!it.noQty;
        const scStyle = it.scale ? ` style="transform:scale(${it.scale});"` : "";
        const catCls = it.cat ? `is-${it.cat}` : "";
        const dimCls = !isSpice && qty === 0 ? "dim" : "";
        const capText = isSpice ? itemLabel(name) : `${itemLabel(name)}×${qty}`;
        return `
          <div class="grid6-slot ${catCls} ${dimCls}" data-bitem="${name}" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%;">
            <img class="slot-lace-bg" src="${LACE_MAT_URL}" alt="">
            <div class="grid6-pic">
              <img class="slot-item-fg" src="${it.icon}" alt="${itemLabel(name)}"${scStyle}>
            </div>
            <div class="grid6-cap">${capText}</div>
          </div>
        `;
      }).join("");

      const miniStrip = canHarvest
        ? `<button class="book-pill green" id="btn-harvest">周日收菜 +${remainingTotal}</button>`
        : "";

      shell.innerHTML = renderBookChrome("basket", {
        sideTabs: [
          { key: "all", label: "全部", active: basketTab === "all" },
          { key: "veg", label: "蔬菜", active: basketTab === "veg" },
          { key: "meat", label: "肉类", active: basketTab === "meat" },
          { key: "sp", label: "调料", active: basketTab === "sp" },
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
          SFX.pop();
        };
      });

      const hBtn = document.getElementById("btn-harvest");
      if (hBtn) {
        hBtn.onclick = async () => {
          if (window.HONGLIBA && window.HONGLIBA.flushHarvest) {
            await window.HONGLIBA.flushHarvest();
          }
          SFX.win();
          await saveData(data => {
            if (data.harvestedWeek === weekId) return;
            data.harvestedPlants = data.harvestedPlants || {};
            const set = new Set(Array.isArray(data.harvestedPlants[weekId]) ? data.harvestedPlants[weekId] : []);
            rows.forEach((r, rowIdx) => {
              vegPlants(r).forEach(({ pIdx, crop, yIdx, per }) => {
                const pid = `${rowIdx}-${pIdx}`;
                if (set.has(pid)) return;
                set.add(pid);
                const q = per ? lineYield(yIdx, per) : calcPlantYield(yIdx);
                if (q > 0) data.basket[crop] = (data.basket[crop] || 0) + q;
              });
            });
            data.harvestedPlants[weekId] = Array.from(set);
            data.harvestedWeek = weekId;
          }, `红篱笆周日一键收菜`);
          if (window.HONGLIBA && window.HONGLIBA.repaint) window.HONGLIBA.repaint();
          renderModalContent("basket");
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
    const hud = document.getElementById("cook-stars-hud");
    if (!cookState || !hud) return;
    hud.innerHTML = starsHtml(cookState.stars);
  }

  function setBanner() {
    // 顶部步骤介绍横条已移除
  }

  // 预加载整道菜所有做菜轻量 WebP 图，避免做菜过程中边玩边等加载
  const _preloadedImgs = new Map();
  function preloadImage(url) {
    if (!url) return Promise.resolve();
    if (_preloadedImgs.has(url)) return _preloadedImgs.get(url);
    const p = new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve();
      im.onerror = () => resolve();
      im.src = url;
      if (im.complete && im.naturalWidth > 0) resolve();
    });
    _preloadedImgs.set(url, p);
    return p;
  }

  function cleanupFloatingSeasonDom() {
    document.querySelectorAll(".season-fx-canvas, .season-float-item").forEach(el => el.remove());
    const tk = document.getElementById("cook-to-kitchen");
    if (tk) tk.classList.remove("pulse-guide");
  }

  function collectRecipeUrls(recipe) {
    const urls = new Set([
      "img/kitchen/cook/wash-basket.webp",
      "img/kitchen/cook/tool-knife-rest.webp",
      "img/kitchen/cook/tool-knife-cut.webp?v=2",
      "img/kitchen/cook/ui-oven-banner.webp",
      "img/kitchen/cook/ui-oven-lace.webp",
      "img/kitchen/cook/ui-oven-rose.webp",
      "img/kitchen/cook/ui-result-pearl.webp?v=1217",
      "img/kitchen/cook/ui-plating-card.webp?v=1217",
      "img/kitchen/cook/tool-white-basket.webp",
      "img/kitchen/cook/oven-door.webp",
      "img/kitchen/cook/tool-tray.webp",
      "img/kitchen/ui-btn-done.webp",
      "img/kitchen/ui-long-platter.webp",
    ]);
    (recipe.steps || []).forEach(st => {
      if (st.scene && BG_SPECS[st.scene]) urls.add(BG_SPECS[st.scene].src);
      if (st.type === "season") {
        urls.add("img/kitchen/cook/tool-brush-bbq.webp");
        urls.add("img/kitchen/cook/tool-brush-chili.webp");
        urls.add("img/kitchen/cook/tool-butter-block.webp");
        Object.values(SPICE_FX_SPECS).forEach(sp => urls.add(`img/kitchen/cook/spice-${sp.slug}.webp`));
      }
      (st.items || []).forEach(it => {
        const a = resolveVegAsset(it);
        [a.dirtyImg, a.cleanImg, a.wholeImg, a.cutImg, a.bitImg].forEach(u => u && urls.add(u));
      });
      (st.tasks || []).forEach(t => {
        const a = resolveVegAsset(t);
        [a.cleanImg, a.wholeImg, a.cutImg, a.bitImg].forEach(u => u && urls.add(u));
      });
      (st.sources || []).forEach(src => { if (src.img) urls.add(src.img); if (src.flyImg) urls.add(src.flyImg); });
      if (st.basketItem && st.basketItem.img) urls.add(st.basketItem.img);
      (st.trayItems || []).forEach(it => { if (it.img) urls.add(it.img); });
      [st.targetImg, st.orbImg, st.trayImg, st.rawImg, st.doneImg, st.coalImg, st.plateImg, st.refCardImg, st.refDishImg, st.pieceImg, st.transformToImg, st.baseRing && st.baseRing.img].forEach(u => u && urls.add(u));
    });
    return Array.from(urls);
  }

  // 试菜口子（只在 ?dev_cook=1 时有）：__hlTry("sushi", 第几步从0数)
  if (DEV_UNLOCK_COOK) window.__hlTry = (id, step) => {
    const rec = RECIPES.find(r => r.id === id); if (!rec) return;
    if (typeof switchToKitchen === "function") try { switchToKitchen(); } catch (_) {}
    startCook(rec, true);
    if (step) { clearCookTimers(); cookState.stepIdx = step; runNextStep(); }
  };
  if (DEV_UNLOCK_COOK) window.__hlSkip = () => { if (!cookState) return; clearCookTimers(); const ov = document.getElementById("trace-veil-overlay"); if (ov) ov.remove(); cookState.stepIdx++; runNextStep(); };

  function startCook(recipe, isPractice) {
    pickedSpices.clear();
    cleanupFloatingSeasonDom();
    cookState = {
      recipe,
      isPractice,
      stars: 3,
      timers: [],
      raf: null,
      stepIdx: 0,
      ctx: {},
      suspended: false,
      suspendedScene: null,
      suspendedOvenRig: false,
      onSuspend: null,
      onResume: null,
    };
    const layer = document.getElementById("cook-layer");
    layer.classList.remove("suspended");
    layer.classList.add("show");
    updateCookHud();
    // 后台立即并行预加载整道菜所有轻量 WebP 素材
    collectRecipeUrls(recipe).forEach(preloadImage);
    runNextStep();
  }

  function suspendCook() {
    if (!cookState || cookState.suspended) return;
    if (typeof cookState.onSuspend === "function") {
      try { cookState.onSuspend(); } catch (_) {}
    }
    cookState.suspended = true;
    clearCookFeedbacks();
    cookState.suspendedScene = currentScene;
    const rig = document.getElementById("oven-rig");
    cookState.suspendedOvenRig = !!(rig && rig.classList.contains("show"));
    document.getElementById("cook-layer").classList.add("suspended");
    if (rig) rig.classList.remove("show");
    document.getElementById("oven-dim").classList.remove("show");
    const floorExt = document.getElementById("oven-floor-ext");
    if (floorExt) floorExt.classList.remove("show");
    setScene("overview");
  }

  function resumeCook() {
    if (!cookState || !cookState.suspended) return;
    cookState.suspended = false;
    document.getElementById("cook-layer").classList.remove("suspended");
    setScene(cookState.suspendedScene || "plate");
    if (cookState.suspendedOvenRig) {
      const rig = document.getElementById("oven-rig");
      if (rig) rig.classList.add("show");
    }
    fitKitchen();
    if (typeof cookState.onResume === "function") {
      try { cookState.onResume(); } catch (_) {}
    }
  }

  function runNextStep() {
    if (!cookState) return;
    cookState.onSuspend = null;
    cookState.onResume = null;
    const tk = document.getElementById("cook-to-kitchen");
    if (tk) tk.classList.remove("pulse-guide");
    const steps = cookState.recipe.steps || [];
    if (cookState.stepIdx >= steps.length) {
      finishCook(false);
      return;
    }
    const stepCfg = steps[cookState.stepIdx];
    const runner = COOK_COMPONENTS[stepCfg.type];
    if (!runner) {
      cookState.stepIdx++;
      runNextStep();
      return;
    }
    runner(stepCfg, cookState.ctx, () => {
      if (!cookState) return;
      cookState.stepIdx++;
      runNextStep();
    });
  }

  // ==================================================================
  // 全厨房统一三档雪花细闪反馈组件（Perfect! / Good! / Oops!）
  // 复刻画雪花四层全金笔触质感，纯用色系区分三档：
  //   Perfect! = 纯金细闪（雪花原色）
  //   Good!    = 薄荷浅金闪
  //   Oops!    = 蔷薇粉闪
  // 现有及今后所有做菜步骤通用，无黑粗描边、干净细无衬线＋实时闪烁光粉与微星
  // ==================================================================
  const SPARKLE_FB_PALETTES = {
    perfect: {
      text: "Perfect!",
      sizeFactor: 0.088,
      minSize: 29,
      maxSize: 40,
      outerMist: "rgba(252, 206, 72, 0.38)",
      outerShadow: "rgba(244, 192, 46, 0.80)",
      mainBand: "rgba(246, 192, 54, 0.92)",
      mainShadow: "rgba(255, 212, 78, 0.84)",
      coreFill: "rgba(255, 232, 134, 0.94)",
      coreShadow: "rgba(255, 224, 110, 0.82)",
      coreGleam: "rgba(255, 244, 184, 0.78)",
      dust: ["#d89416", "#e6a622", "#f5bd34", "#ffd352", "#ffe17a", "#fff0aa"],
    },
    good: {
      text: "Good!",
      sizeFactor: 0.081,
      minSize: 27,
      maxSize: 36,
      outerMist: "rgba(96, 224, 180, 0.36)",
      outerShadow: "rgba(56, 198, 152, 0.76)",
      mainBand: "rgba(62, 208, 160, 0.92)",
      mainShadow: "rgba(104, 232, 188, 0.82)",
      coreFill: "rgba(202, 252, 234, 0.94)",
      coreShadow: "rgba(148, 244, 210, 0.80)",
      coreGleam: "rgba(244, 255, 240, 0.80)",
      dust: ["#28b286", "#42cc9e", "#6ee5be", "#aef7de", "#e2fff3", "#fff0b4"],
    },
    oops: {
      text: "Oops!",
      sizeFactor: 0.081,
      minSize: 27,
      maxSize: 36,
      outerMist: "rgba(246, 142, 168, 0.38)",
      outerShadow: "rgba(228, 102, 136, 0.78)",
      mainBand: "rgba(238, 122, 154, 0.92)",
      mainShadow: "rgba(255, 160, 186, 0.82)",
      coreFill: "rgba(255, 214, 226, 0.94)",
      coreShadow: "rgba(255, 178, 200, 0.80)",
      coreGleam: "rgba(255, 240, 244, 0.80)",
      dust: ["#d6567a", "#ea7294", "#f798b2", "#ffc4d4", "#ffe4ec", "#ffebb8"],
    },
  };

  const sparkleFbCache = new Map();
  const activeSparkleFbs = new Map();
  let sparkleFbSeq = 0;

  function drawFourPointSparkle(ctx, x, y, r, color, alpha) {
    if (alpha <= 0.03 || r <= 0.4) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const inner = r * 0.27;
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : inner;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTrackedText(ctx, text, cx, cy, tracking, mode) {
    const chars = Array.from(text);
    const widths = chars.map(ch => ctx.measureText(ch).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
    let x = cx - totalW * 0.5;
    for (let i = 0; i < chars.length; i++) {
      const chCenter = x + widths[i] * 0.5;
      if (mode === "stroke") ctx.strokeText(chars[i], chCenter, cy);
      else ctx.fillText(chars[i], chCenter, cy);
      x += widths[i] + tracking;
    }
  }

  function buildSparkleFeedbackAsset(gradeKey, fontSize) {
    const cacheKey = `${gradeKey}_${fontSize}`;
    if (sparkleFbCache.has(cacheKey)) return sparkleFbCache.get(cacheKey);

    const pal = SPARKLE_FB_PALETTES[gradeKey] || SPARKLE_FB_PALETTES.perfect;
    const text = pal.text;
    const fontStr = `300 ${fontSize}px -apple-system, "PingFang SC", "SF Pro Display", "Hiragino Sans GB", sans-serif`;
    const tracking = Math.max(1.1, fontSize * 0.044);

    const padX = Math.round(fontSize * 0.92);
    const padY = Math.round(fontSize * 0.84);

    const measureCv = document.createElement("canvas");
    const mctx = measureCv.getContext("2d");
    mctx.font = fontStr;
    const chars = Array.from(text);
    const textW = chars.reduce((s, ch) => s + mctx.measureText(ch).width, 0) + tracking * Math.max(0, chars.length - 1);
    const cw = Math.ceil(textW + padX * 2);
    const ch = Math.ceil(fontSize * 1.25 + padY * 2);
    const cx = cw * 0.5;
    const cy = ch * 0.5 + fontSize * 0.04;

    // 1) 1x 掩码采样字形真实笔画坐标
    const maskCv = document.createElement("canvas");
    maskCv.width = cw;
    maskCv.height = ch;
    const mk = maskCv.getContext("2d");
    mk.font = fontStr;
    mk.textAlign = "center";
    mk.textBaseline = "middle";
    mk.fillStyle = "#ffffff";
    drawTrackedText(mk, text, cx, cy, tracking, "fill");
    const imgData = mk.getImageData(0, 0, cw, ch).data;
    const strokePts = [];
    for (let y = 0; y < ch; y += 2) {
      for (let x = 0; x < cw; x += 2) {
        if (imgData[(y * cw + x) * 4 + 3] > 110) {
          strokePts.push([x, y]);
        }
      }
    }

    // 确定性伪随机，均匀沿笔画密集撒出细碎光粉与微星
    const sRand = seed => {
      const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
      return v - Math.floor(v);
    };
    const glitters = [];
    const totalGlitters = gradeKey === "perfect" ? 195 : 168;
    const maxSpread = Math.max(5.6, fontSize * 0.19);
    const sizeMul = Math.max(0.80, Math.min(1.06, fontSize / 37));
    if (strokePts.length > 0) {
      for (let i = 0; i < totalGlitters; i++) {
        const ptIdx = Math.floor(sRand(i * 13.7 + 1.3) * strokePts.length);
        const pt = strokePts[ptIdx];
        const ang = sRand(i * 3.17 + 7.1) * Math.PI * 2;
        const u = (sRand(i * 7.31 + 2.9) + sRand(i * 11.13 + 5.3)) * 0.5;
        const spread = u * u * maxSpread;
        const isStar = sRand(i * 17.9 + 4.1) > 0.885;
        const cIdx = Math.floor(sRand(i * 23.7 + 9.7) * pal.dust.length);
        glitters.push({
          x: pt[0] + Math.cos(ang) * spread,
          y: pt[1] + Math.sin(ang) * spread,
          r: (isStar ? (2.15 + sRand(i * 29.3) * 2.25) : (0.58 + sRand(i * 31.1) * 1.08)) * sizeMul,
          isStar,
          color: pal.dust[cIdx],
          baseA: isStar ? (0.72 + sRand(i * 37.9) * 0.26) : (0.54 + (1 - spread / (maxSpread + 0.8)) * 0.42),
          phase: sRand(i * 41.3) * Math.PI * 2,
          speed: 0.008 + sRand(i * 47.7) * 0.011,
          driftX: (sRand(i * 53.1) - 0.5) * (isStar ? 9 : 3.6),
          driftY: -(1.8 + sRand(i * 59.3) * (isStar ? 9 : 3.6)),
        });
      }
    }

    // 2) 高清预渲染静态三层发光字底（无黑边，与雪花笔触四层结构同源）
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const baseCv = document.createElement("canvas");
    baseCv.width = Math.round(cw * dpr);
    baseCv.height = Math.round(ch * dpr);
    const bctx = baseCv.getContext("2d");
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.font = fontStr;
    bctx.textAlign = "center";
    bctx.textBaseline = "middle";
    bctx.lineJoin = "round";
    bctx.lineCap = "round";

    // Layer 1：柔和外光晕（仙女棒雾感）
    bctx.save();
    bctx.strokeStyle = pal.outerMist;
    bctx.lineWidth = Math.max(5.8, fontSize * 0.21);
    bctx.shadowColor = pal.outerShadow;
    bctx.shadowBlur = Math.max(9.5, fontSize * 0.31);
    drawTrackedText(bctx, text, cx, cy, tracking, "stroke");
    bctx.restore();

    // Layer 2：饱和纯色主光带（无黑边，清晰托出干净字形）
    bctx.save();
    bctx.strokeStyle = pal.mainBand;
    bctx.fillStyle = pal.mainBand;
    bctx.lineWidth = Math.max(2.1, fontSize * 0.075);
    bctx.shadowColor = pal.mainShadow;
    bctx.shadowBlur = Math.max(4.2, fontSize * 0.135);
    drawTrackedText(bctx, text, cx, cy, tracking, "stroke");
    drawTrackedText(bctx, text, cx, cy, tracking, "fill");
    bctx.restore();

    // Layer 3：亮灿浅色线芯（干净透亮，不发死白）
    bctx.save();
    bctx.fillStyle = pal.coreFill;
    bctx.shadowColor = pal.coreShadow;
    bctx.shadowBlur = Math.max(2.0, fontSize * 0.068);
    drawTrackedText(bctx, text, cx, cy, tracking, "fill");
    bctx.shadowBlur = 0;
    bctx.strokeStyle = pal.coreGleam;
    bctx.lineWidth = 0.78;
    drawTrackedText(bctx, text, cx, cy, tracking, "stroke");
    bctx.restore();

    const asset = { cw, ch, textW, baseCv, glitters };
    sparkleFbCache.set(cacheKey, asset);
    return asset;
  }

  function clearCookFeedbacks(slotKey) {
    if (slotKey) {
      const entry = activeSparkleFbs.get(slotKey);
      if (entry) {
        if (entry.raf) cancelAnimationFrame(entry.raf);
        if (entry.cv && entry.cv.isConnected) entry.cv.remove();
        if (typeof entry.onEnd === "function") {
          const cb = entry.onEnd;
          entry.onEnd = null;
          try { cb(true); } catch (_) {}
        }
        activeSparkleFbs.delete(slotKey);
      }
      return;
    }
    activeSparkleFbs.forEach(entry => {
      if (entry.raf) cancelAnimationFrame(entry.raf);
      if (entry.cv && entry.cv.isConnected) entry.cv.remove();
      if (typeof entry.onEnd === "function") {
        const cb = entry.onEnd;
        entry.onEnd = null;
        try { cb(true); } catch (_) {}
      }
    });
    activeSparkleFbs.clear();
  }

  /**
   * 全厨房统一三档雪花细闪英文反馈：
   * @param {"perfect"|"good"|"oops"|"ok"|"bad"} kind
   * @param {Object} [opts]
   *   - x, y: 视口坐标（px）
   *   - targetEl: 参考元素（自动取其中心或按 xRatio/yRatio 定位）
   *   - xRatio, yRatio: 在 targetEl 内的比例（默认 0.5, 0.35）
   *   - offsetX, offsetY: 额外横向/纵向偏移（px）
   *   - jitterX, jitterY: 灵动随机微漂范围（px，默认 6 / 4）
   *   - tiltDeg: 轻盈倾斜角度（度；不传则自动生成自然微倾角）
   *   - tiltJitter: 角度微波动范围（度，默认 2.2）
   *   - scale: 整体缩放系数（默认 1）
   *   - durationMs: 持续时长（默认 940ms）
   *   - slotKey: 同槽位互斥键（新弹会顶掉同槽位旧弹）
   *   - onEnd: 结束回调
   */
  function showCookFeedback(kind, opts = {}) {
    const norm = kind === "ok" ? "good" : (kind === "bad" ? "oops" : kind);
    const gradeKey = SPARKLE_FB_PALETTES[norm] ? norm : "good";
    const pal = SPARKLE_FB_PALETTES[gradeKey];

    const slotKey = opts.slotKey || `fb_${++sparkleFbSeq}`;
    if (opts.slotKey) clearCookFeedbacks(opts.slotKey);

    const vw = window.innerWidth || 390;
    const vh = window.innerHeight || 844;
    const scaleMul = typeof opts.scale === "number" ? opts.scale : 1;
    const fontSize = Math.round(
      Math.max(pal.minSize, Math.min(pal.maxSize, vw * pal.sizeFactor)) * scaleMul
    );
    const asset = buildSparkleFeedbackAsset(gradeKey, fontSize);

    let cx = vw * 0.5;
    let cy = vh * 0.42;
    if (typeof opts.x === "number" && typeof opts.y === "number") {
      cx = opts.x;
      cy = opts.y;
    } else if (opts.targetEl && typeof opts.targetEl.getBoundingClientRect === "function") {
      const r = opts.targetEl.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        cx = r.left + r.width * (typeof opts.xRatio === "number" ? opts.xRatio : 0.5);
        cy = r.top + r.height * (typeof opts.yRatio === "number" ? opts.yRatio : 0.35);
      }
    }
    if (typeof opts.offsetX === "number") cx += opts.offsetX;
    if (typeof opts.offsetY === "number") cy += opts.offsetY;
    const jitterX = typeof opts.jitterX === "number" ? opts.jitterX : 6;
    const jitterY = typeof opts.jitterY === "number" ? opts.jitterY : 4;
    if (jitterX > 0) cx += (Math.random() * 2 - 1) * jitterX;
    if (jitterY > 0) cy += (Math.random() * 2 - 1) * jitterY;

    // 自由微倾角：每一步自带俏皮斜度，未指定时自动微倾不呆板
    const baseTilt = typeof opts.tiltDeg === "number"
      ? opts.tiltDeg
      : ((Math.random() < 0.5 ? -1 : 1) * (5.5 + Math.random() * 4.0));
    const tiltJitter = typeof opts.tiltJitter === "number" ? opts.tiltJitter : 2.2;
    const tiltDeg = baseTilt + (Math.random() * 2 - 1) * tiltJitter;

    // 精准防越界裁切（保留真实留白位置，同时防止斜角贴边截断）
    const halfW = Math.max(asset.textW * 0.5 + 18, asset.cw * 0.30);
    cx = Math.max(halfW, Math.min(vw - halfW, cx));
    cy = Math.max(64, Math.min(vh - 74, cy));

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const cv = document.createElement("canvas");
    cv.className = "cook-sparkle-fb";
    cv.width = Math.round(asset.cw * dpr);
    cv.height = Math.round(asset.ch * dpr);
    cv.style.width = asset.cw + "px";
    cv.style.height = asset.ch + "px";
    cv.style.left = cx.toFixed(1) + "px";
    cv.style.top = cy.toFixed(1) + "px";
    document.body.appendChild(cv);

    const ctx2d = cv.getContext("2d");
    const dur = opts.durationMs || 940;
    const t0 = performance.now();
    const phaseShift = Math.random() * Math.PI * 2;
    const entry = { cv, raf: null, onEnd: opts.onEnd || null };
    activeSparkleFbs.set(slotKey, entry);

    function frame(now) {
      if (!cv.isConnected || activeSparkleFbs.get(slotKey) !== entry) return;
      const elapsed = now - t0;
      const p = Math.min(1, elapsed / dur);

      // 弹入 -> 轻柔悬停微浮 -> 淡雾散去（叠加俏皮轻盈微倾）
      let sc = 1;
      let alpha = 1;
      let dy = 0;
      let rot = tiltDeg;
      if (p < 0.19) {
        const k = p / 0.19;
        const ease = 1 - Math.pow(1 - k, 3);
        sc = 0.68 + 0.38 * ease;
        alpha = Math.min(1, k * 1.45);
        dy = 10 * (1 - ease);
        rot = tiltDeg + (tiltDeg >= 0 ? -3.2 : 3.2) * (1 - ease);
      } else if (p < 0.30) {
        const k = (p - 0.19) / 0.11;
        sc = 1.06 - 0.06 * k;
        dy = -2 * k;
        rot = tiltDeg + (tiltDeg >= 0 ? 0.4 : -0.4) * k;
      } else if (p < 0.74) {
        const k = (p - 0.30) / 0.44;
        sc = 1.0 + 0.02 * k;
        dy = -2 - 6 * k;
        rot = tiltDeg + (tiltDeg >= 0 ? 0.4 + 0.7 * k : -0.4 - 0.7 * k);
      } else {
        const k = (p - 0.74) / 0.26;
        sc = 1.02 + 0.04 * k;
        alpha = Math.max(0, 1 - k * k);
        dy = -8 - 10 * k;
        rot = tiltDeg + (tiltDeg >= 0 ? 1.1 + 0.9 * k : -1.1 - 0.9 * k);
      }

      cv.style.transform = `translate(-50%, calc(-50% + ${dy.toFixed(1)}px)) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2d.clearRect(0, 0, asset.cw, asset.ch);

      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.drawImage(asset.baseCv, 0, 0, asset.cw, asset.ch);

      // 实时闪烁的细碎光粉与微星（与画雪花笔触完全同源）
      const glitters = asset.glitters;
      for (let i = 0; i < glitters.length; i++) {
        const gl = glitters[i];
        const tw = 0.40 + 0.60 * (0.5 + 0.5 * Math.sin(now * gl.speed + gl.phase + phaseShift));
        const a = Math.min(1, alpha * gl.baseA * tw);
        if (a <= 0.04) continue;
        const gx = gl.x + gl.driftX * p;
        const gy = gl.y + gl.driftY * p;
        if (gl.isStar) {
          drawFourPointSparkle(ctx2d, gx, gy, gl.r * (0.76 + tw * 0.40), gl.color, a);
        } else {
          ctx2d.globalAlpha = a;
          ctx2d.fillStyle = gl.color;
          ctx2d.beginPath();
          ctx2d.arc(gx, gy, gl.r, 0, Math.PI * 2);
          ctx2d.fill();
        }
      }
      ctx2d.restore();

      if (p < 1) {
        entry.raf = requestAnimationFrame(frame);
      } else {
        if (cv.isConnected) cv.remove();
        activeSparkleFbs.delete(slotKey);
        if (typeof entry.onEnd === "function") {
          const cb = entry.onEnd;
          entry.onEnd = null;
          try { cb(false); } catch (_) {}
        }
      }
    }

    entry.raf = requestAnimationFrame(frame);
    return entry;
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
    clearCookFeedbacks();
    cleanupFloatingSeasonDom();
    cookState = null;
    pickedSpices.clear();
    const layer = document.getElementById("cook-layer");
    layer.classList.remove("show", "suspended");
    document.getElementById("cook-play-area").innerHTML = "";
    document.getElementById("oven-rig").classList.remove("show");
    document.getElementById("oven-dim").classList.remove("show");
    const floorExt = document.getElementById("oven-floor-ext");
    if (floorExt) floorExt.classList.remove("show");
    const resumeGlow = document.getElementById("k-resume-glow");
    if (resumeGlow) resumeGlow.classList.remove("show");
    syncSpiceDoneBtn();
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
        } else {
          if (!cb.firstDate) { cb.firstDate = today; cb.firstBy = "汐汐"; }
          cb.count = (cb.count || 0) + 1;
          cb.bestStars = Math.max(cb.bestStars || 0, finalStars);
          if (recipe.id === "wreath") {
            data.doorWreath = { active: true, stars: finalStars, date: today, until: "2027-01-31" };
          }
          // 12.19 定：她做的菜不上菜园桌（她天天做菜，不用摆出来）；那块空位只摆桑尼做的，话写去小院子
        }
      }, `红篱笆厨房：${isPractice ? "练习" : "完成"}《${recipe.name}》${isCoal ? "（变炭）" : `（${finalStars}星）`}`);
    }

    // 如果是烤火鸡成功，调用给桑尼预留的飞星口子
    if (!isCoal && recipe.id === "turkey") {
      try { window.onTurkeyServed && window.onTurkeyServed(finalStars); } catch (_) {}
    }

    // 使用汐汐上传的通用贝母结算卡（练习完成／大餐出炉／变炭统一简约版，无多余文案与底部按钮，右上角×或点背景关闭）
    const resTitle = isCoal ? `变成${recipe.coalName}啦` : (isPractice ? "练习完成" : "大餐出炉");
    const imgSrc = (isCoal ? recipe.imgCoal : recipe.imgDone).replace(/^img\/kitchen\/(dish-[^?.]+)\.(?:png|webp)(?:\?.*)?$/, "img/kitchen/cook/$1.webp?v=1217");

    currentModal = "result";
    const shell = document.getElementById("k-modal-shell");
    shell.innerHTML = `
      <div class="result-pearl-card">
        <button class="result-pearl-close" id="res-x" aria-label="关闭"></button>
        <div class="result-pearl-title">${resTitle}</div>
        <div class="result-pearl-hero"><img src="${imgSrc}" alt="${recipe.name}"></div>
        ${isCoal ? "" : `<div class="result-pearl-stars">${starsHtml(finalStars)}</div>`}
      </div>
    `;
    document.getElementById("k-modal-mask").classList.add("show");

    const finishExit = () => {
      SFX.pop();
      closeModal();
      stopCook();
    };
    document.getElementById("res-x").onclick = finishExit;
  }

  // ===== 通用做菜组件库（所有菜谱均由 RECIPES[].steps 纯配置驱动，新增菜谱无需改组件代码） =====
  function resolveVegAsset(item) {
    const reg = WASH_ASSETS[item.name] || {};
    return {
      ...item,
      dirtyImg: item.dirtyImg || reg.dirty || item.wholeImg || reg.whole || "",
      cleanImg: item.cleanImg || reg.clean || item.wholeImg || reg.whole || "",
      wholeImg: item.wholeImg || reg.whole || reg.clean || "",
      cutImg:   item.cutImg   || reg.cut   || reg.clean || "",
      bitImg:   item.bitImg   || reg.bit   || reg.cut   || "",
    };
  }

  function spawnShineGlints(wrapEl) {
    const pts = [
      { l: 24, t: 28, d: 0 },
      { l: 74, t: 26, d: 90 },
      { l: 50, t: 48, d: 170 },
      { l: 32, t: 70, d: 250 },
      { l: 70, t: 66, d: 330 },
      { l: 42, t: 32, d: 440 },
      { l: 60, t: 58, d: 540 },
    ];
    pts.forEach(p => {
      cookState && cookState.timers.push(setTimeout(() => {
        if (!wrapEl || !wrapEl.isConnected) return;
        const g = document.createElement("div");
        g.className = "wash-shine-glint";
        g.style.left = p.l + "%";
        g.style.top = p.t + "%";
        g.innerHTML = `<svg viewBox="0 0 24 24"><path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" fill="#fffdf0" opacity="0.96"/></svg>`;
        wrapEl.appendChild(g);
        setTimeout(() => g.remove(), 660);
      }, p.d));
    });
  }

  const COOK_COMPONENTS = {
    // ------------------------------------------------------------------
    // 1. 通用水槽洗菜组件（带泥菜躺在水槽洗菜篮中，搓洗实时擦出干净原图、
    //    洗净留在篮中闪光不移出，全部洗完再切换下一工位）
    // ------------------------------------------------------------------
    wash(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "sink");
      const items = (stepCfg.items || []).map(resolveVegAsset);
      const cleanThreshold = stepCfg.cleanThreshold || 0.8;
      const WASH_HITS = stepCfg.washHits || 22;

      const area = document.getElementById("cook-play-area");
      const layouts = {
        1: [{ l: 50, t: 51.5, w: 60 }],
        2: [{ l: 33.5, t: 51.5, w: 50 }, { l: 66.5, t: 51.5, w: 50 }],
        3: [{ l: 32, t: 44, w: 45 }, { l: 68, t: 44, w: 45 }, { l: 50, t: 60, w: 45 }],
      };
      const slotPos = layouts[items.length] || items.map((_, i) => ({
        l: 28 + (i % 2) * 44,
        t: 42 + Math.floor(i / 2) * 20,
        w: 42,
      }));

      area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <canvas class="water-fx-canvas" id="water-fx-cv"></canvas>
          <div class="wash-basket-stage" id="wash-basket-stage">
            <img class="wash-basket-img" src="img/kitchen/cook/wash-basket.webp" alt="洗菜篮">
            ${items.map((it, i) => {
              const p = slotPos[i];
              const isCarrot = it.name === "胡萝卜";
              const hasCarrot2 = items.length === 2 && items.some(x => x.name === "胡萝卜");
              const itemW = isCarrot ? +(p.w * 1.18).toFixed(1) : p.w;
              const itemL = hasCarrot2
                ? (i === 0 ? (isCarrot ? 35.0 : 32.5) : (isCarrot ? 65.0 : 67.5))
                : p.l;
              return `
                <div class="wash-item" data-wash-idx="${i}" data-name="${it.name}" style="left:${itemL}%;top:${p.t}%;width:${itemW}%;">
                  <img class="wash-clean-img" src="${it.cleanImg}" alt="${it.name}">
                  <canvas class="wash-dirty-cv" id="wash-dirty-cv-${i}"></canvas>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
      syncCookStageFrame();

      const frame = document.getElementById("cook-stage-frame");
      const waterCv = document.getElementById("water-fx-cv");
      const wctx = waterCv.getContext("2d");
      const basketEl = document.getElementById("wash-basket-stage");

      const GRID = 20;
      let finishedAll = false;
      let scrubbing = false;
      let lastPtr = null;
      let lastBubbleT = 0;
      let lastSoundT = 0;

      // 初始化每样菜的双层像素重合擦洗状态
      const itemStates = items.map((it, i) => {
        const el = basketEl.querySelector(`.wash-item[data-wash-idx="${i}"]`);
        const cv = document.getElementById(`wash-dirty-cv-${i}`);
        const st = {
          idx: i,
          resolved: it,
          el,
          cv,
          cctx: cv.getContext("2d"),
          ready: false,
          cleaned: false,
          bodyCells: new Set(),
          scrubbedCells: new Set(),
          hits: new Map(),
        };

        const dirtyImgObj = new Image();
        dirtyImgObj.crossOrigin = "anonymous";
        const drawDirty = () => {
          if (!cookState || !cv.isConnected) return;
          const r = el.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const sz = Math.max(180, Math.round(Math.max(r.width, r.height) * dpr));
          cv.width = sz;
          cv.height = sz;
          st.cctx.clearRect(0, 0, sz, sz);
          st.cctx.drawImage(dirtyImgObj, 0, 0, sz, sz);

          // 采样菜身真实有效像素（剔除透明底），精确计算搓洗干净进度
          const probe = document.createElement("canvas");
          probe.width = GRID;
          probe.height = GRID;
          const pctx = probe.getContext("2d");
          pctx.drawImage(dirtyImgObj, 0, 0, GRID, GRID);
          const data = pctx.getImageData(0, 0, GRID, GRID).data;
          st.bodyCells.clear();
          for (let gy = 0; gy < GRID; gy++) {
            for (let gx = 0; gx < GRID; gx++) {
              if (data[(gy * GRID + gx) * 4 + 3] > 36) {
                st.bodyCells.add(gy * GRID + gx);
              }
            }
          }
          if (st.bodyCells.size === 0) {
            for (let k = 0; k < GRID * GRID; k++) st.bodyCells.add(k);
          }
          st.ready = true;
          el.dataset.ready = "1";
        };
        let drew = false;
        const safeDraw = () => { if (drew) return; drew = true; requestAnimationFrame(drawDirty); };
        dirtyImgObj.onload = safeDraw;
        dirtyImgObj.src = it.dirtyImg;
        if (dirtyImgObj.complete && dirtyImgObj.naturalWidth > 0) safeDraw();
        return st;
      });

      // 流动半透明细水流＋落入洗菜篮溅出小水花
      const splashes = [];
      let waterPhase = 0;
      let prevWaterT = performance.now();
      let washStarted = false;
      let washElapsedSec = 0;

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
        if (cookState.suspended) {
          prevWaterT = now;
          cookState.raf = requestAnimationFrame(tickWater);
          return;
        }
        const dt = Math.min(0.05, (now - prevWaterT) / 1000);
        prevWaterT = now;
        waterPhase += dt * 11;
        if (washStarted && !finishedAll) washElapsedSec += dt;

        const { w, h, dpr } = syncWaterCanvas();
        wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        wctx.clearRect(0, 0, w, h);

        // 水龙头弯嘴出口 (65.6%, 47.4%) -> 落入洗菜篮中的菜上
        const sx = w * 0.656;
        const sy = h * 0.474;
        const hitY = h * 0.578;
        const len = Math.max(20, hitY - sy);
        const baseHalf = Math.max(2.2, w * 0.0085);

        wctx.save();
        const grad = wctx.createLinearGradient(sx, sy, sx, hitY);
        grad.addColorStop(0, "rgba(235, 250, 255, 0.48)");
        grad.addColorStop(0.55, "rgba(195, 236, 252, 0.34)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0.54)");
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

        const halo = wctx.createRadialGradient(sx, hitY, 1, sx, hitY, baseHalf * 3.8);
        halo.addColorStop(0, "rgba(255, 255, 255, 0.62)");
        halo.addColorStop(0.55, "rgba(218, 246, 255, 0.26)");
        halo.addColorStop(1, "rgba(218, 246, 255, 0)");
        wctx.fillStyle = halo;
        wctx.beginPath();
        wctx.ellipse(sx, hitY, baseHalf * 3.8, baseHalf * 1.9, 0, 0, Math.PI * 2);
        wctx.fill();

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

      function markItemClean(st) {
        if (st.cleaned) return;
        st.cleaned = true;
        st.cv.style.opacity = "0";
        st.el.classList.add("is-clean");
        st.el.dataset.clean = "1";
        spawnShineGlints(st.el);
        SFX.ding();

        // 全部洗完后再切到案板近景，洗净的菜留在篮中闪光不移出
        if (!finishedAll && itemStates.every(x => x.cleaned)) {
          finishedAll = true;
          scrubbing = false;
          ctx.washedItems = itemStates.map(x => x.resolved);
          // 12.30 她说洗菜每次都 Oops：12.29 改成每处要搓好几下以后，还是按原来 3 秒、5 秒评，怎么洗都超时。按样数算，一样 4.5 秒内 Perfect、7 秒内 Good
          const nWash = Math.max(1, itemStates.length);
          const washGrade = washElapsedSec <= 4.5 * nWash ? "perfect" : (washElapsedSec <= 7 * nWash ? "good" : "oops");
          showCookFeedback(washGrade, {
            targetEl: basketEl,
            xRatio: 0.20,
            yRatio: 0.05,
            tiltDeg: -9,
            tiltJitter: 2.2,
            jitterX: 6,
            jitterY: 4,
            slotKey: "wash",
          });
          window.HONGLIBA && window.HONGLIBA.toast("洗得干干净净，去案板备菜啦！");
          cookState.timers.push(setTimeout(() => {
            if (!cookState) return;
            if (cookState.raf) { cancelAnimationFrame(cookState.raf); cookState.raf = null; }
            onDone();
          }, 960));
        }
      }

      function eraseDirtyAt(st, clientX, clientY) {
        if (!st.ready || st.cleaned) return false;
        const r = st.el.getBoundingClientRect();
        if (r.width < 10 || r.height < 10) return false;
        const pad = r.width * 0.14;
        if (clientX < r.left - pad || clientX > r.right + pad || clientY < r.top - pad || clientY > r.bottom + pad) {
          return false;
        }
        const nx = (clientX - r.left) / r.width;
        const ny = (clientY - r.top) / r.height;
        const cx = nx * st.cv.width;
        const cy = ny * st.cv.height;
        const rad = st.cv.width * 0.165;

        // 柔软羽化擦除顶层带泥原图，露出底下的干净带水珠原图
        st.cctx.save();
        st.cctx.globalCompositeOperation = "destination-out";
        const g = st.cctx.createRadialGradient(cx, cy, rad * 0.18, cx, cy, rad);
        g.addColorStop(0, "rgba(0,0,0,0.085)");
        g.addColorStop(0.62, "rgba(0,0,0,0.045)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        st.cctx.fillStyle = g;
        st.cctx.beginPath();
        st.cctx.arc(cx, cy, rad, 0, Math.PI * 2);
        st.cctx.fill();
        st.cctx.restore();

        // 标记对应菜身网格已被搓洗
        const gr = Math.max(2, Math.ceil(GRID * 0.145));
        const gcx = Math.floor(nx * GRID);
        const gcy = Math.floor(ny * GRID);
        let hitBody = false;
        for (let dy = -gr; dy <= gr; dy++) {
          for (let dx = -gr; dx <= gr; dx++) {
            if (dx * dx + dy * dy > gr * gr) continue;
            const gx = gcx + dx, gy = gcy + dy;
            if (gx >= 0 && gx < GRID && gy >= 0 && gy < GRID) {
              const key = gy * GRID + gx;
              if (st.bodyCells.has(key)) {
                hitBody = true;
                // 12.29 她说洗得太快：一处要来回搓好几下才算干净
                const h = (st.hits.get(key) || 0) + 1;
                st.hits.set(key, h);
                if (h >= WASH_HITS) st.scrubbedCells.add(key);
              }
            }
          }
        }

        if (st.scrubbedCells.size / st.bodyCells.size >= cleanThreshold) {
          markItemClean(st);
        }
        return hitBody;
      }

      function scrubStroke(x0, y0, x1, y1) {
        if (finishedAll || !cookState) return;
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(dist / 10));
        let touchedAny = false;
        for (let s = 0; s <= steps; s++) {
          const t = steps === 0 ? 1 : s / steps;
          const px = x0 + (x1 - x0) * t;
          const py = y0 + (y1 - y0) * t;
          itemStates.forEach(st => {
            if (eraseDirtyAt(st, px, py)) touchedAny = true;
          });
        }
        const now = performance.now();
        if (touchedAny) {
          if (now - lastBubbleT > 46) {
            lastBubbleT = now;
            spawnSoapBubble(x1, y1);
            if (Math.random() < 0.55) {
              spawnSoapBubble(x1 + (Math.random() - 0.5) * 18, y1 + (Math.random() - 0.5) * 14);
            }
          }
          if (now - lastSoundT > 140) {
            lastSoundT = now;
            SFX.splash();
          }
        } else if (now - lastBubbleT > 110 && dist > 6) {
          lastBubbleT = now;
          spawnSoapBubble(x1, y1);
        }
      }

      basketEl.addEventListener("pointerdown", e => {
        if (finishedAll) return;
        e.preventDefault();
        basketEl.setPointerCapture(e.pointerId);
        washStarted = true;
        scrubbing = true;
        lastPtr = { x: e.clientX, y: e.clientY };
        scrubStroke(e.clientX, e.clientY, e.clientX, e.clientY);
      });
      basketEl.addEventListener("pointermove", e => {
        if (!scrubbing || finishedAll) return;
        const p0 = lastPtr || { x: e.clientX, y: e.clientY };
        lastPtr = { x: e.clientX, y: e.clientY };
        scrubStroke(p0.x, p0.y, e.clientX, e.clientY);
      });
      const endScrub = () => { scrubbing = false; lastPtr = null; };
      basketEl.addEventListener("pointerup", endScrub);
      basketEl.addEventListener("pointercancel", endScrub);

      cookState.raf = requestAnimationFrame(tickWater);
    },

    // ------------------------------------------------------------------
    // 2. 通用案板备菜/切菜组件（Sara 玩法：竹篮拖净菜上砧板 → 两条淡柠檬黄细线光标
    //    紧贴食材表面快速靠拢 → 点击屏幕任意位置厨刀直接落刀、切下的块倒在一旁 →
    //    长条类 5 刀 12s / 对半切类 1 刀 3s × 颗数，右下角环形倒计时）
    // ------------------------------------------------------------------
    cut(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "board");
      const tasks = (stepCfg.tasks || []).map((t, i) => {
        const mode = t.mode || "chunk";
        const cuts = t.cuts || CUT_COUNTS[mode] || 5;
        const itemsCount = Math.max(1, t.itemsCount || 1);
        const timeLimitSec = t.timeLimitSec || CUT_TIME_LIMITS[mode] || (mode === "half" ? 3 : 12);
        const axisDeg = typeof t.axisDeg === "number"
          ? t.axisDeg
          : (mode === "half" ? -10 : (t.name === "胡萝卜" ? -26.3 : -26.7));
        return {
          ...resolveVegAsset(t),
          taskIdx: i,
          mode,
          cuts,
          itemsCount,
          timeLimitSec,
          axisDeg,
          bowlIndex: t.bowlIndex || (i + 1),
          done: false,
        };
      });
      const dragFromBasket = stepCfg.dragFromBasket !== false;
      const RING_R = 26;
      const RING_C = +(2 * Math.PI * RING_R).toFixed(2);

      const area = document.getElementById("cook-play-area");
      area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <div class="board-basket-zone" id="board-basket-zone">
            <img class="board-basket-bg" src="img/kitchen/wash-basket.webp" alt="洗菜篮">
            ${tasks.map(t => `
              <div class="basket-veg-item ${tasks.length === 1 ? "single" : ""}" data-task-idx="${t.taskIdx}" data-name="${t.name}">
                <img src="${t.cleanImg}" alt="${t.name}">
              </div>
            `).join("")}
          </div>
          <div class="prep-tray-wrap" id="cut-prep-tray">
            <img class="prep-tray-bg" src="img/kitchen/cook/tool-tray.webp" alt="备菜盘">
            ${stepCfg.initialBowl1Img ? `<img class="board-bowl-peek board-bowl-1" src="${stepCfg.initialBowl1Img}" alt="">` : ""}
          </div>
          <div class="cut-stage" id="cut-stage">
            <div class="board-drop-hint" id="board-drop-hint" style="display:none;"></div>
            <canvas class="cut-canvas" id="cut-cv"></canvas>
            <div class="cut-feedback" id="cut-fb"></div>
          </div>
          <img class="board-knife" id="cut-knife" src="img/kitchen/cook/tool-knife-rest.webp" alt="厨刀">
        </div>
        <div class="cut-tap-catcher disabled" id="cut-tap-catcher"></div>
        ${tasks.some(t => t.dip) ? `<img class="cut-dip-bowl" id="cut-dip-bowl" src="img/kitchen/cook/sushi-water-bowl.webp" alt="小水碗">` : ""}
        <div class="brush-ring-timer hidden" id="cut-ring-timer">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168, 122, 66, 0.22)" stroke-width="4.5"/>
            <circle id="cut-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/>
          </svg>
          <span class="brush-ring-sec" id="cut-ring-sec">12s</span>
        </div>
      `;
      syncCookStageFrame();

      const frame = document.getElementById("cook-stage-frame");
      const basketZone = document.getElementById("board-basket-zone");
      const prepTrayEl = document.getElementById("cut-prep-tray");
      const stage = document.getElementById("cut-stage");
      const dropHint = document.getElementById("board-drop-hint");
      const cv = document.getElementById("cut-cv");
      const ctx2d = cv.getContext("2d");
      const fbEl = document.getElementById("cut-fb");
      const counterEl = document.getElementById("cut-counter");
      const knifeEl = document.getElementById("cut-knife");
      const tapCatcher = document.getElementById("cut-tap-catcher");
      const timerWrap = document.getElementById("cut-ring-timer");
      const timerArc = document.getElementById("cut-ring-arc");
      const timerSecEl = document.getElementById("cut-ring-sec");

      // 离屏画布：先画当前剩余食材（按切口真裁短），再 source-atop 贴表面画两条淡柠檬黄细线
      const vegCv = document.createElement("canvas");
      const vctx = vegCv.getContext("2d");

      const KNIFE_REST_URL = "img/kitchen/cook/tool-knife-rest.webp";
      const KNIFE_CUT_URL = "img/kitchen/cook/tool-knife-cut.webp?v=2";
      const PILE_SLOTS = [
        { nx: 0.62, ny: 0.42, rot: 18 },
        { nx: 0.55, ny: 0.61, rot: -22 },
        { nx: 0.68, ny: 0.57, rot: 31 },
        { nx: 0.58, ny: 0.38, rot: -13 },
        { nx: 0.64, ny: 0.67, rot: 14 },
        { nx: 0.51, ny: 0.50, rot: -26 },
      ];
      const HALF_SLOTS = [
        { nx: 0.31, ny: 0.54, rot: -16 },
        { nx: 0.55, ny: 0.56, rot: 20 },
      ];

      let activeTask = null;
      let itemIdx = 0;        // 当前任务第几颗（如西兰花 0, 1, 2）
      let cutIdx = 0;         // 当前这颗已切几刀
      let totalDoneUnits = 0; // 当前任务累计完成刀数（更新椭圆备菜盘进度）
      let phase = "waitDrag"; // waitDrag | loading | active | chopping | sweeping | done
      let starDeducted = false;
      let scoreSum = 0;
      let scoreCount = 0;
      let wideCount = 0;

      // 当前这颗食材的贴图与几何信息
      let wholeImgObj = null;
      let bitImgObj = null;
      let halfOtherImgObj = null;   // 12.31 对半切：一半带核（bitImg）、一半没核（cutImg）
      let vegGeom = null;     // { cw, ch, cx, cy, dw, dh, axisRad, ax, ay, px, py, sMin, sMax, pHalf, cutPositions, maxHalfGap }
      let vegVisible = false;
      let vegPopStart = 0;

      // 光标收拢周期 & 限时倒计时
      let cursorCycleT = 0;
      let itemDurationSec = 12;
      let itemRemainSec = 12;
      let itemTimerRunning = false;

      // 切下来倒在一旁的块 & 落刀细闪
      let fallenPieces = [];
      let chopSparks = [];
      const bowlEls = {};
      const imgCache = new Map();

      function loadImageObj(url) {
        if (!url) return Promise.resolve(null);
        if (imgCache.has(url)) return imgCache.get(url);
        const p = new Promise(resolve => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = url;
          if (im.complete && im.naturalWidth > 0) resolve(im);
        });
        imgCache.set(url, p);
        return p;
      }

      function syncCutCanvas() {
        const r = stage.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.max(220, Math.round(r.width));
        const ch = Math.max(120, Math.round(r.height));
        const pw = Math.round(cw * dpr);
        const ph = Math.round(ch * dpr);
        if (cv.width !== pw || cv.height !== ph) {
          cv.width = pw;
          cv.height = ph;
          vegCv.width = pw;
          vegCv.height = ph;
          if (activeTask && wholeImgObj) {
            vegGeom = computeVegGeometry(activeTask, wholeImgObj, cw, ch);
          }
        }
        return { cw, ch, dpr };
      }

      function computeVegGeometry(task, im, cw, ch) {
        const isHalf = task.mode === "half";
        const cx = cw * (isHalf ? 0.38 : 0.355);
        const cy = ch * (isHalf ? 0.53 : 0.545);
        const maxW = cw * (isHalf ? 0.34 : 0.45);
        const maxH = ch * (isHalf ? 0.68 : 0.68);
        const sc = Math.min(maxW / Math.max(1, im.naturalWidth), maxH / Math.max(1, im.naturalHeight));
        const dw = im.naturalWidth * sc;
        const dh = im.naturalHeight * sc;

        const axisRad = (task.axisDeg * Math.PI) / 180;
        const ax = Math.cos(axisRad);
        const ay = Math.sin(axisRad);
        const px = -ay;
        const py = ax;

        // 采样贴图非透明像素沿主轴与切线方向的真实包围范围
        const sw = 88;
        const sh = Math.max(24, Math.round((sw * dh) / Math.max(1, dw)));
        const scv = document.createElement("canvas");
        scv.width = sw;
        scv.height = sh;
        const sctx = scv.getContext("2d", { willReadFrequently: true });
        sctx.drawImage(im, 0, 0, sw, sh);
        let sMin = Infinity, sMax = -Infinity, pHalf = 28;
        try {
          const data = sctx.getImageData(0, 0, sw, sh).data;
          let pMaxAbs = 0;
          for (let y = 0; y < sh; y++) {
            const dy = ((y + 0.5) / sh - 0.5) * dh;
            for (let x = 0; x < sw; x++) {
              if (data[(y * sw + x) * 4 + 3] > 20) {
                const dx = ((x + 0.5) / sw - 0.5) * dw;
                const s = dx * ax + dy * ay;
                const p = Math.abs(dx * px + dy * py);
                if (s < sMin) sMin = s;
                if (s > sMax) sMax = s;
                if (p > pMaxAbs) pMaxAbs = p;
              }
            }
          }
          if (pMaxAbs > 8) pHalf = pMaxAbs;
        } catch (_) {}
        if (!Number.isFinite(sMin) || !Number.isFinite(sMax) || sMax <= sMin + 8) {
          sMin = -dw * 0.46;
          sMax = dw * 0.46;
        }

        const cutPositions = [];
        if (task.cuts <= 1) {
          cutPositions.push((sMin + sMax) * 0.5);
        } else {
          // 从右上端向左下端均匀切 5 刀，每切完一刀右边自然掉一块
          for (let i = 0; i < task.cuts; i++) {
            const frac = 0.80 - (i / (task.cuts - 1)) * 0.60;
            cutPositions.push(sMin + (sMax - sMin) * frac);
          }
        }

        const bodySpan = Math.max(44, sMax - sMin);
        // 两条淡柠檬黄细线初始间距收得更紧（一出现就贴近切缝，更有反应手感）
        // 12.29 她试了：原来太慢、收近一版太容易，取两版中间
        const maxHalfGap = Math.max(4.5, Math.min(6.8, bodySpan * (isHalf ? 0.064 : 0.048)));

        return { cw, ch, cx, cy, dw, dh, axisRad, ax, ay, px, py, sMin, sMax, pHalf, cutPositions, maxHalfGap };
      }

      function getCutPoint(idx) {
        if (!vegGeom) return { x: 120, y: 80 };
        const s = vegGeom.cutPositions[Math.min(idx, vegGeom.cutPositions.length - 1)];
        return {
          x: vegGeom.cx + s * vegGeom.ax,
          y: vegGeom.cy + s * vegGeom.ay,
        };
      }

      function stagePtToFramePct(x, y) {
        const { cw, ch } = syncCutCanvas();
        return {
          fx: 50 + (x / cw - 0.5) * 84,
          fy: 58.2 + (y / ch - 0.5) * 20,
        };
      }

      function placeKnifeRest() {
        if (!knifeEl) return;
        if (!knifeEl.src.endsWith(KNIFE_REST_URL)) knifeEl.src = KNIFE_REST_URL;
        knifeEl.classList.remove("ready", "chopping", "hidden");
        knifeEl.style.left = "";
        knifeEl.style.top = "";
      }

      // 厨刀待命位：修长主厨刀稳稳错开停在砧板右侧，绝不压在切线或切块上挡视线
      function placeKnifeReady(idx) {
        if (!knifeEl || !vegGeom) return;
        if (!knifeEl.src.endsWith(KNIFE_CUT_URL)) knifeEl.src = KNIFE_CUT_URL;
        const pt = getCutPoint(idx);
        const { fx, fy } = stagePtToFramePct(pt.x, pt.y);
        knifeEl.classList.remove("chopping", "hidden");
        knifeEl.classList.add("ready");
        knifeEl.style.left = Math.max(79.0, Math.min(85.0, fx + 28)).toFixed(2) + "%";
        knifeEl.style.top = (fy + 3.6).toFixed(2) + "%";
      }

      // 厨刀落刀动画：长刀从右侧错开位利落挥向左下切过切缝，切完即刻弹回待命位
      function triggerKnifeChop(idx) {
        if (!knifeEl || !vegGeom) return;
        if (!knifeEl.src.endsWith(KNIFE_CUT_URL)) knifeEl.src = KNIFE_CUT_URL;
        const pt = getCutPoint(idx);
        const { fx, fy } = stagePtToFramePct(pt.x, pt.y);
        knifeEl.classList.remove("ready");
        knifeEl.classList.add("chopping");
        knifeEl.style.left = (fx + 4.8).toFixed(2) + "%";
        knifeEl.style.top = (fy + 2.0).toFixed(2) + "%";
      }

      let cutFeedbackIdx = 0;
      function showFeedback(text, kind = "ok", pt) {
        const sr = stage ? stage.getBoundingClientRect() : null;
        const sideLeft = (cutFeedbackIdx++ % 2) === 0;
        let fx = (window.innerWidth || 390) * (sideLeft ? 0.34 : 0.62);
        let fy = (window.innerHeight || 844) * 0.48;
        if (sr && sr.width > 0 && sr.height > 0) {
          const baseFrac = (pt && vegGeom) ? (pt.x / vegGeom.cw) : 0.44;
          const xFrac = Math.max(0.18, Math.min(0.64, baseFrac + (sideLeft ? -0.10 : 0.04)));
          fx = sr.left + sr.width * xFrac;
          fy = sr.top - sr.height * (sideLeft ? 0.10 : 0.02);
        }
        showCookFeedback(kind, {
          x: fx,
          y: fy,
          tiltDeg: sideLeft ? -9 : 8,
          tiltJitter: 2.6,
          jitterX: 11,
          jitterY: 7,
          slotKey: "cut",
          durationMs: 880,
        });
      }

      // 12.30 寿司切段：每刀前在小水碗里蘸一下刀，忘了切口会毛，整步最多扣一星
      let knifeWet = false, dryHit = false, dipping = false;
      const dipBowl = document.getElementById("cut-dip-bowl");
      if (dipBowl) {
        dipBowl.classList.add("glow");
        // 12.30 夜她说点了水碗刀不动，假：点水碗，刀自己飞过去，刀刃往碗里一浸、抖一下，再回到原处
        dipBowl.addEventListener("pointerdown", e => {
          e.preventDefault(); e.stopPropagation();
          if (knifeWet || dipping) return;
          dipping = true; dipBowl.classList.remove("glow");
          const kr = knifeEl ? knifeEl.getBoundingClientRect() : null, br = dipBowl.getBoundingClientRect();
          const wet = () => {
            knifeWet = true; dipBowl.classList.add("dipped");
            tone(1320, 0.08, "sine", 0.05); tone(1760, 0.1, "sine", 0.04, 0.05);
            setTimeout(() => dipBowl.classList.remove("dipped"), 300);
          };
          if (!kr || !kr.width || !knifeEl.animate) { wet(); dipping = false; return; }
          const dx = (br.left + br.width * 0.5) - (kr.left + kr.width * 0.5);
          const dy = (br.top + br.height * 0.42) - (kr.top + kr.height * 0.3);
          const an = knifeEl.animate([
            { translate: "0 0", rotate: "0deg" },
            { translate: `${dx}px ${dy - 18}px`, rotate: "-8deg", offset: 0.38 },
            { translate: `${dx}px ${dy}px`, rotate: "-4deg", offset: 0.5 },
            { translate: `${dx + 4}px ${dy - 2}px`, rotate: "4deg", offset: 0.6 },
            { translate: `${dx}px ${dy - 16}px`, rotate: "0deg", offset: 0.7 },
            { translate: "0 0", rotate: "0deg" },
          ], { duration: 820, easing: "ease-in-out" });
          setTimeout(wet, 410);
          an.onfinish = () => { dipping = false; };
        });
      }
      function checkDip() {
        if (!dipBowl || !activeTask || !activeTask.dip) return;
        if (!knifeWet && !dryHit) { dryHit = true; deductCutStar("刀没蘸水，切口毛了"); }
        knifeWet = false; dipBowl.classList.add("glow");
      }
      function deductCutStar(toastMsg) {
        if (starDeducted || !cookState) return;
        starDeducted = true;
        cookState.stars = Math.max(1, cookState.stars - 1);
        updateCookHud();
        if (toastMsg && window.HONGLIBA) window.HONGLIBA.toast(toastMsg);
      }

      function updateRingTimerDom() {
        if (!timerWrap || !timerArc || !timerSecEl) return;
        if (!itemTimerRunning && phase === "waitDrag") {
          timerWrap.classList.add("hidden");
          timerWrap.classList.remove("urgent");
          return;
        }
        timerWrap.classList.remove("hidden");
        const frac = Math.max(0, Math.min(1, itemRemainSec / Math.max(0.1, itemDurationSec)));
        timerArc.setAttribute("stroke-dashoffset", (RING_C * (1 - frac)).toFixed(2));
        timerSecEl.textContent = `${Math.max(0, Math.ceil(itemRemainSec))}s`;
        const urgentEdge = Math.min(3, itemDurationSec * 0.42);
        timerWrap.classList.toggle("urgent", itemTimerRunning && itemRemainSec > 0 && itemRemainSec <= urgentEdge);
      }

      function updateBowlFill(task, doneUnits) {
        const key = "bowl-" + task.bowlIndex;
        const bowlCls = tasks.length === 1 ? "board-bowl-center" : (task.bowlIndex <= 1 ? "board-bowl-1" : "board-bowl-2");
        let el = bowlEls[key];
        if (!el && task.slicePile) {
          // 12.30 她说切好的黄瓜片在盘里要自然堆起来，不是孤零零一片
          el = document.createElement("div");
          el.className = `board-bowl-peek board-slice-pile ${bowlCls}`;
          if (task.pileBox) el.style.setProperty("width", task.pileBox + "%", "important");
          el.innerHTML = (task.pile || [[24, 30, -8], [50, 26, 14], [36, 46, 32], [62, 48, -20], [46, 62, 6]]).map(([x, y, r]) => `<img src="${task.cutImg}" alt="" style="left:${x}%;top:${y}%;z-index:${y};${task.pileW ? `width:${task.pileW}%;` : ""}transform:translate(-50%,-50%) rotate(${r}deg)">`).join("");
          (prepTrayEl || frame).appendChild(el);
          bowlEls[key] = el;
        }
        if (!el && task.bowlPile) {
          // 12.30 长条一根根摞在盘里，一根太细看不见
          el = document.createElement("div");
          el.className = `board-bowl-peek board-bowl-pile ${bowlCls}`;
          el.innerHTML = [[-22, 4, 20], [14, 18, 34], [-6, -2, 50], [27, 12, 62], [-15, 10, 74]].map(([r, dx, y]) => `<img src="${task.cutImg}" alt="" style="left:${4 + dx}%;top:${y}%;transform:translateY(-50%) rotate(${r}deg)">`).join("");
          (prepTrayEl || frame).appendChild(el);
          bowlEls[key] = el;
        }
        if (!el) {
          el = document.createElement("img");
          el.src = task.cutImg;
          el.alt = task.name;
          el.className = `board-bowl-peek ${bowlCls}`;
          (prepTrayEl || frame).appendChild(el);
          bowlEls[key] = el;
        }
        const totalTarget = Math.max(1, task.cuts * task.itemsCount);
        const ratio = Math.min(1, doneUnits / totalTarget);
        const sc = 0.56 + ratio * 0.44;
        el.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(2)})`;
      }

      function updateCounterText() {
        if (!counterEl) return;
        if (phase === "waitDrag") {
          const left = tasks.filter(t => !t.done);
          if (left.length === 1) counterEl.textContent = `把${left[0].name}拖到砧板上`;
          else if (left.length > 1) counterEl.textContent = "把净菜拖到砧板上";
          else counterEl.textContent = "";
          return;
        }
        if (!activeTask) { counterEl.textContent = ""; return; }
        if (activeTask.mode === "half") {
          const curItem = Math.min(itemIdx + 1, activeTask.itemsCount);
          counterEl.textContent = activeTask.itemsCount > 1
            ? `对半切${activeTask.name} ${curItem} / ${activeTask.itemsCount} 颗`
            : `对半切${activeTask.name}`;
        } else {
          const curCut = Math.min(cutIdx + 1, activeTask.cuts);
          counterEl.textContent = `切${activeTask.name} ${curCut} / ${activeTask.cuts} 刀`;
        }
      }

      function getCursorState(now) {
        if (!vegGeom || !activeTask) return { halfGap: 0, ratio: 0, alpha: 1, merged: true };
        const isHalf = activeTask.mode === "half";
        const closeMs = isHalf ? 460 : 510;
        const holdMs = 105;
        const pauseMs = 95;
        const total = closeMs + holdMs + pauseMs;
        const ct = ((now - cursorCycleT) % total + total) % total;

        if (ct <= closeMs) {
          const lin = ct / closeMs;
          const eased = lin * 0.84 + lin * lin * 0.16;
          const halfGap = vegGeom.maxHalfGap * (1 - eased);
          const alpha = Math.min(1, ct / 60);
          return {
            halfGap,
            ratio: halfGap / Math.max(1, vegGeom.maxHalfGap),
            alpha,
            merged: halfGap <= 1.0,
          };
        }
        if (ct <= closeMs + holdMs) {
          return { halfGap: 0, ratio: 0, alpha: 1, merged: true };
        }
        const fadeOut = Math.max(0, 1 - (ct - closeMs - holdMs) / pauseMs);
        return { halfGap: 0, ratio: 0, alpha: fadeOut, merged: true };
      }

      function spawnFallenPiece(fromX, fromY, slot, sizePx, startDelay = 0, imgOverride = null) {
        if (!bitImgObj || !vegGeom) return;
        const tx = vegGeom.cw * slot.nx;
        const ty = vegGeom.ch * slot.ny;
        fallenPieces.push({
          img: imgOverride || bitImgObj,
          sx: fromX,
          sy: fromY,
          tx,
          ty,
          size: sizePx,
          // 12.31 顺着长边切下来的条竖着掉（bitRot 补转角）
          rotStart: (Math.random() - 0.5) * 18 + ((activeTask && activeTask.bitRot) || 0),
          rotEnd: slot.rot + (Math.random() - 0.5) * 10 + ((activeTask && activeTask.bitRot) || 0),
          t0: performance.now() + startDelay,
          dur: 215,
          sweeping: false,
          sweepT0: 0,
          sweepDur: 280,
          sweepX: tx,
          sweepY: ty,
          sweepRot: slot.rot,
        });
      }

      function startSweepPiecesToTray(onSwept) {
        phase = "sweeping";
        tapCatcher.classList.add("disabled");
        itemTimerRunning = false;
        const sr = stage.getBoundingClientRect();
        const tr = prepTrayEl ? prepTrayEl.getBoundingClientRect() : null;
        const destX = tr ? ((tr.left + tr.width * (tasks.length === 1 ? 0.5 : (activeTask.bowlIndex <= 1 ? 0.34 : 0.66))) - sr.left) : sr.width * 0.72;
        const destY = tr ? ((tr.top + tr.height * 0.46) - sr.top) : -sr.height * 0.35;
        const now = performance.now();
        fallenPieces.forEach((p, idx) => {
          p.sweeping = true;
          p.sweepT0 = now + idx * 24;
          p.sweepX = p.tx;
          p.sweepY = p.ty;
          p.sweepRot = p.rotEnd;
          p.destX = destX;
          p.destY = destY;
        });
        updateBowlFill(activeTask, totalDoneUnits);
        cookState.timers.push(setTimeout(() => {
          fallenPieces = [];
          onSwept();
        }, 320));
      }

      function finishCurrentItem(wasTimeout) {
        itemTimerRunning = false;
        updateRingTimerDom();
        if (!activeTask || !cookState) return;
        const moreItems = itemIdx + 1 < activeTask.itemsCount;

        const proceedNext = () => {
          if (!cookState || !activeTask) return;
          if (moreItems) {
            itemIdx++;
            beginItemOnBoard(activeTask);
          } else {
            activeTask.done = true;
            SFX.ding();
            enterWaitDrag();
          }
        };

        if (fallenPieces.length > 0) {
          cookState.timers.push(setTimeout(() => {
            if (!cookState) return;
            startSweepPiecesToTray(proceedNext);
          }, wasTimeout ? 160 : 340));
        } else {
          updateBowlFill(activeTask, totalDoneUnits);
          cookState.timers.push(setTimeout(proceedNext, 200));
        }
      }

      function handleItemTimeout() {
        if (!cookState || !activeTask || phase === "sweeping" || phase === "done") return;
        itemTimerRunning = false;
        itemRemainSec = 0;
        updateRingTimerDom();
        phase = "sweeping";
        tapCatcher.classList.add("disabled");
        SFX.bad();
        showFeedback("Oops!", "oops");
        deductCutStar("切菜超时，扣 1 颗星");
        // 把未切完的剩余份补进备菜盘，避免卡死流程
        const remainCuts = Math.max(0, activeTask.cuts - cutIdx);
        totalDoneUnits += remainCuts;
        vegVisible = false;
        placeKnifeRest();
        finishCurrentItem(true);
      }

      function beginItemOnBoard(task) {
        if (!cookState) return;
        phase = "loading";
        tapCatcher.classList.add("disabled");
        cutIdx = 0;
        fallenPieces = [];
        chopSparks = [];
        vegVisible = false;
        itemDurationSec = task.timeLimitSec;
        itemRemainSec = task.timeLimitSec;
        itemTimerRunning = false;
        updateCounterText();

        Promise.all([loadImageObj(task.wholeImg), loadImageObj(task.bitImg), task.mode === "half" && task.halfPair ? loadImageObj(task.cutImg) : null]).then(([wIm, bIm, cIm]) => {
          if (!cookState || activeTask !== task || phase === "done") return;
          wholeImgObj = wIm;
          bitImgObj = bIm || wIm;
          halfOtherImgObj = cIm || null;
          const { cw, ch } = syncCutCanvas();
          if (wholeImgObj) {
            vegGeom = computeVegGeometry(task, wholeImgObj, cw, ch);
          }
          vegVisible = true;
          vegPopStart = performance.now();
          cursorCycleT = performance.now();
          itemRemainSec = itemDurationSec;
          itemTimerRunning = true; // 食材一上板立刻开始倒计时
          phase = "active";
          tapCatcher.classList.remove("disabled");
          SFX.pop();
          placeKnifeReady(0);
          updateCounterText();
          updateRingTimerDom();
        });
      }

      function beginTaskOnBoard(task) {
        if (!cookState) return;
        activeTask = task;
        itemIdx = 0;
        totalDoneUnits = 0;
        if (dropHint) dropHint.style.display = "none";

        basketZone.querySelectorAll(".basket-veg-item").forEach(el => {
          const ti = Number(el.dataset.taskIdx);
          if (ti === task.taskIdx) {
            el.classList.add("done");
            el.classList.remove("ready", "dragging");
          } else if (!tasks[ti].done) {
            el.classList.remove("ready");
            el.classList.add("locked");
          }
        });

        beginItemOnBoard(task);
      }

      function enterWaitDrag() {
        if (!cookState) return;
        const remaining = tasks.filter(t => !t.done);
        if (remaining.length === 0) {
          phase = "done";
          activeTask = null;
          vegVisible = false;
          itemTimerRunning = false;
          tapCatcher.classList.add("disabled");
          if (timerWrap) timerWrap.classList.add("hidden");
          // 如果整体切得偏宽居多（平均精度分过低），切菜步最多扣 1 颗星
          if (!starDeducted && scoreCount > 0 && (scoreSum / scoreCount < 1.85 || wideCount >= Math.max(3, Math.ceil(scoreCount * 0.55)))) {
            deductCutStar("有几刀切得稍微偏宽，扣 1 颗星");
          }
          if (cookState.raf) { cancelAnimationFrame(cookState.raf); cookState.raf = null; }
          cookState.timers.push(setTimeout(() => onDone(), 420));
          return;
        }

        if (!dragFromBasket) {
          beginTaskOnBoard(remaining[0]);
          return;
        }

        phase = "waitDrag";
        activeTask = null;
        vegVisible = false;
        fallenPieces = [];
        itemTimerRunning = false;
        tapCatcher.classList.add("disabled");
        if (dropHint) dropHint.style.display = "block";
        placeKnifeRest();
        updateRingTimerDom();

        basketZone.querySelectorAll(".basket-veg-item").forEach(el => {
          const ti = Number(el.dataset.taskIdx);
          const tk = tasks[ti];
          el.classList.toggle("done", tk.done);
          el.classList.toggle("ready", !tk.done);
          el.classList.remove("locked", "dragging");
        });
        updateCounterText();
      }

      function performTapChop() {
        if (!cookState || cookState.suspended || phase !== "active" || !activeTask || !vegGeom) return;
        if (dipping) return;   // 刀还在水碗那边
        checkDip();
        const now = performance.now();
        const cs = getCursorState(now);
        const curPt = getCutPoint(cutIdx);

        // 越窄得分越高：零距离/极窄=Perfect!(3分)，较窄=Good!(2分)，较宽=Oops!(1分)
        let pts = 2, label = "Good!", kind = "ok";
        if (cs.ratio <= 0.28) {
          pts = 3; label = "Perfect!"; kind = "perfect";
        } else if (cs.ratio > 0.62) {
          pts = 1; label = "Oops!"; kind = "bad"; wideCount++;
        }
        scoreSum += pts;
        scoreCount++;

        phase = "chopping";
        tapCatcher.classList.add("disabled");
        triggerKnifeChop(cutIdx);

        // 音效与轻火花反馈
        SFX.chop();
        if (kind === "perfect") tone(1220, 0.10, "sine", 0.055, 0.025);
        else if (kind === "bad") tone(210, 0.06, "triangle", 0.08, 0.01);
        showFeedback(label, kind, curPt);
        chopSparks.push({
          x: curPt.x,
          y: curPt.y,
          angle: vegGeom.axisRad + Math.PI * 0.5,
          len: vegGeom.pHalf * 1.45,
          t0: now,
          dur: 170,
          perfect: kind === "perfect",
        });

        const pieceSize = (activeTask.mode === "half"
          ? Math.max(54, Math.min(76, vegGeom.cw * 0.23))
          : Math.max(40, Math.min(58, vegGeom.cw * 0.148))) * (activeTask.pieceScale || 1);   // 12.30 寿司长条放大，不然切下来像牙签
        const thisCut = cutIdx;
        cutIdx++;
        totalDoneUnits++;

        if (activeTask.mode === "half") {
          // 对半切：一整颗瞬间分成两半倒在案板一旁
          vegVisible = false;
          itemTimerRunning = false;
          spawnFallenPiece(curPt.x - 10, curPt.y, HALF_SLOTS[0], pieceSize, 0, halfOtherImgObj);
          spawnFallenPiece(curPt.x + 12, curPt.y, HALF_SLOTS[1], pieceSize, 25);
        } else {
          // 长条逐刀切短：切下的一块弹落倒在一旁
          const slot = PILE_SLOTS[thisCut % PILE_SLOTS.length];
          spawnFallenPiece(curPt.x + vegGeom.ax * 8, curPt.y + vegGeom.ay * 8, slot, pieceSize, 0);
          if (cutIdx >= activeTask.cuts) {
            // 最后一刀落完：剩下的尾段也一起松开倒向旁边，整根彻底切完
            vegVisible = false;
            itemTimerRunning = false;
            const tailSlot = PILE_SLOTS[activeTask.cuts % PILE_SLOTS.length];
            spawnFallenPiece(curPt.x - vegGeom.ax * 12, curPt.y - vegGeom.ay * 12, tailSlot, pieceSize * 0.96, 35);
          }
        }

        // 厨刀落完利落弹回右侧待命位，并推进下一刀或收进备菜盘
        if (cutIdx >= activeTask.cuts) {
          cookState.timers.push(setTimeout(() => {
            if (!cookState) return;
            placeKnifeReady(Math.max(0, thisCut));
          }, 135));
          finishCurrentItem(false);
        } else {
          cookState.timers.push(setTimeout(() => {
            if (!cookState || !activeTask || phase !== "chopping") return;
            placeKnifeReady(cutIdx);
            cursorCycleT = performance.now();
            phase = "active";
            tapCatcher.classList.remove("disabled");
            updateCounterText();
          }, 185));
        }
      }

      // 点击屏幕任意位置（避开顶部退出/去厨房木牌），厨刀直接切下去
      tapCatcher.addEventListener("pointerdown", e => {
        if (phase !== "active") return;
        e.preventDefault();
        performTapChop();
      });

      // 绑定左上角竹编篮里的每样净菜拖拽到砧板上
      basketZone.querySelectorAll(".basket-veg-item").forEach(itemEl => {
        const ti = Number(itemEl.dataset.taskIdx);
        let dragging = false, ghost = null, sx = 0, sy = 0;

        itemEl.addEventListener("pointerdown", e => {
          if (phase !== "waitDrag" || tasks[ti].done) return;
          e.preventDefault();
          itemEl.setPointerCapture(e.pointerId);
          dragging = true;
          sx = e.clientX;
          sy = e.clientY;
          itemEl.classList.add("dragging");
          ghost = document.createElement("img");
          ghost.src = tasks[ti].cleanImg;
          ghost.className = "floating-drag";
          ghost.style.left = e.clientX + "px";
          ghost.style.top = e.clientY + "px";
          document.body.appendChild(ghost);
        });

        itemEl.addEventListener("pointermove", e => {
          if (!dragging || !ghost) return;
          ghost.style.left = e.clientX + "px";
          ghost.style.top = e.clientY + "px";
        });

        function finishBasketDrag(e) {
          if (!dragging) return;
          dragging = false;
          itemEl.classList.remove("dragging");
          if (ghost) { ghost.remove(); ghost = null; }
          if (!e || phase !== "waitDrag" || tasks[ti].done) return;

          const sr = stage.getBoundingClientRect();
          const overBoard = e.clientX >= sr.left - 32 && e.clientX <= sr.right + 32 && e.clientY >= sr.top - 32 && e.clientY <= sr.bottom + 36;
          const dy = e.clientY - sy;
          const dist = Math.hypot(e.clientX - sx, dy);
          if (overBoard || (dy >= 30 && dist >= 34)) {
            beginTaskOnBoard(tasks[ti]);
          } else {
            window.HONGLIBA && window.HONGLIBA.toast("把菜拖到下面的木砧板上哦～");
          }
        }

        itemEl.addEventListener("pointerup", finishBasketDrag);
        itemEl.addEventListener("pointercancel", () => {
          dragging = false;
          itemEl.classList.remove("dragging");
          if (ghost) { ghost.remove(); ghost = null; }
        });
      });

      let lastCutFrameT = 0;
      function renderCutFrame(now) {
        if (!cookState || phase === "done" || !document.getElementById("cut-cv")) return;
        const dtMs = lastCutFrameT ? Math.min(80, Math.max(0, now - lastCutFrameT)) : 0;
        lastCutFrameT = now;

        if (cookState.suspended) {
          cursorCycleT += dtMs;
          cookState.raf = requestAnimationFrame(renderCutFrame);
          return;
        }

        // 单颗固定倒计时
        if (itemTimerRunning && dtMs > 0) {
          itemRemainSec = Math.max(0, itemRemainSec - dtMs / 1000);
          updateRingTimerDom();
          if (itemRemainSec <= 0) {
            handleItemTimeout();
          }
        }

        const { cw, ch, dpr } = syncCutCanvas();
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, cw, ch);

        // 1) 离屏绘制剩余未切食材 + 紧贴食材表面的两条淡柠檬黄细线光标
        if (vegVisible && wholeImgObj && vegGeom) {
          const g = vegGeom;
          const popP = Math.min(1, (now - vegPopStart) / 210);
          const popSc = popP < 1 ? (0.86 + Math.sin(popP * Math.PI * 0.68) * 0.16) : 1;

          vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          vctx.clearRect(0, 0, cw, ch);
          vctx.save();
          vctx.translate(g.cx, g.cy);
          vctx.scale(popSc, popSc);

          // 若已切过至少一刀，真实裁掉切口右侧已切下的部分
          if (cutIdx > 0 && activeTask && activeTask.mode !== "half") {
            const cutS = g.cutPositions[cutIdx - 1];
            vctx.save();
            vctx.rotate(g.axisRad);
            vctx.beginPath();
            vctx.rect(-cw, -ch, cw + cutS, ch * 2);
            vctx.clip();
            vctx.rotate(-g.axisRad);
            vctx.drawImage(wholeImgObj, -g.dw * 0.5, -g.dh * 0.5, g.dw, g.dh);
            vctx.restore();

            // 在新切开的截面边缘叠一条极细暖白截面微光，切口更立体
            vctx.save();
            vctx.globalCompositeOperation = "source-atop";
            vctx.rotate(g.axisRad);
            vctx.beginPath();
            vctx.moveTo(cutS - 1.2, -(g.pHalf + 14));
            vctx.quadraticCurveTo(cutS + 2.5, 0, cutS - 1.2, g.pHalf + 14);
            vctx.strokeStyle = "rgba(255, 248, 224, 0.58)";
            vctx.lineWidth = 2.2;
            vctx.stroke();
            vctx.restore();
          } else {
            vctx.drawImage(wholeImgObj, -g.dw * 0.5, -g.dh * 0.5, g.dw, g.dh);
          }

          // 在食材像素内部（source-atop）画两条利落淡柠檬黄细线光标（线状，不是光带）
          if (phase === "active" && activeTask && cutIdx < activeTask.cuts) {
            const cs = getCursorState(now);
            const cutS = g.cutPositions[cutIdx];
            const span = g.pHalf + 18;
            const bow = 4.2;

            vctx.save();
            vctx.globalCompositeOperation = "source-atop";
            vctx.rotate(g.axisRad);
            vctx.lineCap = "round";

            const drawThinCursorLine = (xOff, width, alpha, isMerged) => {
              if (alpha <= 0.02) return;
              vctx.beginPath();
              vctx.moveTo(xOff, -span);
              vctx.quadraticCurveTo(xOff + bow, 0, xOff, span);
              // 极细暖褐底影保证在浅黄削皮土豆上同样清晰锐利，仍保持细线状不发糊
              vctx.shadowColor = "transparent";
              vctx.shadowBlur = 0;
              vctx.strokeStyle = `rgba(112, 74, 14, ${(0.54 * alpha).toFixed(3)})`;
              vctx.lineWidth = width + 1.5;
              vctx.stroke();
              // 纯淡柠檬黄细线
              vctx.strokeStyle = isMerged
                ? `rgba(255, 253, 208, ${(0.99 * alpha).toFixed(3)})`
                : `rgba(255, 246, 134, ${(0.98 * alpha).toFixed(3)})`;
              vctx.lineWidth = width;
              vctx.shadowColor = `rgba(255, 240, 102, ${(0.45 * alpha).toFixed(3)})`;
              vctx.shadowBlur = isMerged ? 3.5 : 1.5;
              vctx.stroke();
            };

            if (cs.halfGap > 0.9) {
              drawThinCursorLine(cutS - cs.halfGap, 2.3, cs.alpha, false);
              drawThinCursorLine(cutS + cs.halfGap, 2.3, cs.alpha, false);
            } else {
              drawThinCursorLine(cutS, 2.7, cs.alpha, true);
            }
            vctx.restore();
          }
          vctx.restore();

          // 将食材层带柔和木板落影绘到主画布
          ctx2d.save();
          ctx2d.shadowColor = "rgba(38, 18, 4, 0.36)";
          ctx2d.shadowBlur = 9;
          ctx2d.shadowOffsetY = 5;
          ctx2d.drawImage(vegCv, 0, 0, cw, ch);
          ctx2d.restore();
        }

        // 2) 绘制切下来倒在一旁的切块（及切完收进备菜盘的飞行过渡）
        for (const p of fallenPieces) {
          if (!p.img) continue;
          let x = p.tx, y = p.ty, rot = p.rotEnd, sc = 1, alpha = 1;
          if (p.sweeping) {
            const st = Math.max(0, Math.min(1, (now - p.sweepT0) / p.sweepDur));
            const ease = st * st * (3 - 2 * st);
            x = p.sweepX + (p.destX - p.sweepX) * ease;
            y = p.sweepY + (p.destY - p.sweepY) * ease - Math.sin(st * Math.PI) * 26;
            rot = p.sweepRot + st * 48;
            sc = 1 - st * 0.42;
            alpha = 1 - Math.max(0, (st - 0.55) / 0.45);
          } else {
            const ft = Math.max(0, Math.min(1, (now - p.t0) / p.dur));
            const ease = 1 - Math.pow(1 - ft, 3);
            x = p.sx + (p.tx - p.sx) * ease;
            y = p.sy + (p.ty - p.sy) * ease - Math.sin(ft * Math.PI) * 14;
            rot = p.rotStart + (p.rotEnd - p.rotStart) * ease;
            sc = 0.84 + 0.16 * ease;
          }
          if (alpha <= 0.02) continue;
          const aspect = p.img.naturalWidth / Math.max(1, p.img.naturalHeight);
          const w = aspect >= 1 ? p.size : p.size * aspect;
          const h = aspect >= 1 ? p.size / aspect : p.size;
          ctx2d.save();
          ctx2d.globalAlpha = alpha;
          ctx2d.translate(x, y);
          ctx2d.rotate((rot * Math.PI) / 180);
          ctx2d.scale(sc, sc);
          ctx2d.shadowColor = "rgba(38, 18, 4, 0.34)";
          ctx2d.shadowBlur = 7;
          ctx2d.shadowOffsetY = 4;
          ctx2d.drawImage(p.img, -w * 0.5, -h * 0.5, w, h);
          ctx2d.restore();
        }

        // 3) 落刀瞬间的极细淡柠檬黄切口微闪
        chopSparks = chopSparks.filter(sp => now - sp.t0 < sp.dur);
        for (const sp of chopSparks) {
          const t = (now - sp.t0) / sp.dur;
          const a = Math.max(0, 1 - t);
          ctx2d.save();
          ctx2d.translate(sp.x, sp.y);
          ctx2d.rotate(sp.angle);
          ctx2d.lineCap = "round";
          ctx2d.strokeStyle = sp.perfect
            ? `rgba(255, 250, 190, ${(a * 0.92).toFixed(3)})`
            : `rgba(255, 248, 224, ${(a * 0.65).toFixed(3)})`;
          ctx2d.lineWidth = sp.perfect ? 2.4 : 1.6;
          ctx2d.shadowColor = "rgba(255, 236, 118, 0.8)";
          ctx2d.shadowBlur = 6;
          ctx2d.beginPath();
          ctx2d.moveTo(-sp.len * 0.45, 0);
          ctx2d.lineTo(sp.len * 0.45, 0);
          ctx2d.stroke();
          ctx2d.restore();
        }

        cookState.raf = requestAnimationFrame(renderCutFrame);
      }

      enterWaitDrag();
      cookState.raf = requestAnimationFrame(renderCutFrame);
    },

    // ------------------------------------------------------------------
    // 3. 通用拖食材组件（支持花瓣小碗整堆拖放 bowls & 底部托盘挂件 tray）
    // ------------------------------------------------------------------
    dragDrop(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const area = document.getElementById("cook-play-area");
      const layout = stepCfg.layout || "bowls";

      if (layout === "bowls") {
        const sources = (stepCfg.sources || []).map((s, idx) => ({
          id: s.id || `src-${idx}`,
          name: s.name || "",
          img: s.img,
          flyImg: s.flyImg || s.img,
          total: s.count || 4,
          left: s.count || 4,
          slot: s.slot || (idx + 1),
        }));
        const ringCfg = stepCfg.targetRing || { left: 71, top: 58, width: 30, height: 44 };
        const ringStyle = `left:${ringCfg.left}%;top:${ringCfg.top}%;width:${ringCfg.width}%;height:${ringCfg.height}%;`;

        area.innerHTML = `
          <div class="cook-stage-frame" id="cook-stage-frame">
            <div class="prep-tray-wrap is-drag-tray" id="stuff-prep-tray">
              <img class="prep-tray-bg" src="img/kitchen/cook/tool-tray.webp" alt="备菜盘">
              ${sources.map(s => `
                <div class="stuff-bowl ${sources.length === 1 ? "slot-center" : `slot-${s.slot}`} bowl-${s.id}" data-bowl="${s.id}">
                  <img class="stuff-bowl-pile" id="pile-${s.id}" src="${s.img}" alt="${s.name}">
                </div>
              `).join("")}
            </div>
            <div class="stuff-turkey-wrap" id="turkey-wrap">
              <img class="turkey-img" src="${stepCfg.targetImg}" alt="">
              <div class="turkey-belly-ring" id="belly-ring" style="${ringStyle}"></div>
            </div>
          </div>
        `;
        syncCookStageFrame();
        ctx.plateTarget = {
          wrap: document.getElementById("turkey-wrap"),
          ring: document.getElementById("belly-ring"),
        };

        const srcMap = {};
        sources.forEach(s => { srcMap[s.id] = s; });
        let missDrops = 0;

        function updateBowlVisual(key) {
          const b = srcMap[key];
          const bowlEl = area.querySelector(`.stuff-bowl[data-bowl="${key}"]`);
          const pileEl = document.getElementById(`pile-${key}`);
          if (!pileEl || !bowlEl) return;
          if (b.left <= 0) {
            pileEl.style.opacity = "0";
            pileEl.style.transform = "translateY(22%) scale(0.2)";
            bowlEl.classList.add("empty");
          } else {
            const ratio = b.left / b.total;
            const sc = 0.36 + ratio * 0.64;
            const dy = Math.round((1 - ratio) * 22);
            pileEl.style.opacity = "1";
            pileEl.style.transform = `translateY(${dy}%) scale(${sc.toFixed(2)})`;
          }
        }

        function launchIntoTarget(key, fromX, fromY) {
          const b = srcMap[key];
          if (!b || b.left <= 0) return;
          b.left--;
          updateBowlVisual(key);

          const ring = document.getElementById("belly-ring");
          const r = ring.getBoundingClientRect();
          const tx = r.left + r.width / 2;
          const ty = r.top + r.height / 2;

          const fly = document.createElement("img");
          fly.src = b.flyImg;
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

          if (sources.every(s => s.left <= 0)) {
            const wrap = document.getElementById("turkey-wrap");
            const grade = missDrops === 0 ? "perfect" : (missDrops === 1 ? "good" : "oops");
            showCookFeedback(grade, {
              targetEl: wrap || ring,
              xRatio: 0.27,
              yRatio: 0.06,
              tiltDeg: -9,
              tiltJitter: 2.4,
              jitterX: 9,
              jitterY: 6,
              slotKey: "drag",
            });
            cookState.timers.push(setTimeout(() => onDone(), 920));
          }
        }

        area.querySelectorAll(".stuff-bowl").forEach(bowlEl => {
          const key = bowlEl.dataset.bowl;
          let dragging = false, ghost = null, sx = 0, sy = 0;
          bowlEl.addEventListener("pointerdown", e => {
            if (srcMap[key].left <= 0) return;
            e.preventDefault();
            bowlEl.setPointerCapture(e.pointerId);
            dragging = true; sx = e.clientX; sy = e.clientY;
            ghost = document.createElement("img");
            ghost.src = srcMap[key].flyImg;
            ghost.className = "floating-drag";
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
            if (!e || srcMap[key].left <= 0) return;
            const wrap = document.getElementById("turkey-wrap");
            const wr = wrap ? wrap.getBoundingClientRect() : null;
            const dy = e.clientY - sy;
            const dist = Math.hypot(e.clientX - sx, dy);
            const overTarget = wr && e.clientX >= wr.left - 25 && e.clientX <= wr.right + 25 && e.clientY >= wr.top - 25 && e.clientY <= wr.bottom + 25;
            if (overTarget || (dy >= 28 && dist >= 32)) {
              launchIntoTarget(key, e.clientX, e.clientY);
            } else {
              if (dist >= 12) missDrops++;
              window.HONGLIBA && window.HONGLIBA.toast(stepCfg.hintToast || "往目标里拖哦～");
            }
          }
          bowlEl.addEventListener("pointerup", finishDrag);
          bowlEl.addEventListener("pointercancel", () => { dragging = false; if (ghost) { ghost.remove(); ghost = null; } });
        });
        return;
      }

      // 托盘单份挂放/摆盘模式（如花环沙拉挂 3 只虾铃铛）
      let zone = ctx.circle && ctx.circle.zone && ctx.circle.zone.isConnected ? ctx.circle.zone : document.getElementById("wreath-zone");
      if (!zone) {
        area.innerHTML = `<div class="wreath-plate-zone" id="wreath-zone"><img class="base-plate" src="${stepCfg.plateImg || "img/kitchen/cook/tool-plate.webp"}" alt=""></div>`;
        zone = document.getElementById("wreath-zone");
        const zr = zone.getBoundingClientRect();
        ctx.circle = { zone, cx: zr.width * 0.5, cy: zr.height * 0.5, meanR: zr.width * 0.3, w: zr.width, h: zr.height };
      }
      const { cx, cy, meanR, w, h } = ctx.circle;

      const flatItems = [];
      (stepCfg.sources || []).forEach(s => {
        const cnt = s.count || 1;
        for (let i = 0; i < cnt; i++) {
          flatItems.push({ id: s.id, name: s.name, img: s.img, pieceWidthPct: s.pieceWidthPct || 19 });
        }
      });
      const angles = stepCfg.hangAngles || flatItems.map((_, i) => (i / flatItems.length) * Math.PI * 2 - Math.PI / 2);

      const oldHint = area.querySelector(".plate-float-hint");
      if (oldHint) oldHint.remove();
      const tray = document.createElement("div");
      tray.id = "cook-tray";
      tray.innerHTML = flatItems.map((it, i) => `
        <div class="drag-item" data-drag-idx="${i}" data-img="${it.img}">
          <img src="${it.img}" alt="${it.name}">
        </div>
      `).join("");
      area.appendChild(tray);

      let placed = 0;
      let trayMisses = 0;
      function placeTrayItem(el, itemCfg) {
        if (el.classList.contains("used")) return;
        el.classList.add("used");
        const ang = angles[placed % angles.length];
        placed++;
        SFX.pop();
        const imgEl = document.createElement("img");
        imgEl.src = itemCfg.img;
        imgEl.className = "wreath-piece";
        imgEl.style.left = ((cx + Math.cos(ang) * meanR) / w * 100) + "%";
        imgEl.style.top = ((cy + Math.sin(ang) * meanR) / h * 100) + "%";
        imgEl.style.width = itemCfg.pieceWidthPct + "%";
        zone.appendChild(imgEl);

        if (placed >= flatItems.length) {
          tray.remove();
          SFX.ding();
          const grade = trayMisses === 0 ? "perfect" : (trayMisses === 1 ? "good" : "oops");
          showCookFeedback(grade, {
            targetEl: zone,
            xRatio: 0.74,
            yRatio: 0.05,
            tiltDeg: 9,
            tiltJitter: 2.4,
            jitterX: 9,
            jitterY: 6,
            slotKey: "drag",
          });
          cookState.timers.push(setTimeout(() => onDone(), 900));
        }
      }

      tray.querySelectorAll(".drag-item").forEach((el, idx) => {
        const itemCfg = flatItems[idx];
        let dragging = false, moved = false, ghost = null, sx = 0, sy = 0;
        el.addEventListener("pointerdown", e => {
          if (el.classList.contains("used")) return;
          e.preventDefault();
          el.setPointerCapture(e.pointerId);
          dragging = true; moved = false; sx = e.clientX; sy = e.clientY;
          ghost = document.createElement("img");
          ghost.src = itemCfg.img;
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
          if (hit || !moved) placeTrayItem(el, itemCfg);
          else trayMisses++;
        });
      });
    },

    // ------------------------------------------------------------------
    // 4. 通用特殊食材点撒组件（星星连点 3 下、雪花轻点 1 下撒初雪霜等）
    // ------------------------------------------------------------------
    tapSpecial(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const area = document.getElementById("cook-play-area");
      if (!stepCfg.keepStage) {
        area.innerHTML = "";
      }
      const tapsNeeded = stepCfg.taps || 1;
      const dropPerTap = stepCfg.dropPerTap || 2;
      let taps = 0;

      const orb = document.createElement("div");
      orb.className = "special-tap-orb";
      orb.id = stepCfg.orbId || "special-orb";
      orb.innerHTML = `<img src="${stepCfg.orbImg}" alt="${stepCfg.orbAlt || ""}">`;
      area.appendChild(orb);

      orb.onclick = () => {
        if (!cookState || taps >= tapsNeeded) return;
        taps++;
        const or = orb.getBoundingClientRect();
        const fx = or.left + or.width / 2;
        const fy = or.top + or.height / 2;

        // 确定落点目标（火鸡肚子 / 盘子中央）
        const targetEl = document.getElementById("belly-ring") || (ctx.circle && ctx.circle.zone) || area;
        const tr = targetEl.getBoundingClientRect();
        const tx = tr.left + tr.width / 2;
        const ty = tr.top + tr.height / 2;

        if (tapsNeeded === 1) SFX.win();
        else SFX.ding();

        for (let k = 0; k < dropPerTap; k++) {
          setTimeout(() => {
            spawnSparkleDrop(
              stepCfg.orbImg,
              fx + (Math.random() - 0.5) * 44,
              fy + (Math.random() - 0.5) * 16,
              tx,
              ty
            );
          }, k * 65);
        }

        if (taps >= tapsNeeded) {
          orb.style.pointerEvents = "none";
          orb.style.opacity = "0";
          setTimeout(() => orb.remove(), 220);
          if (stepCfg.toastDone) {
            window.HONGLIBA && window.HONGLIBA.toast(stepCfg.toastDone);
          }
          if (stepCfg.transformToImg && ctx.circle && ctx.circle.zone && ctx.circle.zone.isConnected) {
            spawnSteamBurst(tx, ty, 10);
            ctx.circle.zone.innerHTML = `<img class="base-plate" src="${stepCfg.transformToImg}" alt="" style="animation:piece-pop .45s ease;">`;
          }
          cookState.timers.push(setTimeout(() => onDone(), stepCfg.finishDelayMs || 650));
        }
      };
    },

    // ------------------------------------------------------------------
    // 5. 通用刷酱/涂抹组件
    // ------------------------------------------------------------------
    brush(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const durationSec = stepCfg.durationSec || 8.0;
      const perfectPct = stepCfg.perfectPct || 90;
      const okPct = stepCfg.okPct || 60;
      const finishPct = stepCfg.finishPct || 96;
      const brushColor = stepCfg.color || "rgba(218, 128, 28, 0.34)";

      const RING_R = 26;
      const RING_C = +(2 * Math.PI * RING_R).toFixed(2);
      const area = document.getElementById("cook-play-area");
      area.innerHTML = `
        <div class="turkey-board-wrap" id="sauce-wrap">
          <img class="turkey-img" src="${stepCfg.targetImg}" alt="">
          <canvas class="sauce-canvas" id="sauce-cv"></canvas>
        </div>
        <div class="brush-ring-timer" id="brush-ring-timer">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168, 122, 66, 0.22)" stroke-width="4.5"/>
            <circle id="brush-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/>
          </svg>
          <span class="brush-ring-sec" id="sauce-sec">${Math.ceil(durationSec)}s</span>
        </div>
      `;

      const wrap = document.getElementById("sauce-wrap");
      const cv = document.getElementById("sauce-cv");
      const bctx = cv.getContext("2d");
      const rect = wrap.getBoundingClientRect();
      cv.width = Math.max(200, Math.round(rect.width));
      cv.height = Math.max(150, Math.round(rect.height));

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
      let timeLeft = durationSec, lastT = 0;

      function finishSauce(pctVal) {
        if (finished) return;
        finished = true;
        if (cookState.raf) cancelAnimationFrame(cookState.raf);
        let msg = "刷得油亮亮的，满分！";
        if (pctVal < okPct) {
          cookState.stars = Math.max(1, cookState.stars - 1);
          msg = stepCfg.dryMsg || "有一块干巴巴的，扣 1 颗星";
        } else if (pctVal < perfectPct) {
          cookState.stars = Math.max(1, cookState.stars - 1);
          msg = `覆盖了 ${pctVal}%，差一点就满星啦`;
        }
        updateCookHud();
        window.HONGLIBA && window.HONGLIBA.toast(msg);
        SFX.ding();
        cookState.timers.push(setTimeout(() => onDone(), 900));
      }

      function tick() {
        if (finished || !cookState) return;
        const now = performance.now();
        if (cookState.suspended) {
          lastT = now;
          cookState.raf = requestAnimationFrame(tick);
          return;
        }
        timeLeft = Math.max(0, timeLeft - (now - lastT) / 1000);
        lastT = now;
        const secEl = document.getElementById("sauce-sec");
        if (secEl) secEl.textContent = Math.ceil(timeLeft) + "s";
        const arcEl = document.getElementById("brush-ring-arc");
        if (arcEl) arcEl.setAttribute("stroke-dashoffset", ((1 - timeLeft / durationSec) * RING_C).toFixed(2));
        if (timeLeft <= 0) {
          finishSauce(Math.min(100, Math.round(hitSet.size / totalCells.length * 100)));
          return;
        }
        cookState.raf = requestAnimationFrame(tick);
      }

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
        const g = bctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
        g.addColorStop(0, brushColor);
        g.addColorStop(1, "rgba(218, 128, 28, 0)");
        bctx.fillStyle = g;
        bctx.beginPath();
        bctx.arc(x, y, rad, 0, Math.PI * 2);
        bctx.fill();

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
        if (pctVal >= finishPct) finishSauce(pctVal);
      }

      cv.addEventListener("pointerdown", e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); painting = true; paintAt(e.clientX, e.clientY); });
      cv.addEventListener("pointermove", e => { if (painting) paintAt(e.clientX, e.clientY); });
      cv.addEventListener("pointerup", () => { painting = false; });
    },

    // ------------------------------------------------------------------
    // 5b. 通用调味组件（去厨房调料柜挑调料 → 摆在右上方空木桌上 → 倾倒流线 / 倒扣撒粉短丝 / 刷酱抹黄油）
    // ------------------------------------------------------------------
    season(stepCfg, ctx, onDone) {
      clearCookTimers();
      cleanupFloatingSeasonDom();
      setScene(stepCfg.scene || "plate");

      const requiredList = Array.isArray(stepCfg.requiredSpices) ? stepCfg.requiredSpices : [];
      const requiredSet = new Set(requiredList);
      const durationSec = stepCfg.durationSec || Math.max(6, requiredList.length * 3);
      const isWreath = stepCfg.targetType === "wreath";
      const area = document.getElementById("cook-play-area");

      // 清理前一步遗留的托盘、肚子光圈、漂浮提示或星光球，原地无缝保留火鸡或花环盘
      ["stuff-prep-tray", "belly-ring", "cook-tray", "plate-hint", "star-orb", "snow-orb", "special-orb", "season-desk-tray", "brush-ring-timer", "plate-basket-zone", "plate-ring-timer"].forEach(id => {
        const old = document.getElementById(id);
        if (old) old.remove();
      });

      let frame = document.getElementById("cook-stage-frame");
      if (!frame) {
        area.innerHTML = `<div class="cook-stage-frame" id="cook-stage-frame"></div>`;
        frame = document.getElementById("cook-stage-frame");
      }

      let targetWrap = null;
      if (isWreath) {
        let zone = (ctx.circle && ctx.circle.zone && ctx.circle.zone.isConnected)
          ? ctx.circle.zone
          : document.getElementById("wreath-zone");
        if (!zone) {
          const z = document.createElement("div");
          z.className = "wreath-plate-zone";
          z.id = "wreath-zone";
          z.innerHTML = `<img class="base-plate" src="${stepCfg.plateImg || "img/kitchen/cook/tool-plate.webp?v=2"}" alt="">`;
          frame.appendChild(z);
          zone = z;
          syncCookStageFrame();
          const zr = zone.getBoundingClientRect();
          const w0 = Math.max(200, Math.round(zr.width));
          const h0 = Math.max(200, Math.round(zr.height));
          ctx.circle = { zone, cx: w0 * 0.5, cy: h0 * 0.5, meanR: w0 * 0.3, w: w0, h: h0 };
        }
        targetWrap = zone;
      } else {
        let tw = document.getElementById("turkey-wrap");
        if (!tw) {
          tw = document.createElement("div");
          tw.className = "stuff-turkey-wrap";
          tw.id = "turkey-wrap";
          tw.innerHTML = `<img class="turkey-img" src="${stepCfg.targetImg || "img/kitchen/cook/dish-turkey-raw.webp?v=1217"}" alt="">`;
          frame.appendChild(tw);
        }
        targetWrap = tw;
      }
      syncCookStageFrame();

      // 清理可能存在的旧调味画布，挂载多层真实调味画布（盘底汇汁层 + 薄釉层 + 滤色油光层 + 雪花微粒层）与触控层
      targetWrap.querySelectorAll(".season-pool-cv, .season-glaze-cv, .season-sheen-cv, .season-particle-cv, .season-hit-cv").forEach(el => el.remove());
      const poolCv = document.createElement("canvas");
      poolCv.className = isWreath ? "season-pool-cv" : "season-pool-cv on-pan";
      const glazeCv = document.createElement("canvas");
      glazeCv.className = "season-glaze-cv";
      const sheenCv = document.createElement("canvas");
      sheenCv.className = "season-sheen-cv";
      const partCv = document.createElement("canvas");
      partCv.className = "season-particle-cv";
      const hitCv = document.createElement("canvas");
      hitCv.className = "season-hit-cv";
      if (isWreath) {
        const basePlate = targetWrap.querySelector("img.base-plate");
        if (basePlate && basePlate.nextSibling) targetWrap.insertBefore(poolCv, basePlate.nextSibling);
        else targetWrap.appendChild(poolCv);
      } else {
        targetWrap.appendChild(poolCv);
      }
      targetWrap.appendChild(glazeCv);
      targetWrap.appendChild(sheenCv);
      targetWrap.appendChild(partCv);
      targetWrap.appendChild(hitCv);

      // 桌台调料架（全菜谱通用：统一居中摆在菜品正前方一排，位置/间距/瓶身尺寸一致）
      const deskTray = document.createElement("div");
      deskTray.className = "season-desk-tray";
      deskTray.id = "season-desk-tray";
      frame.appendChild(deskTray);

      // 右下角米黄圆盘倒计时（拿完调料回来、手指第一下碰到食材开刷/开撒时才走秒；绝不加“好了”按钮）
      const RING_R = 26;
      const RING_C = +(2 * Math.PI * RING_R).toFixed(2);
      const timerWrap = document.createElement("div");
      timerWrap.className = "brush-ring-timer";
      timerWrap.id = "brush-ring-timer";
      timerWrap.innerHTML = `
        <svg viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168, 122, 66, 0.22)" stroke-width="4.5"/>
          <circle id="brush-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/>
        </svg>
        <span class="brush-ring-sec" id="sauce-sec">${Math.ceil(durationSec)}s</span>
      `;
      area.appendChild(timerWrap);

      // 全屏空中动态特效画布（倾倒弯曲流线 + 细白高光丝 + 飞溅微珠 + 雪花微粒 + 落点星闪）
      const fxCv = document.createElement("canvas");
      fxCv.className = "season-fx-canvas";
      document.body.appendChild(fxCv);
      const fxCtx = fxCv.getContext("2d");

      // 浮动工具/倾斜调料瓶 DOM
      const floatItem = document.createElement("img");
      floatItem.className = "season-float-item";
      floatItem.style.display = "none";
      document.body.appendChild(floatItem);

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      let wrapW = 260, wrapH = 220;
      const poolCtx = poolCv.getContext("2d");
      const poolBaseCv = document.createElement("canvas");
      const poolBaseCtx = poolBaseCv.getContext("2d");
      const gctx = glazeCv.getContext("2d");
      const sctxSheen = sheenCv.getContext("2d");
      const pctx = partCv.getContext("2d");

      // 离屏食材精准像素掩膜画布 + 盘底/烤盘内圈掩膜画布（绝不溢出瓷盘沿或烤盘外）
      const maskCv = document.createElement("canvas");
      const mctx = maskCv.getContext("2d");
      const wellMaskCv = document.createElement("canvas");
      const wmctx = wellMaskCv.getContext("2d");
      let maskLookup = null;
      let maskReadyForImg = false;

      function buildFoodPixelMask() {
        const sw = Math.max(1, Math.round(wrapW));
        const sh = Math.max(1, Math.round(wrapH));
        const sampleCv = document.createElement("canvas");
        sampleCv.width = sw;
        sampleCv.height = sh;
        const sctx = sampleCv.getContext("2d", { willReadFrequently: true });
        const rawMask = new Uint8Array(sw * sh);
        let builtPixels = 0;

        try {
          if (isWreath) {
            // 将盘中每一朵西兰花、小番茄、虾仁按真实坐标与旋转角绘入采样画布
            const pieces = Array.from(targetWrap.querySelectorAll(".wreath-piece"));
            const tr = targetWrap.getBoundingClientRect();
            pieces.forEach(img => {
              if (!img.complete || !img.naturalWidth) return;
              const pr = img.getBoundingClientRect();
              if (pr.width < 2 || pr.height < 2) return;
              const cx = ((pr.left + pr.width * 0.5) - tr.left) * (sw / Math.max(1, tr.width));
              const cy = ((pr.top + pr.height * 0.5) - tr.top) * (sh / Math.max(1, tr.height));
              const pw = pr.width * (sw / Math.max(1, tr.width));
              const ph = pr.height * (sh / Math.max(1, tr.height));
              // 近似取其真实绘制宽高（去掉 rotate 包围盒膨胀）
              const pctW = parseFloat(img.style.width);
              const drawW = Number.isFinite(pctW) ? (sw * pctW / 100) : pw;
              const drawH = drawW * (img.naturalHeight / img.naturalWidth);
              const rotMatch = (img.style.transform || "").match(/rotate\(([-\d.]+)deg\)/);
              const deg = rotMatch ? parseFloat(rotMatch[1]) : 0;
              sctx.save();
              sctx.translate(cx, cy);
              if (deg) sctx.rotate((deg * Math.PI) / 180);
              sctx.drawImage(img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
              sctx.restore();
            });
            const data = sctx.getImageData(0, 0, sw, sh).data;
            for (let i = 0; i < sw * sh; i++) {
              if (data[i * 4 + 3] > 55) {
                rawMask[i] = 255;
                builtPixels++;
              }
            }
            maskReadyForImg = builtPixels > 80;
          } else {
            const img = targetWrap.querySelector("img.turkey-img");
            if (img && img.complete && img.naturalWidth > 0) {
              sctx.drawImage(img, 0, 0, sw, sh);
              const data = sctx.getImageData(0, 0, sw, sh).data;
              for (let y = 0; y < sh; y++) {
                const ny = y / sh;
                if (ny > 0.805) continue; // 排除烤盘底部雕花外沿
                for (let x = 0; x < sw; x++) {
                  const nx = x / sw;
                  if (nx < 0.145 || nx > 0.855) continue; // 排除左右金把手与盘边
                  const idx = (y * sw + x) * 4;
                  const a = data[idx + 3];
                  if (a < 120) continue;
                  const r = data[idx], g = data[idx + 1], b = data[idx + 2];
                  const rg = r - g;
                  const gb = g - b;
                  const rb = r - b;
                  // 排除绿迷迭香、深红莓果、亮黄小星星土豆、橙红胡萝卜
                  if (g >= r - 12) continue;
                  if (g < 85 && b < 85 && rg > 60) continue;
                  if (gb > 54 && rg < 42) continue;
                  if (rg > 58 && gb > 50 && b < 80) continue;
                  // 只在贴近烤盘边缘时排除米白烤盘壁，绝不误伤火鸡胸脯内部的高光皮肤点
                  const nearRim = (ny < 0.23 || ny > 0.72 || nx < 0.22 || nx > 0.79);
                  if (nearRim && r > 218 && g > 195 && b > 165 && rg < 28) continue;
                  if (ny > 0.16 && (nx < 0.23 || nx > 0.79) && r > 170 && g > 142 && b > 105 && rg < 30) continue;
                  // 生火鸡皮肉（含胸脯高光亮斑 + 鸡腿/鸡胸褶皱阴影）
                  const isMeat = (rg >= 20 && rb >= 26)
                    || (rg >= 12 && rb >= 32 && ny < 0.70 && nx > 0.20 && nx < 0.80)
                    || (r > 220 && g > 195 && b > 165 && !nearRim && ny > 0.22 && ny < 0.68 && nx > 0.22 && nx < 0.74);
                  if (isMeat) {
                    rawMask[y * sw + x] = 255;
                    builtPixels++;
                  }
                }
              }
              maskReadyForImg = builtPixels > 300;
            }
          }
        } catch (_) {
          builtPixels = 0;
        }

        // 若像素级掩膜构建成功：火鸡用外部泛洪填平所有内部小孔洞（杜绝刷酱露白点），花环保持精确单朵轮廓
        if (builtPixels > 80) {
          const closed = new Uint8Array(rawMask);
          if (!isWreath) {
            // 1) 先做一次 3×3 闭运算连平细小鸡皮高光缝隙
            for (let y = 1; y < sh - 1; y++) {
              const row = y * sw;
              for (let x = 1; x < sw - 1; x++) {
                const i = row + x;
                if (rawMask[i]) continue;
                let nb = 0;
                if (rawMask[i - 1]) nb++;
                if (rawMask[i + 1]) nb++;
                if (rawMask[i - sw]) nb++;
                if (rawMask[i + sw]) nb++;
                if (rawMask[i - sw - 1]) nb++;
                if (rawMask[i - sw + 1]) nb++;
                if (rawMask[i + sw - 1]) nb++;
                if (rawMask[i + sw + 1]) nb++;
                if (nb >= 4) closed[i] = 255;
              }
            }
            // 2) 从画布四边 BFS 泛洪标记真正外部区域，内部封闭孔洞一律填满，彻底告别鸡皮白洞
            const ext = new Uint8Array(sw * sh);
            const q = new Int32Array(sw * sh);
            let qh = 0, qt = 0;
            for (let x = 0; x < sw; x++) {
              if (!closed[x]) { ext[x] = 1; q[qt++] = x; }
              const bi = (sh - 1) * sw + x;
              if (!closed[bi]) { ext[bi] = 1; q[qt++] = bi; }
            }
            for (let y = 1; y < sh - 1; y++) {
              const li = y * sw;
              if (!closed[li]) { ext[li] = 1; q[qt++] = li; }
              const ri = li + sw - 1;
              if (!closed[ri]) { ext[ri] = 1; q[qt++] = ri; }
            }
            while (qh < qt) {
              const cur = q[qh++];
              const cx = cur % sw, cy = (cur - cx) / sw;
              if (cx > 0) { const n = cur - 1; if (!ext[n] && !closed[n]) { ext[n] = 1; q[qt++] = n; } }
              if (cx + 1 < sw) { const n = cur + 1; if (!ext[n] && !closed[n]) { ext[n] = 1; q[qt++] = n; } }
              if (cy > 0) { const n = cur - sw; if (!ext[n] && !closed[n]) { ext[n] = 1; q[qt++] = n; } }
              if (cy + 1 < sh) { const n = cur + sw; if (!ext[n] && !closed[n]) { ext[n] = 1; q[qt++] = n; } }
            }
            for (let i = 0; i < sw * sh; i++) {
              if (!ext[i]) closed[i] = 255;
            }
          }
          maskLookup = closed;

          const outImg = sctx.createImageData(sw, sh);
          const od = outImg.data;
          for (let i = 0; i < sw * sh; i++) {
            const v = closed[i];
            if (v) {
              od[i * 4] = 255;
              od[i * 4 + 1] = 255;
              od[i * 4 + 2] = 255;
              od[i * 4 + 3] = v;
            }
          }
          sctx.clearRect(0, 0, sw, sh);
          sctx.putImageData(outImg, 0, 0);

          mctx.clearRect(0, 0, wrapW, wrapH);
          mctx.save();
          mctx.filter = "blur(1.8px)";
          mctx.drawImage(sampleCv, 0, 0, wrapW, wrapH);
          mctx.restore();
          return;
        }

        // 兜底：若图片尚未解码完成，先用柔和保守几何轮廓，待 onload 后自动刷新成精准像素掩膜
        maskLookup = null;
        mctx.clearRect(0, 0, wrapW, wrapH);
        mctx.save();
        mctx.filter = "blur(4px)";
        mctx.fillStyle = "#fff";
        if (isWreath) {
          const ci = ctx.circle || { cx: wrapW * 0.5, cy: wrapH * 0.5, meanR: wrapW * 0.3, w: wrapW, h: wrapH };
          const cxLocal = (ci.cx / (ci.w || wrapW)) * wrapW;
          const cyLocal = (ci.cy / (ci.h || wrapH)) * wrapH;
          const rLocal = (ci.meanR / (ci.w || wrapW)) * wrapW;
          mctx.beginPath();
          mctx.arc(cxLocal, cyLocal, Math.min(wrapW * 0.45, rLocal * 1.36), 0, Math.PI * 2);
          mctx.arc(cxLocal, cyLocal, Math.max(14, rLocal * 0.52), 0, Math.PI * 2, true);
          mctx.fill();
        } else {
          mctx.beginPath();
          mctx.ellipse(wrapW * 0.49, wrapH * 0.45, wrapW * 0.27, wrapH * 0.28, 0, 0, Math.PI * 2);
          mctx.fill();
        }
        mctx.restore();
      }

      function buildWellMask() {
        wmctx.clearRect(0, 0, wrapW, wrapH);
        wmctx.save();
        wmctx.filter = "blur(2.4px)";
        wmctx.fillStyle = "#fff";
        if (isWreath) {
          // 精确贴合白瓷盘内凹盘心（rx=32.0%, ry=29.0%），绝不渗出雕花盘沿或木桌
          wmctx.beginPath();
          wmctx.ellipse(wrapW * 0.5, wrapH * 0.5, wrapW * 0.32, wrapH * 0.29, 0, 0, Math.PI * 2);
          wmctx.fill();
        } else {
          // 烤火鸡烤盘内底：先填烤盘内腔再扣掉火鸡机身轮廓，让汤汁留在烤盘底缝隙里
          wmctx.beginPath();
          wmctx.ellipse(wrapW * 0.50, wrapH * 0.49, wrapW * 0.30, wrapH * 0.23, 0, 0, Math.PI * 2);
          wmctx.fill();
          wmctx.filter = "none";
          wmctx.setTransform(1, 0, 0, 1, 0, 0);
          wmctx.globalCompositeOperation = "destination-out";
          wmctx.drawImage(maskCv, 0, 0);
        }
        wmctx.restore();
      }

      function rebuildTargetCanvases(forceMask = false) {
        const r = targetWrap.getBoundingClientRect();
        const nw = Math.max(180, Math.round(r.width));
        const nh = Math.max(140, Math.round(r.height));
        const sameSize = glazeCv.width > 0 && Math.abs(nw - wrapW) < 4 && Math.abs(nh - wrapH) < 4;
        if (sameSize && !forceMask) return;
        if (sameSize && forceMask) {
          buildFoodPixelMask();
          buildWellMask();
          clipGlazeToMask();
          clipSheenToMask();
          clipPoolToWell(poolBaseCtx);
          clipPoolToWell(poolCtx);
          return;
        }
        // 保留已有调味痕迹（如旋转或暂离恢复尺寸微调时）
        let snapPool = null, snapG = null, snapS = null, snapP = null;
        if (glazeCv.width > 0 && glazeCv.height > 0) {
          snapPool = document.createElement("canvas");
          snapPool.width = poolBaseCv.width; snapPool.height = poolBaseCv.height;
          if (poolBaseCv.width > 0) snapPool.getContext("2d").drawImage(poolBaseCv, 0, 0);
          snapG = document.createElement("canvas");
          snapG.width = glazeCv.width; snapG.height = glazeCv.height;
          snapG.getContext("2d").drawImage(glazeCv, 0, 0);
          snapS = document.createElement("canvas");
          snapS.width = sheenCv.width; snapS.height = sheenCv.height;
          if (sheenCv.width > 0) snapS.getContext("2d").drawImage(sheenCv, 0, 0);
          snapP = document.createElement("canvas");
          snapP.width = partCv.width; snapP.height = partCv.height;
          snapP.getContext("2d").drawImage(partCv, 0, 0);
        }
        wrapW = nw; wrapH = nh;
        [poolCv, poolBaseCv, glazeCv, sheenCv, partCv, maskCv, wellMaskCv].forEach(c => {
          c.width = Math.round(wrapW * dpr);
          c.height = Math.round(wrapH * dpr);
        });
        hitCv.width = wrapW;
        hitCv.height = wrapH;
        poolCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        poolBaseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sctxSheen.setTransform(dpr, 0, 0, dpr, 0, 0);
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        wmctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        buildFoodPixelMask();
        buildWellMask();

        if (snapPool && snapPool.width > 0) {
          poolBaseCtx.drawImage(snapPool, 0, 0, wrapW, wrapH);
          clipPoolToWell(poolBaseCtx);
          poolCtx.clearRect(0, 0, wrapW, wrapH);
          poolCtx.drawImage(poolBaseCv, 0, 0, wrapW, wrapH);
        }
        if (snapG) {
          gctx.drawImage(snapG, 0, 0, wrapW, wrapH);
          clipGlazeToMask();
        }
        if (snapS && snapS.width > 0) {
          sctxSheen.drawImage(snapS, 0, 0, wrapW, wrapH);
          clipSheenToMask();
        }
        if (snapP) pctx.drawImage(snapP, 0, 0, wrapW, wrapH);
      }

      function resizeFxCanvas() {
        const vw = window.innerWidth, vh = window.innerHeight;
        if (fxCv.width !== Math.round(vw * dpr) || fxCv.height !== Math.round(vh * dpr)) {
          fxCv.width = Math.round(vw * dpr);
          fxCv.height = Math.round(vh * dpr);
          fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
      }

      rebuildTargetCanvases();
      resizeFxCanvas();
      // 若火鸡/花环食材图片首帧尚未完成解码，加载完立刻重建像素级精准掩膜
      const watchImgs = isWreath
        ? Array.from(targetWrap.querySelectorAll(".wreath-piece"))
        : [targetWrap.querySelector("img.turkey-img")].filter(Boolean);
      watchImgs.forEach(im => {
        if (!im.complete || !im.naturalWidth) {
          im.addEventListener("load", () => { if (cookState && !finished) rebuildTargetCanvases(true); }, { once: true });
        }
      });

      function isInsidePlateWell(localX, localY) {
        if (localX < 0 || localY < 0 || localX >= wrapW || localY >= wrapH) return false;
        if (isWreath) {
          const nx = (localX / wrapW - 0.5) / 0.315;
          const ny = (localY / wrapH - 0.5) / 0.285;
          return (nx * nx + ny * ny <= 1.0);
        }
        const nx = (localX / wrapW - 0.50) / 0.30;
        const ny = (localY / wrapH - 0.49) / 0.23;
        return (nx * nx + ny * ny <= 1.0);
      }

      function isInsideFood(localX, localY, strict = false) {
        if (localX < 0 || localY < 0 || localX >= wrapW || localY >= wrapH) return false;
        if (maskLookup) {
          const sw = Math.max(1, Math.round(wrapW));
          const sh = Math.max(1, Math.round(wrapH));
          const ix = Math.max(0, Math.min(sw - 1, Math.round(localX)));
          const iy = Math.max(0, Math.min(sh - 1, Math.round(localY)));
          if (maskLookup[iy * sw + ix] > 0) return true;
          if (strict) return false;
          // 给刷酱/撒粉手指留 5px 柔和边缘触控容差（画出的薄釉仍严格裁切在真实轮廓内）
          const r = 5;
          for (let dy = -r; dy <= r; dy += r) {
            const ny = iy + dy;
            if (ny < 0 || ny >= sh) continue;
            for (let dx = -r; dx <= r; dx += r) {
              const nx = ix + dx;
              if (nx >= 0 && nx < sw && maskLookup[ny * sw + nx] > 0) return true;
            }
          }
          return false;
        }
        if (isWreath) {
          const ci = ctx.circle || { cx: wrapW * 0.5, cy: wrapH * 0.5, meanR: wrapW * 0.3, w: wrapW, h: wrapH };
          const cxLocal = (ci.cx / (ci.w || wrapW)) * wrapW;
          const cyLocal = (ci.cy / (ci.h || wrapH)) * wrapH;
          const rLocal = (ci.meanR / (ci.w || wrapW)) * wrapW;
          const d = Math.hypot(localX - cxLocal, localY - cyLocal);
          return d >= rLocal * 0.48 && d <= Math.min(wrapW * 0.48, rLocal * 1.42);
        }
        const nx = (localX / wrapW - 0.50) / 0.30;
        const ny = (localY / wrapH - 0.44) / 0.30;
        return (nx * nx + ny * ny <= 1.0);
      }

      function clipGlazeToMask() {
        gctx.save();
        gctx.setTransform(1, 0, 0, 1, 0, 0);
        gctx.globalCompositeOperation = "destination-in";
        gctx.drawImage(maskCv, 0, 0);
        gctx.restore();
      }

      function clipSheenToMask() {
        sctxSheen.save();
        sctxSheen.setTransform(1, 0, 0, 1, 0, 0);
        sctxSheen.globalCompositeOperation = "destination-in";
        sctxSheen.drawImage(maskCv, 0, 0);
        sctxSheen.restore();
      }

      function clipPoolToWell(ctx2d) {
        ctx2d.save();
        ctx2d.setTransform(1, 0, 0, 1, 0, 0);
        ctx2d.globalCompositeOperation = "destination-in";
        ctx2d.drawImage(wellMaskCv, 0, 0);
        ctx2d.restore();
      }

      // 调味状态与评分计数（拿错摆上桌不扣星；真正倒/撒/刷了非正选调料才扣星，整步封顶只扣 1 颗星）
      const progressBySpice = new Map(); // spiceName -> 0..1
      const penalizedWrongSet = new Set();
      let stepStarDeducted = false;
      let activeSpice = null;
      let pointerActive = false;
      let dragOriginDeskEl = null;
      let pointerX = 0, pointerY = 0;
      let prevPointerX = 0, prevPointerY = 0;
      let smoothVx = 0;
      let tiltDeg = 0;
      let lastSplashAt = 0;
      let lastPoolAt = 0;
      let lastSprinkleAt = 0;
      let lastSoundAt = 0;
      let timerStarted = false;
      let finished = false;
      let pendingSettleTimer = null;
      let timeLeft = durationSec;
      let lastFrameT = performance.now();

      const airSplashes = [];  // 倾倒液体落点跳起的 2~3 颗半透明飞溅珠
      const airParticles = []; // 空中轻盈飘落的雪花芝士／海盐晶／现磨胡椒簇
      const airGlints = [];    // 芝士雪与海盐晶落到食材瞬间闪过的微星光
      const activePools = [];  // 盘底正在自然摊开的液体汁泊与油珠

      // 未拿调料时仅保留右上角「去厨房」呼吸微光，不在桌面叠提示字
      function syncEmptyGuide() {
        const tk = document.getElementById("cook-to-kitchen");
        const hint = document.getElementById("plate-hint");
        if (hint) hint.remove();
        if (tk) tk.classList.toggle("pulse-guide", pickedSpices.size === 0);
      }

      function getFloatDimensions(spec) {
        if (spec.kind === "brush") {
          const fw = spec.toolW || 86;
          const fallbackRatio = spec.isButter ? (675 / 1109) : (1163 / 974);
          const ratio = (floatItem.naturalWidth > 0 && floatItem.naturalHeight > 0)
            ? (floatItem.naturalHeight / floatItem.naturalWidth)
            : fallbackRatio;
          return { fw, fh: fw * ratio };
        }
        const fh = spec.floatH || 90;
        const aspect = (floatItem.naturalWidth > 0 && floatItem.naturalHeight > 0)
          ? (floatItem.naturalWidth / floatItem.naturalHeight)
          : (spec.aspect || 0.52);
        return { fw: fh * aspect, fh };
      }

      function selectActiveSpice(name) {
        activeSpice = name;
        deskTray.querySelectorAll(".season-desk-bottle").forEach(el => {
          el.classList.toggle("active", el.dataset.spice === name);
        });
        const spec = name ? SPICE_FX_SPECS[name] : null;
        if (spec) {
          floatItem.src = spec.kind === "brush"
            ? spec.toolImg
            : `img/kitchen/cook/spice-${spec.slug}.webp`;
        }
      }

      // 将调料柜选中的调料整齐摆在火鸡/盘子右上方空木桌上（选几种摆几种）
      function renderDeskBottles() {
        const ordered = SPICE_SHELF_ITEMS.filter(it => pickedSpices.has(it.name));
        deskTray.classList.toggle("dense", ordered.length >= 5 && ordered.length < 9);
        deskTray.classList.toggle("ultra-dense", ordered.length >= 9);
        if (activeSpice && !pickedSpices.has(activeSpice)) {
          activeSpice = null;
        }
        deskTray.innerHTML = ordered.map(it => {
          const spec = SPICE_FX_SPECS[it.name] || {};
          const doneCls = (progressBySpice.get(it.name) || 0) >= 1 ? "done" : "";
          const actCls = activeSpice === it.name ? "active" : "";
          const shapeCls = spec.deskCls || "";
          return `
            <div class="season-desk-bottle ${shapeCls} ${doneCls} ${actCls}" data-spice="${it.name}">
              <img src="img/kitchen/cook/spice-${it.slug}.webp" alt="">
            </div>
          `;
        }).join("");

        // 若还没有激活调料且桌上有未完成的调料，仅对“刷酱类”不自动抢焦点，让点选/拖出都自然
        deskTray.querySelectorAll(".season-desk-bottle").forEach(el => {
          const name = el.dataset.spice;
          let downX = 0, downY = 0, draggedOut = false;

          el.addEventListener("pointerdown", e => {
            if (finished || !cookState || cookState.suspended) return;
            e.preventDefault();
            e.stopPropagation();
            cancelPendingSettle();
            el.setPointerCapture(e.pointerId);
            downX = e.clientX;
            downY = e.clientY;
            draggedOut = false;
            selectActiveSpice(name);
            SFX.pop();

            pointerActive = true;
            dragOriginDeskEl = el;
            pointerX = prevPointerX = e.clientX;
            pointerY = prevPointerY = e.clientY;
            smoothVx = 0;
            tiltDeg = 0;
          });

          el.addEventListener("pointermove", e => {
            if (!pointerActive || dragOriginDeskEl !== el || finished) return;
            if (!draggedOut && Math.hypot(e.clientX - downX, e.clientY - downY) > 7) {
              draggedOut = true;
              el.classList.add("dragging");
              floatItem.style.display = "block";
            }
            prevPointerX = pointerX;
            prevPointerY = pointerY;
            pointerX = e.clientX;
            pointerY = e.clientY;
            if (draggedOut) {
              const spec = SPICE_FX_SPECS[activeSpice];
              if (spec && spec.kind === "brush") {
                applyBrushStroke(prevPointerX, prevPointerY, pointerX, pointerY, spec);
              }
            }
          });

          const endDeskDrag = () => {
            if (dragOriginDeskEl !== el) return;
            const wasDragged = draggedOut;
            el.classList.remove("dragging");
            pointerActive = false;
            dragOriginDeskEl = null;
            floatItem.style.display = "none";
            if (isAllRequiredDone()) {
              scheduleSettleAfterLift(wasDragged ? 550 : 1100);
            }
          };
          el.addEventListener("pointerup", endDeskDrag);
          el.addEventListener("pointercancel", endDeskDrag);
        });

        syncEmptyGuide();
      }

      // 在食材画布上直接按住拖动（支持点选刷酱瓶/任意调料瓶后直接在火鸡或沙拉上刷/撒/淋）
      hitCv.addEventListener("pointerdown", e => {
        if (finished || !cookState || cookState.suspended) return;
        e.preventDefault();
        cancelPendingSettle();
        if (pickedSpices.size === 0) {
          SFX.pop();
          window.HONGLIBA && window.HONGLIBA.toast("先点右上角「去厨房」，去调料柜拿调料哦～");
          return;
        }
        if (!activeSpice || !pickedSpices.has(activeSpice)) {
          // 默认自动拿起桌上第一瓶尚未完成的调料（若都完成了则取第一瓶）
          const ordered = SPICE_SHELF_ITEMS.map(it => it.name).filter(n => pickedSpices.has(n));
          const nextName = ordered.find(n => (progressBySpice.get(n) || 0) < 1) || ordered[0];
          selectActiveSpice(nextName);
        }
        if (!activeSpice) return;
        hitCv.setPointerCapture(e.pointerId);
        pointerActive = true;
        dragOriginDeskEl = null;
        pointerX = prevPointerX = e.clientX;
        pointerY = prevPointerY = e.clientY;
        smoothVx = 0;
        tiltDeg = 0;
        floatItem.style.display = "block";
        const deskEl = deskTray.querySelector(`.season-desk-bottle[data-spice="${activeSpice}"]`);
        if (deskEl) deskEl.classList.add("dragging");

        const spec = SPICE_FX_SPECS[activeSpice];
        if (spec && spec.kind === "brush") {
          applyBrushStroke(pointerX, pointerY, pointerX, pointerY, spec);
        }
      });

      hitCv.addEventListener("pointermove", e => {
        if (!pointerActive || dragOriginDeskEl !== null || finished) return;
        prevPointerX = pointerX;
        prevPointerY = pointerY;
        pointerX = e.clientX;
        pointerY = e.clientY;
        const spec = SPICE_FX_SPECS[activeSpice];
        if (spec && spec.kind === "brush") {
          applyBrushStroke(prevPointerX, prevPointerY, pointerX, pointerY, spec);
        }
      });

      const endHitDrag = () => {
        if (dragOriginDeskEl !== null) return;
        pointerActive = false;
        floatItem.style.display = "none";
        deskTray.querySelectorAll(".season-desk-bottle.dragging").forEach(el => el.classList.remove("dragging"));
        if (isAllRequiredDone()) {
          scheduleSettleAfterLift(550);
        }
      };
      hitCv.addEventListener("pointerup", endHitDrag);
      hitCv.addEventListener("pointercancel", endHitDrag);

      // 首次接触食材触发倒计时 + 正选进度与放错扣星判定
      function recordSpiceApplication(spiceName, amountDelta) {
        if (finished || !spiceName) return;
        if (!timerStarted) {
          timerStarted = true;
          lastFrameT = performance.now();
        }
        const now = performance.now();
        if (now - lastSoundAt > 145) {
          lastSoundAt = now;
          tone(520 + Math.random() * 140, 0.045, "sine", 0.025);
        }

        if (!requiredSet.has(spiceName) && !penalizedWrongSet.has(spiceName)) {
          penalizedWrongSet.add(spiceName);
          SFX.bad();
          showCookFeedback("oops", {
            targetEl: targetWrap,
            xRatio: 0.24,
            yRatio: 0.10,
            tiltDeg: -10,
            tiltJitter: 2.4,
            jitterX: 9,
            jitterY: 6,
            slotKey: "season",
          });
          if (!stepStarDeducted) {
            stepStarDeducted = true;
            cookState.stars = Math.max(1, cookState.stars - 1);
            updateCookHud();
            window.HONGLIBA && window.HONGLIBA.toast("呀，这味调料放错啦，扣 1 颗星");
          } else {
            window.HONGLIBA && window.HONGLIBA.toast("这味调料也不对哦（本步最多扣 1 颗星）");
          }
        }

        const prevP = progressBySpice.get(spiceName) || 0;
        const nextP = Math.min(1, prevP + amountDelta);
        progressBySpice.set(spiceName, nextP);
        if (prevP < 1 && nextP >= 1) {
          const deskEl = deskTray.querySelector(`.season-desk-bottle[data-spice="${spiceName}"]`);
          if (deskEl) deskEl.classList.add("done");
          if (requiredSet.has(spiceName)) SFX.ding();
          checkAllRequiredDone();
        }
      }

      function isAllRequiredDone() {
        return requiredList.length > 0 && requiredList.every(req => (progressBySpice.get(req) || 0) >= 1);
      }

      function cancelPendingSettle() {
        if (pendingSettleTimer) {
          clearTimeout(pendingSettleTimer);
          pendingSettleTimer = null;
        }
      }

      function scheduleSettleAfterLift(delayMs = 550) {
        if (finished || pointerActive || !isAllRequiredDone()) return;
        cancelPendingSettle();
        // 松手后留半拍缓冲，让最后一批芝士雪/盐晶飘落贴面，也允许她顺手换边或补撒而不被截停
        pendingSettleTimer = setTimeout(() => {
          pendingSettleTimer = null;
          if (!finished && !pointerActive && isAllRequiredDone()) {
            settleSeasonStep(false);
          }
        }, delayMs);
        if (cookState) cookState.timers.push(pendingSettleTimer);
      }

      function checkAllRequiredDone() {
        if (finished || !isAllRequiredDone()) return;
        // 手指还按着在撒/淋/刷时绝不中途抢瓶截停，等她松手后再顺滑结算
        if (!pointerActive) {
          scheduleSettleAfterLift(550);
        }
      }

      // 辅助：画一颗极精致的柔和四角微星光（用于芝士雪／海盐晶落点细闪与盐晶反光）
      function drawMicroStar(c, x, y, r, color, alpha = 0.9) {
        c.save();
        c.globalAlpha = alpha;
        c.translate(x, y);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
        g.addColorStop(0, "rgba(255, 255, 255, 0.96)");
        g.addColorStop(0.45, color);
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
        c.fillStyle = g;
        c.beginPath();
        c.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = "rgba(255, 255, 255, 0.94)";
        c.beginPath();
        c.moveTo(0, -r);
        c.quadraticCurveTo(r * 0.14, -r * 0.14, r, 0);
        c.quadraticCurveTo(r * 0.14, r * 0.14, 0, r);
        c.quadraticCurveTo(-r * 0.14, r * 0.14, -r, 0);
        c.quadraticCurveTo(-r * 0.14, -r * 0.14, 0, -r);
        c.closePath();
        c.fill();
        c.restore();
      }

      // 绘制五类精致手作质感撒料（帕玛森蓬松芝士雪花／晶莹海盐霜晶／现磨烘焙黑胡椒簇／细糖霜柔雪／红椒碎末簇）
      function drawSpiceParticle(c, pType, x, y, size, rot, color, curve, seed = 0.5, isLanded = true) {
        const s1 = (seed * 13.7) % 1;
        const s2 = (seed * 29.3) % 1;
        c.save();
        c.translate(x, y);
        c.rotate(rot);

        if (pType === "shred") {
          // 帕玛森芝士雪：彻底告别细白线头，做成初雪落枝般的蓬松雪花绒＋轻柔奶霜微雾
          if (isLanded) {
            // 1) 极轻柔的暖奶白雪霜底雾，累积后像芝士雪轻轻落满花环
            const mistR = size * 2.45;
            const mg = c.createRadialGradient(0, 0, 0, 0, 0, mistR);
            mg.addColorStop(0, "rgba(255, 252, 238, 0.22)");
            mg.addColorStop(0.55, "rgba(252, 243, 212, 0.08)");
            mg.addColorStop(1, "rgba(255, 252, 238, 0)");
            c.fillStyle = mg;
            c.beginPath();
            c.arc(0, 0, mistR, 0, Math.PI * 2);
            c.fill();
          }

          if (!isLanded || seed < 0.38) {
            // 形态 A：轻盈柔边六瓣微雪花绒（空中飘落与落面星点雪感）
            const r = size * (isLanded ? 1.18 : 1.48);
            const halo = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.45);
            halo.addColorStop(0, "rgba(255, 254, 246, 0.85)");
            halo.addColorStop(0.45, "rgba(252, 242, 206, 0.36)");
            halo.addColorStop(1, "rgba(255, 254, 246, 0)");
            c.fillStyle = halo;
            c.beginPath();
            c.arc(0, 0, r * 1.45, 0, Math.PI * 2);
            c.fill();

            c.strokeStyle = isLanded ? "rgba(255, 252, 238, 0.90)" : "rgba(255, 254, 248, 0.94)";
            c.lineWidth = Math.max(0.62, size * 0.28);
            c.lineCap = "round";
            for (let k = 0; k < 3; k++) {
              const a = (k * Math.PI) / 3;
              const dx = Math.cos(a) * r;
              const dy = Math.sin(a) * r;
              c.beginPath();
              c.moveTo(-dx, -dy);
              c.lineTo(dx, dy);
              c.stroke();
            }
            c.fillStyle = "#fffef8";
            c.beginPath();
            c.arc(0, 0, Math.max(0.75, size * 0.42), 0, Math.PI * 2);
            c.fill();
          } else if (seed < 0.80) {
            // 形态 B：蓬松现擦帕玛森芝士雪绒团（3~4 朵柔边叠云微片＋极淡暖影，立体不扁平）
            const puffs = [
              { ox: 0, oy: 0, r: size * 0.78 },
              { ox: size * 0.62, oy: -size * 0.28, r: size * 0.56 },
              { ox: -size * 0.58, oy: size * 0.26, r: size * 0.52 },
              { ox: size * 0.16, oy: size * 0.54, r: size * 0.42 },
            ];
            // 底部极轻暖影，衬托出浅绿西兰花上的立体积雪
            c.fillStyle = "rgba(104, 78, 28, 0.16)";
            for (const pf of puffs) {
              c.beginPath();
              c.arc(pf.ox + 0.35, pf.oy + 0.55, pf.r * 1.02, 0, Math.PI * 2);
              c.fill();
            }
            for (let i = 0; i < puffs.length; i++) {
              const pf = puffs[i];
              const pg = c.createRadialGradient(pf.ox - pf.r * 0.2, pf.oy - pf.r * 0.2, 0, pf.ox, pf.oy, pf.r * 1.15);
              pg.addColorStop(0, "#fffef8");
              pg.addColorStop(0.55, i === 0 ? color : "#fdf4d6");
              pg.addColorStop(1, "rgba(255, 248, 224, 0)");
              c.fillStyle = pg;
              c.beginPath();
              c.arc(pf.ox, pf.oy, pf.r * 1.15, 0, Math.PI * 2);
              c.fill();
            }
            // 伴随 2 颗极细雪尘点，让边缘蓬松散开
            c.fillStyle = "rgba(255, 253, 244, 0.84)";
            c.beginPath();
            c.arc(size * (1.2 + s1 * 0.6), size * (s2 - 0.5) * 1.3, Math.max(0.5, size * 0.26), 0, Math.PI * 2);
            c.arc(-size * (1.1 + s2 * 0.5), size * (0.4 - s1) * 1.2, Math.max(0.45, size * 0.22), 0, Math.PI * 2);
            c.fill();
          } else {
            // 形态 C：细腻散落初雪微粒簇
            const dots = [
              [0, 0, 0.56],
              [size * 1.05, -size * 0.55, 0.40],
              [-size * 0.85, size * 0.65, 0.36],
              [size * 0.45, size * 0.95, 0.30],
            ];
            for (const [dx, dy, ratio] of dots) {
              const dr = Math.max(0.5, size * ratio);
              const dg = c.createRadialGradient(dx, dy, 0, dx, dy, dr * 1.5);
              dg.addColorStop(0, "#fffef8");
              dg.addColorStop(0.55, color);
              dg.addColorStop(1, "rgba(255, 252, 240, 0)");
              c.fillStyle = dg;
              c.beginPath();
              c.arc(dx, dy, dr * 1.5, 0, Math.PI * 2);
              c.fill();
            }
          }
        } else if (pType === "crystal") {
          // 海盐：晶莹剔透的冰白微霜盐晶（去掉生硬菱形黑框，改半透明柔霜晶粒＋细微雪星反光）
          const r = size * 0.86;
          // 柔和微霜光晕
          const hg = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.1);
          hg.addColorStop(0, "rgba(255, 255, 255, 0.42)");
          hg.addColorStop(0.55, "rgba(236, 246, 255, 0.14)");
          hg.addColorStop(1, "rgba(255, 255, 255, 0)");
          c.fillStyle = hg;
          c.beginPath();
          c.arc(0, 0, r * 2.1, 0, Math.PI * 2);
          c.fill();

          // 极轻暖底影，让盐晶在粉嫩鸡皮上立体可见
          if (isLanded) {
            c.fillStyle = "rgba(96, 58, 34, 0.16)";
            c.beginPath();
            c.ellipse(0.35, 0.5, r * 0.92, r * 0.72, 0.2, 0, Math.PI * 2);
            c.fill();
          }

          // 有机圆角半透明海盐晶块
          const cg = c.createRadialGradient(-r * 0.28, -r * 0.28, 0, 0, 0, r * 1.05);
          cg.addColorStop(0, "rgba(255, 255, 255, 0.98)");
          cg.addColorStop(0.55, color);
          cg.addColorStop(1, "rgba(218, 236, 252, 0.42)");
          c.fillStyle = cg;
          c.beginPath();
          c.moveTo(0, -r * 0.95);
          c.quadraticCurveTo(r * 0.88, -r * 0.65, r * 0.82, r * 0.18);
          c.quadraticCurveTo(r * 0.35, r * 0.95, -r * 0.42, r * 0.78);
          c.quadraticCurveTo(-r * 0.95, r * 0.22, -r * 0.62, -r * 0.68);
          c.closePath();
          c.fill();

          // 1~2 颗伴生细盐末
          c.fillStyle = "rgba(255, 255, 255, 0.82)";
          c.beginPath();
          c.arc(r * (1.25 + s1 * 0.5), r * (s2 - 0.5), Math.max(0.45, r * 0.32), 0, Math.PI * 2);
          c.fill();

          // 约三分之一落面海盐晶带极精致雪晶高光小闪星
          if (isLanded && seed > 0.64) {
            drawMicroStar(c, -r * 0.18, -r * 0.22, r * 1.55, "rgba(236, 248, 255, 0.75)", 0.85);
          }
        } else if (pType === "pepper") {
          // 黑胡椒：现磨烘焙碎粒簇（1 颗立体主碎粒带暖棕受光面 + 2~3 颗极细现磨胡椒粉尘，摆脱单调黑块）
          const r = size * 0.82;
          if (isLanded) {
            c.fillStyle = "rgba(28, 16, 8, 0.22)";
            c.beginPath();
            c.ellipse(0.35, 0.48, r * 0.95, r * 0.78, 0, 0, Math.PI * 2);
            c.fill();
          }
          // 主烘焙碎粒
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(-r * 0.82, -r * 0.32);
          c.quadraticCurveTo(-r * 0.12, -r * 1.02, r * 0.72, -r * 0.48);
          c.quadraticCurveTo(r * 1.02, r * 0.25, r * 0.36, r * 0.84);
          c.quadraticCurveTo(-r * 0.56, r * 0.92, -r * 0.82, -r * 0.32);
          c.closePath();
          c.fill();
          // 烘焙果皮暖褐高光微边
          c.fillStyle = "rgba(156, 122, 92, 0.48)";
          c.beginPath();
          c.ellipse(-r * 0.18, -r * 0.25, r * 0.38, r * 0.22, -0.4, 0, Math.PI * 2);
          c.fill();

          // 伴生 2~3 颗极细现磨胡椒微尘（让整体细腻自然）
          const specks = [
            [r * (1.2 + s1 * 0.75), -r * (0.45 + s2 * 0.55), r * 0.38, "rgba(62, 42, 28, 0.78)"],
            [-r * (1.05 + s2 * 0.65), r * (0.55 + s1 * 0.55), r * 0.32, "rgba(98, 72, 50, 0.72)"],
            [r * (0.35 - s1 * 0.6), r * (1.15 + s2 * 0.45), r * 0.26, "rgba(44, 29, 19, 0.68)"],
          ];
          for (const [sx, sy, sr, sc] of specks) {
            c.fillStyle = sc;
            c.beginPath();
            c.arc(sx, sy, Math.max(0.45, sr), 0, Math.PI * 2);
            c.fill();
          }
        } else if (pType === "dust") {
          // 细糖霜：如初雪般的柔白微雾霜团 + 细碎白雪点
          const r = size * 1.65;
          const rg = c.createRadialGradient(0, 0, 0, 0, 0, r);
          rg.addColorStop(0, color);
          rg.addColorStop(0.45, "rgba(255, 254, 250, 0.52)");
          rg.addColorStop(1, "rgba(255, 253, 250, 0)");
          c.fillStyle = rg;
          c.beginPath();
          c.arc(0, 0, r, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "rgba(255, 255, 255, 0.88)";
          c.beginPath();
          c.arc(r * 0.35, -r * 0.25, Math.max(0.45, size * 0.28), 0, Math.PI * 2);
          c.arc(-r * 0.42, r * 0.30, Math.max(0.4, size * 0.24), 0, Math.PI * 2);
          c.fill();
        } else if (pType === "chili") {
          // 辣椒粉：暖红椒末雾晕 + 亮泽碎红椒片与细末簇
          const r = size * 0.92;
          if (isLanded) {
            const cg = c.createRadialGradient(0, 0, 0, 0, 0, r * 2.0);
            cg.addColorStop(0, "rgba(216, 56, 24, 0.20)");
            cg.addColorStop(1, "rgba(216, 56, 24, 0)");
            c.fillStyle = cg;
            c.beginPath();
            c.arc(0, 0, r * 2.0, 0, Math.PI * 2);
            c.fill();
          }
          c.fillStyle = color;
          c.beginPath();
          c.moveTo(-r * 0.95, -r * 0.22);
          c.quadraticCurveTo(r * 0.15, -r * 0.90, r * 0.98, r * 0.12);
          c.quadraticCurveTo(-r * 0.18, r * 0.85, -r * 0.95, -r * 0.22);
          c.closePath();
          c.fill();
          c.fillStyle = "rgba(255, 198, 132, 0.46)";
          c.beginPath();
          c.arc(-r * 0.15, -r * 0.12, Math.max(0.4, r * 0.25), 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "rgba(186, 36, 16, 0.72)";
          c.beginPath();
          c.arc(r * (1.1 + s1 * 0.5), r * (s2 - 0.5), Math.max(0.42, r * 0.30), 0, Math.PI * 2);
          c.fill();
        } else if (pType === "seed") {
          // 豆瓣酱里夹带的淡金黄小扁辣椒籽
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(0, 0, size * 1.05, size * 0.68, 0, 0, Math.PI * 2);
          c.fill();
          c.fillStyle = "rgba(255, 252, 232, 0.68)";
          c.beginPath();
          c.ellipse(-size * 0.25, -size * 0.15, size * 0.34, size * 0.18, -0.2, 0, Math.PI * 2);
          c.fill();
        }
        c.restore();
      }

      // 在食材薄釉画布上晕开正片叠底通透薄釉（保留食材原生纹理）
      function paintGlazeDab(localX, localY, radius, spec, alphaScale = 1) {
        gctx.save();
        gctx.globalAlpha = alphaScale;
        const g = gctx.createRadialGradient(localX, localY, radius * 0.08, localX, localY, radius);
        g.addColorStop(0, spec.glazeInner);
        g.addColorStop(0.56, spec.glazeMid);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        gctx.fillStyle = g;
        gctx.beginPath();
        gctx.arc(localX, localY, radius, 0, Math.PI * 2);
        gctx.fill();
        gctx.restore();
        clipGlazeToMask();
      }

      // 在滤色油光层上绘制食材表面的水润光泽与晶莹油露高光点（让油醋淋到西兰花/番茄/虾/火鸡上明显油亮水灵）
      function paintSheenDab(localX, localY, radius, spec, alphaScale = 1) {
        if (!spec || !spec.sheenColor) return;
        sctxSheen.save();
        sctxSheen.globalAlpha = alphaScale;
        const sg = sctxSheen.createRadialGradient(
          localX - radius * 0.16,
          localY - radius * 0.16,
          radius * 0.04,
          localX,
          localY,
          radius * 0.92
        );
        sg.addColorStop(0, spec.sheenColor);
        sg.addColorStop(0.52, spec.sheenColor.replace(/[\d.]+\)$/, "0.10)"));
        sg.addColorStop(1, "rgba(255, 255, 255, 0)");
        sctxSheen.fillStyle = sg;
        sctxSheen.beginPath();
        sctxSheen.arc(localX, localY, radius * 0.92, 0, Math.PI * 2);
        sctxSheen.fill();

        // 顺着淋油／刷酱轨迹点缀 1~2 颗极细腻的水润反光小露点
        if (spec.sheenDot && Math.random() < 0.58) {
          const dotsN = spec.isOil ? 2 : 1;
          for (let i = 0; i < dotsN; i++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = Math.random() * radius * 0.62;
            const dx = localX + Math.cos(ang) * dist;
            const dy = localY + Math.sin(ang) * dist;
            const dr = 0.85 + Math.random() * 1.25;
            const dg = sctxSheen.createRadialGradient(dx, dy, 0, dx, dy, dr * 1.9);
            dg.addColorStop(0, spec.sheenDot);
            dg.addColorStop(0.45, spec.sheenColor);
            dg.addColorStop(1, "rgba(255, 255, 255, 0)");
            sctxSheen.fillStyle = dg;
            sctxSheen.beginPath();
            sctxSheen.arc(dx, dy, dr * 1.9, 0, Math.PI * 2);
            sctxSheen.fill();
          }
        }
        sctxSheen.restore();
        clipSheenToMask();
      }

      // 在白瓷盘底／烤盘底绘制自然舒展的半透明液体汁泊与油醋微珠（绝不消失、也不溢盘）
      function drawLiquidPool(c, pool, progress) {
        const eased = 1 - Math.pow(1 - Math.max(0, Math.min(1, progress)), 3);
        const curR = pool.r0 + (pool.rMax - pool.r0) * eased;
        const spec = pool.spec;
        if (!spec || !spec.poolInner || curR < 2) return;

        c.save();
        c.translate(pool.x, pool.y);
        c.rotate(pool.angle);
        c.scale(pool.sx, pool.sy);

        // 1) 生成平滑有机液体轮廓（8 控制点二次贝塞尔闭合，自然如真实泼洒的油醋汁）
        const N = pool.lobes.length;
        const pts = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * Math.PI * 2;
          const rr = curR * pool.lobes[i];
          pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr });
        }
        c.beginPath();
        const firstMidX = (pts[N - 1].x + pts[0].x) * 0.5;
        const firstMidY = (pts[N - 1].y + pts[0].y) * 0.5;
        c.moveTo(firstMidX, firstMidY);
        for (let i = 0; i < N; i++) {
          const cur = pts[i];
          const nxt = pts[(i + 1) % N];
          c.quadraticCurveTo(cur.x, cur.y, (cur.x + nxt.x) * 0.5, (cur.y + nxt.y) * 0.5);
        }
        c.closePath();

        // 2) 通透液面径向填充（中段清润、边缘自然过渡，叠在白瓷盘上晶莹不脏）
        const pg = c.createRadialGradient(-curR * 0.14, -curR * 0.14, curR * 0.06, 0, 0, curR * 1.18);
        pg.addColorStop(0, spec.poolInner);
        pg.addColorStop(0.68, spec.poolMid);
        pg.addColorStop(1, spec.poolRim);
        c.fillStyle = pg;
        c.fill();

        // 3) 极细表面张力液面边缘线（让液体边缘像真水泊一样有立体液面感）
        c.strokeStyle = spec.poolRim;
        c.lineWidth = 0.85;
        c.globalAlpha = 0.58;
        c.stroke();

        // 4) 液面左上缘柔亮弧形高光反射（视觉一眼识别为湿润液体）
        c.globalAlpha = 0.62 * Math.min(1, eased * 1.2);
        c.strokeStyle = "rgba(255, 255, 252, 0.88)";
        c.lineWidth = Math.max(1.0, curR * 0.085);
        c.lineCap = "round";
        c.beginPath();
        c.arc(0, 0, curR * 0.64, Math.PI * 1.06, Math.PI * 1.46);
        c.stroke();

        c.restore();

        // 5) 周围伴生的晶亮小油珠／醋珠（橄榄油在白瓷盘与香醋旁呈现经典油醋珠质感）
        if (pool.beads && pool.beads.length > 0 && eased > 0.2) {
          const bScale = Math.min(1, (eased - 0.15) / 0.85);
          for (const b of pool.beads) {
            const br = b.r * bScale;
            if (br < 0.7) continue;
            const bx = pool.x + b.dx * (0.65 + 0.35 * eased);
            const by = pool.y + b.dy * (0.65 + 0.35 * eased);
            c.save();
            // 极轻底影
            c.fillStyle = "rgba(86, 56, 16, 0.14)";
            c.beginPath();
            c.arc(bx + 0.45, by + 0.65, br, 0, Math.PI * 2);
            c.fill();
            // 晶莹油珠主体（带中心折射透亮感）
            const bg = c.createRadialGradient(bx - br * 0.26, by - br * 0.26, br * 0.1, bx, by, br);
            bg.addColorStop(0, spec.isOil ? "rgba(255, 248, 178, 0.90)" : "rgba(218, 130, 96, 0.62)");
            bg.addColorStop(0.55, spec.beadColor);
            bg.addColorStop(1, spec.poolRim);
            c.fillStyle = bg;
            c.beginPath();
            c.arc(bx, by, br, 0, Math.PI * 2);
            c.fill();
            // 珠面左上弯月白高光点
            c.fillStyle = "rgba(255, 255, 255, 0.94)";
            c.beginPath();
            c.ellipse(bx - br * 0.32, by - br * 0.32, br * 0.32, br * 0.19, -0.6, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
        }
      }

      function spawnLiquidPool(localX, localY, spec) {
        if (!spec || !spec.poolInner) return;
        // 若正淋在食材上，让汁泊往盘心微偏一点，自然从菜叶下渗出来汇进盘底
        const cx = wrapW * 0.5, cy = wrapH * 0.5;
        const pull = isWreath ? 0.14 : 0.06;
        const px = localX + (cx - localX) * pull + (Math.random() - 0.5) * 11;
        const py = localY + (cy - localY) * pull + (Math.random() - 0.5) * 11;
        if (!isInsidePlateWell(px, py)) return;

        const rMax = (isWreath ? (11 + Math.random() * 11) : (9 + Math.random() * 8)) * (wrapW / 240);
        const lobes = [];
        for (let i = 0; i < 8; i++) {
          lobes.push(0.80 + Math.random() * 0.36);
        }
        const beadCount = spec.isOil ? (3 + Math.floor(Math.random() * 3)) : (1 + Math.floor(Math.random() * 2));
        const beads = [];
        for (let i = 0; i < beadCount; i++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = rMax * (0.85 + Math.random() * 0.72);
          beads.push({
            dx: Math.cos(ang) * dist,
            dy: Math.sin(ang) * dist,
            r: spec.isOil ? (1.8 + Math.random() * 2.5) : (1.3 + Math.random() * 1.5),
          });
        }
        activePools.push({
          x: px,
          y: py,
          r0: Math.max(3, rMax * 0.26),
          rMax,
          angle: Math.random() * Math.PI * 2,
          sx: 0.88 + Math.random() * 0.28,
          sy: 0.82 + Math.random() * 0.26,
          lobes,
          beads,
          spec,
          age: 0,
          dur: 0.42,
        });
      }

      function flushActivePools() {
        if (activePools.length === 0) return;
        for (const p of activePools) {
          drawLiquidPool(poolBaseCtx, p, 1);
        }
        activePools.length = 0;
        clipPoolToWell(poolBaseCtx);
        poolCtx.clearRect(0, 0, wrapW, wrapH);
        poolCtx.drawImage(poolBaseCv, 0, 0, wrapW, wrapH);
      }

      // 刷酱 / 抹黄油连续轨迹绘制
      function applyBrushStroke(x0, y0, x1, y1, spec) {
        const r = targetWrap.getBoundingClientRect();
        if (r.width < 10 || r.height < 10) return;
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const steps = Math.max(1, Math.ceil(dist / 9));
        const rad = Math.max(16, wrapW * 0.068);
        let hitCount = 0;
        for (let i = 0; i <= steps; i++) {
          const t = steps === 0 ? 1 : i / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          const lx = (cx - r.left) * (wrapW / r.width);
          const ly = (cy - r.top) * (wrapH / r.height);
          if (isInsideFood(lx, ly)) {
            hitCount++;
            paintGlazeDab(lx, ly, rad, spec, 0.82);
            paintSheenDab(lx, ly, rad * 0.85, spec, 0.14);
            if (spec.hasChiliSeeds && Math.random() < 0.26) {
              const jx = lx + (Math.random() - 0.5) * rad * 0.85;
              const jy = ly + (Math.random() - 0.5) * rad * 0.85;
              if (isInsideFood(jx, jy, true)) {
                const isSeed = Math.random() < 0.58;
                drawSpiceParticle(
                  pctx,
                  isSeed ? "seed" : "chili",
                  jx,
                  jy,
                  isSeed ? (1.25 + Math.random() * 0.65) : (1.35 + Math.random() * 0.85),
                  Math.random() * Math.PI * 2,
                  isSeed ? "rgba(246, 212, 118, 0.88)" : "rgba(156, 24, 10, 0.82)",
                  0,
                  Math.random(),
                  true
                );
              }
            }
          }
        }
        if (hitCount > 0) {
          // 约刷满 210px 有效行程即达标（手感饱满，且手指不松开绝不中途截停）
          const strokeProgress = Math.max(0.032, Math.min(0.14, (dist + 8) / 210));
          recordSpiceApplication(activeSpice, strokeProgress);
        }
      }

      // 绘制倾倒液体的自然重力弯曲半透明流线 + 一条极细的白色亮丝高光
      function drawNaturalLiquidStream(sx, sy, tx, ty, lagX, spec, now) {
        const dy = Math.max(24, ty - sy);
        const cp1x = sx - 4.5 + lagX * 0.32;
        const cp1y = sy + dy * 0.32;
        const cp2x = tx + lagX * 0.78;
        const cp2y = sy + dy * 0.70;

        const SEG = 20;
        const pts = [];
        for (let i = 0; i <= SEG; i++) {
          const t = i / SEG;
          const mt = 1 - t;
          // 叠加极轻微的流体柔波，绝不像直愣愣的硬棍子
          const wave = Math.sin(t * Math.PI) * Math.sin(now * 0.013 - t * 4.2) * 0.85;
          const bx = mt * mt * mt * sx + 3 * mt * mt * t * cp1x + 3 * mt * t * t * cp2x + t * t * t * tx + wave;
          const by = mt * mt * mt * sy + 3 * mt * mt * t * cp1y + 3 * mt * t * t * cp2y + t * t * t * ty;
          pts.push({ x: bx, y: by, t });
        }

        fxCtx.save();
        fxCtx.lineCap = "round";
        fxCtx.lineJoin = "round";

        // 1) 外层透光柔边（上端细连壶嘴、往下顺重力微微收尖）
        for (let i = 0; i < SEG; i++) {
          const p0 = pts[i], p1 = pts[i + 1];
          const w = 3.55 - p0.t * 1.25;
          fxCtx.strokeStyle = spec.outerColor;
          fxCtx.lineWidth = w;
          fxCtx.beginPath();
          fxCtx.moveTo(p0.x, p0.y);
          fxCtx.lineTo(p1.x, p1.y);
          fxCtx.stroke();
        }

        // 2) 半透明清透液体主线（透过油线仍能隐约看见底下的火鸡肉纹或西兰花菜叶）
        for (let i = 0; i < SEG; i++) {
          const p0 = pts[i], p1 = pts[i + 1];
          const w = 2.25 - p0.t * 0.82;
          fxCtx.strokeStyle = spec.bodyColor;
          fxCtx.lineWidth = w;
          fxCtx.beginPath();
          fxCtx.moveTo(p0.x, p0.y);
          fxCtx.lineTo(p1.x, p1.y);
          fxCtx.stroke();
        }

        // 3) 顺着油线受光侧叠一条极细、半透明的白色亮丝高光（晶莹顺滑的水润反光感）
        for (let i = 1; i < SEG; i++) {
          const p0 = pts[i], p1 = pts[i + 1];
          const edgeFade = Math.sin(p0.t * Math.PI);
          const shimmer = 0.62 + 0.24 * Math.sin(now * 0.018 - p0.t * 6.0);
          const alpha = (0.32 + 0.58 * edgeFade) * shimmer;
          fxCtx.strokeStyle = `rgba(255, 255, 252, ${alpha.toFixed(3)})`;
          fxCtx.lineWidth = 0.85 - p0.t * 0.22;
          fxCtx.beginPath();
          fxCtx.moveTo(p0.x - 0.56, p0.y);
          fxCtx.lineTo(p1.x - 0.52, p1.y);
          fxCtx.stroke();
        }

        // 落点处轻柔的水润小波纹点
        fxCtx.fillStyle = spec.outerColor;
        fxCtx.beginPath();
        fxCtx.ellipse(tx, ty, 4.2, 2.2, 0, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.fillStyle = "rgba(255, 255, 252, 0.78)";
        fxCtx.beginPath();
        fxCtx.ellipse(tx - 1.0, ty - 0.45, 1.5, 0.72, -0.2, 0, Math.PI * 2);
        fxCtx.fill();

        fxCtx.restore();
      }

      function settleSeasonStep(fromTimeout) {
        if (finished) return;
        cancelPendingSettle();
        finished = true;
        pointerActive = false;
        dragOriginDeskEl = null;
        flushActivePools();
        if (cookState && cookState.raf) {
          cancelAnimationFrame(cookState.raf);
          cookState.raf = null;
        }
        cleanupFloatingSeasonDom();
        hitCv.style.pointerEvents = "none";

        const missingReq = requiredList.some(req => (progressBySpice.get(req) || 0) < 1);
        const wrongCount = penalizedWrongSet.size;
        if (missingReq && !stepStarDeducted && cookState) {
          stepStarDeducted = true;
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
        }

        const seasonGrade = ((fromTimeout && missingReq) || wrongCount >= 2)
          ? "oops"
          : (wrongCount === 1 ? "good" : "perfect");
        showCookFeedback(seasonGrade, {
          targetEl: targetWrap,
          xRatio: 0.75,
          yRatio: 0.08,
          tiltDeg: 9,
          tiltJitter: 2.4,
          jitterX: 9,
          jitterY: 6,
          slotKey: "season",
        });

        if (fromTimeout && missingReq) {
          SFX.bad();
          window.HONGLIBA && window.HONGLIBA.toast(
            stepStarDeducted && wrongCount === 0
              ? "时间到啦！还有调料没加齐，扣 1 颗星"
              : "时间到啦，进入下一步～"
          );
        } else if (!stepStarDeducted) {
          window.HONGLIBA && window.HONGLIBA.toast("调味刚刚好，香气扑鼻！");
        }

        const finishDelay = 950;
        if (cookState) {
          cookState.timers.push(setTimeout(() => {
            if (deskTray.isConnected) deskTray.remove();
            if (timerWrap.isConnected) timerWrap.remove();
            if (hitCv.isConnected) hitCv.remove();
            const hint = document.getElementById("plate-hint");
            if (hint) hint.remove();
            onDone();
          }, finishDelay));
        }
      }

      // 主动画帧循环：更新倒计时、浮动瓶身/刷子姿态、倾倒流线、盘底摊开汁泊、水润油光与飘雪微粒
      function frameLoop() {
        if (finished || !cookState) return;
        const now = performance.now();
        if (cookState.suspended) {
          lastFrameT = now;
          cookState.raf = requestAnimationFrame(frameLoop);
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameT) / 1000));
        lastFrameT = now;

        // 1) 只有第一下碰到食材／盘内后才走秒（最后 3 秒变红提醒，避免误以为 bug）
        if (timerStarted) {
          timeLeft = Math.max(0, timeLeft - dt);
          const secEl = document.getElementById("sauce-sec");
          if (secEl) secEl.textContent = Math.ceil(timeLeft) + "s";
          const arcEl = document.getElementById("brush-ring-arc");
          if (arcEl) {
            arcEl.setAttribute("stroke-dashoffset", ((1 - timeLeft / durationSec) * RING_C).toFixed(2));
            arcEl.setAttribute("stroke", timeLeft <= 3 ? "#d45036" : "#b67438");
          }
          timerWrap.classList.toggle("urgent", timeLeft <= 3 && timeLeft > 0);
          if (timeLeft <= 0) {
            settleSeasonStep(true);
            return;
          }
        }

        resizeFxCanvas();
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        const instVx = (pointerX - prevPointerX);
        smoothVx = smoothVx * 0.78 + instVx * 0.22;
        prevPointerX = pointerX;
        prevPointerY = pointerY;

        const spec = activeSpice ? SPICE_FX_SPECS[activeSpice] : null;
        const isFloatVisible = pointerActive && floatItem.style.display !== "none" && !!spec;

        if (isFloatVisible) {
          const { fw, fh } = getFloatDimensions(spec);
          floatItem.style.width = fw.toFixed(1) + "px";
          floatItem.style.height = fh.toFixed(1) + "px";

          const rect = targetWrap.getBoundingClientRect();
          const nearFoodArea = pointerX >= rect.left - 34 && pointerX <= rect.right + 34 &&
                               pointerY >= rect.top - 34 && pointerY <= rect.bottom + 34;
          const localX = (pointerX - rect.left) * (wrapW / Math.max(1, rect.width));
          const localY = (pointerY - rect.top) * (wrapH / Math.max(1, rect.height));
          const overFood = isInsideFood(localX, localY);
          const overWell = isInsidePlateWell(localX, localY);

          if (spec.kind === "pour") {
            const targetTilt = nearFoodArea ? (-54 + Math.max(-7, Math.min(7, smoothVx * 0.32))) : -20;
            tiltDeg += (targetTilt - tiltDeg) * 0.24;
            const rad = (tiltDeg * Math.PI) / 180;
            const [ax, ay] = spec.spout || [0.13, 0.16];
            const dx0 = (ax - 0.5) * fw;
            const dy0 = (ay - 0.5) * fh;
            const rotX = dx0 * Math.cos(rad) - dy0 * Math.sin(rad);
            const rotY = dx0 * Math.sin(rad) + dy0 * Math.cos(rad);

            // 让旋转后的壶嘴尖精准悬在落点上方 58px 处，瓶身在右上方不挡视线
            const spoutX = pointerX + 4;
            const spoutY = pointerY - 58;
            const cx = spoutX - rotX;
            const cy = spoutY - rotY;
            floatItem.style.left = cx.toFixed(1) + "px";
            floatItem.style.top = cy.toFixed(1) + "px";
            floatItem.style.transform = `translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg)`;

            if (nearFoodArea && tiltDeg < -36) {
              const lagX = Math.max(-16, Math.min(16, -smoothVx * 1.15));
              drawNaturalLiquidStream(spoutX, spoutY, pointerX, pointerY, lagX, spec, now);

              if (overFood || (isWreath && overWell)) {
                const radDab = Math.max(15, wrapW * 0.062);
                if (overFood) {
                  // 食材表面双层润泽：底层通透薄釉 + 顶层滤色水润油光与晶莹露点
                  paintGlazeDab(localX, localY, radDab, spec, 0.44);
                  paintSheenDab(localX, localY, radDab * 0.96, spec, 0.24);
                }
                // 液体顺势流进白瓷盘底／烤盘底，缓缓摊开成半透明汁泊与晶亮油珠
                if (overWell && now - lastPoolAt > 78) {
                  lastPoolAt = now;
                  spawnLiquidPool(localX, localY, spec);
                }
                recordSpiceApplication(activeSpice, dt * (overFood ? 0.78 : 0.62));

                // 落到食材或盘面的瞬间跳出两三颗晶莹半透明飞溅珠
                if (now - lastSplashAt > 58) {
                  lastSplashAt = now;
                  const dropCount = 1 + (Math.random() < 0.62 ? 1 : 0);
                  for (let k = 0; k < dropCount; k++) {
                    const ang = -Math.PI * (0.22 + Math.random() * 0.56);
                    const spd = 28 + Math.random() * 38;
                    airSplashes.push({
                      x: pointerX + (Math.random() - 0.5) * 3,
                      y: pointerY - 1,
                      vx: Math.cos(ang) * spd + smoothVx * 1.2,
                      vy: Math.sin(ang) * spd - 14,
                      r: 1.25 + Math.random() * 1.05,
                      color: spec.dropColor,
                      age: 0,
                      maxAge: 0.24 + Math.random() * 0.12,
                    });
                  }
                }
              }
            }
          } else if (spec.kind === "sprinkle") {
            const shake = nearFoodArea ? Math.sin(now * 0.036) * 8.5 : 0;
            const targetTilt = (nearFoodArea ? -128 : -32) + shake;
            tiltDeg += (targetTilt - tiltDeg) * 0.28;
            const rad = (tiltDeg * Math.PI) / 180;
            const [ax, ay] = spec.cap || [0.50, 0.11];
            const dx0 = (ax - 0.5) * fw;
            const dy0 = (ay - 0.5) * fh;
            const rotX = dx0 * Math.cos(rad) - dy0 * Math.sin(rad);
            const rotY = dx0 * Math.sin(rad) + dy0 * Math.cos(rad);

            const capX = pointerX + 5;
            const capY = pointerY - 54;
            const cx = capX - rotX;
            const cy = capY - rotY;
            floatItem.style.left = cx.toFixed(1) + "px";
            floatItem.style.top = cy.toFixed(1) + "px";
            floatItem.style.transform = `translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg)`;

            if (nearFoodArea && tiltDeg < -90 && now - lastSprinkleAt > 24) {
              const prevSprinkleAt = lastSprinkleAt;
              lastSprinkleAt = now;
              const sprinkleDt = prevSprinkleAt > 0
                ? Math.min(0.08, Math.max(0.016, (now - prevSprinkleAt) / 1000))
                : 0.025;
              const isSnowLike = spec.pType === "shred" || spec.pType === "dust";
              const emitN = spec.pType === "shred" ? 6 : (spec.pType === "dust" ? 4 : 3);
              for (let k = 0; k < emitN; k++) {
                const palette = spec.colors || ["#fff"];
                const col = palette[Math.floor(Math.random() * palette.length)];
                const spreadAngle = Math.PI * 0.5 + (Math.random() - 0.5) * (isSnowLike ? 1.18 : 0.82);
                const fallSpd = isSnowLike ? (68 + Math.random() * 44) : (132 + Math.random() * 62);
                const sz = spec.pType === "shred"
                  ? (1.75 + Math.random() * 1.15)
                  : spec.pType === "crystal"
                    ? (1.45 + Math.random() * 0.95)
                    : (1.20 + Math.random() * 0.85);
                airParticles.push({
                  spiceName: activeSpice,
                  pType: spec.pType,
                  x: capX + (Math.random() - 0.5) * (isSnowLike ? 22 : 16),
                  y: capY + (Math.random() - 0.5) * 6,
                  vx: Math.cos(spreadAngle) * (fallSpd * 0.54) + smoothVx * 1.25,
                  vy: Math.sin(spreadAngle) * fallSpd,
                  targetY: pointerY + (Math.random() - 0.5) * 38,
                  size: sz,
                  rot: Math.random() * Math.PI * 2,
                  vRot: (Math.random() - 0.5) * (isSnowLike ? 3.8 : 6.5),
                  curve: (Math.random() - 0.5) * 0.95,
                  seed: Math.random(),
                  color: col,
                  flutter: Math.random() * Math.PI * 2,
                });
              }
              if (overFood) {
                recordSpiceApplication(activeSpice, sprinkleDt * (spec.pType === "shred" ? 0.56 : 0.62));
              }
            }
          } else if (spec.kind === "brush") {
            const targetTilt = Math.max(-15, Math.min(15, smoothVx * 0.85));
            tiltDeg += (targetTilt - tiltDeg) * 0.30;
            const rad = (tiltDeg * Math.PI) / 180;
            const [ax, ay] = spec.anchor || [0.22, 0.86];
            const dx0 = (ax - 0.5) * fw;
            const dy0 = (ay - 0.5) * fh;
            const rotX = dx0 * Math.cos(rad) - dy0 * Math.sin(rad);
            const rotY = dx0 * Math.sin(rad) + dy0 * Math.cos(rad);
            const cx = pointerX - rotX;
            const cy = pointerY - rotY;
            floatItem.style.left = cx.toFixed(1) + "px";
            floatItem.style.top = cy.toFixed(1) + "px";
            floatItem.style.transform = `translate(-50%, -50%) rotate(${tiltDeg.toFixed(1)}deg)`;
          }
        }

        // 1.5) 更新并绘制盘底缓缓摊开的油醋／酱汁泊（摊开后固化进 poolBaseCv，零多余消耗）
        if (activePools.length > 0) {
          let settledAny = false;
          for (let i = activePools.length - 1; i >= 0; i--) {
            const p = activePools[i];
            p.age += dt;
            if (p.age >= p.dur) {
              drawLiquidPool(poolBaseCtx, p, 1);
              activePools.splice(i, 1);
              settledAny = true;
            }
          }
          if (settledAny) clipPoolToWell(poolBaseCtx);
          poolCtx.clearRect(0, 0, wrapW, wrapH);
          poolCtx.drawImage(poolBaseCv, 0, 0, wrapW, wrapH);
          for (const p of activePools) {
            drawLiquidPool(poolCtx, p, p.age / p.dur);
          }
          if (activePools.length > 0) clipPoolToWell(poolCtx);
        }

        // 2) 更新并绘制落点跳起的半透明飞溅微珠
        for (let i = airSplashes.length - 1; i >= 0; i--) {
          const sp = airSplashes[i];
          sp.age += dt;
          if (sp.age >= sp.maxAge) {
            airSplashes.splice(i, 1);
            continue;
          }
          sp.vy += 260 * dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          const fade = 1 - sp.age / sp.maxAge;
          fxCtx.save();
          fxCtx.globalAlpha = fade;
          fxCtx.fillStyle = sp.color;
          fxCtx.beginPath();
          fxCtx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.fillStyle = "rgba(255, 255, 255, 0.90)";
          fxCtx.beginPath();
          fxCtx.arc(sp.x - sp.r * 0.3, sp.y - sp.r * 0.3, Math.max(0.45, sp.r * 0.36), 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();
        }

        // 3) 更新空中轻盈飘落的芝士雪花／海盐晶／现磨胡椒簇，落到菜面上即永久留在 partCv 上
        const rect = targetWrap.getBoundingClientRect();
        for (let i = airParticles.length - 1; i >= 0; i--) {
          const pt = airParticles[i];
          if (pt.pType === "shred" || pt.pType === "dust") {
            // 像真雪花一样随微风轻轻左右摇曳下落
            pt.vx += Math.sin(now * 0.011 + pt.flutter) * 28 * dt;
            pt.vy += 32 * dt;
          } else {
            pt.vy += 170 * dt;
          }
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.rot += pt.vRot * dt;

          if (pt.y >= pt.targetY) {
            const lx = (pt.x - rect.left) * (wrapW / Math.max(1, rect.width));
            const ly = (pt.y - rect.top) * (wrapH / Math.max(1, rect.height));
            if (isInsideFood(lx, ly, !isWreath)) {
              drawSpiceParticle(pctx, pt.pType, lx, ly, pt.size, pt.rot, pt.color, pt.curve, pt.seed, true);
              recordSpiceApplication(pt.spiceName, pt.pType === "shred" ? 0.0014 : 0.0022);
              // 芝士雪、海盐、糖霜落到食材上时闪一缕极柔的小雪光
              if ((pt.pType === "shred" || pt.pType === "crystal" || pt.pType === "dust") && Math.random() < 0.34) {
                airGlints.push({
                  x: pt.x,
                  y: pt.y,
                  r: 3.0 + Math.random() * 2.8,
                  age: 0,
                  maxAge: 0.32 + Math.random() * 0.14,
                  color: pt.pType === "shred" ? "rgba(255, 246, 206, 0.85)" : "rgba(232, 246, 255, 0.85)",
                });
              }
            }
            airParticles.splice(i, 1);
            continue;
          }
          drawSpiceParticle(fxCtx, pt.pType, pt.x, pt.y, pt.size, pt.rot, pt.color, pt.curve, pt.seed, false);
        }

        // 4) 更新落面瞬间的微星光细闪
        for (let i = airGlints.length - 1; i >= 0; i--) {
          const gl = airGlints[i];
          gl.age += dt;
          if (gl.age >= gl.maxAge) {
            airGlints.splice(i, 1);
            continue;
          }
          const t = gl.age / gl.maxAge;
          const a = Math.sin(t * Math.PI) * 0.88;
          const rr = gl.r * (0.65 + 0.55 * Math.sin(t * Math.PI));
          drawMicroStar(fxCtx, gl.x, gl.y, rr, gl.color, a);
        }

        cookState.raf = requestAnimationFrame(frameLoop);
      }

      // 挂载暂离与恢复钩子：去厨房拿调料期间收起浮层并冻结倒计时，点 Done 回来后立即刷新桌台调料架
      cookState.onSuspend = () => {
        cancelPendingSettle();
        pointerActive = false;
        dragOriginDeskEl = null;
        floatItem.style.display = "none";
        flushActivePools();
        airSplashes.length = 0;
        airParticles.length = 0;
        airGlints.length = 0;
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        deskTray.querySelectorAll(".season-desk-bottle.dragging").forEach(el => el.classList.remove("dragging"));
      };
      cookState.onResume = () => {
        rebuildTargetCanvases(!maskReadyForImg);
        renderDeskBottles();
        lastFrameT = performance.now();
      };

      renderDeskBottles();
      lastFrameT = performance.now();
      cookState.raf = requestAnimationFrame(frameLoop);
    },

    // ------------------------------------------------------------------
    // 6. 通用烤箱进度条组件（所有烤箱统一：0%→100%去程随机蕾丝1，
    //    走到右尽头折返100%→0%时再随机跳出蕾丝2，往返不硬刷，连贯烘烤）
    // ------------------------------------------------------------------
    oven(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "oven");

      const passSec = stepCfg.durationSec || 1.5; // 单程耗时（去程/返程各走一次）
      const laceSpan = stepCfg.laceWidth || 8;    // 蕾丝目标区宽度（占有效轨道 8%）
      const pinGrace = 1.8;                       // 玫瑰金针贴边容差，亮金即算踩中
      const okPad = stepCfg.okPad || 8;           // 蕾丝左右容差带（偏离扣1星）
      const firstStart = typeof stepCfg.firstLaceStart === "number" ? stepCfg.firstLaceStart : 72;
      const pass1Cfg = (stepCfg.sides && stepCfg.sides[0]) || { bakingText: "第 1 面烘烤中…", btnText: "翻面", perfectToast: "第一轮完美金黄！" };
      const pass2Cfg = (stepCfg.sides && stepCfg.sides[1]) || { bakingText: "第 2 面烘烤中…", btnText: "出炉", perfectToast: "完美金黄！出炉！" };

      function pickReturnRange() {
        // 返程（100->0）折返瞬间在左中段 18% ~ (58% - laceSpan) 随机出现，与第一次偏右固定位拉开距离
        const minS = 18;
        const maxS = Math.max(minS + 6, 58 - laceSpan);
        const st = Math.round(minS + Math.random() * (maxS - minS));
        return [st, st + laceSpan];
      }

      const rig = document.getElementById("oven-rig");
      const door = document.getElementById("oven-door-3d");
      const contentEl = document.getElementById("oven-content");
      const trayEl = document.getElementById("oven-tray");
      const dishEl = document.getElementById("oven-turkey");
      const hasTray = !!stepCfg.trayImg;
      rig.classList.add("show");
      if (contentEl) contentEl.className = hasTray ? "has-tray" : "";
      if (trayEl) trayEl.src = hasTray ? stepCfg.trayImg : "";
      dishEl.className = "";
      dishEl.src = stepCfg.rawImg;
      dishEl.style.filter = "brightness(1.06) saturate(0.85)";
      door.classList.add("open");

      const area = document.getElementById("cook-play-area");
      area.innerHTML = `
        <div class="oven-hud">
          <div class="oven-status-line" id="oven-status-line">
            <span class="oven-st-word" id="oven-st-word">Ready...</span>
          </div>
          <div class="oven-ribbon-stage">
            <img class="oven-ribbon-bg" src="img/kitchen/cook/ui-oven-banner.webp" alt="">
            <div class="oven-lace-zone hidden" id="oven-lace-zone">
              <img class="lace-layer-base" src="img/kitchen/cook/ui-oven-lace.webp" alt="">
              <img class="lace-layer-top" src="img/kitchen/cook/ui-oven-lace.webp" alt="">
            </div>
            <button type="button" class="oven-lace-hit hidden" id="oven-lace-hit" aria-label="戳蕾丝"></button>
            <img class="oven-rose-pin" id="oven-rose-pin" src="img/kitchen/cook/ui-oven-rose.webp" alt="">
          </div>
        </div>
      `;

      // 12.20 桑尼改：珍珠进度条不按屏幕底边摆（iPhone 底部安全区会把它顶进烤箱门里），
      // 而是对齐烤箱门的下沿：让长条正好横在烤箱和地砖交界那一道上，换什么手机都一样
      function alignOvenRibbon() {
        const hud = area.querySelector(".oven-hud");
        const bar = area.querySelector(".oven-ribbon-bg");
        const rigEl = document.getElementById("oven-rig");
        if (!hud || !bar || !rigEl || !hud.isConnected) return;
        const rr = rigEl.getBoundingClientRect(), br = bar.getBoundingClientRect();
        if (!rr.height || !br.height) return;
        const lineY = rr.bottom;                       // 烤箱门下沿
        const barMid = br.top + br.height * 0.5;
        const cur = parseFloat(getComputedStyle(hud).bottom) || 0;
        hud.style.bottom = Math.max(0, cur + (barMid - lineY)) + "px";
      }
      requestAnimationFrame(() => requestAnimationFrame(alignOvenRibbon));
      setTimeout(alignOvenRibbon, 400);
      window.addEventListener("resize", alignOvenRibbon);

      let pass = 1; // 1 = 往右(0->100), 2 = 返回往左(100->0)
      let prog = 0;
      let running = false;
      let pass1Done = false;
      let lastT = 0;
      let curRange = [firstStart, firstStart + laceSpan];
      let lastOvenStatusText = "Ready...";

      const laceEl = document.getElementById("oven-lace-zone");
      const laceHitEl = document.getElementById("oven-lace-hit");
      const stEl = document.getElementById("oven-status-line");
      const stWordEl = document.getElementById("oven-st-word");

      function setOvenStatus(text) {
        if (!stWordEl) return;
        if (text !== lastOvenStatusText) {
          lastOvenStatusText = text;
          stWordEl.textContent = text;
        }
      }

      let ovenFeedbackIdx = 0;
      function popOvenFeedback(grade) {
        if (stEl) stEl.classList.add("is-hidden");
        const sideLeft = (ovenFeedbackIdx++ % 2) === 0;
        showCookFeedback(grade, {
          targetEl: stEl,
          xRatio: 0.5,
          yRatio: 0.36,
          offsetX: sideLeft ? -36 : 36,
          offsetY: -6,
          tiltDeg: sideLeft ? -8 : 8,
          tiltJitter: 2.2,
          jitterX: 7,
          jitterY: 4,
          scale: 0.94,
          slotKey: "oven",
          durationMs: 880,
          onEnd: () => {
            if (running && stEl && stEl.isConnected) {
              stEl.classList.remove("is-hidden");
            }
          },
        });
      }

      function applyLaceRange(range, animatePop = false) {
        curRange = range;
        // 轨道有效范围：横幅内 26.5% -> 85.5%（跨度 59.0%）
        const leftPct = 26.5 + (range[0] / 100) * 59.0;
        const widthPct = ((range[1] - range[0]) / 100) * 59.0;
        const centerPct = leftPct + widthPct * 0.5;
        if (laceEl) {
          laceEl.style.left = leftPct.toFixed(2) + "%";
          laceEl.style.width = widthPct.toFixed(2) + "%";
          laceEl.classList.remove("hidden", "pop-in", "poked");
          if (animatePop) {
            void laceEl.offsetWidth;
            laceEl.classList.add("pop-in");
          }
        }
        if (laceHitEl) {
          laceHitEl.style.left = centerPct.toFixed(2) + "%";
          laceHitEl.classList.remove("hidden");
        }
      }

      function hideLace() {
        if (laceEl) {
          laceEl.classList.remove("lit", "pop-in", "poked");
          laceEl.classList.add("hidden");
        }
        if (laceHitEl) {
          laceHitEl.classList.add("hidden");
        }
      }

      function isInPerfectZone() {
        return prog >= curRange[0] - pinGrace && prog <= curRange[1] + pinGrace;
      }

      function updateOvenVisual() {
        const pin = document.getElementById("oven-rose-pin");
        const clamped = Math.max(0, Math.min(100, prog));
        if (pin) pin.style.left = (26.5 + clamped * 0.59).toFixed(2) + "%";

        const activeCheck = (pass === 1 && !pass1Done) || pass === 2;
        const inGold = activeCheck && isInPerfectZone();
        if (laceEl) laceEl.classList.toggle("lit", inGold);

        setOvenStatus(running ? "Baking..." : "Ready...");

        // 整趟往返连续上色（0->50 去程，50->100 返程），折返时不跳色
        const totalHeat = pass === 1 ? clamped * 0.5 : 50 + (100 - clamped) * 0.5;
        if (totalHeat < 25) {
          dishEl.style.filter = "brightness(1.05) saturate(0.88)";
        } else if (totalHeat < 48) {
          dishEl.style.filter = "sepia(0.24) saturate(1.22) brightness(1.01)";
        } else if (totalHeat <= 86) {
          dishEl.style.filter = "sepia(0.50) saturate(1.80) hue-rotate(-10deg) brightness(0.96)";
        } else {
          dishEl.style.filter = "sepia(0.75) saturate(1.45) brightness(0.64) contrast(1.14)";
        }
      }

      function finishOvenSuccess() {
        running = false;
        if (cookState.raf) cancelAnimationFrame(cookState.raf);
        hideLace();
        door.classList.add("open");
        const r = rig.getBoundingClientRect();
        SFX.win();
        dishEl.src = stepCfg.doneImg;
        dishEl.style.filter = "none";
        if (hasTray && contentEl) contentEl.classList.add("out");
        else dishEl.classList.add("out");
        spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.35, 14);
        cookState.timers.push(setTimeout(() => {
          if (!cookState) return;
          rig.classList.remove("show");
          door.classList.remove("open");
          if (contentEl) contentEl.className = "";
          dishEl.className = "";
          dishEl.style.filter = "";
          onDone();
        }, 920));
      }

      function enterReturnPass() {
        pass = 2;
        prog = 100;
        // 走到右边尽头折返这一刻，才在左中段随机跳出第二次蕾丝位置
        const r2 = pickReturnRange();
        applyLaceRange(r2, true);
        SFX.pop();
        updateOvenVisual();
      }

      function tickOven() {
        if (!running || !cookState) return;
        const now = performance.now();
        if (cookState.suspended) {
          lastT = now;
          cookState.raf = requestAnimationFrame(tickOven);
          return;
        }
        const delta = ((now - lastT) / 1000) * (100 / passSec);
        lastT = now;

        if (pass === 1) {
          prog += delta;
          if (prog >= 100) {
            prog = 100;
            if (!pass1Done) {
              SFX.bad();
              popOvenFeedback("oops");
              cookState.stars = Math.max(1, cookState.stars - 1);
              updateCookHud();
              window.HONGLIBA && window.HONGLIBA.toast("错过了第一段蕾丝，扣 1 颗星");
            }
            enterReturnPass();
          } else {
            updateOvenVisual();
          }
        } else {
          prog -= delta;
          if (prog <= 0) {
            prog = 0;
            running = false;
            hideLace();
            SFX.bad();
            popOvenFeedback("oops");
            if (cookState.isPractice) {
              cookState.stars = Math.max(1, cookState.stars - 1);
              updateCookHud();
              window.HONGLIBA && window.HONGLIBA.toast(stepCfg.practiceRescueMsg || "差点烤糊！练习模式帮你抢救下来啦");
              finishOvenSuccess();
            } else {
              door.classList.add("open");
              dishEl.src = stepCfg.coalImg;
              dishEl.style.filter = "none";
              const r = rig.getBoundingClientRect();
              spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.4, 8);
              cookState.timers.push(setTimeout(() => finishCook(true), 920));
            }
            return;
          }
          updateOvenVisual();
        }
        cookState.raf = requestAnimationFrame(tickOven);
      }

      function handleLacePoke(e) {
        if (e) e.preventDefault();
        if (!running || !cookState || cookState.suspended) return;
        const inPerfect = isInPerfectZone();
        const inOk = !inPerfect && prog >= curRange[0] - okPad && prog <= curRange[1] + okPad;

        if (pass === 1) {
          if (pass1Done) return;
          pass1Done = true;
          if (laceEl) laceEl.classList.add("poked");
          if (laceHitEl) laceHitEl.classList.add("hidden");
          cookState.timers.push(setTimeout(() => {
            if (pass === 1) hideLace();
          }, 120));

          if (inPerfect) {
            SFX.ding();
            popOvenFeedback("perfect");
            window.HONGLIBA && window.HONGLIBA.toast(pass1Cfg.perfectToast || "第一轮完美金黄！");
          } else if (inOk) {
            SFX.pop();
            popOvenFeedback("good");
            window.HONGLIBA && window.HONGLIBA.toast("踩中蕾丝边缘，火候不错～");
          } else {
            SFX.bad();
            popOvenFeedback("oops");
            cookState.stars = Math.max(1, cookState.stars - 1);
            updateCookHud();
            window.HONGLIBA && window.HONGLIBA.toast("时机偏远啦，扣 1 颗星");
          }
          // 烤箱内食材轻翻一下，玫瑰针不停继续走到右边尽头再折返
          if (!hasTray) dishEl.classList.toggle("flipped");
          const r = rig.getBoundingClientRect();
          spawnSteamBurst(r.left + r.width / 2, r.top + r.height * 0.45, 5);
          updateOvenVisual();
          return;
        }

        // 返程（第 2 次）：直接戳蕾丝出炉结算！
        running = false;
        if (inPerfect) {
          SFX.ding();
          popOvenFeedback("perfect");
          window.HONGLIBA && window.HONGLIBA.toast(pass2Cfg.perfectToast || "完美金黄！出炉！");
        } else if (inOk) {
          SFX.pop();
          popOvenFeedback("good");
          window.HONGLIBA && window.HONGLIBA.toast("边缘踩中，顺利出炉～");
        } else {
          SFX.bad();
          popOvenFeedback("oops");
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
          window.HONGLIBA && window.HONGLIBA.toast("火候偏了点，扣 1 颗星");
        }
        finishOvenSuccess();
      }

      if (laceHitEl) {
        laceHitEl.addEventListener("pointerdown", handleLacePoke);
      }

      // 预加载完毕后关门开烤，第 1 次蕾丝固定在轨道偏右位置
      Promise.all([
        preloadImage(stepCfg.rawImg),
        stepCfg.trayImg ? preloadImage(stepCfg.trayImg) : Promise.resolve(),
        preloadImage("img/kitchen/cook/ui-oven-banner.webp"),
        preloadImage("img/kitchen/cook/ui-oven-lace.webp"),
        preloadImage("img/kitchen/cook/ui-oven-rose.webp"),
      ]).then(() => {
        if (!cookState) return;
        cookState.timers.push(setTimeout(() => {
          if (!cookState) return;
          door.classList.remove("open");
          SFX.pop();
          applyLaceRange([firstStart, firstStart + laceSpan], true);
          pass = 1;
          prog = 0;
          pass1Done = false;
          running = true;
          lastT = performance.now();
          updateOvenVisual();
          tickOven();
        }, 650));
      });
    },

    // ------------------------------------------------------------------
    // 7. 通用画圈组件（半透明金线画闭合圈，闭合闪亮并沿轨迹摆食材）
    // ------------------------------------------------------------------
    drawCircle(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const pieceCount = stepCfg.pieceCount || 8;
      const pieceWidthPct = stepCfg.pieceWidthPct || 23;
      const maxFails = stepCfg.maxFails || 3;
      const roundThresh = stepCfg.roundnessThreshold || 0.22;
      const closeRatio = stepCfg.closeDistRatio || 0.24;
      const strokeColor = stepCfg.strokeColor || "rgba(222, 182, 92, 0.88)";

      const area = document.getElementById("cook-play-area");
      area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <div class="wreath-plate-zone" id="wreath-zone">
            <img class="base-plate" src="${stepCfg.plateImg || "img/kitchen/cook/tool-plate.webp"}" alt="">
            <canvas class="wreath-canvas" id="wreath-cv"></canvas>
          </div>
        </div>
      `;
      syncCookStageFrame();
      const zone = document.getElementById("wreath-zone");
      const cv = document.getElementById("wreath-cv");
      const cctx = cv.getContext("2d");
      const rect = zone.getBoundingClientRect();
      cv.width = Math.max(200, Math.round(rect.width));
      cv.height = Math.max(200, Math.round(rect.height));

      let drawing = false, pts = [], failCount = 0;

      function getPt(e) {
        const r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
      }

      function placeRingPieces(ringPts, cx, cy, meanR) {
        const w = cv.width, h = cv.height;
        cv.remove();
        const hintEl = document.getElementById("plate-hint");
        if (hintEl) hintEl.remove();

        if (stepCfg.pieceImg) {
          ringPts.forEach((p, i) => {
            const b = document.createElement("img");
            b.src = stepCfg.pieceImg;
            b.className = "wreath-piece";
            b.style.left = (p.x / w * 100) + "%";
            b.style.top = (p.y / h * 100) + "%";
            b.style.width = pieceWidthPct + "%";
            b.style.transform = `translate(-50%,-50%) rotate(${Math.round(i * (360 / pieceCount))}deg)`;
            zone.appendChild(b);
          });
        }
        ctx.circle = { zone, cx, cy, meanR, w, h, ringPts };
        onDone();
      }

      cv.addEventListener("pointerdown", e => {
        e.preventDefault();
        cv.setPointerCapture(e.pointerId);
        drawing = true;
        pts = [getPt(e)];
        cctx.clearRect(0, 0, cv.width, cv.height);
        cctx.strokeStyle = strokeColor;
        cctx.lineWidth = 5;
        cctx.lineCap = "round";
        cctx.lineJoin = "round";
        cctx.shadowColor = "rgba(255, 232, 150, 0.72)";
        cctx.shadowBlur = 8;
        cctx.beginPath();
        cctx.moveTo(pts[0].x, pts[0].y);
      });

      cv.addEventListener("pointermove", e => {
        if (!drawing) return;
        const p = getPt(e);
        pts.push(p);
        cctx.lineTo(p.x, p.y);
        cctx.stroke();
      });

      cv.addEventListener("pointerup", () => {
        if (!drawing) return;
        drawing = false;
        if (pts.length < 14) {
          window.HONGLIBA && window.HONGLIBA.toast("画大一点的圈哦！");
          cctx.clearRect(0, 0, cv.width, cv.height);
          return;
        }
        const p0 = pts[0], p1 = pts[pts.length - 1];
        const closeDist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
        const radii = pts.map(p => Math.hypot(p.x - cx, p.y - cy));
        const meanR = radii.reduce((s, v) => s + v, 0) / radii.length;
        const stdR = Math.sqrt(radii.reduce((s, v) => s + (v - meanR) ** 2, 0) / radii.length);
        const cvR = meanR > 1 ? stdR / meanR : 1;

        const isClosed = closeDist < Math.max(cv.width * closeRatio, meanR * 0.85) && meanR > cv.width * 0.14;
        if (!isClosed) {
          failCount++;
          cctx.clearRect(0, 0, cv.width, cv.height);
          if (failCount >= maxFails) {
            if (cookState.isPractice || !stepCfg.coalOnFail) {
              cookState.stars = Math.max(1, cookState.stars - 1);
              updateCookHud();
              window.HONGLIBA && window.HONGLIBA.toast(stepCfg.practiceRescueMsg || "三次没合上！练习模式帮你收成圆圈啦");
              const fallback = Array.from({ length: pieceCount }, (_, i) => {
                const a = (i / pieceCount) * Math.PI * 2;
                return { x: cv.width * 0.5 + Math.cos(a) * cv.width * 0.3, y: cv.height * 0.5 + Math.sin(a) * cv.height * 0.3 };
              });
              placeRingPieces(fallback, cv.width * 0.5, cv.height * 0.5, cv.width * 0.3);
            } else {
              finishCook(true);
            }
            return;
          }
          SFX.pop();
          window.HONGLIBA && window.HONGLIBA.toast(`圈没合上，再画一次（还剩 ${maxFails - failCount} 次）`);
          return;
        }

        // 闭合瞬间金线闪亮一下
        cctx.save();
        cctx.strokeStyle = "rgba(255, 246, 198, 0.96)";
        cctx.lineWidth = 7;
        cctx.shadowColor = "rgba(255, 232, 130, 0.98)";
        cctx.shadowBlur = 16;
        cctx.beginPath();
        pts.forEach((p, idx) => idx === 0 ? cctx.moveTo(p.x, p.y) : cctx.lineTo(p.x, p.y));
        cctx.closePath();
        cctx.stroke();
        cctx.restore();

        if (cvR > roundThresh) {
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
          window.HONGLIBA && window.HONGLIBA.toast(stepCfg.skewToast || "有点歪歪的，照着你画的摆啦～");
        } else {
          window.HONGLIBA && window.HONGLIBA.toast(stepCfg.goodToast || "画得好圆！满分底座！");
        }
        SFX.ding();

        const ringPts = [];
        for (let i = 0; i < pieceCount; i++) {
          ringPts.push(pts[Math.floor((i / pieceCount) * pts.length)]);
        }
        cookState.timers.push(setTimeout(() => placeRingPieces(ringPts, cx, cy, meanR), 240));
      });
    },

    // ------------------------------------------------------------------
    // 8. 通用环上/盘上点放装饰组件（如点 6 颗小番茄并检验角度均匀度）
    // ------------------------------------------------------------------
    tapPlace(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const count = stepCfg.count || 6;
      const pieceWidthPct = stepCfg.pieceWidthPct || 13;
      const evenThresh = stepCfg.evennessThreshold || 0.85;
      const area = document.getElementById("cook-play-area");

      let info = ctx.circle;
      let zone = (info && info.zone && info.zone.isConnected) ? info.zone : document.getElementById("wreath-zone");
      if (!zone || !stepCfg.keepStage) {
        area.innerHTML = `
          <div class="cook-stage-frame" id="cook-stage-frame">
            <div class="wreath-plate-zone" id="wreath-zone">
              <img class="base-plate" src="${stepCfg.plateImg || "img/kitchen/cook/tool-plate.webp?v=2"}" alt="">
            </div>
          </div>
        `;
        syncCookStageFrame();
        zone = document.getElementById("wreath-zone");
        const rect = zone.getBoundingClientRect();
        const w = Math.max(200, Math.round(rect.width));
        const h = Math.max(200, Math.round(rect.height));
        const cx = w * 0.5;
        const cy = h * 0.5;
        const meanR = Math.min(w, h) * 0.31;
        const ringPts = [];
        const baseRing = stepCfg.baseRing;
        if (baseRing && baseRing.img) {
          const n = baseRing.count || 10;
          const bw = baseRing.widthPct || 34;
          for (let i = 0; i < n; i++) {
            const a = -Math.PI * 0.5 + (i / n) * Math.PI * 2;
            const px = cx + Math.cos(a) * meanR;
            const py = cy + Math.sin(a) * meanR;
            ringPts.push({ x: px, y: py });
            const b = document.createElement("img");
            b.src = baseRing.img;
            b.className = "wreath-piece";
            b.style.left = (px / w * 100) + "%";
            b.style.top = (py / h * 100) + "%";
            b.style.width = bw + "%";
            b.style.transform = `translate(-50%,-50%) rotate(${Math.round(i * (360 / n))}deg)`;
            zone.appendChild(b);
          }
        }
        info = { zone, cx, cy, meanR, w, h, ringPts };
        ctx.circle = info;
      }
      if (!zone || !info) { onDone(); return; }
      const { cx, cy, meanR, w, h } = info;

      const angles = [];
      const onTap = e => {
        const r = zone.getBoundingClientRect();
        const x = (e.clientX - r.left) * (w / r.width);
        const y = (e.clientY - r.top) * (h / r.height);
        const dist = Math.hypot(x - cx, y - cy);
        if (dist < meanR * 0.45 || dist > meanR * 1.55) {
          window.HONGLIBA && window.HONGLIBA.toast(stepCfg.outsideToast || "点在圆环上哦！");
          return;
        }
        SFX.pop();
        angles.push(Math.atan2(y - cy, x - cx));
        const piece = document.createElement("img");
        piece.src = stepCfg.pieceImg;
        piece.className = "wreath-piece";
        piece.style.left = (x / w * 100) + "%";
        piece.style.top = (y / h * 100) + "%";
        piece.style.width = pieceWidthPct + "%";
        zone.appendChild(piece);

        if (angles.length >= count) {
          zone.removeEventListener("pointerdown", onTap);
          const sorted = angles.slice().sort((a, b) => a - b);
          const gaps = [];
          for (let i = 0; i < sorted.length; i++) {
            gaps.push(i < sorted.length - 1 ? sorted[i + 1] - sorted[i] : (sorted[0] + Math.PI * 2 - sorted[i]));
          }
          const ideal = (Math.PI * 2) / count;
          const maxDev = Math.max(...gaps.map(g => Math.abs(g - ideal)));
          if (maxDev > ideal * evenThresh) {
            cookState.stars = Math.max(1, cookState.stars - 1);
            updateCookHud();
            window.HONGLIBA && window.HONGLIBA.toast(stepCfg.badToast || "摆得有点挤啦，扣1星");
          } else {
            window.HONGLIBA && window.HONGLIBA.toast(stepCfg.goodToast || "点得真匀称！");
          }
          SFX.ding();
          cookState.timers.push(setTimeout(() => {
            onDone();
          }, 600));
        }
      };
      zone.addEventListener("pointerdown", onTap);
    },

    // ------------------------------------------------------------------
    // 9. 通用水痕一笔画组件（半透米色幕布＋粗扁平零立体感水痕底图＋100%自由手绘立体结冰痕
    //    ＋不中途打断、松手整体核验 → 过关召唤晶莹雪花浮在菜篮上方 → 点落变身）
    // ------------------------------------------------------------------
    drawShape(stepCfg, ctx, onDone) {
      if (stepCfg && stepCfg.shape === "cottonCandy") {
        return COOK_COMPONENTS.drawCottonCandy(stepCfg, ctx, onDone);
      }
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const area = document.getElementById("cook-play-area");
      if (!stepCfg.keepStage) area.innerHTML = "";

      const overlay = document.createElement("div");
      overlay.className = "trace-veil-overlay";
      overlay.id = "trace-veil-overlay";
      overlay.innerHTML = `
        <canvas class="trace-veil-canvas" id="trace-veil-cv"></canvas>
      `;
      area.appendChild(overlay);

      const hintEl = document.getElementById("trace-veil-hint");
      const cv = document.getElementById("trace-veil-cv");
      const ctx2d = cv.getContext("2d");

      function sRand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
      }

      // 构建 6 瓣双翼冰晶一笔画雪花（48 顶点：每瓣菱形主尖＋左右舒展侧冰翼＋深六角内谷）
      function buildSnowflakeContour(cx, cy, R) {
        const DEG = Math.PI / 180;
        const anchors = [];
        for (let k = 0; k < 6; k++) {
          const base = -Math.PI * 0.5 + k * (Math.PI / 3);
          const next = base + Math.PI / 3;
          anchors.push({ a: base, r: R * 1.00, kind: "main" });
          anchors.push({ a: base + 4.8 * DEG, r: R * 0.71, kind: "neck" });
          anchors.push({ a: base + 16.5 * DEG, r: R * 0.785, kind: "wing" });
          anchors.push({ a: base + 9.2 * DEG, r: R * 0.55, kind: "notch" });
          anchors.push({ a: base + 30.0 * DEG, r: R * 0.27, kind: "valley" });
          anchors.push({ a: next - 9.2 * DEG, r: R * 0.55, kind: "notch" });
          anchors.push({ a: next - 16.5 * DEG, r: R * 0.785, kind: "wing" });
          anchors.push({ a: next - 4.8 * DEG, r: R * 0.71, kind: "neck" });
        }

        const raw = anchors.map(v => ({
          x: cx + Math.cos(v.a) * v.r,
          y: cy + Math.sin(v.a) * v.r,
          kind: v.kind,
        }));

        const mainTips = raw.filter(v => v.kind === "main");
        const valleys = raw.filter(v => v.kind === "valley");
        const subTips = raw.filter(v => v.kind === "wing");

        // 顶点做极轻圆润倒角（11%–15%），保持清脆雪花棱角与顺畅手绘感
        const dense = [];
        const M = raw.length;
        for (let i = 0; i < M; i++) {
          const prev = raw[(i - 1 + M) % M];
          const curr = raw[i];
          const next = raw[(i + 1) % M];
          const bevel = (curr.kind === "main" || curr.kind === "wing") ? 0.11 : 0.15;
          const pIn = {
            x: curr.x + (prev.x - curr.x) * bevel,
            y: curr.y + (prev.y - curr.y) * bevel,
          };
          const pOut = {
            x: curr.x + (next.x - curr.x) * bevel,
            y: curr.y + (next.y - curr.y) * bevel,
          };
          for (let s = 0; s < 6; s++) {
            const t = s / 6;
            const u = 1 - t;
            dense.push({
              x: u * u * pIn.x + 2 * u * t * curr.x + t * t * pOut.x,
              y: u * u * pIn.y + 2 * u * t * curr.y + t * t * pOut.y,
            });
          }
          const nextBevel = (next.kind === "main" || next.kind === "wing") ? 0.11 : 0.15;
          const pNextIn = {
            x: next.x + (curr.x - next.x) * nextBevel,
            y: next.y + (curr.y - next.y) * nextBevel,
          };
          for (let s = 0; s < 10; s++) {
            const t = s / 10;
            dense.push({
              x: pOut.x + (pNextIn.x - pOut.x) * t,
              y: pOut.y + (pNextIn.y - pOut.y) * t,
            });
          }
        }

        const cum = [0];
        for (let i = 1; i <= dense.length; i++) {
          const a = dense[i - 1], b = dense[i % dense.length];
          cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
        }
        const totalLen = cum[dense.length];
        const N = 480;
        const pts = [];
        let j = 0;
        for (let k = 0; k < N; k++) {
          const target = (k / N) * totalLen;
          while (j < dense.length - 1 && cum[j + 1] < target) j++;
          const seg = Math.max(0.0001, cum[j + 1] - cum[j]);
          const f = (target - cum[j]) / seg;
          const a = dense[j], b = dense[(j + 1) % dense.length];
          pts.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
        }

        // 内部极淡扁平水脉（衬出雪花辨识度，绝不立体）
        const innerArms = [];
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI * 0.5 + k * (Math.PI / 3);
          const ca = Math.cos(a), sa = Math.sin(a);
          const segs = [
            {
              x0: cx + ca * R * 0.05, y0: cy + sa * R * 0.05,
              x1: cx + ca * R * 0.72, y1: cy + sa * R * 0.72,
            },
          ];
          const bx = cx + ca * R * 0.42, by = cy + sa * R * 0.42;
          for (const sgn of [-1, 1]) {
            const ta = a + sgn * 0.60;
            segs.push({
              x0: bx, y0: by,
              x1: bx + Math.cos(ta) * R * 0.20,
              y1: by + Math.sin(ta) * R * 0.20,
            });
          }
          innerArms.push({ segs });
        }

        const snapToContour = arr => arr.map(tp => {
          let best = tp, bestD = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const g = pts[i];
            const d = Math.hypot(tp.x - g.x, tp.y - g.y);
            if (d < bestD) { bestD = d; best = g; }
          }
          return { x: best.x, y: best.y };
        });

        return {
          pts,
          cx,
          cy,
          coreX: cx,
          coreY: cy,
          R,
          N,
          totalLen,
          mainTips: snapToContour(mainTips),
          valleys: snapToContour(valleys),
          subTips: snapToContour(subTips),
          innerArms,
          perfectTipsMin: 6,
          perfectValleysMin: 6,
          perfectSubTipsMin: 11,
          goodTipsMin: 5,
          goodValleysMin: 4,
          goodSubTipsMin: 8,
        };
      }

      // 构建「圆润羽翼双星挂坠」一笔画轮廓（保留左右三瓣圆润天使羽翼＋柔圆星冠＋微微斜飞＋底部双线丝带垂坠一大一小两颗圆角小星星）
      function buildWingedStarContour(cx, cy, R) {
        const toPt = (nx, ny) => ({ x: cx + nx * R, y: cy + ny * R });
        const sampleCubic = (p0, c1, c2, p3, steps) => {
          const out = [];
          for (let i = 0; i < steps; i++) {
            const t = i / steps;
            const mt = 1 - t;
            const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * c1[0] + 3 * mt * t * t * c2[0] + t * t * t * p3[0];
            const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * c1[1] + 3 * mt * t * t * c2[1] + t * t * t * p3[1];
            out.push([x, y]);
          }
          return out;
        };
        const roundedStarArc = verts => {
          const out = [];
          for (let i = 1; i < verts.length - 1; i++) {
            const p0 = verts[i - 1].pt;
            const pt = verts[i].pt;
            const b = verts[i].b;
            const p2 = verts[i + 1].pt;
            const pIn = [pt[0] + (p0[0] - pt[0]) * b, pt[1] + (p0[1] - pt[1]) * b];
            const pOut = [pt[0] + (p2[0] - pt[0]) * b, pt[1] + (p2[1] - pt[1]) * b];
            for (let s = 0; s <= 8; s++) {
              const t = s / 8;
              const u = 1 - t;
              out.push([
                u * u * pIn[0] + 2 * u * t * pt[0] + t * t * pOut[0],
                u * u * pIn[1] + 2 * u * t * pt[1] + t * t * pOut[1],
              ]);
            }
          }
          return out;
        };

        // 微微斜飞的飘动倾角（13°），大星微抬居中，底部两颗垂坠小星顺风轻摆
        const rad = (13 * Math.PI) / 180;
        const cosA = Math.cos(rad);
        const sinA = Math.sin(rad);
        const OX = -0.06;
        const OY = -0.43;
        const st = (x, y) => [x * cosA - y * sinA + OX, x * sinA + y * cosA + OY];
        const starPt = (scx, scy, sr, srot, degFromTop, rMult) => {
          const a = ((-90 + degFromTop) * Math.PI) / 180 + srot;
          return [scx + Math.cos(a) * sr * rMult, scy + Math.sin(a) * sr * rMult];
        };

        // 1) 圆润饱满星冠头部（收宽磨圆，告别细尖角）
        const shR = st(0.18, -0.27);
        const shL = st(-0.18, -0.27);
        const topL = st(-0.095, -0.545);
        const topR = st(0.095, -0.545);
        const topMid = st(0.00, -0.628);

        // 2) 原封不动保留左右三瓣圆润天使翅膀
        const rw1 = st(0.94, -0.50);
        const rn1 = st(0.56, -0.18);
        const rw2 = st(0.82, -0.04);
        const rn2 = st(0.45, 0.09);
        const rw3 = st(0.63, 0.22);
        const waistR = st(0.25, 0.17);

        const lw3 = st(-0.63, 0.22);
        const ln2 = st(-0.45, 0.09);
        const lw2 = st(-0.82, -0.04);
        const ln1 = st(-0.56, -0.18);
        const lw1 = st(-0.94, -0.50);
        const waistL = st(-0.25, 0.17);

        // 3) 对称胖胖星脚 ＋ 底部正中双线丝带垂坠口
        const footRa = st(0.355, 0.425);
        const footRb = st(0.215, 0.475);
        const footRTip = st(0.30, 0.47);
        const footLb = st(-0.215, 0.475);
        const footLa = st(-0.355, 0.425);
        const footLTip = st(-0.30, 0.47);
        const bigNeckR = st(0.064, 0.315);
        const bigNeckL = st(-0.064, 0.315);

        // 4) 第一颗垂坠中号小星（顺着斜飞气流微微左下方轻摆）
        const mCx = -0.14, mCy = 0.41, mR = 0.345, mRot = (10 * Math.PI) / 180, mIn = 0.56;
        const mTopR = starPt(mCx, mCy, mR, mRot, 24, 0.65);
        const mTopL = starPt(mCx, mCy, mR, mRot, -24, 0.65);
        const mArmR = starPt(mCx, mCy, mR, mRot, 72, 1.00);
        const mValR = starPt(mCx, mCy, mR, mRot, 108, mIn);
        const mLegR = starPt(mCx, mCy, mR, mRot, 144, 0.98);
        const mBotNeckR = starPt(mCx, mCy, mR, mRot, 162, 0.59);
        const mBotNeckL = starPt(mCx, mCy, mR, mRot, -162, 0.59);
        const mLegL = starPt(mCx, mCy, mR, mRot, -144, 0.98);
        const mValL = starPt(mCx, mCy, mR, mRot, -108, mIn);
        const mArmL = starPt(mCx, mCy, mR, mRot, -72, 1.00);

        // 5) 第二颗垂坠迷你小星（更小一圈、反向轻倾，形成风铃般的错落飘动感）
        const sCx = -0.28, sCy = 1.04, sR = 0.255, sRot = (-8 * Math.PI) / 180, sIn = 0.57;
        const sTopR = starPt(sCx, sCy, sR, sRot, 28, 0.68);
        const sTopL = starPt(sCx, sCy, sR, sRot, -28, 0.68);
        const sArmR = starPt(sCx, sCy, sR, sRot, 72, 1.00);
        const sValR = starPt(sCx, sCy, sR, sRot, 108, sIn);
        const sLegR = starPt(sCx, sCy, sR, sRot, 144, 0.98);
        const sBotV = starPt(sCx, sCy, sR, sRot, 180, sIn);
        const sLegL = starPt(sCx, sCy, sR, sRot, -144, 0.98);
        const sValL = starPt(sCx, sCy, sR, sRot, -108, sIn);
        const sArmL = starPt(sCx, sCy, sR, sRot, -72, 1.00);

        const neck1RC1 = [bigNeckR[0] + 0.015, bigNeckR[1] + 0.08];
        const neck1RC2 = [mTopR[0] + 0.012, mTopR[1] - 0.06];
        const neck1LC1 = [mTopL[0] - 0.012, mTopL[1] - 0.06];
        const neck1LC2 = [bigNeckL[0] - 0.015, bigNeckL[1] + 0.08];
        const neck2RC1 = [mBotNeckR[0] + 0.012, mBotNeckR[1] + 0.06];
        const neck2RC2 = [sTopR[0] + 0.012, sTopR[1] - 0.05];
        const neck2LC1 = [sTopL[0] - 0.012, sTopL[1] - 0.05];
        const neck2LC2 = [mBotNeckL[0] - 0.012, mBotNeckL[1] + 0.06];

        const mRight = roundedStarArc([
          { pt: neck1RC2, b: 0 },
          { pt: mTopR, b: 0.30 },
          { pt: mArmR, b: 0.40 },
          { pt: mValR, b: 0.30 },
          { pt: mLegR, b: 0.40 },
          { pt: mBotNeckR, b: 0.30 },
          { pt: neck2RC1, b: 0 },
        ]);
        const sLoop = roundedStarArc([
          { pt: neck2RC2, b: 0 },
          { pt: sTopR, b: 0.28 },
          { pt: sArmR, b: 0.40 },
          { pt: sValR, b: 0.30 },
          { pt: sLegR, b: 0.40 },
          { pt: sBotV, b: 0.32 },
          { pt: sLegL, b: 0.40 },
          { pt: sValL, b: 0.30 },
          { pt: sArmL, b: 0.40 },
          { pt: sTopL, b: 0.28 },
          { pt: neck2LC1, b: 0 },
        ]);
        const mLeft = roundedStarArc([
          { pt: neck2LC2, b: 0 },
          { pt: mBotNeckL, b: 0.30 },
          { pt: mLegL, b: 0.40 },
          { pt: mValL, b: 0.30 },
          { pt: mArmL, b: 0.40 },
          { pt: mTopL, b: 0.30 },
          { pt: neck1LC1, b: 0 },
        ]);

        const denseNorm = [
          // 顶部柔圆胖星冠 -> 右上星肩
          ...sampleCubic(topL, st(-0.062, -0.66), st(0.062, -0.66), topR, 14),
          ...sampleCubic(topR, st(0.145, -0.45), st(0.172, -0.34), shR, 14),
          // 右翼三瓣圆润羽毛（保持原版优美弧度）
          ...sampleCubic(shR, st(0.38, -0.52), st(0.76, -0.68), rw1, 28),
          ...sampleCubic(rw1, st(1.00, -0.27), st(0.74, -0.20), rn1, 22),
          ...sampleCubic(rn1, st(0.72, -0.16), st(0.87, -0.14), rw2, 18),
          ...sampleCubic(rw2, st(0.78, 0.09), st(0.60, 0.10), rn2, 18),
          ...sampleCubic(rn2, st(0.57, 0.11), st(0.69, 0.15), rw3, 16),
          ...sampleCubic(rw3, st(0.55, 0.33), st(0.38, 0.25), waistR, 18),
          // 右下圆润小星脚 -> 上丝带右沿
          ...sampleCubic(waistR, st(0.31, 0.28), st(0.39, 0.35), footRa, 14),
          ...sampleCubic(footRa, st(0.355, 0.525), st(0.27, 0.535), footRb, 12),
          ...sampleCubic(footRb, st(0.14, 0.42), st(0.09, 0.34), bigNeckR, 12),
          // 丝带下行 -> 中号小星右半 -> 下丝带 -> 迷你小星整圈 -> 下丝带上行 -> 中号小星左半 -> 上丝带回大星
          ...sampleCubic(bigNeckR, neck1RC1, neck1RC2, mRight[0], 10),
          ...mRight,
          ...sampleCubic(mRight[mRight.length - 1], neck2RC1, neck2RC2, sLoop[0], 10),
          ...sLoop,
          ...sampleCubic(sLoop[sLoop.length - 1], neck2LC1, neck2LC2, mLeft[0], 10),
          ...mLeft,
          ...sampleCubic(mLeft[mLeft.length - 1], neck1LC1, neck1LC2, bigNeckL, 10),
          // 上丝带左沿 -> 左下圆润小星脚 -> 左星腰
          ...sampleCubic(bigNeckL, st(-0.09, 0.34), st(-0.14, 0.42), footLb, 12),
          ...sampleCubic(footLb, st(-0.27, 0.535), st(-0.355, 0.525), footLa, 12),
          ...sampleCubic(footLa, st(-0.39, 0.35), st(-0.31, 0.28), waistL, 14),
          // 左翼三瓣圆润羽毛（保持原版优美弧度）
          ...sampleCubic(waistL, st(-0.38, 0.25), st(-0.55, 0.33), lw3, 18),
          ...sampleCubic(lw3, st(-0.69, 0.15), st(-0.57, 0.11), ln2, 16),
          ...sampleCubic(ln2, st(-0.60, 0.10), st(-0.78, 0.09), lw2, 18),
          ...sampleCubic(lw2, st(-0.87, -0.14), st(-0.72, -0.16), ln1, 18),
          ...sampleCubic(ln1, st(-0.74, -0.20), st(-1.00, -0.27), lw1, 22),
          ...sampleCubic(lw1, st(-0.76, -0.68), st(-0.38, -0.52), shL, 28),
          // 左上星肩闭回顶部柔圆星冠
          ...sampleCubic(shL, st(-0.172, -0.34), st(-0.145, -0.45), topL, 14),
        ];

        const dense = denseNorm.map(([nx, ny]) => toPt(nx, ny));

        // 按等弧长重采样为 560 点，保证大星、翅膀与两颗垂坠小星都能细腻评分
        const cum = [0];
        for (let i = 1; i <= dense.length; i++) {
          const a = dense[i - 1], b = dense[i % dense.length];
          cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
        }
        const totalLen = cum[dense.length];
        const N = 560;
        const pts = [];
        let j = 0;
        for (let k = 0; k < N; k++) {
          const target = (k / N) * totalLen;
          while (j < dense.length - 1 && cum[j + 1] < target) j++;
          const seg = Math.max(0.0001, cum[j + 1] - cum[j]);
          const f = (target - cum[j]) / seg;
          const a = dense[j], b = dense[(j + 1) % dense.length];
          pts.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
        }

        // 主结构外峰（大星冠 + 左右各 3 片羽尖 + 左右星脚 = 9 个）
        const mainTips = [
          topMid,
          rw1, rw2, rw3,
          footRTip, footLTip,
          lw3, lw2, lw1,
        ].map(([nx, ny]) => toPt(nx, ny));

        // 主结构内折谷（星肩/星腰/羽凹口/双星脚底谷与迷你星底谷 = 11 个）
        const valleys = [
          shR, rn1, rn2, waistR,
          bigNeckR, sBotV, bigNeckL,
          waistL, ln2, ln1, shL,
        ].map(([nx, ny]) => toPt(nx, ny));

        // 垂坠两颗大小星星的 8 个圆角星尖（纳入通用 subTips 核验，防止偷懒切直跳过挂坠星）
        const subTips = [
          mArmR, mLegR,
          sArmR, sLegR, sLegL, sArmL,
          mLegL, mArmL,
        ].map(([nx, ny]) => toPt(nx, ny));

        // 内部极淡扁平水脉：大五芒星核放射线 + 翼根星棱 + 六道弯曲羽脉 + 两颗挂坠小星芒与丝带连光
        const innerArms = [];
        const addPolylineArm = normPts => {
          const segs = [];
          for (let i = 0; i < normPts.length - 1; i++) {
            const p0 = toPt(normPts[i][0], normPts[i][1]);
            const p1 = toPt(normPts[i + 1][0], normPts[i + 1][1]);
            segs.push({ x0: p0.x, y0: p0.y, x1: p1.x, y1: p1.y });
          }
          if (segs.length) innerArms.push({ segs, isPolyline: segs.length > 1 });
        };

        const sc = st(0, 0.02);
        addPolylineArm([sc, st(0, -0.46)]);
        addPolylineArm([sc, st(0.25, 0.36)]);
        addPolylineArm([sc, st(-0.25, 0.36)]);
        addPolylineArm([sc, st(0.38, -0.14)]);
        addPolylineArm([sc, st(-0.38, -0.14)]);
        addPolylineArm([shR, st(0.38, -0.14), waistR]);
        addPolylineArm([shL, st(-0.38, -0.14), waistL]);

        for (const sgn of [1, -1]) {
          addPolylineArm([
            ...sampleCubic(st(sgn * 0.38, -0.27), st(sgn * 0.58, -0.42), st(sgn * 0.74, -0.47), st(sgn * 0.84, -0.44), 10),
            st(sgn * 0.84, -0.44),
          ]);
          addPolylineArm([
            ...sampleCubic(st(sgn * 0.40, -0.08), st(sgn * 0.55, -0.10), st(sgn * 0.65, -0.09), st(sgn * 0.73, -0.05), 8),
            st(sgn * 0.73, -0.05),
          ]);
          addPolylineArm([
            ...sampleCubic(st(sgn * 0.34, 0.07), st(sgn * 0.44, 0.11), st(sgn * 0.50, 0.15), st(sgn * 0.56, 0.17), 6),
            st(sgn * 0.56, 0.17),
          ]);
        }

        // 丝带连光脉 + 两颗挂坠小星内部星芒（过关时金光顺势一路点亮两颗垂坠星）
        addPolylineArm([st(0, 0.22), [mCx, mCy - mR * 0.48]]);
        addPolylineArm([[mCx, mCy + mR * 0.45], [sCx, sCy - sR * 0.48]]);
        for (const [scx, scy, sr, srot] of [[mCx, mCy, mR, mRot], [sCx, sCy, sR, sRot]]) {
          for (let k = 0; k < 5; k++) {
            addPolylineArm([[scx, scy], starPt(scx, scy, sr, srot, k * 72, 0.58)]);
          }
        }

        const snapToContour = arr => arr.map(tp => {
          let best = tp, bestD = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const g = pts[i];
            const d = Math.hypot(tp.x - g.x, tp.y - g.y);
            if (d < bestD) { bestD = d; best = g; }
          }
          return { x: best.x, y: best.y };
        });

        const corePt = toPt(sc[0], sc[1]);
        return {
          pts,
          cx,
          cy,
          coreX: corePt.x,
          coreY: corePt.y,
          R,
          N,
          totalLen,
          mainTips: snapToContour(mainTips),
          valleys: snapToContour(valleys),
          subTips: snapToContour(subTips),
          innerArms,
          perfectTipsMin: 9,
          perfectValleysMin: 10,
          perfectSubTipsMin: 8,
          goodTipsMin: 7,
          goodValleysMin: 8,
          goodSubTipsMin: 6,
        };
      }

      // 离屏预渲染底图：粗、完全扁平、零立体感的清水浸湿水痕（清水把纸面微微浸湿浸暗的平水渍）
      // 无阴影、无高光白丝、无凸起水珠、无发光
      let waterBaseCv = null;
      function buildWaterBaseCanvas(cw, ch, dpr) {
        const off = document.createElement("canvas");
        off.width = Math.round(cw * dpr);
        off.height = Math.round(ch * dpr);
        const g = off.getContext("2d");
        g.setTransform(dpr, 0, 0, dpr, 0, 0);

        const pts = geom.pts;
        const traceContour = () => {
          g.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            if (i === 0) g.moveTo(p.x, p.y);
            else g.lineTo(p.x, p.y);
          }
          g.closePath();
        };

        // 1) 内部极浅扁平细水脉
        g.save();
        g.lineCap = "round";
        g.lineJoin = "round";
        g.beginPath();
        for (const arm of geom.innerArms) {
          for (const s of arm.segs) {
            g.moveTo(s.x0, s.y0);
            g.lineTo(s.x1, s.y1);
          }
        }
        g.strokeStyle = "rgba(138, 152, 160, 0.22)";
        g.lineWidth = 3.2;
        g.stroke();
        g.restore();

        // 2) 外圈粗扁平水痕：在独立临时离屏上做真实“水渍毛细晕边（外缘微深、中间通透湿润）”，完全零立体感
        const ringOff = document.createElement("canvas");
        ringOff.width = off.width;
        ringOff.height = off.height;
        const rg = ringOff.getContext("2d");
        rg.setTransform(dpr, 0, 0, dpr, 0, 0);
        rg.lineJoin = "round";
        rg.lineCap = "round";

        const traceRing = () => {
          rg.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const p = pts[i];
            if (i === 0) rg.moveTo(p.x, p.y);
            else rg.lineTo(p.x, p.y);
          }
          rg.closePath();
        };

        // 2a) 外层柔和渗水湿晕（像清水在纸面上微微洇开）
        traceRing();
        rg.strokeStyle = "rgba(150, 144, 134, 0.14)";
        rg.lineWidth = 15.5;
        rg.stroke();

        // 2b) 水痕毛细边缘（轻柔透明灰水色，完全平面不加任何阴影偏移）
        traceRing();
        rg.strokeStyle = "rgba(132, 148, 160, 0.35)";
        rg.lineWidth = 11.6;
        rg.stroke();

        // 2c) 轻轻镂空中央一部分不透明度，再填回清透平水体 → 形成真实“水迹边缘微深、中间扁平透底”的水痕感
        rg.save();
        rg.globalCompositeOperation = "destination-out";
        traceRing();
        rg.strokeStyle = "rgba(0, 0, 0, 0.48)";
        rg.lineWidth = 8.6;
        rg.stroke();
        rg.restore();

        traceRing();
        rg.strokeStyle = "rgba(216, 232, 242, 0.30)";
        rg.lineWidth = 8.6;
        rg.stroke();

        g.drawImage(ringOff, 0, 0, cw, ch);
        waterBaseCv = off;
      }

      let geom = null;
      let state = "ready"; // ready | drawing | failFade | blooming | summoned | done
      let rawPts = [];        // 用户自由手绘的真实坐标序列 [{x, y, t, dist}]
      let strokeGlitters = []; // 沿用户真实手绘线密集分布的闪闪金粉与微星芒
      let glitterSeed = 1;
      let strokeTotalLen = 0;
      let attempts = 0;
      let activePointerId = null;
      let bloomStartT = 0;
      let failFadeT = 0;
      let sparkles = [];
      let traceRaf = null;

      function clearUserStroke() {
        rawPts = [];
        strokeGlitters = [];
        strokeTotalLen = 0;
        glitterSeed = 1;
      }

      function syncCanvas() {
        const r = overlay.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.max(280, Math.round(r.width));
        const ch = Math.max(400, Math.round(r.height));
        const pw = Math.round(cw * dpr);
        const ph = Math.round(ch * dpr);
        if (cv.width !== pw || cv.height !== ph || !geom) {
          cv.width = pw;
          cv.height = ph;
          if (stepCfg.shape === "wingedStar") {
            const R = Math.min(cw * 0.385, ch * 0.245, 160);
            geom = buildWingedStarContour(cw * 0.5, ch * 0.50, R);
          } else {
            const R = Math.min(cw * 0.39, ch * 0.245, 166);
            geom = buildSnowflakeContour(cw * 0.5, ch * 0.495, R);
          }
          buildWaterBaseCanvas(cw, ch, dpr);
        }
        return { cw, ch, dpr };
      }

      function spawnGoldMotes(x, y, count = 2, burst = false) {
        const palette = ["#f2b830", "#ffd65c", "#ffea94", "#e5a01d"];
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = burst ? (20 + Math.random() * 52) : (5 + Math.random() * 14);
          sparkles.push({
            x: x + (Math.random() - 0.5) * 9,
            y: y + (Math.random() - 0.5) * 9,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - (burst ? 6 : 2),
            r: burst ? (3.0 + Math.random() * 4.2) : (1.8 + Math.random() * 2.8),
            t0: performance.now(),
            dur: burst ? (520 + Math.random() * 280) : (360 + Math.random() * 220),
            color: palette[Math.floor(Math.random() * palette.length)],
          });
        }
      }

      function drawGoldStar(x, y, r, fill, alpha) {
        if (alpha <= 0.02 || r <= 0.4) return;
        ctx2d.save();
        ctx2d.globalAlpha = alpha;
        ctx2d.translate(x, y);
        ctx2d.fillStyle = fill;
        ctx2d.beginPath();
        ctx2d.moveTo(0, -r);
        ctx2d.quadraticCurveTo(0, 0, r * 0.48, 0);
        ctx2d.quadraticCurveTo(0, 0, 0, r);
        ctx2d.quadraticCurveTo(0, 0, -r * 0.48, 0);
        ctx2d.quadraticCurveTo(0, 0, 0, -r);
        ctx2d.fill();
        ctx2d.restore();
      }

      // 沿用户亲手画出的真实新线段，密集撒出柔雾金粉与细碎金星（复刻闪闪全金笔刷质感）
      function appendStrokeGlitters(p0, p1) {
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1.2) return;
        const stepEvery = 3.2;
        const prevBucket = Math.floor(p0.dist / stepEvery);
        const currBucket = Math.floor(p1.dist / stepEvery);
        const goldColors = [
          "#e6a622", // 暖琥珀纯金（干净透亮不发褐）
          "#f5bd34", // 暖蜂蜜金
          "#ffd352", // 亮灿纯金
          "#ffe17a", // 闪耀浅金
          "#fff0aa", // 细闪香槟亮金（金光闪闪但不发死白）
        ];
        for (let b = prevBucket + 1; b <= currBucket; b++) {
          const targetD = b * stepEvery;
          const f = Math.min(1, Math.max(0, (targetD - p0.dist) / segLen));
          const cx = p0.x + dx * f;
          const cy = p0.y + dy * f;
          const count = 5;
          for (let k = 0; k < count; k++) {
            const sd = glitterSeed++;
            const ang = sRand(sd * 3.17) * Math.PI * 2;
            // 类高斯分布：大部分金粉紧贴笔芯，少量向外柔散成细腻闪金边
            const u = (sRand(sd * 7.31) + sRand(sd * 11.13)) * 0.5;
            const spread = u * u * 9.5;
            const isStar = sRand(sd * 17.9) > 0.87;
            const cIdx = Math.floor(sRand(sd * 23.7) * goldColors.length);
            strokeGlitters.push({
              x: cx + Math.cos(ang) * spread,
              y: cy + Math.sin(ang) * spread,
              r: isStar ? (2.2 + sRand(sd * 29.3) * 2.4) : (0.55 + sRand(sd * 31.1) * 1.15),
              isStar,
              color: goldColors[cIdx],
              baseA: isStar ? (0.68 + sRand(sd * 37.9) * 0.30) : (0.50 + (1 - spread / 10) * 0.44),
              phase: sRand(sd * 41.3) * Math.PI * 2,
              speed: 0.0045 + sRand(sd * 47.7) * 0.0065,
            });
          }
        }
      }

      // 绘出用户亲手画的“全金闪闪发光笔触”（细一号更趁手，无立体投影、无毛刺雪花，以后所有画画关卡通用）
      function drawGoldenSparkleStroke(now, alpha = 1, bloomP = 0) {
        if (rawPts.length < 2 || alpha <= 0.02) return;

        const traceFreehand = () => {
          ctx2d.beginPath();
          ctx2d.moveTo(rawPts[0].x, rawPts[0].y);
          if (rawPts.length === 2) {
            ctx2d.lineTo(rawPts[1].x, rawPts[1].y);
          } else {
            for (let i = 1; i < rawPts.length - 1; i++) {
              const mx = (rawPts[i].x + rawPts[i + 1].x) * 0.5;
              const my = (rawPts[i].y + rawPts[i + 1].y) * 0.5;
              ctx2d.quadraticCurveTo(rawPts[i].x, rawPts[i].y, mx, my);
            }
            const last = rawPts[rawPts.length - 1];
            ctx2d.lineTo(last.x, last.y);
          }
        };

        ctx2d.save();
        ctx2d.lineJoin = "round";
        ctx2d.lineCap = "round";
        ctx2d.globalAlpha = alpha;

        // 1) 柔和暖金外光晕（细一号仍保仙女棒金雾感）
        traceFreehand();
        ctx2d.strokeStyle = `rgba(252, 206, 72, ${(0.34 + bloomP * 0.22).toFixed(3)})`;
        ctx2d.lineWidth = 12.4 + bloomP * 3.8;
        ctx2d.shadowColor = "rgba(255, 212, 74, 0.78)";
        ctx2d.shadowBlur = 12 + bloomP * 7;
        ctx2d.stroke();

        // 2) 饱和纯金主光带
        traceFreehand();
        ctx2d.strokeStyle = `rgba(246, 194, 58, ${(0.78 + bloomP * 0.14).toFixed(3)})`;
        ctx2d.lineWidth = 6.0 + bloomP * 1.2;
        ctx2d.shadowColor = "rgba(255, 212, 78, 0.82)";
        ctx2d.shadowBlur = 5.5 + bloomP * 3.5;
        ctx2d.stroke();

        // 3) 亮灿浅金线芯（全金闪亮，不发死白）
        traceFreehand();
        ctx2d.shadowBlur = 3;
        ctx2d.strokeStyle = `rgba(255, 226, 114, ${(0.92 + bloomP * 0.08).toFixed(3)})`;
        ctx2d.lineWidth = 2.9 + bloomP * 0.6;
        ctx2d.stroke();

        traceFreehand();
        ctx2d.shadowBlur = 0;
        ctx2d.strokeStyle = "rgba(255, 240, 162, 0.72)";
        ctx2d.lineWidth = 1.25;
        ctx2d.stroke();

        // 4) 沿笔触四周实时闪烁的细碎金粉与微金星
        for (let i = 0; i < strokeGlitters.length; i++) {
          const gl = strokeGlitters[i];
          const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(now * gl.speed + gl.phase));
          const a = Math.min(1, alpha * gl.baseA * (tw + bloomP * 0.35));
          if (a <= 0.04) continue;
          if (gl.isStar) {
            drawGoldStar(gl.x, gl.y, gl.r * (0.78 + tw * 0.34 + bloomP * 0.25), gl.color, a);
          } else {
            ctx2d.globalAlpha = a;
            ctx2d.fillStyle = gl.color;
            ctx2d.beginPath();
            ctx2d.arc(gl.x, gl.y, gl.r, 0, Math.PI * 2);
            ctx2d.fill();
          }
        }

        ctx2d.restore();
      }

      // 终结过关时，内部水脉泛起一缕柔和暖金微光呼应
      function drawBloomInnerGold(bloomP) {
        if (!geom || bloomP <= 0.04) return;
        const p = Math.min(1, bloomP * 1.35);
        ctx2d.save();
        ctx2d.lineCap = "round";
        ctx2d.lineJoin = "round";
        ctx2d.strokeStyle = `rgba(248, 202, 74, ${(0.58 * p).toFixed(3)})`;
        ctx2d.lineWidth = 2.6;
        ctx2d.shadowColor = "rgba(255, 218, 92, 0.75)";
        ctx2d.shadowBlur = 6;
        for (const arm of geom.innerArms) {
          if (arm.isPolyline && arm.segs.length > 1) {
            const scaled = p * arm.segs.length;
            const fullCount = Math.floor(scaled);
            const rem = scaled - fullCount;
            ctx2d.beginPath();
            ctx2d.moveTo(arm.segs[0].x0, arm.segs[0].y0);
            for (let i = 0; i < arm.segs.length; i++) {
              const s = arm.segs[i];
              if (i < fullCount) {
                ctx2d.lineTo(s.x1, s.y1);
              } else if (i === fullCount && rem > 0.001) {
                ctx2d.lineTo(s.x0 + (s.x1 - s.x0) * rem, s.y0 + (s.y1 - s.y0) * rem);
                break;
              } else {
                break;
              }
            }
            ctx2d.stroke();
          } else {
            for (const s of arm.segs) {
              const ex = s.x0 + (s.x1 - s.x0) * p;
              const ey = s.y0 + (s.y1 - s.y0) * p;
              ctx2d.beginPath();
              ctx2d.moveTo(s.x0, s.y0);
              ctx2d.lineTo(ex, ey);
              ctx2d.stroke();
            }
          }
        }
        ctx2d.shadowBlur = 0;
        const coreX = typeof geom.coreX === "number" ? geom.coreX : geom.cx;
        const coreY = typeof geom.coreY === "number" ? geom.coreY : geom.cy;
        drawGoldStar(coreX, coreY, 10 * p, "#ffe484", p * 0.95);
        ctx2d.restore();
      }

      // 松手后对用户自由画出的整条轨迹做整体贴合度评分：
      // 误触或未画完半圈/明显未闭合 -> 轻融重画；
      // 只要一笔画完一整圈 -> 直接按准确率/覆盖率/尖角/内谷分 Perfect! / Good! / Oops!(扣1星) 三档并凝结道具
      function evaluateFreehandStroke() {
        if (!geom || rawPts.length < 10 || strokeTotalLen < 35) {
          return { status: "trivial", reason: "" };
        }
        if (strokeTotalLen < geom.totalLen * 0.42) {
          return { status: "incomplete", reason: "还没画完一整圈呢，顺着水痕一笔画完哦～" };
        }

        // 等步长（约 5px）重采样用户自由轨迹
        const uPts = [rawPts[0]];
        let acc = 0;
        for (let i = 1; i < rawPts.length; i++) {
          const a = rawPts[i - 1], b = rawPts[i];
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          acc += d;
          if (acc >= 5) {
            uPts.push(b);
            acc = 0;
          }
        }
        const lastRaw = rawPts[rawPts.length - 1];
        if (uPts[uPts.length - 1] !== lastRaw) uPts.push(lastRaw);

        // 1) 准确率（Precision）、平均偏离度（meanErr）与 92 分位偏离度（p92Err）：
        //    Perfect 档贴紧水痕本身半宽（~5.8px），杜绝随手飘偏/切角混满分；Good 档保留中度容错，明显乱画掉 Oops 扣星
        const precTol = Math.max(8.5, geom.R * 0.056);
        const goodPrecTol = Math.max(12.2, geom.R * 0.080);
        let onTrackCount = 0;
        let goodOnTrackCount = 0;
        let errSum = 0;
        const errs = [];
        for (let i = 0; i < uPts.length; i++) {
          const u = uPts[i];
          let minD = Infinity;
          for (let j = 0; j < geom.N; j++) {
            const g = geom.pts[j];
            const d = Math.hypot(u.x - g.x, u.y - g.y);
            if (d < minD) minD = d;
          }
          errs.push(minD);
          errSum += minD;
          if (minD <= precTol) onTrackCount++;
          if (minD <= goodPrecTol) goodOnTrackCount++;
        }
        errs.sort((a, b) => a - b);
        const precision = onTrackCount / uPts.length;
        const goodPrecision = goodOnTrackCount / uPts.length;
        const meanErr = errSum / uPts.length;
        const p92Err = errs[Math.min(errs.length - 1, Math.floor(errs.length * 0.92))];

        // 2) 覆盖率（Coverage）：不能偷懒切直或漏掉侧翼、羽毛与尾弧
        const covTol = Math.max(9.0, geom.R * 0.060);
        const goodCovTol = Math.max(12.8, geom.R * 0.084);
        let coveredCount = 0;
        let goodCoveredCount = 0;
        const sampleStep = 2;
        const checkedTotal = Math.ceil(geom.N / sampleStep);
        for (let j = 0; j < geom.N; j += sampleStep) {
          const g = geom.pts[j];
          let minD = Infinity;
          for (let i = 0; i < uPts.length; i++) {
            const u = uPts[i];
            const d = Math.hypot(u.x - g.x, u.y - g.y);
            if (d < minD) minD = d;
          }
          if (minD <= covTol) coveredCount++;
          if (minD <= goodCovTol) goodCoveredCount++;
        }
        const coverage = coveredCount / checkedTotal;
        const goodCoverage = goodCoveredCount / checkedTotal;

        // 3) 关键结构核验（锚点已贴合真实可见水痕）：主外尖角、内折谷与侧翼/挂坠小尖角均需老实拐到位
        const tipTol = Math.max(9.5, geom.R * 0.062);
        const valleyTol = Math.max(10.0, geom.R * 0.066);
        const subTipTol = Math.max(9.0, geom.R * 0.060);
        const goodTipTol = Math.max(13.5, geom.R * 0.088);
        const goodValleyTol = Math.max(14.0, geom.R * 0.092);
        const goodSubTipTol = Math.max(13.0, geom.R * 0.085);

        const countHits = (arr, tol) => {
          let hits = 0;
          for (const tp of arr) {
            let minD = Infinity;
            for (let i = 0; i < uPts.length; i++) {
              const d = Math.hypot(uPts[i].x - tp.x, uPts[i].y - tp.y);
              if (d < minD) minD = d;
            }
            if (minD <= tol) hits++;
          }
          return hits;
        };

        const subTips = Array.isArray(geom.subTips) ? geom.subTips : [];
        const tipsHit = countHits(geom.mainTips, tipTol);
        const valleysHit = countHits(geom.valleys, valleyTol);
        const subTipsHit = countHits(subTips, subTipTol);
        const goodTipsHit = countHits(geom.mainTips, goodTipTol);
        const goodValleysHit = countHits(geom.valleys, goodValleyTol);
        const goodSubTipsHit = countHits(subTips, goodSubTipTol);

        // 4) 起终点闭合检查：明显半途松手未画完才轻融重画，否则直接按三档定级
        const closeDist = Math.hypot(lastRaw.x - rawPts[0].x, lastRaw.y - rawPts[0].y);
        if (closeDist > Math.max(115, geom.R * 0.78) && goodCoverage < 0.55) {
          return { status: "incomplete", reason: "最后首尾接起来合拢一圈就好啦～" };
        }

        const pTipsMin = typeof geom.perfectTipsMin === "number" ? geom.perfectTipsMin : geom.mainTips.length;
        const pValMin = typeof geom.perfectValleysMin === "number" ? geom.perfectValleysMin : geom.valleys.length;
        const pSubMin = subTips.length > 0
          ? (typeof geom.perfectSubTipsMin === "number" ? geom.perfectSubTipsMin : Math.ceil(subTips.length * 0.90))
          : 0;
        const gTipsMin = typeof geom.goodTipsMin === "number" ? geom.goodTipsMin : Math.max(1, geom.mainTips.length - 1);
        const gValMin = typeof geom.goodValleysMin === "number" ? geom.goodValleysMin : Math.max(1, geom.valleys.length - 2);
        const gSubMin = subTips.length > 0
          ? (typeof geom.goodSubTipsMin === "number" ? geom.goodSubTipsMin : Math.ceil(subTips.length * 0.65))
          : 0;

        let grade = "oops";
        if (
          precision >= 0.93 &&
          coverage >= 0.93 &&
          meanErr <= Math.max(4.4, geom.R * 0.030) &&
          p92Err <= Math.max(8.8, geom.R * 0.058) &&
          tipsHit >= pTipsMin &&
          valleysHit >= pValMin &&
          subTipsHit >= pSubMin &&
          closeDist <= Math.max(18, geom.R * 0.12) &&
          strokeTotalLen >= geom.totalLen * 0.88 &&
          strokeTotalLen <= geom.totalLen * 1.16
        ) {
          grade = "perfect";
        } else if (
          goodPrecision >= 0.80 &&
          goodCoverage >= 0.80 &&
          meanErr <= Math.max(7.2, geom.R * 0.048) &&
          p92Err <= Math.max(14.0, geom.R * 0.092) &&
          goodTipsHit >= gTipsMin &&
          goodValleysHit >= gValMin &&
          goodSubTipsHit >= gSubMin &&
          closeDist <= Math.max(36, geom.R * 0.24) &&
          strokeTotalLen >= geom.totalLen * 0.74 &&
          strokeTotalLen <= geom.totalLen * 1.36
        ) {
          grade = "good";
        }

        return { status: "graded", grade, coverage, precision, meanErr, p92Err, tipsHit, valleysHit, subTipsHit };
      }

      function summonCrystalSnowflake() {
        if (!cookState) return;
        state = "summoned";
        if (traceRaf) { cancelAnimationFrame(traceRaf); traceRaf = null; }
        if (stepCfg.shape === "wingedStar") {
          const oldTray = document.getElementById("stuff-prep-tray");
          if (oldTray) oldTray.remove();
        }
        overlay.classList.add("fade-out");
        cookState.timers.push(setTimeout(() => {
          if (overlay.isConnected) overlay.remove();
        }, 420));

        const orb = document.createElement("div");
        orb.className = "special-tap-orb crystal-summoned";
        orb.id = stepCfg.orbId || "snow-orb";
        orb.innerHTML = `
          <div class="crystal-aura"></div>
          <img src="${stepCfg.orbImg}" alt="${stepCfg.orbAlt || "雪花"}">
          <span class="crystal-twinkle t1"></span>
          <span class="crystal-twinkle t2"></span>
          <span class="crystal-twinkle t3"></span>
          <span class="crystal-twinkle t4"></span>
          <span class="crystal-twinkle t5"></span>
        `;
        area.appendChild(orb);

        let clicked = false;
        const triggerDrop = e => {
          if (e) e.preventDefault();
          if (!cookState || clicked) return;
          clicked = true;
          state = "done";
          const or = orb.getBoundingClientRect();
          const fx = or.left + or.width * 0.5;
          const fy = or.top + or.height * 0.5;
          const targetEl =
            (stepCfg.targetId && document.getElementById(stepCfg.targetId)) ||
            document.getElementById("belly-ring") ||
            (ctx.circle && ctx.circle.zone) ||
            area;
          const tr = targetEl.getBoundingClientRect();
          const tx = tr.left + tr.width * 0.5;
          const ty = tr.top + tr.height * 0.5;

          SFX.win();
          const dropCount = stepCfg.dropPerTap || 7;
          for (let k = 0; k < dropCount; k++) {
            setTimeout(() => {
              spawnSparkleDrop(
                stepCfg.orbImg,
                fx + (Math.random() - 0.5) * 48,
                fy + (Math.random() - 0.5) * 18,
                tx,
                ty
              );
            }, k * 60);
          }
          orb.style.pointerEvents = "none";
          orb.classList.add("falling-out");
          setTimeout(() => orb.remove(), 280);

          if (stepCfg.toastDone) {
            window.HONGLIBA && window.HONGLIBA.toast(stepCfg.toastDone);
          }
          if (stepCfg.transformToImg && ctx.circle && ctx.circle.zone && ctx.circle.zone.isConnected) {
            spawnSteamBurst(tx, ty, 12);
            ctx.circle.zone.innerHTML = `<img class="base-plate" src="${stepCfg.transformToImg}" alt="" style="animation:piece-pop .48s ease;">`;
          } else {
            spawnSteamBurst(tx, ty, 6);
          }
          cookState.timers.push(setTimeout(() => onDone(), stepCfg.finishDelayMs || 1150));
        };
        orb.addEventListener("pointerdown", triggerDrop);
      }

      function completeOneStroke(res) {
        if (!cookState) return;
        const now = performance.now();
        const grade = (res && res.grade) || "good";
        state = "blooming";
        activePointerId = null;
        bloomStartT = now;

        const drawLeft = Math.random() < 0.5;
        showCookFeedback(grade, {
          targetEl: overlay,
          xRatio: drawLeft ? 0.31 : 0.69,
          yRatio: 0.24,
          tiltDeg: drawLeft ? -9 : 9,
          tiltJitter: 2.5,
          jitterX: 10,
          jitterY: 6,
          slotKey: "draw",
          durationMs: 960,
        });

        if (grade === "perfect") {
          SFX.ding();
          tone(1046, 0.14, "sine", 0.055, 0.02);
          tone(1318, 0.16, "sine", 0.055, 0.09);
          tone(1568, 0.22, "sine", 0.06, 0.16);
          window.HONGLIBA && window.HONGLIBA.toast("一气呵成！轮廓超贴合！");
        } else if (grade === "good") {
          SFX.ding();
          tone(1046, 0.12, "sine", 0.048, 0.02);
          tone(1318, 0.14, "sine", 0.048, 0.09);
          window.HONGLIBA && window.HONGLIBA.toast("画得不错！金光凝结啦～");
        } else {
          SFX.bad();
          cookState.stars = Math.max(1, cookState.stars - 1);
          updateCookHud();
          window.HONGLIBA && window.HONGLIBA.toast("轮廓偏得有点多，扣 1 颗星～");
        }

        if (hintEl) {
          hintEl.textContent = "金光闪耀凝结啦！";
          hintEl.classList.remove("warn");
        }
        for (const tp of geom.mainTips) {
          spawnGoldMotes(tp.x, tp.y, grade === "oops" ? 2 : 4, true);
        }

        cookState.timers.push(setTimeout(() => {
          summonCrystalSnowflake();
        }, 940));
      }

      function meltFailedStroke(reasonMsg, countAttempt) {
        activePointerId = null;
        if (countAttempt) attempts++;
        failFadeT = performance.now();
        state = "failFade";
        if (countAttempt) SFX.bad();
        if (hintEl && reasonMsg) {
          hintEl.textContent = reasonMsg;
          hintEl.classList.add("warn");
        }
        cookState.timers.push(setTimeout(() => {
          if (state === "failFade") {
            state = "ready";
            clearUserStroke();
            if (hintEl) {
              hintEl.textContent = stepCfg.hintText || "顺着水痕，自由一笔画完图案";
              hintEl.classList.remove("warn");
            }
          }
        }, 520));
      }

      function getCanvasPt(e) {
        const r = cv.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      }

      // 任意位置均可自由落笔，绝不强制起点，也不拉拽吸附
      cv.addEventListener("pointerdown", e => {
        if (!cookState || cookState.suspended) return;
        if (state !== "ready" && state !== "failFade") return;
        e.preventDefault();
        syncCanvas();
        const p = getCanvasPt(e);
        const now = performance.now();
        cv.setPointerCapture(e.pointerId);
        activePointerId = e.pointerId;
        clearUserStroke();
        rawPts.push({ x: p.x, y: p.y, t: now, dist: 0 });
        state = "drawing";
        if (hintEl) {
          hintEl.textContent = "自由画完一整圈再松手哦…";
          hintEl.classList.remove("warn");
        }
        SFX.pop();
        spawnGoldMotes(p.x, p.y, 3, false);
      });

      // 手指划到哪里，全金闪粉光痕就老老实实画到哪里，绝不中途判死打断
      cv.addEventListener("pointermove", e => {
        if (state !== "drawing" || e.pointerId !== activePointerId || !geom) return;
        e.preventDefault();
        const now = performance.now();
        const p = getCanvasPt(e);
        const prev = rawPts[rawPts.length - 1];
        const stepDist = Math.hypot(p.x - prev.x, p.y - prev.y);
        if (stepDist < 2.2) return;

        strokeTotalLen += stepDist;
        const curr = { x: p.x, y: p.y, t: now, dist: strokeTotalLen };
        rawPts.push(curr);
        appendStrokeGlitters(prev, curr);

        if (Math.random() < 0.42) {
          spawnGoldMotes(p.x, p.y, 1, false);
        }
      });

      // 只有等手指松开才整体核验
      const onUp = e => {
        if (state !== "drawing" || e.pointerId !== activePointerId) return;
        const res = evaluateFreehandStroke();
        if (res.status === "graded") {
          completeOneStroke(res);
        } else if (res.status === "trivial") {
          activePointerId = null;
          state = "ready";
          clearUserStroke();
          if (hintEl) {
            hintEl.textContent = stepCfg.hintText || "顺着水痕，自由一笔画完图案";
            hintEl.classList.remove("warn");
          }
        } else {
          meltFailedStroke(res.reason, false);
        }
      };
      cv.addEventListener("pointerup", onUp);
      cv.addEventListener("pointercancel", onUp);

      function renderTraceFrame(now) {
        if (!cookState || state === "summoned" || state === "done" || !cv.isConnected) return;
        const { cw, ch, dpr } = syncCanvas();
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, cw, ch);

        const bloomP = state === "blooming" ? Math.min(1, (now - bloomStartT) / 680) : 0;

        // 1) 粗、完全扁平、零立体感的清水水痕底图
        if (waterBaseCv) {
          ctx2d.drawImage(waterBaseCv, 0, 0, cw, ch);
        }

        // 2) 用户亲手自由画出的全金闪闪发光笔触
        if (state === "drawing") {
          drawGoldenSparkleStroke(now, 1, 0);
          const head = rawPts[rawPts.length - 1];
          if (head) {
            drawGoldStar(head.x, head.y, 7.2, "#ffdf6e", 0.96);
            drawGoldStar(head.x, head.y, 3.8, "#fff2b2", 0.98);
          }
        } else if (state === "failFade") {
          const fa = Math.max(0, 1 - (now - failFadeT) / 480);
          drawGoldenSparkleStroke(now, fa * 0.92, 0);
        } else if (state === "blooming") {
          drawBloomInnerGold(bloomP);
          drawGoldenSparkleStroke(now, 1, Math.sin(bloomP * Math.PI));
          ctx2d.save();
          ctx2d.strokeStyle = `rgba(255, 224, 108, ${((1 - bloomP) * 0.68).toFixed(3)})`;
          ctx2d.lineWidth = 2.4 * (1 - bloomP * 0.45);
          ctx2d.shadowColor = "rgba(255, 212, 74, 0.8)";
          ctx2d.shadowBlur = 8;
          ctx2d.beginPath();
          ctx2d.arc(geom.cx, geom.cy, geom.R * (0.35 + bloomP * 0.85), 0, Math.PI * 2);
          ctx2d.stroke();
          ctx2d.restore();
        }

        // 3) 飘散的闪耀金星尘
        sparkles = sparkles.filter(s => now - s.t0 < s.dur);
        for (const s of sparkles) {
          const t = (now - s.t0) / s.dur;
          const x = s.x + s.vx * t;
          const y = s.y + s.vy * t;
          const a = Math.sin(t * Math.PI);
          drawGoldStar(x, y, s.r * (0.68 + a * 0.45), s.color, a * 0.94);
        }

        traceRaf = requestAnimationFrame(renderTraceFrame);
        cookState.raf = traceRaf;
      }

      syncCanvas();
      traceRaf = requestAnimationFrame(renderTraceFrame);
      cookState.raf = traceRaf;
    },

    // ------------------------------------------------------------------
    // 9b. 彩虹棉花糖许愿画画组件（彩虹寿司便当专用，也可复用于后续许愿菜）
    //     阶段一：平水痕底图＋全金闪粉笔一笔画外圈（竹签→蝴蝶结→18个大小不一泡泡），
    //             松手统一判 Perfect! / Good! / Oops!，唯一会扣星/影响彩虹的一笔；
    //             结果写入 ctx.cottonCandyGrade 与 ctx.wishRainbow（不 Oops 即为 true）。
    //     阶段二：外圈凝结为通用闪金色，滑出底部五色马卡龙闪粉笔（粉红、橙杏、薄荷绿、
    //             天空蓝、薰衣草紫），内部五朵无缝叠层棉花云严格分区填色、空地不盖云，
    //             涂鸦不打分；点右下角金勾沿 18 个泡泡亮起彩虹星尘并进入下一步
    //             （若配置 stepCfg.orbImg 则与雪花/羽翼星一样召唤漂浮星星点落）。
    // ------------------------------------------------------------------
    drawCottonCandy(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const area = document.getElementById("cook-play-area");
      if (!stepCfg.keepStage) area.innerHTML = "";

      const overlay = document.createElement("div");
      overlay.className = "trace-veil-overlay";
      overlay.id = "trace-veil-overlay";
      overlay.innerHTML = `
        <canvas class="trace-veil-canvas" id="trace-veil-cv"></canvas>
        <div class="cc-palette-bar" id="cc-palette-bar"></div>
      `;
      area.appendChild(overlay);

      const cv = overlay.querySelector("#trace-veil-cv");
      const palEl = overlay.querySelector("#cc-palette-bar");
      const ctx2d = cv.getContext("2d");

      function sRand(seed) {
        const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
        return x - Math.floor(x);
      }

      const GOLD_PROFILE = {
        outerGlow: [252, 206, 72],
        outerShadow: "rgba(255, 212, 74, 0.78)",
        mainBand: [246, 194, 58],
        mainShadow: "rgba(255, 212, 78, 0.82)",
        brightCore: [255, 226, 114],
        filament: "rgba(255, 240, 162, 0.72)",
        glitters: ["#e6a622", "#f5bd34", "#ffd352", "#ffe17a", "#fff0aa"],
        tipOuter: "#ffdf6e",
        tipInner: "#fff2b2",
      };

      // 定稿五色马卡龙闪粉笔：粉红、橙杏、薄荷绿、天空蓝、薰衣草紫
      const MACARON_COLORS = [
        {
          id: "pink",
          swatch: "#f5b6cb",
          outerGlow: [247, 174, 201],
          outerShadow: "rgba(244, 152, 188, 0.74)",
          mainBand: [239, 148, 182],
          mainShadow: "rgba(244, 164, 196, 0.78)",
          brightCore: [255, 206, 225],
          filament: "rgba(255, 234, 243, 0.78)",
          glitters: ["#df7ea3", "#ee97b8", "#f6b4cd", "#ffd2e4", "#ffebf3"],
          tipOuter: "#f8b4cd",
          tipInner: "#ffe7f0",
        },
        {
          id: "apricot",
          swatch: "#fabf9b",
          outerGlow: [252, 184, 142],
          outerShadow: "rgba(246, 158, 108, 0.74)",
          mainBand: [244, 160, 114],
          mainShadow: "rgba(248, 174, 128, 0.78)",
          brightCore: [255, 218, 192],
          filament: "rgba(255, 238, 224, 0.78)",
          glitters: ["#e58752", "#f29f6e", "#fabb94", "#ffd5ba", "#ffebe0"],
          tipOuter: "#fabb92",
          tipInner: "#ffeae0",
        },
        {
          id: "mint",
          swatch: "#ade0cb",
          outerGlow: [162, 222, 198],
          outerShadow: "rgba(132, 208, 180, 0.72)",
          mainBand: [128, 204, 175],
          mainShadow: "rgba(150, 216, 190, 0.76)",
          brightCore: [194, 242, 224],
          filament: "rgba(228, 251, 242, 0.78)",
          glitters: ["#66ba9b", "#82ccb0", "#a4dfc8", "#c8f0e0", "#e6faf2"],
          tipOuter: "#a6e0ca",
          tipInner: "#e2faf1",
        },
        {
          id: "blue",
          swatch: "#a4c9ee",
          outerGlow: [158, 199, 240],
          outerShadow: "rgba(130, 182, 234, 0.74)",
          mainBand: [126, 179, 232],
          mainShadow: "rgba(148, 194, 240, 0.78)",
          brightCore: [192, 223, 252],
          filament: "rgba(225, 241, 255, 0.78)",
          glitters: ["#689fd8", "#82b4e6", "#a2caf0", "#c8e2fa", "#e6f3ff"],
          tipOuter: "#a2caf2",
          tipInner: "#e3f2ff",
        },
        {
          id: "lavender",
          swatch: "#c9b5ec",
          outerGlow: [198, 178, 238],
          outerShadow: "rgba(176, 150, 228, 0.74)",
          mainBand: [174, 148, 226],
          mainShadow: "rgba(190, 168, 236, 0.78)",
          brightCore: [220, 205, 252],
          filament: "rgba(240, 233, 255, 0.78)",
          glitters: ["#9679cb", "#ad92de", "#c5afed", "#ddd0f8", "#efeaff"],
          tipOuter: "#c8b3f0",
          tipInner: "#eee8ff",
        },
      ];

      // 定稿五朵无缝叠层棉花云（宽蓬云、圆团云、双峰云，从后到前叠放）
      const CLOUD_SHAPES = [
        [[-18, 6, 14], [-6, -5, 17], [9, -2, 15], [20, 7, 12], [-7, 10, 13], [8, 10, 13]],
        [[-16, 5, 15], [0, -6, 19], [16, 4, 14], [-6, 10, 13], [8, 10, 13]],
        [[-19, 6, 13], [-7, -2, 16], [7, -6, 17], [19, 5, 13], [-5, 10, 13], [9, 10, 12]],
      ];
      const FIVE_CLOUDS = [
        { cx: -38, cy: -40, s: 1.76, flip:  1, shape: 0 },
        { cx:  38, cy: -38, s: 1.74, flip: -1, shape: 2 },
        { cx: -40, cy:   8, s: 1.90, flip:  1, shape: 2 },
        { cx:  44, cy:  10, s: 1.76, flip:  1, shape: 0 },
        { cx:   0, cy:  26, s: 1.72, flip:  1, shape: 2 },
      ];

      function buildRingUnitPts() {
        const N = 18;
        const ws = [];
        let sum = 0;
        for (let k = 0; k < N; k++) {
          const w = 0.55 + sRand(k + 7) * 1.0;
          ws.push(w);
          sum += w;
        }
        const pts = [];
        let acc = 0;
        for (let k = 0; k < N; k++) {
          const a0 = acc / sum;
          const a1 = (acc + ws[k]) / sum;
          acc += ws[k];
          const amp = 7 + sRand(k) * 10 + ws[k] * 6;
          const base = 104 + (sRand(k + 40) - 0.5) * 12;
          for (let j = 0; j <= 20; j++) {
            const f = j / 20;
            const u = a0 + (a1 - a0) * f;
            const th = Math.PI / 2 + u * Math.PI * 2;
            const r = base + amp * Math.pow(Math.sin(f * Math.PI), 0.6);
            pts.push([Math.cos(th) * r * 1.12, Math.sin(th) * r * 0.96 - 8]);
          }
        }
        return pts;
      }

      function buildOutlineUnitPts(ringPts) {
        const pts = [];
        const P = (x, y) => pts.push([x, y]);
        // 竹签：从底往上到蝴蝶结中心 (0, 126)
        for (let i = 0; i <= 24; i++) P(0, 315 - i * 7.875);
        // 蝴蝶结左右两圈
        const loop = dir => {
          for (let i = 0; i <= 28; i++) {
            const t = (i / 28) * Math.PI * 2;
            P(dir * (24 - 24 * Math.cos(t)), 128 - 13 * Math.sin(t) * dir);
          }
        };
        loop(-1);
        loop(1);
        // 两条带弯小飘带
        const tail = dir => {
          P(dir * 6, 138);
          P(dir * 13, 152);
          P(dir * 17, 166);
          P(dir * 27, 180);
          P(dir * 19, 178);
          P(dir * 11, 166);
          P(dir * 6, 150);
          P(0, 130);
        };
        tail(-1);
        tail(1);
        // 接上外圈底口并绕 18 个泡泡一周
        P(0, 118);
        P(0, 108);
        for (let i = 0; i < ringPts.length; i++) P(ringPts[i][0], ringPts[i][1]);
        return pts;
      }

      function buildCottonCandyGeom(cw, ch) {
        const S = Math.min(cw / 292, ch / 605);
        const CX = cw * 0.5;
        const CY = ch * 0.375;
        const toPt = ([x, y]) => ({ x: CX + x * S, y: CY + y * S });

        const ringUnit = buildRingUnitPts();
        const outlineUnit = buildOutlineUnitPts(ringUnit);
        const rawOutline = outlineUnit.map(toPt);
        const ringScreen = ringUnit.map(toPt);

        const cum = [0];
        for (let i = 1; i < rawOutline.length; i++) {
          const a = rawOutline[i - 1], b = rawOutline[i];
          cum.push(cum[i - 1] + Math.hypot(b.x - a.x, b.y - a.y));
        }
        const totalLen = cum[cum.length - 1];
        const N = 560;
        const pts = [];
        let j = 0;
        for (let k = 0; k < N; k++) {
          const target = (k / (N - 1)) * totalLen;
          while (j < rawOutline.length - 2 && cum[j + 1] < target) j++;
          const seg = Math.max(0.0001, cum[j + 1] - cum[j]);
          const f = (target - cum[j]) / seg;
          const a = rawOutline[j], b = rawOutline[j + 1];
          pts.push({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f });
        }

        const regionPath = new Path2D();
        ringScreen.forEach((p, i) => (i ? regionPath.lineTo(p.x, p.y) : regionPath.moveTo(p.x, p.y)));
        regionPath.closePath();

        const cloudPaths = FIVE_CLOUDS.map(c => {
          const p = new Path2D();
          const s = c.s * S;
          const puffs = CLOUD_SHAPES[c.shape || 0];
          for (const [px, py, r] of puffs) {
            const X = CX + (c.cx + px * c.flip * c.s) * S;
            const Y = CY + (c.cy + py * c.s) * S;
            p.moveTo(X + r * s, Y);
            p.arc(X, Y, r * s, 0, Math.PI * 2);
          }
          return p;
        });

        const anchorUnit = [
          [0, 305], [0, 220],
          [-44, 128], [44, 128],
          [-23, 174], [23, 174],
          [-118, -8], [118, -8],
          [0, -112],
          [-86, -82], [86, -82],
          [-88, 68], [88, 68],
        ];
        const anchors = anchorUnit.map(([ux, uy]) => {
          const tp = toPt([ux, uy]);
          let best = tp, bestD = Infinity;
          for (let i = 0; i < pts.length; i++) {
            const d = Math.hypot(tp.x - pts[i].x, tp.y - pts[i].y);
            if (d < bestD) { bestD = d; best = pts[i]; }
          }
          return { x: best.x, y: best.y };
        });

        const outlineGlitters = [];
        for (let i = 0; i < pts.length; i += 4) {
          const p = pts[i];
          for (let k = 0; k < 2; k++) {
            const sd = i * 7 + k * 31 + 5;
            const ang = sRand(sd * 3.17) * Math.PI * 2;
            const u = (sRand(sd * 7.31) + sRand(sd * 11.13)) * 0.5;
            const spread = u * u * 7.5;
            const isStar = sRand(sd * 17.9) > 0.84;
            const cIdx = Math.floor(sRand(sd * 23.7) * GOLD_PROFILE.glitters.length);
            outlineGlitters.push({
              x: p.x + Math.cos(ang) * spread,
              y: p.y + Math.sin(ang) * spread,
              r: isStar ? (2.0 + sRand(sd * 29.3) * 2.1) : (0.55 + sRand(sd * 31.1) * 1.0),
              isStar,
              color: GOLD_PROFILE.glitters[cIdx],
              baseA: isStar ? (0.62 + sRand(sd * 37.9) * 0.32) : (0.45 + (1 - spread / 8) * 0.42),
              phase: sRand(sd * 41.3) * Math.PI * 2,
              speed: 0.004 + sRand(sd * 47.7) * 0.0055,
            });
          }
        }

        return {
          S, CX, CY,
          R: 112 * S,
          pts, N, totalLen,
          ringScreen, regionPath, cloudPaths, anchors, outlineGlitters,
        };
      }

      let cw = 0, ch = 0, dpr = 1;
      let geom = null;
      let waterBaseCv = null;
      let cloudOutlineCv = null;
      let paintCv = null, pctx = null;
      let liveCv = null, lctx = null;

      let state = "traceReady"; // traceReady | tracing | failFade | blooming | coloring | celebrating | summoned | done
      let activeColorIdx = 0;
      let activePointerId = null;
      let rawPts = [];
      let traceGlitters = [];
      let glitterSeed = 1;
      let traceTotalLen = 0;
      let failFadeT = 0;
      let bloomStartT = 0;
      let celebrateStartT = 0;
      let colorZone = -2;
      let livePts = [];
      let liveTotalLen = 0;
      let zoneGlitters = {};
      let sparkles = [];
      let traceRaf = null;
      let finished = false;

      function getZoneGlitters(z) {
        const k = String(z);
        if (!zoneGlitters[k]) zoneGlitters[k] = [];
        return zoneGlitters[k];
      }
      function getZoneCap(z) {
        return z === -1 ? 480 : 240;
      }

      function clearTraceStroke() {
        rawPts = [];
        traceGlitters = [];
        traceTotalLen = 0;
        glitterSeed = 1;
      }

      function clearColorPaint() {
        if (pctx) {
          pctx.save();
          pctx.setTransform(1, 0, 0, 1, 0, 0);
          pctx.clearRect(0, 0, paintCv.width, paintCv.height);
          pctx.restore();
        }
        if (lctx) {
          lctx.save();
          lctx.setTransform(1, 0, 0, 1, 0, 0);
          lctx.clearRect(0, 0, liveCv.width, liveCv.height);
          lctx.restore();
        }
        livePts = [];
        liveTotalLen = 0;
        zoneGlitters = {};
        colorZone = -2;
      }

      function buildWaterBaseCanvas() {
        const off = document.createElement("canvas");
        off.width = Math.round(cw * dpr);
        off.height = Math.round(ch * dpr);
        const g = off.getContext("2d");
        g.setTransform(dpr, 0, 0, dpr, 0, 0);

        const ringOff = document.createElement("canvas");
        ringOff.width = off.width;
        ringOff.height = off.height;
        const rg = ringOff.getContext("2d");
        rg.setTransform(dpr, 0, 0, dpr, 0, 0);
        rg.lineJoin = "round";
        rg.lineCap = "round";

        const tracePath = () => {
          rg.beginPath();
          for (let i = 0; i < geom.pts.length; i++) {
            const p = geom.pts[i];
            if (i === 0) rg.moveTo(p.x, p.y);
            else rg.lineTo(p.x, p.y);
          }
        };

        tracePath();
        rg.strokeStyle = "rgba(150, 144, 134, 0.14)";
        rg.lineWidth = 14.5;
        rg.stroke();

        tracePath();
        rg.strokeStyle = "rgba(132, 148, 160, 0.34)";
        rg.lineWidth = 10.6;
        rg.stroke();

        rg.save();
        rg.globalCompositeOperation = "destination-out";
        tracePath();
        rg.strokeStyle = "rgba(0, 0, 0, 0.48)";
        rg.lineWidth = 7.6;
        rg.stroke();
        rg.restore();

        tracePath();
        rg.strokeStyle = "rgba(216, 232, 242, 0.30)";
        rg.lineWidth = 7.6;
        rg.stroke();

        g.drawImage(ringOff, 0, 0, cw, ch);
        waterBaseCv = off;
      }

      function buildCloudOutlineCanvas() {
        const off = document.createElement("canvas");
        off.width = Math.round(cw * dpr);
        off.height = Math.round(ch * dpr);
        const ox = off.getContext("2d");
        ox.setTransform(dpr, 0, 0, dpr, 0, 0);
        ox.save();
        ox.clip(geom.regionPath);
        for (const cp of geom.cloudPaths) {
          ox.save();
          ox.globalCompositeOperation = "destination-out";
          ox.fillStyle = "#000";
          ox.fill(cp);
          ox.restore();

          const single = document.createElement("canvas");
          single.width = off.width;
          single.height = off.height;
          const sx = single.getContext("2d");
          sx.setTransform(dpr, 0, 0, dpr, 0, 0);
          sx.strokeStyle = "rgba(192, 170, 152, 0.85)";
          sx.lineWidth = 3.2;
          sx.lineJoin = "round";
          sx.lineCap = "round";
          sx.stroke(cp);
          sx.globalCompositeOperation = "destination-out";
          sx.fill(cp);
          ox.drawImage(single, 0, 0, cw, ch);
        }
        ox.restore();
        cloudOutlineCv = off;
      }

      function initPaintBuffers() {
        const mk = () => {
          const c = document.createElement("canvas");
          c.width = Math.round(cw * dpr);
          c.height = Math.round(ch * dpr);
          return c;
        };
        paintCv = mk();
        pctx = paintCv.getContext("2d");
        pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        liveCv = mk();
        lctx = liveCv.getContext("2d");
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function syncCanvas(forceRebuild = false) {
        const r = overlay.getBoundingClientRect();
        const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
        const nextW = Math.max(280, Math.round(r.width));
        const nextH = Math.max(400, Math.round(r.height));
        const pw = Math.round(nextW * nextDpr);
        const ph = Math.round(nextH * nextDpr);
        if (forceRebuild || cv.width !== pw || cv.height !== ph || !geom) {
          cw = nextW;
          ch = nextH;
          dpr = nextDpr;
          cv.width = pw;
          cv.height = ph;
          geom = buildCottonCandyGeom(cw, ch);
          buildWaterBaseCanvas();
          buildCloudOutlineCanvas();
          initPaintBuffers();
          zoneGlitters = {};
          clearTraceStroke();
        }
      }

      function drawStarShape(g, x, y, r, fill, alpha) {
        if (alpha <= 0.02 || r <= 0.4) return;
        g.save();
        g.globalAlpha = alpha;
        g.translate(x, y);
        g.fillStyle = fill;
        g.beginPath();
        g.moveTo(0, -r);
        g.quadraticCurveTo(0, 0, r * 0.48, 0);
        g.quadraticCurveTo(0, 0, 0, r);
        g.quadraticCurveTo(0, 0, -r * 0.48, 0);
        g.quadraticCurveTo(0, 0, 0, -r);
        g.fill();
        g.restore();
      }

      function spawnMotes(x, y, palette, count = 2, burst = false) {
        for (let i = 0; i < count; i++) {
          const a = Math.random() * Math.PI * 2;
          const sp = burst ? (22 + Math.random() * 54) : (6 + Math.random() * 15);
          sparkles.push({
            x: x + (Math.random() - 0.5) * 9,
            y: y + (Math.random() - 0.5) * 9,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - (burst ? 6 : 2),
            r: burst ? (3.0 + Math.random() * 4.2) : (1.8 + Math.random() * 2.8),
            t0: performance.now(),
            dur: burst ? (520 + Math.random() * 280) : (360 + Math.random() * 220),
            color: palette[Math.floor(Math.random() * palette.length)],
          });
        }
      }

      function traceSmoothPolyline(g, pts) {
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        if (pts.length === 1) {
          g.lineTo(pts[0].x + 0.5, pts[0].y + 0.5);
        } else if (pts.length === 2) {
          g.lineTo(pts[1].x, pts[1].y);
        } else {
          for (let i = 1; i < pts.length - 1; i++) {
            const mx = (pts[i].x + pts[i + 1].x) * 0.5;
            const my = (pts[i].y + pts[i + 1].y) * 0.5;
            g.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
          }
          const last = pts[pts.length - 1];
          g.lineTo(last.x, last.y);
        }
      }

      function drawSparkleRibbon(g, pts, profile, alpha = 1, bloomP = 0, scale = 1, softFill = false) {
        if (!pts.length || alpha <= 0.02) return;
        const [or, og, ob] = profile.outerGlow;
        const [mr, mg, mb] = profile.mainBand;
        const [cr, cg, cb] = profile.brightCore;

        g.save();
        g.lineJoin = "round";
        g.lineCap = "round";
        g.globalAlpha = alpha;

        traceSmoothPolyline(g, pts);
        g.strokeStyle = `rgba(${or}, ${og}, ${ob}, ${(softFill ? 0.44 : 0.34 + bloomP * 0.22).toFixed(3)})`;
        g.lineWidth = (softFill ? 14.5 : (12.4 + bloomP * 3.8)) * scale;
        g.shadowColor = profile.outerShadow;
        g.shadowBlur = (12 + bloomP * 7) * Math.min(1.25, scale);
        g.stroke();

        traceSmoothPolyline(g, pts);
        g.strokeStyle = `rgba(${mr}, ${mg}, ${mb}, ${(softFill ? 0.72 : 0.78 + bloomP * 0.14).toFixed(3)})`;
        g.lineWidth = (softFill ? 8.8 : (6.0 + bloomP * 1.2)) * scale;
        g.shadowColor = profile.mainShadow;
        g.shadowBlur = (5.5 + bloomP * 3.5) * Math.min(1.25, scale);
        g.stroke();

        traceSmoothPolyline(g, pts);
        g.shadowBlur = softFill ? 4 : 3;
        g.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${(softFill ? 0.56 : 0.92 + bloomP * 0.08).toFixed(3)})`;
        g.lineWidth = (softFill ? 4.2 : (2.9 + bloomP * 0.6)) * scale;
        g.stroke();

        traceSmoothPolyline(g, pts);
        g.shadowBlur = 0;
        g.strokeStyle = softFill ? `rgba(${cr}, ${cg}, ${cb}, 0.42)` : profile.filament;
        g.lineWidth = (softFill ? 1.6 : 1.25) * scale;
        g.stroke();

        g.restore();
      }

      function renderGlitterList(g, list, now, alpha = 1, bloomP = 0) {
        if (!list.length || alpha <= 0.02) return;
        g.save();
        for (let i = 0; i < list.length; i++) {
          const gl = list[i];
          const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(now * gl.speed + gl.phase));
          const a = Math.min(1, alpha * gl.baseA * (tw + bloomP * 0.35));
          if (a <= 0.04) continue;
          if (gl.isStar) {
            drawStarShape(g, gl.x, gl.y, gl.r * (0.78 + tw * 0.34 + bloomP * 0.25), gl.color, a);
          } else {
            g.globalAlpha = a;
            g.fillStyle = gl.color;
            g.beginPath();
            g.arc(gl.x, gl.y, gl.r, 0, Math.PI * 2);
            g.fill();
          }
        }
        g.restore();
      }

      function appendGlittersAlongSeg(targetArr, p0, p1, palette, spreadMax, filterFn, maxCap) {
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const segLen = Math.hypot(dx, dy);
        if (segLen < 1.2) return;
        const stepEvery = spreadMax > 10 ? 5.2 : 3.2;
        const prevBucket = Math.floor(p0.dist / stepEvery);
        const currBucket = Math.floor(p1.dist / stepEvery);
        const count = spreadMax > 10 ? 4 : 5;
        for (let b = prevBucket + 1; b <= currBucket; b++) {
          const targetD = b * stepEvery;
          const f = Math.min(1, Math.max(0, (targetD - p0.dist) / segLen));
          const cx = p0.x + dx * f;
          const cy = p0.y + dy * f;
          for (let k = 0; k < count; k++) {
            const sd = glitterSeed++;
            const ang = sRand(sd * 3.17) * Math.PI * 2;
            const u = (sRand(sd * 7.31) + sRand(sd * 11.13)) * 0.5;
            const spread = u * u * spreadMax;
            const gx = cx + Math.cos(ang) * spread;
            const gy = cy + Math.sin(ang) * spread;
            if (filterFn && !filterFn(gx, gy)) continue;
            const isStar = sRand(sd * 17.9) > 0.85;
            const cIdx = Math.floor(sRand(sd * 23.7) * palette.length);
            targetArr.push({
              x: gx,
              y: gy,
              r: isStar ? (2.2 + sRand(sd * 29.3) * 2.4) : (0.6 + sRand(sd * 31.1) * 1.15),
              isStar,
              color: palette[cIdx],
              baseA: isStar ? (0.66 + sRand(sd * 37.9) * 0.30) : (0.48 + (1 - spread / (spreadMax + 1)) * 0.42),
              phase: sRand(sd * 41.3) * Math.PI * 2,
              speed: 0.0045 + sRand(sd * 47.7) * 0.0065,
            });
          }
        }
        if (maxCap && targetArr.length > maxCap) {
          targetArr.splice(0, targetArr.length - maxCap);
        }
      }

      function detectZone(x, y) {
        ctx2d.save();
        ctx2d.setTransform(1, 0, 0, 1, 0, 0);
        if (!ctx2d.isPointInPath(geom.regionPath, x, y)) {
          ctx2d.restore();
          return -2;
        }
        for (let i = geom.cloudPaths.length - 1; i >= 0; i--) {
          if (ctx2d.isPointInPath(geom.cloudPaths[i], x, y)) {
            ctx2d.restore();
            return i;
          }
        }
        ctx2d.restore();
        return -1;
      }

      function isPointInZone(x, y, zone) {
        ctx2d.save();
        ctx2d.setTransform(1, 0, 0, 1, 0, 0);
        let ok = false;
        if (ctx2d.isPointInPath(geom.regionPath, x, y)) {
          if (zone >= 0) {
            ok = ctx2d.isPointInPath(geom.cloudPaths[zone], x, y);
            if (ok) {
              for (let j = zone + 1; j < geom.cloudPaths.length; j++) {
                if (ctx2d.isPointInPath(geom.cloudPaths[j], x, y)) { ok = false; break; }
              }
            }
          } else if (zone === -1) {
            ok = !geom.cloudPaths.some(cp => ctx2d.isPointInPath(cp, x, y));
          }
        }
        ctx2d.restore();
        return ok;
      }

      function renderLiveColorStroke() {
        lctx.save();
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, liveCv.width, liveCv.height);
        lctx.restore();
        if (!livePts.length || colorZone < -1) return;

        const prof = MACARON_COLORS[activeColorIdx];
        lctx.save();
        lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        lctx.clip(geom.regionPath);
        if (colorZone >= 0) lctx.clip(geom.cloudPaths[colorZone]);
        drawSparkleRibbon(lctx, livePts, prof, 0.94, 0, 1.82, true);

        lctx.shadowBlur = 0;
        lctx.globalCompositeOperation = "destination-out";
        lctx.fillStyle = "#000";
        const startIdx = colorZone === -1 ? 0 : colorZone + 1;
        for (let j = startIdx; j < geom.cloudPaths.length; j++) {
          lctx.fill(geom.cloudPaths[j]);
        }
        lctx.restore();
      }

      function commitLiveColorStroke() {
        if (!livePts.length || colorZone < -1) return;
        renderLiveColorStroke();
        pctx.save();
        pctx.setTransform(1, 0, 0, 1, 0, 0);
        pctx.drawImage(liveCv, 0, 0);
        pctx.restore();

        lctx.save();
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, liveCv.width, liveCv.height);
        lctx.restore();
        livePts = [];
        liveTotalLen = 0;
        colorZone = -2;
      }

      function evaluateOuterStroke() {
        if (!geom || rawPts.length < 10 || traceTotalLen < 40) {
          return { status: "trivial" };
        }
        if (traceTotalLen < geom.totalLen * 0.42) {
          return { status: "incomplete" };
        }

        const uPts = [rawPts[0]];
        let acc = 0;
        for (let i = 1; i < rawPts.length; i++) {
          const a = rawPts[i - 1], b = rawPts[i];
          const d = Math.hypot(b.x - a.x, b.y - a.y);
          acc += d;
          if (acc >= 5) {
            uPts.push(b);
            acc = 0;
          }
        }
        const lastRaw = rawPts[rawPts.length - 1];
        if (uPts[uPts.length - 1] !== lastRaw) uPts.push(lastRaw);

        const precTol = Math.max(10.5, geom.R * 0.088);
        const goodPrecTol = Math.max(16.0, geom.R * 0.135);
        let onTrack = 0, goodOnTrack = 0, errSum = 0;
        for (let i = 0; i < uPts.length; i++) {
          const u = uPts[i];
          let minD = Infinity;
          for (let j = 0; j < geom.N; j += 2) {
            const g = geom.pts[j];
            const d = Math.hypot(u.x - g.x, u.y - g.y);
            if (d < minD) minD = d;
          }
          errSum += minD;
          if (minD <= precTol) onTrack++;
          if (minD <= goodPrecTol) goodOnTrack++;
        }
        const precision = onTrack / uPts.length;
        const goodPrecision = goodOnTrack / uPts.length;
        const meanErr = errSum / uPts.length;

        const covTol = Math.max(11.5, geom.R * 0.095);
        const goodCovTol = Math.max(17.5, geom.R * 0.145);
        let cov = 0, goodCov = 0;
        const step = 3;
        const checked = Math.ceil(geom.N / step);
        for (let j = 0; j < geom.N; j += step) {
          const g = geom.pts[j];
          let minD = Infinity;
          for (let i = 0; i < uPts.length; i++) {
            const u = uPts[i];
            const d = Math.hypot(u.x - g.x, u.y - g.y);
            if (d < minD) minD = d;
          }
          if (minD <= covTol) cov++;
          if (minD <= goodCovTol) goodCov++;
        }
        const coverage = cov / checked;
        const goodCoverage = goodCov / checked;

        if (goodCoverage < 0.48) {
          return { status: "incomplete" };
        }

        const anchorTol = Math.max(16, geom.R * 0.13);
        let hits = 0;
        for (const a of geom.anchors) {
          let minD = Infinity;
          for (let i = 0; i < uPts.length; i++) {
            const d = Math.hypot(uPts[i].x - a.x, uPts[i].y - a.y);
            if (d < minD) minD = d;
          }
          if (minD <= anchorTol) hits++;
        }

        let grade = "oops";
        if (
          precision >= 0.88 &&
          coverage >= 0.86 &&
          meanErr <= Math.max(6.2, geom.R * 0.052) &&
          hits >= geom.anchors.length - 1
        ) {
          grade = "perfect";
        } else if (
          goodPrecision >= 0.74 &&
          goodCoverage >= 0.72 &&
          meanErr <= Math.max(10.8, geom.R * 0.092) &&
          hits >= geom.anchors.length - 3
        ) {
          grade = "good";
        }
        return { status: "graded", grade };
      }

      const onResize = () => {
        if (!cv.isConnected || state === "done") {
          window.removeEventListener("resize", onResize);
          return;
        }
        syncCanvas(true);
      };
      window.addEventListener("resize", onResize);

      function cleanupAndFinish() {
        window.removeEventListener("resize", onResize);
        if (traceRaf) { cancelAnimationFrame(traceRaf); traceRaf = null; }
        overlay.classList.add("fade-out");
        cookState.timers.push(setTimeout(() => {
          if (overlay.isConnected) overlay.remove();
        }, 420));

        // 若配置了 orbImg，则与雪花/羽翼星一致召唤漂浮星星点落；否则直接收尾进下一步
        if (stepCfg.orbImg) {
          state = "summoned";
          const orb = document.createElement("div");
          orb.className = "special-tap-orb crystal-summoned";
          orb.id = stepCfg.orbId || "cotton-star-orb";
          orb.innerHTML = `
            <div class="crystal-aura"></div>
            <img src="${stepCfg.orbImg}" alt="${stepCfg.orbAlt || "星星"}">
            <span class="crystal-twinkle t1"></span>
            <span class="crystal-twinkle t2"></span>
            <span class="crystal-twinkle t3"></span>
            <span class="crystal-twinkle t4"></span>
            <span class="crystal-twinkle t5"></span>
          `;
          area.appendChild(orb);

          let clicked = false;
          orb.addEventListener("pointerdown", e => {
            if (e) e.preventDefault();
            if (!cookState || clicked) return;
            clicked = true;
            state = "done";
            const or = orb.getBoundingClientRect();
            const fx = or.left + or.width * 0.5;
            const fy = or.top + or.height * 0.5;
            const targetEl = (stepCfg.targetId && document.getElementById(stepCfg.targetId)) || area;
            const tr = targetEl.getBoundingClientRect();
            const tx = tr.left + tr.width * 0.5;
            const ty = tr.top + tr.height * 0.5;
            SFX.win();
            const dropCount = stepCfg.dropPerTap || 6;
            for (let k = 0; k < dropCount; k++) {
              setTimeout(() => {
                spawnSparkleDrop(
                  stepCfg.orbImg,
                  fx + (Math.random() - 0.5) * 48,
                  fy + (Math.random() - 0.5) * 18,
                  tx,
                  ty
                );
              }, k * 60);
            }
            orb.style.pointerEvents = "none";
            orb.classList.add("falling-out");
            setTimeout(() => orb.remove(), 280);
            spawnSteamBurst(tx, ty, 6);
            cookState.timers.push(setTimeout(() => onDone(), stepCfg.finishDelayMs || 920));
          });
          return;
        }

        state = "done";
        cookState.timers.push(setTimeout(() => onDone(), stepCfg.finishDelayMs || 460));
      }

      function buildPalette() {
        palEl.innerHTML = "";
        MACARON_COLORS.forEach((c, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cc-swatch" + (idx === activeColorIdx ? " on" : "");
          btn.style.background = c.swatch;
          btn.setAttribute("aria-label", c.id);
          btn.onclick = () => {
            if (!cookState || cookState.suspended || finished) return;
            SFX.pop();
            activeColorIdx = idx;
            palEl.querySelectorAll(".cc-swatch").forEach((el, i) => el.classList.toggle("on", i === idx));
          };
          palEl.appendChild(btn);
        });

        const clr = document.createElement("button");
        clr.type = "button";
        clr.className = "cc-tool-btn";
        clr.setAttribute("aria-label", "清空重涂");
        clr.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><polyline points="3 4 3 9 8 9"/></svg>';
        clr.onclick = () => {
          if (!cookState || cookState.suspended || finished) return;
          SFX.pop();
          clearColorPaint();
          state = "coloring";
        };
        palEl.appendChild(clr);

        const doneBtn = document.createElement("button");
        doneBtn.type = "button";
        doneBtn.className = "cc-tool-btn done";
        doneBtn.setAttribute("aria-label", "完成");
        doneBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
        doneBtn.onclick = () => {
          if (!cookState || cookState.suspended || finished) return;
          finished = true;
          palEl.classList.remove("show");
          SFX.win();
          state = "celebrating";
          celebrateStartT = performance.now();
          try { ctx.cottonCandyDataUrl = cv.toDataURL("image/png"); } catch (_) {}

          // 沿 18 个泡泡绕一圈亮起马卡龙彩虹星尘
          const ring = geom.ringScreen;
          const step = Math.max(1, Math.floor(ring.length / 18));
          for (let k = 0; k < 18; k++) {
            const pt = ring[(k * step) % ring.length];
            const prof = MACARON_COLORS[k % MACARON_COLORS.length];
            cookState.timers.push(setTimeout(() => {
              spawnMotes(pt.x, pt.y, prof.glitters, 3, true);
            }, k * 38));
          }
          cookState.timers.push(setTimeout(() => {
            if (cookState) cleanupAndFinish();
          }, 980));
        };
        palEl.appendChild(doneBtn);
      }

      function getCanvasPt(e) {
        const r = cv.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      }

      cv.addEventListener("pointerdown", e => {
        if (!cookState || cookState.suspended || finished) return;
        e.preventDefault();
        syncCanvas();
        const p = getCanvasPt(e);

        if (state === "traceReady" || state === "failFade") {
          cv.setPointerCapture(e.pointerId);
          activePointerId = e.pointerId;
          clearTraceStroke();
          rawPts.push({ x: p.x, y: p.y, dist: 0 });
          state = "tracing";
          SFX.pop();
          spawnMotes(p.x, p.y, GOLD_PROFILE.glitters, 3, false);
          return;
        }

        if (state === "coloring") {
          const z = detectZone(p.x, p.y);
          if (z < -1) return;
          cv.setPointerCapture(e.pointerId);
          activePointerId = e.pointerId;
          colorZone = z;
          livePts = [{ x: p.x, y: p.y, dist: 0 }];
          liveTotalLen = 0;
          renderLiveColorStroke();
          const prof = MACARON_COLORS[activeColorIdx];
          if (isPointInZone(p.x, p.y, colorZone)) {
            getZoneGlitters(colorZone).push({
              x: p.x,
              y: p.y,
              r: 2.6,
              isStar: true,
              color: prof.glitters[3],
              baseA: 0.85,
              phase: Math.random() * Math.PI * 2,
              speed: 0.006,
            });
          }
          spawnMotes(p.x, p.y, prof.glitters, 2, false);
        }
      });

      cv.addEventListener("pointermove", e => {
        if (!cookState || cookState.suspended || e.pointerId !== activePointerId) return;
        e.preventDefault();
        const p = getCanvasPt(e);

        if (state === "tracing") {
          const prev = rawPts[rawPts.length - 1];
          const stepDist = Math.hypot(p.x - prev.x, p.y - prev.y);
          if (stepDist < 2.2) return;
          traceTotalLen += stepDist;
          const curr = { x: p.x, y: p.y, dist: traceTotalLen };
          rawPts.push(curr);
          appendGlittersAlongSeg(traceGlitters, prev, curr, GOLD_PROFILE.glitters, 9.5, null, 0);
          if (Math.random() < 0.40) spawnMotes(p.x, p.y, GOLD_PROFILE.glitters, 1, false);
          return;
        }

        if (state === "coloring" && colorZone >= -1) {
          const prev = livePts[livePts.length - 1];
          const stepDist = Math.hypot(p.x - prev.x, p.y - prev.y);
          if (stepDist < 2.6) return;
          liveTotalLen += stepDist;
          const curr = { x: p.x, y: p.y, dist: liveTotalLen };
          livePts.push(curr);
          renderLiveColorStroke();
          const prof = MACARON_COLORS[activeColorIdx];
          appendGlittersAlongSeg(
            getZoneGlitters(colorZone),
            prev,
            curr,
            prof.glitters,
            13.5,
            (gx, gy) => isPointInZone(gx, gy, colorZone),
            getZoneCap(colorZone)
          );
          if (Math.random() < 0.34 && isPointInZone(p.x, p.y, colorZone)) {
            spawnMotes(p.x, p.y, prof.glitters, 1, false);
          }
        }
      });

      const onPointerFinish = e => {
        if (e.pointerId !== activePointerId) return;
        activePointerId = null;

        if (state === "tracing") {
          const res = evaluateOuterStroke();
          if (res.status === "trivial") {
            state = "traceReady";
            clearTraceStroke();
          } else if (res.status === "incomplete") {
            state = "failFade";
            failFadeT = performance.now();
            cookState.timers.push(setTimeout(() => {
              if (state === "failFade") {
                state = "traceReady";
                clearTraceStroke();
              }
            }, 500));
          } else {
            const grade = res.grade;
            const drawLeft = Math.random() < 0.5;
            showCookFeedback(grade, {
              targetEl: overlay,
              xRatio: drawLeft ? 0.31 : 0.69,
              yRatio: 0.24,
              tiltDeg: drawLeft ? -9 : 9,
              tiltJitter: 2.5,
              jitterX: 10,
              jitterY: 6,
              slotKey: "draw",
              durationMs: 960,
            });

            ctx.cottonCandyGrade = grade;
            ctx.wishRainbow = grade !== "oops";

            if (grade === "perfect") {
              SFX.ding();
              tone(1046, 0.14, "sine", 0.055, 0.02);
              tone(1318, 0.16, "sine", 0.055, 0.09);
              tone(1568, 0.22, "sine", 0.06, 0.16);
            } else if (grade === "good") {
              SFX.ding();
              tone(1046, 0.12, "sine", 0.048, 0.02);
              tone(1318, 0.14, "sine", 0.048, 0.09);
            } else {
              SFX.bad();
              cookState.stars = Math.max(1, cookState.stars - 1);
              updateCookHud();
              if (stepCfg.retryOnOops) {
                state = "failFade";
                failFadeT = performance.now();
                cookState.timers.push(setTimeout(() => {
                  if (state === "failFade") {
                    state = "traceReady";
                    clearTraceStroke();
                  }
                }, 680));
                return;
              }
            }

            state = "blooming";
            bloomStartT = performance.now();
            for (const a of geom.anchors) {
              spawnMotes(a.x, a.y, GOLD_PROFILE.glitters, grade === "oops" ? 2 : 3, true);
            }
            cookState.timers.push(setTimeout(() => {
              if (state === "blooming") {
                state = "coloring";
                palEl.classList.add("show");
              }
            }, 760));
          }
          return;
        }

        if (state === "coloring" && colorZone >= -1) {
          commitLiveColorStroke();
        }
      };
      cv.addEventListener("pointerup", onPointerFinish);
      cv.addEventListener("pointercancel", onPointerFinish);

      function renderFrame(now) {
        if (!cookState || state === "summoned" || state === "done" || !cv.isConnected) {
          window.removeEventListener("resize", onResize);
          return;
        }
        syncCanvas();
        ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx2d.clearRect(0, 0, cw, ch);

        const isColorPhase = state === "coloring" || state === "celebrating";
        const bloomP = state === "blooming" ? Math.min(1, (now - bloomStartT) / 760) : 0;

        // 1) 棉花糖柔奶油底色
        const baseFillAlpha = isColorPhase ? 0.96 : (state === "blooming" ? 0.28 + bloomP * 0.68 : 0.28);
        ctx2d.save();
        ctx2d.globalAlpha = baseFillAlpha;
        ctx2d.fillStyle = "#fffaf3";
        ctx2d.fill(geom.regionPath);
        ctx2d.restore();

        // 2) 阶段一：水痕底图 + 淡云影子 + 全金闪粉一笔画
        if (!isColorPhase) {
          if (cloudOutlineCv) {
            ctx2d.save();
            ctx2d.globalAlpha = state === "blooming" ? (0.28 + bloomP * 0.62) : 0.26;
            ctx2d.drawImage(cloudOutlineCv, 0, 0, cw, ch);
            ctx2d.restore();
          }
          if (waterBaseCv) {
            ctx2d.save();
            ctx2d.globalAlpha = state === "blooming" ? Math.max(0, 1 - bloomP * 1.1) : 1;
            ctx2d.drawImage(waterBaseCv, 0, 0, cw, ch);
            ctx2d.restore();
          }
          if (state === "tracing") {
            drawSparkleRibbon(ctx2d, rawPts, GOLD_PROFILE, 1, 0, 1);
            renderGlitterList(ctx2d, traceGlitters, now, 1, 0);
            const head = rawPts[rawPts.length - 1];
            if (head) {
              drawStarShape(ctx2d, head.x, head.y, 7.2, GOLD_PROFILE.tipOuter, 0.96);
              drawStarShape(ctx2d, head.x, head.y, 3.8, GOLD_PROFILE.tipInner, 0.98);
            }
          } else if (state === "failFade") {
            const fa = Math.max(0, 1 - (now - failFadeT) / 500);
            drawSparkleRibbon(ctx2d, rawPts, GOLD_PROFILE, fa * 0.92, 0, 1);
            renderGlitterList(ctx2d, traceGlitters, now, fa * 0.92, 0);
          } else if (state === "blooming") {
            const pulse = Math.sin(bloomP * Math.PI);
            drawSparkleRibbon(ctx2d, rawPts, GOLD_PROFILE, Math.max(0, 1 - bloomP * 0.85), pulse, 1);
            renderGlitterList(ctx2d, traceGlitters, now, Math.max(0, 1 - bloomP * 0.85), pulse);
            drawSparkleRibbon(ctx2d, geom.pts, GOLD_PROFILE, bloomP, pulse * 0.7, 0.86);
            renderGlitterList(ctx2d, geom.outlineGlitters, now, bloomP, pulse * 0.7);
            ctx2d.save();
            ctx2d.strokeStyle = `rgba(255, 224, 108, ${((1 - bloomP) * 0.65).toFixed(3)})`;
            ctx2d.lineWidth = 2.4 * (1 - bloomP * 0.4);
            ctx2d.shadowColor = "rgba(255, 212, 74, 0.8)";
            ctx2d.shadowBlur = 8;
            ctx2d.beginPath();
            ctx2d.arc(geom.CX, geom.CY, geom.R * (0.35 + bloomP * 0.9), 0, Math.PI * 2);
            ctx2d.stroke();
            ctx2d.restore();
          }
        }

        // 3) 阶段二：五朵云马卡龙闪粉填色 + 淡轮廓云边 + 通用闪金外圈
        if (isColorPhase) {
          let bobY = 0;
          let celebGlow = 0;
          if (state === "celebrating") {
            const dt = (now - celebrateStartT) / 1000;
            bobY = Math.sin(dt * 3.2) * 4.5;
            celebGlow = Math.max(0, 1 - dt / 1.4);
          }

          ctx2d.save();
          if (bobY) ctx2d.translate(0, bobY);

          if (paintCv) ctx2d.drawImage(paintCv, 0, 0, cw, ch);
          if (liveCv && livePts.length) ctx2d.drawImage(liveCv, 0, 0, cw, ch);

          for (const k in zoneGlitters) {
            renderGlitterList(ctx2d, zoneGlitters[k], now, 1, celebGlow * 0.6);
          }

          if (cloudOutlineCv) {
            ctx2d.save();
            ctx2d.globalAlpha = 0.86;
            ctx2d.drawImage(cloudOutlineCv, 0, 0, cw, ch);
            ctx2d.restore();
          }

          drawSparkleRibbon(ctx2d, geom.pts, GOLD_PROFILE, 1, celebGlow * 0.65, 0.82);
          renderGlitterList(ctx2d, geom.outlineGlitters, now, 0.95, celebGlow * 0.7);

          if (livePts.length && activePointerId !== null) {
            const head = livePts[livePts.length - 1];
            const prof = MACARON_COLORS[activeColorIdx];
            if (isPointInZone(head.x, head.y, colorZone)) {
              drawStarShape(ctx2d, head.x, head.y, 7.6, prof.tipOuter, 0.95);
              drawStarShape(ctx2d, head.x, head.y, 4.0, prof.tipInner, 0.98);
            }
          }

          ctx2d.restore();
        }

        // 4) 飘散星尘粒子
        sparkles = sparkles.filter(s => now - s.t0 < s.dur);
        for (const s of sparkles) {
          const t = (now - s.t0) / s.dur;
          const x = s.x + s.vx * t;
          const y = s.y + s.vy * t;
          const a = Math.sin(t * Math.PI);
          drawStarShape(ctx2d, x, y, s.r * (0.68 + a * 0.45), s.color, a * 0.94);
        }

        traceRaf = requestAnimationFrame(renderFrame);
        cookState.raf = traceRaf;
      }

      buildPalette();
      syncCanvas(true);
      traceRaf = requestAnimationFrame(renderFrame);
      cookState.raf = traceRaf;
    },

    // ------------------------------------------------------------------
    // 10. 通用自由摆盘组件：正前方西餐厅餐单参考卡（成品菜图）＋干净空白瓷盘
    //     ＋任意顺序自由落位（无虚线、无吸附）＋每块落盘后限微调 1 次
    //     ＋全摆完浮现「好了」交卷钮＋对照成品图构图相似度打分
    // ------------------------------------------------------------------
    // ------------------------------------------------------------------
    // 彩虹寿司便当专用四段（12.30 桑尼写，她定的步骤见 做菜逻辑.md 第三节）
    //   sushiRice  拌醋饭：盛热饭 → 斜倒柜子里那瓶香醋 → 饭勺拌四下、团扇扇四下轮着来，热气散尽
    //   sushiRoll  竹帘卷：铺海苔 → 手指抹饭（顶上留边）→ 三根长条拖上去 → 往前推着卷（推太快会散）→ 按住一秒半
    //   bentoPack  装便当：夹子一样一样夹进空木盒，拖太快会掉、留缝会倒、压着会弹开，三次失手就 Oops
    //   rainbowDrop 许完愿，彩虹落在便当上
    // ------------------------------------------------------------------
    sushiRice(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "board");
      const C = "img/kitchen/cook/";
      const area = document.getElementById("cook-play-area");
      // 12.30 她说醋照圣诞花环那样倒：拆成三步——盛饭（scoop）→ 通用调味 season 倒柜子里的香醋 → 拌扇（mix）
      const part = stepCfg.part || "all";
      const keep = part === "mix" && document.getElementById("turkey-wrap") && document.getElementById("sr-paddle");
      if (!keep) area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <div class="sr-tub" id="turkey-wrap">
            <img class="sr-tub-img" id="sr-tub-empty" src="${C}sushi-tub-empty.webp" alt="木桶">
            <img class="sr-tub-img turkey-img sr-hide" id="sr-tub-hot" src="${C}sushi-tub-hot.webp" alt="热饭">
            <img class="sr-tub-img sr-hide" id="sr-tub-vin" src="${C}sushi-tub-vinegar.webp" alt="醋饭">
            <div class="sr-steam" id="sr-steam"><i></i><i></i><i></i><i></i></div>
            <div class="sr-vin-pool" id="sr-vin-pool"></div>
          </div>
          <img class="sr-tool sr-vin sr-hide" id="sr-vin" src="${C}spice-vinegar.webp" alt="香醋">
          <div class="sr-stream" id="sr-stream"></div>
          <div class="sr-tool sr-paddle sr-hide" id="sr-paddle"><div class="sr-paddle-in" id="sr-paddle-in"><img src="${C}sushi-tool-paddle.webp" alt="饭勺"><img class="sr-paddle-rice" id="sr-paddle-rice" src="${C}sushi-rice-grains.webp" alt=""></div></div>
          <div class="sr-tool sr-fan sr-hide" id="sr-fan"><img id="sr-fan-img" src="${C}sushi-tool-fan.webp" alt="团扇"></div>
          <img class="sr-done sr-hide" id="sr-done" src="img/kitchen/ui-btn-done.webp" alt="好了">
        </div>`;
      syncCookStageFrame();
      const frame = document.getElementById("cook-stage-frame");
      const $ = id => document.getElementById(id);
      const tub = $("turkey-wrap"), hot = $("sr-tub-hot"), vin = $("sr-tub-vin"), empty = $("sr-tub-empty");
      const steamEl = $("sr-steam"), vinTool = $("sr-vin"), stream = $("sr-stream"), pool = $("sr-vin-pool");
      const paddle = $("sr-paddle"), fan = $("sr-fan"), doneBtn = $("sr-done");
      const toast = m => window.HONGLIBA && window.HONGLIBA.toast(m);
      const lose = m => { cookState.stars = Math.max(1, cookState.stars - 1); updateCookHud(); SFX.bad(); if (m) toast(m); };
      const fpt = e => { const r = frame.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 100, y: (e.clientY - r.top) / r.height * 100 }; };
      const tubRect = () => { const fr = frame.getBoundingClientRect(), r = tub.getBoundingClientRect();
        return { l: (r.left - fr.left) / fr.width * 100, t: (r.top - fr.top) / fr.height * 100, r: (r.right - fr.left) / fr.width * 100, b: (r.bottom - fr.top) / fr.height * 100 }; };
      const overTub = p => { const t = tubRect(), w = t.r - t.l, h = t.b - t.t; return p.x > t.l + w * 0.08 && p.x < t.r - w * 0.08 && p.y > t.t - h * 0.15 && p.y < t.t + h * 0.8; };

      let phase = "scoop";
      // 12.31 她定：拌一次＋扇一次，限时 15 秒。拌是切拌：饭勺进饭变沉、慢半拍跟手；砧板上方那根力道线管推的速度，
      //   金＝刚好，粉＝太快（粉里半秒“饭拌烂了”扣一星，一步最多一回），绿＝慢（不罚）。每切一道线从两头往中间亮一截，稳得越多亮得越多，亮满就拌好
      const FANS_NEED = 4, MIX_SEC = stepCfg.mixSec || 15;
      const RING_R = 26, RING_C = +(2 * Math.PI * RING_R).toFixed(2);
      let mixTimer = null, mixLeft = MIX_SEC, ringWrap = null;
      function showMixRing() {
        if (ringWrap) return;
        area.insertAdjacentHTML("beforeend", `<div class="brush-ring-timer" id="mix-ring-timer"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168,128,74,.22)" stroke-width="4.5"/><circle id="mix-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/></svg><span class="brush-ring-sec" id="mix-ring-sec">${MIX_SEC}s</span></div>`);
        ringWrap = document.getElementById("mix-ring-timer");
      }
      function startMixTimer() {
        if (mixTimer) return;
        let last = performance.now();
        const arc = document.getElementById("mix-ring-arc"), sec = document.getElementById("mix-ring-sec");
        mixTimer = setInterval(() => {
          if (!cookState || phase !== "mix") { clearInterval(mixTimer); return; }
          const now = performance.now();
          if (cookState.suspended) { last = now; return; }
          mixLeft = Math.max(0, mixLeft - (now - last) / 1000); last = now;
          arc.style.strokeDashoffset = (RING_C * (1 - mixLeft / MIX_SEC)).toFixed(2);
          sec.textContent = Math.ceil(mixLeft) + "s";
          ringWrap.classList.toggle("urgent", mixLeft <= 5);
          if (mixLeft <= 0) { clearInterval(mixTimer); finish(true); }
        }, 100);
        cookState.timers.push(mixTimer);
      }
      let stirs = 0, fans = 0, active = "paddle", circled = false;
      const setSteam = v => { steamEl.style.opacity = Math.max(0, v).toFixed(2); };
      // 力道线（照卷寿司那根）
      let mixProg = 0, T = 0, fastMs = 0, mushed = false, gaugeWrap = null, gcv = null, gctx = null, gRaf = null, gLast = 0, lastFingerT = 0;
      let strokeGold = 0, strokeAll = 0;
      const setMix = () => { vin.style.opacity = Math.min(1, mixProg).toFixed(2); };
      function showGauge() {
        if (gaugeWrap) return;
        gaugeWrap = document.createElement("div"); gaugeWrap.className = "rl-gauge sr-mixgauge";
        gaugeWrap.innerHTML = `<canvas></canvas>`;
        frame.appendChild(gaugeWrap);
        gcv = gaugeWrap.querySelector("canvas"); gctx = gcv.getContext("2d");
        const r = gaugeWrap.getBoundingClientRect(); gcv.width = Math.round(r.width * 2); gcv.height = Math.round(r.height * 2);
        const tick = now => {
          if (!gaugeWrap || phase !== "mix") { gRaf = null; return; }
          const dt = Math.min(60, now - (gLast || now)); gLast = now;
          if (active === "paddle") {
            if (now - lastFingerT > 90) T += (-1 - T) * Math.min(1, dt / 700);   // 手停了，珠子慢慢滑回绿
            if (T > 0.35 && drag && drag.kind === "paddle") { fastMs += dt; if (fastMs > 500 && !mushed) { mushed = true; showCookFeedback("oops", { targetEl: tub }); lose("推太快，饭拌烂了"); } }
            else fastMs = Math.max(0, fastMs - dt * 2);
          }
          drawGauge();
          gRaf = requestAnimationFrame(tick);
        };
        gRaf = requestAnimationFrame(tick);
      }
      function drawGauge() {
        const W = gcv.width, H = gcv.height, y = H / 2, x0 = W * 0.04, x1 = W * 0.96, L = x1 - x0;
        gctx.clearRect(0, 0, W, H);
        const zone = 0.35, mid = x0 + L / 2, zw = L * zone / 2;
        const seg = (a, b, col, w, blur, glow) => { gctx.save(); gctx.strokeStyle = col; gctx.lineWidth = w; gctx.lineCap = "butt"; gctx.shadowColor = glow; gctx.shadowBlur = blur; gctx.beginPath(); gctx.moveTo(a, y); gctx.lineTo(b, y); gctx.stroke(); gctx.restore(); };
        const inFast = T > zone, inSlow = T < -zone;
        seg(x0, mid - zw, inSlow ? "rgba(62,208,160,.95)" : "rgba(238,196,92,.55)", H * 0.16, inSlow ? 10 : 6, inSlow ? "rgba(104,232,188,.9)" : "rgba(255,212,74,.6)");
        seg(mid + zw, x1, inFast ? "rgba(240,150,176,.95)" : "rgba(238,196,92,.55)", H * 0.16, inFast ? 10 : 6, inFast ? "rgba(244,152,188,.9)" : "rgba(255,212,74,.6)");
        seg(mid - zw, mid + zw, "rgba(250,206,78,.98)", H * 0.22, 14, "rgba(255,212,74,.95)");
        seg(mid - zw, mid + zw, "rgba(255,240,170,.95)", H * 0.07, 0, "transparent");
        for (let n = 0; n < 26; n++) { const gx = x0 + ((n * 97.3) % 1) * L + ((n * 37) % L); const xx = x0 + ((gx - x0) % L); gctx.fillStyle = n % 3 ? "rgba(255,240,180,.9)" : "rgba(255,255,240,.95)"; gctx.fillRect(xx, y - H * 0.1 + ((n * 13) % 7) * H * 0.03, 2.2, 2.2); }
        // 拌了多少：从两头往中间亮
        const reach = L / 2 * Math.min(1, mixProg);
        if (reach > 0) { seg(x0, x0 + reach, "rgba(255,226,114,1)", H * 0.24, 16, "rgba(255,212,74,1)"); seg(x1 - reach, x1, "rgba(255,226,114,1)", H * 0.24, 16, "rgba(255,212,74,1)"); }
        if (active !== "paddle") return;
        const bx = mid + Math.max(-1, Math.min(1, T)) * L / 2;
        const g = gctx.createRadialGradient(bx, y, 0, bx, y, H * 0.42);
        g.addColorStop(0, "rgba(255,255,245,1)"); g.addColorStop(0.45, inFast ? "rgba(246,170,196,1)" : (inSlow ? "rgba(110,229,190,1)" : "rgba(255,222,120,1)")); g.addColorStop(1, "rgba(255,210,90,0)");
        gctx.fillStyle = g; gctx.beginPath(); gctx.arc(bx, y, H * 0.42, 0, Math.PI * 2); gctx.fill();
      }

      // ① 点一下空桶，盛进热饭
      tub.addEventListener("pointerdown", e => {
        if (phase !== "scoop") return;
        e.preventDefault();
        phase = "vinegar";
        SFX.pop();
        hot.classList.remove("sr-hide"); empty.style.opacity = "0";
        setSteam(1);
        if (part === "scoop") { cookState.timers.push(setTimeout(() => onDone(), 600)); return; }
        // 12.30 她说：调料要先去厨房、从调料柜拿（跟前两道菜一样），桌上不直接摆
        askVinegar();
      });
      function askVinegar() {
        if (pickedSpices.has("香醋")) return showVinegar();
        const tk = document.getElementById("cook-to-kitchen");
        if (tk) tk.classList.add("pulse-guide");
        cookState.onResume = () => {
          if (phase !== "vinegar") return;
          if (pickedSpices.has("香醋")) showVinegar();
          else { toast("要柜子里那瓶香醋"); const t2 = document.getElementById("cook-to-kitchen"); if (t2) t2.classList.add("pulse-guide"); }
        };
      }
      function showVinegar() {
        const tk = document.getElementById("cook-to-kitchen");
        if (tk) tk.classList.remove("pulse-guide");
        vinTool.classList.remove("sr-hide"); vinTool.classList.add("glow");
      }

      // ② 拿起醋瓶斜着倒：瓶口在桶上方才出醋，倒少倒多扣一星
      let pourMs = 0, pourT = 0, pouring = false, vinDrag = false, pourRaf = null;
      const VIN_REST = { x: 82, y: 40 };
      const placeTool = (el, p, rot) => { el.style.left = p.x + "%"; el.style.top = p.y + "%"; el.style.transform = `translate(-50%,-50%) rotate(${rot || 0}deg)`; };
      placeTool(vinTool, VIN_REST, 0);
      const pourTick = now => {
        if (!vinDrag) return;
        if (pouring) { pourMs += now - pourT; pool.style.opacity = Math.min(0.85, pourMs / 2200).toFixed(2); }
        pourT = now;
        pourRaf = requestAnimationFrame(pourTick);
      };
      vinTool.addEventListener("pointerdown", e => {
        if (phase !== "vinegar") return;
        e.preventDefault(); vinTool.setPointerCapture(e.pointerId);
        vinDrag = true; vinTool.classList.remove("glow"); vinTool.classList.add("dragging"); pourT = performance.now(); pourRaf = requestAnimationFrame(pourTick);
      });
      vinTool.addEventListener("pointermove", e => {
        if (!vinDrag) return;
        const p = fpt(e);
        const ot = overTub({ x: p.x - 4, y: p.y + 5 });
        placeTool(vinTool, p, ot ? -118 : -20);
        pouring = ot;
        stream.classList.toggle("on", ot);
        if (ot) { stream.style.left = (p.x - 5) + "%"; stream.style.top = (p.y + 2) + "%"; }
      });
      const endPour = () => {
        if (!vinDrag) return;
        vinDrag = false; pouring = false; stream.classList.remove("on"); vinTool.classList.remove("dragging");
        if (pourRaf) cancelAnimationFrame(pourRaf);
        placeTool(vinTool, VIN_REST, 0);
        if (pourMs < 250) { vinTool.classList.add("glow"); return; }   // 还没倒，接着拿
        const s = pourMs / 1000;
        if (s >= 1.1 && s <= 1.8) showCookFeedback("perfect", { targetEl: tub });
        else if (s >= 0.8 && s <= 2.3) showCookFeedback("good", { targetEl: tub });
        else { showCookFeedback("oops", { targetEl: tub }); lose(s < 0.8 ? "醋倒少了" : "醋倒多了"); }
        vinTool.classList.add("sr-gone");
        pickedSpices.delete("香醋"); syncSpiceDoneBtn();
        phase = "mix";
        paddle.classList.remove("sr-hide"); fan.classList.remove("sr-hide");
        setActive("paddle");
        showMixRing(); showGauge();
      };
      vinTool.addEventListener("pointerup", endPour);
      vinTool.addEventListener("pointercancel", endPour);

      // ③ 拌四下、扇四下轮着来（12.30 她说要有真动作：饭勺插进饭里来回翻，勺上沾饭粒、饭粒翻起来；团扇拿着左右摇，摇一下热气被扇走一点）
      const PADDLE_REST = { x: 22, y: 62 }, FAN_REST = { x: 80, y: 63 };
      const paddleIn = document.getElementById("sr-paddle-in"), paddleRice = document.getElementById("sr-paddle-rice");
      const fanImg = document.getElementById("sr-fan-img");
      const rest = (el, p, rot) => { el.style.transition = "left .25s, top .25s, transform .25s"; placeTool(el, p, rot); setTimeout(() => { el.style.transition = ""; }, 260); };
      rest(paddle, PADDLE_REST, -18); rest(fan, FAN_REST, 10);
      function setActive(t) { active = t; paddle.classList.toggle("glow", t === "paddle"); fan.classList.toggle("glow", t === "fan"); }
      let drag = null;
      function startTool(el, kind, e) {
        if (phase !== "mix") return;
        e.preventDefault();
        if (active !== kind) { el.classList.remove("nudge"); void el.offsetWidth; el.classList.add("nudge"); return; }
        el.setPointerCapture(e.pointerId);
        startMixTimer();
        const p = fpt(e);
        drag = { el, kind, last: p, lt: performance.now(), run: 0, runDir: null, inTub: 0, turn: 0, lastAng: null, rot: kind === "fan" ? 0 : -12, peak: 0, lastSign: 0, pos: { x: p.x, y: p.y }, finger: p };
        el.classList.add("held");
        holdTool(p, 0);
      }
      // 饭勺：手指按在勺头上，勺头跟着手指走，勺柄往右下伸出去
      // 团扇：手指捏着扇柄，扇面在上面跟着手左右摆
      function holdTool(p, rot) {
        const el = drag.el;
        el.style.left = p.x + "%"; el.style.top = p.y + "%";
        if (drag.kind === "paddle") el.style.transform = `translate(-26%, -24%) rotate(${rot.toFixed(1)}deg)`;
        else el.style.transform = `translate(-50%, -94%) rotate(${rot.toFixed(1)}deg)`;
      }
      function tossRice(p, dir) {
        const fr = frame;
        for (let k = 0; k < 7; k++) {
          const g = document.createElement("i"); g.className = "sr-grain";
          g.style.left = (p.x + (Math.random() - 0.5) * 3) + "%"; g.style.top = (p.y + (Math.random() - 0.5) * 1.5) + "%";
          fr.appendChild(g);
          const dx = (dir * (8 + Math.random() * 22)) + (Math.random() - 0.5) * 10, up = 18 + Math.random() * 26;
          g.animate([
            { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
            { transform: `translate(${dx * 0.55}px, ${-up}px) rotate(${dx * 4}deg)`, opacity: 1, offset: 0.45 },
            { transform: `translate(${dx}px, ${4 + Math.random() * 6}px) rotate(${dx * 8}deg)`, opacity: 0 },
          ], { duration: 520 + Math.random() * 200, easing: "ease-out" }).onfinish = () => g.remove();
        }
        // 饭面翻一下
        [hot, vin].forEach(im => im.animate([{ transform: "scale(1)" }, { transform: "scale(1.015, 0.985)" }, { transform: "scale(1)" }], { duration: 260 }));
        paddleIn.animate([{ transform: "rotate(0deg)" }, { transform: `rotate(${dir * 38}deg)` }, { transform: "rotate(0deg)" }], { duration: 300, easing: "ease-in-out" });
      }
      function moveTool(e) {
        if (!drag) return;
        const now = performance.now(), dt = Math.max(1, now - drag.lt);
        const p = fpt(e), q = drag.last;
        const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy);
        drag.last = p; drag.lt = now;
        if (drag.kind === "paddle") {
          // 12.31 阻力：勺子在饭里慢半拍跟手（饭又黏又沉），出了饭就轻了
          const inRice = overTub(drag.pos);
          const k = inRice ? 0.22 : 0.7;
          const op = drag.pos;
          drag.pos = { x: op.x + (p.x - op.x) * k, y: op.y + (p.y - op.y) * k };
          const pdx = drag.pos.x - op.x, pdy = drag.pos.y - op.y, pd = Math.hypot(pdx, pdy);
          const tilt = Math.max(-26, Math.min(26, pdx / dt * 1000 * 0.35));
          drag.rot += (-12 + tilt - drag.rot) * 0.3;
          holdTool(drag.pos, drag.rot);
          // 力道：手指推的速度（每秒推过画面的百分之几）
          if (inRice && d > 0.05) {
            lastFingerT = now;
            const v = d / dt * 1000;
            const target = Math.max(-1, Math.min(1, (v - 50) / 45));
            T += (target - T) * 0.25;
            strokeAll += dt; if (Math.abs(T) <= 0.35) strokeGold += dt;
          }
          if (pd < 0.15 || !inRice) { if (!inRice) drag.run = 0; return; }
          // 12.30 她来回翻饭也吃了“别转圈搅”的 Oops：往回一翻方向一下转 180°，两下就凑够一圈。
          // 只把平平顺顺拐过去的弯算进转圈，掉头那一下不算，一掉头就从头数
          if (pd >= 0.6) {
            const ang = Math.atan2(pdy, pdx);
            if (drag.lastAng !== null) {
              let da = ang - drag.lastAng; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
              if (Math.abs(da) > 1.2) drag.turn = 0; else drag.turn += da;
            }
            drag.lastAng = ang;
          }
          // 一下 = 在饭里朝一个方向划过一段，再往回翻
          const dir = Math.abs(pdx) >= Math.abs(pdy) ? Math.sign(pdx) : (Math.sign(pdy) * 2);
          if (drag.runDir !== null && dir !== drag.runDir && drag.run > 7) { flipOnce(drag.pos, Math.sign(drag.runDir) || 1); if (!drag) return; drag.run = 0; }
          if (dir !== drag.runDir) { drag.runDir = dir; if (drag.run <= 7) drag.run = 0; }
          drag.run += pd;
        } else {
          const vx = dx / dt * 1000;
          const target = Math.max(-34, Math.min(34, vx * 0.22));
          drag.rot += (target - drag.rot) * 0.35;
          holdTool(p, drag.rot);
          // 摇一下 = 手朝一边摆出去一段再往回摆
          const dir = Math.sign(dx);
          if (dir && Math.abs(dx) > 0.15) {
            if (drag.swingX === undefined) { drag.swingX = p.x; drag.lastSign = dir; }
            else if (dir !== drag.lastSign) {
              if (Math.abs(p.x - drag.swingX) > 3) { fanOnce(drag.lastSign); if (!drag) return; }
              drag.lastSign = dir; drag.swingX = p.x;
            }
          }
        }
      }
      function flipOnce(p, dir) {
        tossRice(p, dir);
        paddleRice.style.opacity = Math.min(0.95, 0.35 + stirs * 0.12).toFixed(2);
        countStir();
      }
      function fanOnce(dir) {
        // 热气往扇子摆过去的那边飘走一点
        steamEl.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dir * 14}%) skewX(${-dir * 12}deg)` }, { transform: "translateX(0)" }], { duration: 420, easing: "ease-out" });
        countFan();
      }
      function endTool() {
        if (!drag) return;
        if (drag.kind === "paddle" && drag.run > 7 && drag.pos && overTub(drag.pos)) flipOnce(drag.pos, Math.sign(drag.runDir) || 1);
        if (drag && drag.kind === "paddle" && Math.abs(drag.turn) > Math.PI * 1.7 && !circled) {
          circled = true; showCookFeedback("oops", { targetEl: tub }); lose("醋饭要切着拌，别转圈搅");
        }
        if (!drag) return;
        drag.el.classList.remove("held");
        rest(drag.el, drag.kind === "fan" ? FAN_REST : PADDLE_REST, drag.kind === "fan" ? 10 : -18);
        drag = null;
      }
      function countStir() {
        // 这一道切得稳不稳：金里推的时间占几成，稳的亮一大截（五道亮满），乱的亮一小截
        const g = strokeAll > 0 ? strokeGold / strokeAll : 0.5;
        strokeGold = 0; strokeAll = 0;
        stirs++; SFX.pop();
        mixProg = Math.min(1, mixProg + 0.2 * (0.45 + 0.55 * g));
        setMix();
        if (mixProg >= 0.999) { setActive("fan"); endToolSoon(); }
      }
      function countFan() {
        if (active !== "fan" || fans >= FANS_NEED) return;
        fans++; tone(520 + fans * 18, 0.06, "sine", 0.04);
        setSteam(1 - fans / FANS_NEED);
        if (fans >= FANS_NEED) endToolSoon();
        checkDone();
      }
      function endToolSoon() { const d = drag; if (!d) return; drag = null; d.el.classList.remove("held"); rest(d.el, d.kind === "fan" ? FAN_REST : PADDLE_REST, d.kind === "fan" ? 10 : -18); }
      [[paddle, "paddle"], [fan, "fan"]].forEach(([el, k]) => {
        el.addEventListener("pointerdown", e => startTool(el, k, e));
        el.addEventListener("pointermove", moveTool);
        el.addEventListener("pointerup", endTool);
        el.addEventListener("pointercancel", endTool);
      });
      function checkDone() {
        if (phase !== "mix") return;
        if (mixProg >= 0.999 && fans >= FANS_NEED) finish(false);
      }
      function finish(early) {
        if (phase === "done") return;
        phase = "done";
        paddle.classList.remove("glow"); fan.classList.remove("glow"); doneBtn.classList.add("sr-hide");
        if (mixTimer) clearInterval(mixTimer);
        if (ringWrap) ringWrap.remove();
        if (gaugeWrap) { gaugeWrap.remove(); gaugeWrap = null; }
        if (drag) { drag.el.classList.remove("held"); drag = null; }
        if (early) { setSteam(0); vin.style.opacity = "1"; showCookFeedback("oops", { targetEl: tub }); lose("时间到啦，饭拌得慢了，扣 1 颗星"); }
        else { setSteam(0); vin.style.opacity = "1"; showCookFeedback(circled || mushed ? "good" : "perfect", { targetEl: tub }); SFX.ding(); spawnShineGlints(tub); }
        cookState.timers.push(setTimeout(() => onDone(), 1100));
      }
      doneBtn.addEventListener("pointerdown", e => {
        e.preventDefault();
        return;   // 12.30 她说不要 Done，拌够两轮自己就好
      });
      if (part === "mix") {
        phase = "mix";
        hot.classList.remove("sr-hide"); empty.style.opacity = "0"; setSteam(1);
        vinTool.classList.add("sr-hide");
        paddle.classList.remove("sr-hide"); fan.classList.remove("sr-hide");
        setActive("paddle");
        showMixRing(); showGauge();
      }
    },

    sushiRoll(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "board");
      const C = "img/kitchen/cook/";
      const area = document.getElementById("cook-play-area");
      area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <div class="rl-mat" id="rl-mat">
            <img class="rl-mat-flat" id="rl-mat-flat" src="${C}sushi-mat-flat.webp" alt="竹帘">
            <div class="rl-roll" id="rl-roll">
              <img class="rl-nori" id="rl-nori" src="${C}sushi-nori.webp" alt="海苔">
              <canvas class="rl-rice" id="rl-rice"></canvas>
              <div class="rl-strips" id="rl-strips"></div>
            </div>
            <img class="rl-mat-rolled sr-hide" id="rl-mat-rolled" src="${C}sushi-mat-rolled.webp" alt="卷好的竹帘">
            <img class="rl-out sr-hide" id="rl-out" src="${C}sushi-sushi-roll.webp" alt="寿司卷">
            <img class="rl-broken sr-hide" id="rl-broken" src="${C}sushi-sushi-broken.webp" alt="散了">
            <svg class="rl-ring sr-hide" id="rl-ring" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(168,122,66,.22)" stroke-width="5"/><circle id="rl-ring-arc" cx="32" cy="32" r="26" fill="none" stroke="#b67438" stroke-width="5" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="163.4" transform="rotate(-90 32 32)"/></svg>
          </div>
          <img class="rl-plate" src="${C}tool-tray.webp" alt="备菜盘">
          <img class="rl-tub" id="rl-tub" src="${C}sushi-tub-vinegar.webp" alt="醋饭桶">
          <img class="rl-nori-src glow" id="rl-nori-src" src="${C}sushi-nori.webp" alt="海苔">
          <div class="rl-src-row sr-hide" id="rl-src-row">
            <img class="rl-src" data-k="salmon" src="${C}strip-salmon.webp" alt="三文鱼条" style="left:47%;top:32%;transform:translate(-50%,-50%) rotate(-12deg)">
            <img class="rl-src" data-k="cucumber" src="${C}strip-cucumber.webp" alt="黄瓜条" style="left:54%;top:50%;transform:translate(-50%,-50%) rotate(9deg)">
            <img class="rl-src" data-k="avocado" src="${C}strip-avocado.webp" alt="牛油果条" style="left:48%;top:67%;transform:translate(-50%,-50%) rotate(-4deg)">
          </div>
        </div>`;
      syncCookStageFrame();
      const frame = document.getElementById("cook-stage-frame");
      const $ = id => document.getElementById(id);
      const mat = $("rl-mat"), roll = $("rl-roll"), nori = $("rl-nori"), riceCv = $("rl-rice"), stripsEl = $("rl-strips");
      const matFlat = $("rl-mat-flat"), matRolled = $("rl-mat-rolled"), out = $("rl-out"), broken = $("rl-broken");
      const ring = $("rl-ring"), ringArc = $("rl-ring-arc"), noriSrc = $("rl-nori-src"), srcRow = $("rl-src-row");
      const toast = m => window.HONGLIBA && window.HONGLIBA.toast(m);
      const lose = m => { cookState.stars = Math.max(1, cookState.stars - 1); updateCookHud(); SFX.bad(); if (m) toast(m); };
      let phase = "nori";

      // ① 点一下（或拖）海苔，铺到竹帘上
      noriSrc.addEventListener("pointerdown", e => {
        if (phase !== "nori") return;
        e.preventDefault(); SFX.pop();
        noriSrc.classList.add("sr-gone"); roll.classList.add("on");
        phase = "rice";
        cookState.timers.push(setTimeout(sizeRice, 60));
      });

      // ② 手指抹饭：铺满右边五分之四，左边留一条边（12.30 她定：竹条是竖的，她用右手，从右往左卷）
      const GX = 15, GY = 8, MARGINCOLS = 3;   // 左边三列（五分之一）是留边
      const cells = new Uint8Array(GX * GY);
      let topDirty = false;
      const riceImg = new Image(); riceImg.src = C + "sushi-rice-grains.webp";
      const rctx = riceCv.getContext("2d");
      function sizeRice() {
        const r = nori.getBoundingClientRect();
        riceCv.width = Math.round(r.width * 2); riceCv.height = Math.round(r.height * 2);
      }
      function stampRice(e) {
        const r = nori.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width, ny = (e.clientY - r.top) / r.height;
        if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return;
        const W = riceCv.width, H = riceCv.height, s = W * 0.13;
        if (riceImg.complete) { rctx.save(); rctx.translate(nx * W, ny * H); rctx.rotate(Math.random() * 6.28); rctx.drawImage(riceImg, -s / 2, -s / 2, s, s * riceImg.naturalHeight / riceImg.naturalWidth); rctx.restore(); }
        const cx = Math.floor(nx * GX), cy = Math.floor(ny * GY);
        for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) {
          if (xx < 0 || yy < 0 || xx >= GX || yy >= GY) continue;
          if (Math.abs(xx - cx) + Math.abs(yy - cy) > 1) continue;
          cells[yy * GX + xx] = 1;
        }
        let low = 0, top = 0;
        for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) if (cells[y * GX + x]) { if (x < MARGINCOLS) top++; else low++; }
        if (!topDirty && top > GY * MARGINCOLS * 0.35) { topDirty = true; showCookFeedback("oops", { targetEl: nori }); lose("左边要留一条边，不然卷不上"); }
        if (low >= GY * (GX - MARGINCOLS) * 0.86) riceDone();
      }
      let riceDrag = false;
      nori.addEventListener("pointerdown", e => { if (phase !== "rice") return; e.preventDefault(); nori.setPointerCapture(e.pointerId); riceDrag = true; stampRice(e); });
      nori.addEventListener("pointermove", e => { if (riceDrag && phase === "rice") stampRice(e); });
      const endRice = () => { riceDrag = false; };
      nori.addEventListener("pointerup", endRice); nori.addEventListener("pointercancel", endRice);
      function riceDone() {
        phase = "strips"; riceDrag = false;
        showCookFeedback(topDirty ? "good" : "perfect", { targetEl: nori });
        SFX.ding();
        srcRow.classList.remove("sr-hide");
      }

      // ③ 三根长条竖着放，靠右边自己这一侧
      let placed = 0;
      srcRow.querySelectorAll(".rl-src").forEach(src => {
        let g = null;
        src.addEventListener("pointerdown", e => {
          if (phase !== "strips" || src.classList.contains("used")) return;
          e.preventDefault(); src.setPointerCapture(e.pointerId);
          g = src.cloneNode(); g.className = "rl-ghost rl-ghost-v"; document.body.appendChild(g);
          g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px";
        });
        src.addEventListener("pointermove", e => { if (g) { g.style.left = e.clientX + "px"; g.style.top = e.clientY + "px"; } });
        const end = e => {
          if (!g) return;
          g.remove(); g = null;
          const r = nori.getBoundingClientRect();
          const ny = (e.clientY - r.top) / r.height, nx = (e.clientX - r.left) / r.width;
          if (nx > 0.45 && nx < 1.02 && ny > 0.02 && ny < 0.98) {
            src.classList.add("used"); SFX.pop();
            const s = document.createElement("img"); s.src = src.src; s.className = "rl-strip";
            s.style.left = (84 - placed * 9) + "%";
            stripsEl.appendChild(s); placed++;
            if (placed >= 3) { srcRow.classList.add("sr-hide"); startRollPhase(); }
          } else if (nx <= 0.45 && nx > 0 && ny > 0 && ny < 1) {
            toast("放在右边靠近自己这一边");
          }
        };
        src.addEventListener("pointerup", end); src.addEventListener("pointercancel", end);
      });

      // ④ 卷（12.30 她说：轻轻一推就卷好了，没玩头；卷寿司手要出力、慢慢卷）
      //   砧板上沿一根金色闪粉线，线上一颗珠子是手上的力道：推得稳停在中间亮的那段；
      //   推太快往右滑、线变蔷薇粉，在粉里待半秒就散；推太慢或手停住往左滑、线发灰，灰得久了卷松，扣一星。
      //   三段：提帘包馅（前两成，最灵敏）→ 往前卷（竹帘一圈圈卷成竖着的一根）→ 收紧整形（按住，线从两头往中间亮，亮满那一下松手）
      const gaugeWrap = document.createElement("div"); gaugeWrap.className = "rl-gauge sr-hide";
      gaugeWrap.innerHTML = `<canvas id="rl-gauge-cv"></canvas>`;
      frame.appendChild(gaugeWrap);
      const gcv = gaugeWrap.querySelector("canvas"), gctx = gcv.getContext("2d");
      const cyl = document.createElement("div"); cyl.className = "rl-cyl sr-hide";
      cyl.style.backgroundImage = `url(${C}sushi-mat-flat.webp)`;
      mat.appendChild(cyl);
      const plateEl = frame.querySelector(".rl-plate");
      let fails = 0, prog = 0, T = 0, rollOn = false, lastX = 0, lastT = 0, lastMoveT = 0;
      let fastMs = 0, looseMs = 0, looseHit = false, tickRaf = null, sq = null;
      function sizeGauge() { const r = gaugeWrap.getBoundingClientRect(); gcv.width = Math.round(r.width * 2); gcv.height = Math.round(r.height * 2); }
      function drawLine(fillFrom) {
        const W = gcv.width, H = gcv.height, y = H / 2, x0 = W * 0.04, x1 = W * 0.96, L = x1 - x0;
        gctx.clearRect(0, 0, W, H);
        const zone = 0.35, mid = x0 + L / 2, zw = L * zone / 2;
        const seg = (a, b, col, w, blur, glow) => { gctx.save(); gctx.strokeStyle = col; gctx.lineWidth = w; gctx.lineCap = "butt"; gctx.shadowColor = glow; gctx.shadowBlur = blur; gctx.beginPath(); gctx.moveTo(a, y); gctx.lineTo(b, y); gctx.stroke(); gctx.restore(); };
        const inFast = fillFrom === undefined && T > zone, inLoose = fillFrom === undefined && T < -zone;
        // 左段（松）、中段（刚好）、右段（太快）
        seg(x0, mid - zw, inLoose ? "rgba(62,208,160,.95)" : "rgba(238,196,92,.55)", H * 0.16, inLoose ? 10 : 6, inLoose ? "rgba(104,232,188,.9)" : "rgba(255,212,74,.6)");   // 12.30 她说灰看不出，改成 Good 那个绿
        seg(mid + zw, x1, inFast ? "rgba(240,150,176,.95)" : "rgba(238,196,92,.55)", H * 0.16, inFast ? 10 : 6, inFast ? "rgba(244,152,188,.9)" : "rgba(255,212,74,.6)");
        seg(mid - zw, mid + zw, "rgba(250,206,78,.98)", H * 0.22, 14, "rgba(255,212,74,.95)");
        seg(mid - zw, mid + zw, "rgba(255,240,170,.95)", H * 0.07, 0, "transparent");
        // 闪粉
        for (let n = 0; n < 26; n++) { const gx = x0 + ((n * 97.3) % 1) * L + ((n * 37) % L); const xx = x0 + ((gx - x0) % L); gctx.fillStyle = n % 3 ? "rgba(255,240,180,.9)" : "rgba(255,255,240,.95)"; gctx.fillRect(xx, y - H * 0.1 + ((n * 13) % 7) * H * 0.03, 2.2, 2.2); }
        if (fillFrom !== undefined) {
          // 收紧：从两头往中间亮
          const f = Math.min(1, fillFrom), reach = L / 2 * f;
          seg(x0, x0 + reach, "rgba(255,226,114,1)", H * 0.24, 16, "rgba(255,212,74,1)");
          seg(x1 - reach, x1, "rgba(255,226,114,1)", H * 0.24, 16, "rgba(255,212,74,1)");
          return;
        }
        // 珠子
        const bx = mid + Math.max(-1, Math.min(1, T)) * L / 2;
        const g = gctx.createRadialGradient(bx, y, 0, bx, y, H * 0.42);
        g.addColorStop(0, "rgba(255,255,245,1)"); g.addColorStop(0.45, inFast ? "rgba(246,170,196,1)" : (inLoose ? "rgba(110,229,190,1)" : "rgba(255,222,120,1)")); g.addColorStop(1, "rgba(255,210,90,0)");
        gctx.fillStyle = g; gctx.beginPath(); gctx.arc(bx, y, H * 0.42, 0, Math.PI * 2); gctx.fill();
      }
      function setProg(p) {
        prog = Math.max(prog, Math.min(1, p));
        const mr = mat.getBoundingClientRect();
        const front = 1 - prog * 0.86;                // 卷的位置（从左数，占竹帘宽的几成）
        const dia = 0.05 + prog * 0.13;               // 卷越卷越粗
        const cut = (1 - front) * 100;
        matFlat.style.clipPath = `inset(0 ${cut.toFixed(2)}% 0 0)`;
        // 海苔那层占竹帘 11%–89%，换算成它自己的比例
        const rcut = Math.max(0, Math.min(100, ((1 - front) - 0.11) / 0.78 * 100));
        roll.style.clipPath = `inset(0 ${rcut.toFixed(2)}% 0 0)`;
        cyl.classList.remove("sr-hide");
        cyl.style.left = ((front - dia / 2) * 100) + "%";
        cyl.style.width = (dia * 100) + "%";
        cyl.style.backgroundSize = `${mr.width}px auto`;
        cyl.style.backgroundPosition = `${-(front - dia / 2) * mr.width}px 0`;
      }
      function startRollPhase() {
        phase = "roll";
        if (plateEl) plateEl.classList.add("sr-gone");
        gaugeWrap.classList.remove("sr-hide"); sizeGauge(); T = 0; drawLine();
        mat.classList.add("glow-roll");
        lastMoveT = performance.now();
        const tick = now => {
          if (phase !== "roll") { tickRaf = null; return; }
          const dt = Math.min(60, now - (lastT || now));
          if (rollOn || prog > 0) {
            if (now - lastMoveT > 90) T += (-1 - T) * Math.min(1, dt / 700);   // 手停了，线慢慢松下去
            if (T > 0.35) { fastMs += dt; if (fastMs > 500) { fall(); } } else fastMs = Math.max(0, fastMs - dt * 2);
            if (T < -0.35 && prog > 0) { looseMs += dt; gaugeWrap.classList.add("loose"); } else gaugeWrap.classList.remove("loose");
          }
          lastT = now;
          drawLine();
          tickRaf = requestAnimationFrame(tick);
        };
        tickRaf = requestAnimationFrame(tick);
      }
      mat.addEventListener("pointerdown", e => {
        if (phase === "roll") {
          e.preventDefault(); mat.setPointerCapture(e.pointerId);
          rollOn = true; lastX = e.clientX; lastMoveT = performance.now();
          mat.classList.remove("glow-roll");
        } else if (phase === "press") {
          e.preventDefault(); startSqueeze();
        }
      });
      mat.addEventListener("pointermove", e => {
        if (phase !== "roll" || !rollOn) return;
        const now = performance.now(), dt = Math.max(8, now - lastMoveT);
        const w = mat.getBoundingClientRect().width;
        const dx = lastX - e.clientX;                 // 往左推为正
        lastX = e.clientX;
        if (dx <= 0) { lastMoveT = dx < 0 ? lastMoveT : now; return; }
        lastMoveT = now;
        const v = dx / w / dt * 1000;                 // 每秒推了几个竹帘宽
        const tuck = prog < 0.2;
        const ideal = tuck ? 0.18 : 0.24, span = tuck ? 0.13 : 0.2;
        const target = Math.max(-1, Math.min(1, (v - ideal) / span));
        T += (target - T) * 0.25;
        setProg(prog + dx / (w * 0.86));
        if (prog >= 1) rolled();
      });
      const endRoll = () => { if (phase === "roll") { rollOn = false; mat.classList.add("glow-roll"); } };
      mat.addEventListener("pointerup", () => { endRoll(); if (phase === "press") endSqueeze(); });
      mat.addEventListener("pointercancel", () => { endRoll(); if (phase === "press") endSqueeze(); });
      function resetRoll() {
        prog = 0; T = 0; fastMs = 0;
        matFlat.style.clipPath = ""; roll.style.clipPath = ""; cyl.classList.add("sr-hide");
      }
      function fall() {
        if (phase !== "roll") return;
        rollOn = false; fails++;
        SFX.bad(); showCookFeedback("oops", { targetEl: mat });
        broken.classList.remove("sr-hide"); roll.style.opacity = "0"; cyl.classList.add("sr-hide"); matFlat.style.clipPath = "";
        phase = "fallen";
        if (fails >= 3) {
          gaugeWrap.classList.add("sr-gone");
          if (cookState.isPractice) {
            lose("卷散了三回！练习模式帮你抢救下来啦");
            cookState.timers.push(setTimeout(() => { broken.classList.add("sr-hide"); rolled(true); }, 900));
          } else {
            cookState.timers.push(setTimeout(() => finishCook(true), 1100));
          }
          return;
        }
        toast(fails === 1 ? "推太快，散了" : "又散了，稳一点");
        cookState.timers.push(setTimeout(() => {
          broken.classList.add("sr-hide"); roll.style.opacity = "1"; resetRoll();
          phase = "roll"; mat.classList.add("glow-roll"); lastT = 0;
          if (!tickRaf) startRollPhase();
        }, 900));
      }
      function rolled(rescued) {
        phase = "press"; rollOn = false;
        if (!rescued && looseMs > 1200 && !looseHit) { looseHit = true; lose("中间停了好几回，卷松了"); }
        // 卷好的竹帘拿起来转个方向，横放到砧板上
        roll.style.opacity = "0"; matFlat.style.opacity = "0"; cyl.classList.add("sr-hide");
        matRolled.classList.remove("sr-hide"); matRolled.style.opacity = "1";
        matRolled.animate([{ transform: "translate(-50%,-50%) rotate(-80deg) scale(.6)", opacity: 0.2 }, { transform: "translate(-50%,-50%) rotate(0deg) scale(1)", opacity: 1 }], { duration: 520, easing: "cubic-bezier(.3,1.2,.5,1)" });
        if (!rescued) { SFX.pop(); showCookFeedback(fails || looseHit ? "good" : "perfect", { targetEl: mat }); }
        mat.classList.add("glow-press");
        drawLine(0);
      }
      // ⑤ 收紧整形：按住，线从两头往中间亮；亮满（1.6–2.1 秒）那一下松手最好，松早了不紧，按太久压扁
      function startSqueeze() {
        if (sq) return;
        mat.classList.remove("glow-press");
        sq = { t0: performance.now(), raf: 0 };
        const tick = now => {
          if (!sq) return;
          const f = (now - sq.t0) / 1850;
          drawLine(f);
          if (f >= 1) gaugeWrap.classList.add("ripe");
          if ((now - sq.t0) > 3300) { endSqueeze(); return; }
          sq.raf = requestAnimationFrame(tick);
        };
        sq.raf = requestAnimationFrame(tick);
      }
      function endSqueeze() {
        if (!sq || phase !== "press") return;
        cancelAnimationFrame(sq.raf);
        const held = performance.now() - sq.t0; sq = null;
        gaugeWrap.classList.remove("ripe");
        if (held < 500) { drawLine(0); mat.classList.add("glow-press"); return; }   // 只是碰了一下，再按
        // 12.31 她亮满了才松手也吃了 Oops：原来亮满后只给 0.45 秒，手机上看见再松手就过了。改成亮满前后都宽一点
        if (held < 1700) { showCookFeedback("oops", { targetEl: mat }); lose("松手早了，没压紧"); }
        else if (held > 2700) { showCookFeedback("oops", { targetEl: mat }); lose("按太久，饭压扁了"); }
        else { showCookFeedback("perfect", { targetEl: mat }); }
        pressed();
      }
      function pressed() {
        phase = "done";
        gaugeWrap.classList.add("sr-gone");
        SFX.ding();
        matRolled.classList.add("sr-gone");
        out.classList.remove("sr-hide");
        spawnShineGlints(mat);
        cookState.timers.push(setTimeout(() => onDone(), 1200));
      }
    },

    bentoPack(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const C = "img/kitchen/cook/";
      // 尺寸都按盒子宽度的比例（照师爷那张成品图量的）
      const KINDS = {
        // 12.30 她说盘里要自然堆着，不是只摆一个：pile 是盘里每一个的位置（按这一堆的框算 x%、y%、转角），拿走一个少一个
        sushi:    { imgs: [1, 2, 3, 4, 5, 6].map(i => `${C}sushi-sushi-piece-${i}.webp`), w: 0.235, r: 0.105, count: 6, src: { x: 27, y: 63.5, w: 34, ar: 1.7, pw: 31 },
                    pile: [[19, 36, -4], [50, 33, 3], [81, 37, -2], [24, 68, 2], [54, 66, -3], [84, 69, 4]] },
        cucumber: { imgs: [`${C}cut-cucumber-slice.webp`], w: 0.195, r: 0.083, count: 3, src: { x: 61.5, y: 63, w: 14, ar: 1.1, pw: 66 },
                    pile: [[36, 38, -10], [62, 46, 14], [44, 64, 2]] },
        carrot:   { imgs: [`${C}cut-carrot-flower.webp`], w: 0.205, r: 0.088, count: 1, src: { x: 73, y: 64.5, w: 10.5, ar: 1, pw: 100 }, pile: [[50, 50, 0]] },
        tomato:   { imgs: [`${C}sushi-tomato-front.webp`, `${C}sushi-tomato-side.webp`], w: 0.135, r: 0.058, count: 2, src: { x: 84.5, y: 63, w: 11, ar: 1.15, pw: 64 },
                    pile: [[38, 42, -6], [64, 60, 8]] },
      };
      const area = document.getElementById("cook-play-area");
      const keep = stepCfg.keepStage && document.getElementById("cook-stage-frame");
      if (!keep) area.innerHTML = `<div class="cook-stage-frame" id="cook-stage-frame"></div>`;
      const frame = document.getElementById("cook-stage-frame");
      frame.insertAdjacentHTML("beforeend", `
        <div class="bp-box" id="bp-box"><img src="${C}sushi-bento-empty.webp" alt="便当盒"><div class="bp-items" id="bp-items"></div></div>
        <img class="bp-soy sr-hide" id="bp-soy" src="${C}sushi-soy-set.webp" alt="酱油芥末姜片">
        <img class="bp-plate" src="${C}tool-tray.webp" alt="" style="left:27%"><img class="bp-plate" src="${C}tool-tray.webp" alt="" style="left:72.5%">
        <div class="bp-srcs" id="bp-srcs">${Object.entries(KINDS).map(([k, v]) => `<div class="bp-src" data-k="${k}" style="left:${v.src.x}%;top:${v.src.y}%;width:${v.src.w}%;aspect-ratio:${v.src.ar}">${v.pile.map(([x, y, r], n) => `<img src="${v.imgs[n % v.imgs.length]}" alt="" style="left:${x}%;top:${y}%;width:${v.src.pw}%;z-index:${y};transform:translate(-50%,-50%) rotate(${r}deg)">`).join("")}</div>`).join("")}</div>
`);
      // 12.30 她说摆盘按圣诞花环那样计时，不按位置判；夹子不要了，手指直接拿
      const durationSec = stepCfg.durationSec || 30;
      const RING_R = 26, RING_C = +(2 * Math.PI * RING_R).toFixed(2);
      area.insertAdjacentHTML("beforeend", `<div class="brush-ring-timer" id="plate-ring-timer">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168,128,74,.22)" stroke-width="4.5"/>
            <circle id="plate-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/>
          </svg>
          <span class="brush-ring-sec" id="plate-ring-sec">${durationSec}s</span>
        </div>`);
      syncCookStageFrame();
      const $ = id => document.getElementById(id);
      const box = $("bp-box"), itemsEl = $("bp-items"), soy = $("bp-soy");
      const timerWrap = $("plate-ring-timer"), ringArc = $("plate-ring-arc"), ringSec = $("plate-ring-sec");
      const toast = m => window.HONGLIBA && window.HONGLIBA.toast(m);
      const lose = m => { cookState.stars = Math.max(1, cookState.stars - 1); updateCookHud(); SFX.bad(); if (m) toast(m); };
      const left = {}; Object.keys(KINDS).forEach(k => left[k] = KINDS[k].count);
      const placed = [];   // {k, x, y, el, tipped}，x/y 是盒子里的坐标：x 0–1 按盒宽，y 按盒宽同一单位
      const BOX_AR = 508 / 900;   // 盒子图高/宽
      // 盒底能放东西的范围（照空盒子那张图量的）
      const IN = { l: 0.085, r: 0.915, t: 0.26 * BOX_AR, b: 0.80 * BOX_AR };
      let phase = "pack", sushiIdx = 0, tomatoIdx = 0, remainSec = durationSec, tickIv = null;
      const boxPt = e => { const r = box.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width }; };
      // 盘里剩几个就亮几个：最后拿的最先放回
      const srcCount = k => { const box2 = $("bp-srcs").querySelector(`[data-k="${k}"]`); box2.querySelectorAll("img").forEach((im, n) => { im.style.visibility = n < left[k] ? "visible" : "hidden"; }); box2.classList.toggle("empty", left[k] <= 0); };
      function putEl(it) {
        const kd = KINDS[it.k];
        it.el.style.left = (it.x * 100) + "%";
        it.el.style.top = (it.y / BOX_AR * 100) + "%";
        it.el.style.width = (kd.w * 100) + "%";
        it.el.style.zIndex = String(10 + Math.round(it.y * 100));
      }
      function startTimer() {
        if (tickIv) return;
        let last = performance.now();
        tickIv = setInterval(() => {
          if (!cookState || phase !== "pack") { clearInterval(tickIv); return; }
          const now = performance.now();
          if (cookState.suspended) { last = now; return; }
          remainSec = Math.max(0, remainSec - (now - last) / 1000); last = now;
          ringArc.style.strokeDashoffset = (RING_C * (1 - remainSec / durationSec)).toFixed(2);
          ringSec.textContent = Math.ceil(remainSec) + "s";
          timerWrap.classList.toggle("urgent", remainSec <= 5);
          if (remainSec <= 0) { clearInterval(tickIv); timeUp(); }
        }, 100);
        cookState.timers.push(tickIv);
      }
      function timeUp() {
        if (phase !== "pack") return;
        phase = "fail";
        if (hold) { hold.it.el.remove(); hold = null; }
        lose(stepCfg.timeoutToast || "时间到啦，帮你把剩下的摆好，扣 1 颗星～");
        showCookFeedback("oops", { targetEl: box, xRatio: 0.26, yRatio: 0.08, tiltDeg: -9, slotKey: "plate" });
        itemsEl.innerHTML = `<img class="bp-full" src="${C}sushi-bento-full.webp" alt="">`;
        box.querySelector("img").style.opacity = "0";
        cookState.timers.push(setTimeout(() => finishPack(true), 900));
      }
      // 手指拿着走
      let hold = null;
      function grab(k, e, existing) {
        if (phase !== "pack") return;
        e.preventDefault();
        // 12.30 手机上手指滑出屏幕边，松手那下可能收不到，手里那块就一直悬着、凑不满十二块、等到时间到 Oops：再拿新的之前先把手里那块放下
        if (hold) onUp({ pointerId: hold.id });
        let it = existing;
        if (!it) {
          if (left[k] <= 0) return;
          left[k]--; srcCount(k);
          const kd = KINDS[k];
          const img = kd.imgs[left[k] % kd.imgs.length];   // 拿起来的就是盘里刚消失的那一个
          const el = document.createElement("img"); el.src = img; el.className = "bp-item"; el.alt = "";
          itemsEl.appendChild(el);
          it = { k, el, x: 0, y: 0, tipped: false };
          el.addEventListener("pointerdown", ev => { if (placed.includes(it)) grab(it.k, ev, it); });
        } else {
          const i = placed.indexOf(it); if (i >= 0) placed.splice(i, 1);
        }
        const p = boxPt(e);
        it.x = p.x; it.y = p.y; putEl(it); it.el.classList.add("held");
        hold = { it, id: e.pointerId };
        startTimer();
        SFX.pop();
      }
      function onMove(e) {
        if (!hold || e.pointerId !== hold.id) return;
        const p = boxPt(e); hold.it.x = p.x; hold.it.y = p.y; putEl(hold.it);
      }
      function onUp(e) {
        if (!hold || e.pointerId !== hold.id) return;
        const it = hold.it; hold = null; it.el.classList.remove("held");
        const r = KINDS[it.k].r;
        const inside = it.x - r * 0.5 > IN.l - 0.04 && it.x + r * 0.5 < IN.r + 0.04 && it.y > IN.t - 0.04 && it.y < IN.b + 0.04;
        if (inside) {
          placed.push(it); tone(880, 0.07, "sine", 0.05);
          if (placed.length === 12 && Object.values(left).every(n => n === 0)) finishPack(false);
          return;
        }
        // 没放进盒子：回到盘子里，不扣分
        it.el.classList.add("bounce");
        cookState.timers.push(setTimeout(() => { it.el.remove(); }, 260));
        left[it.k]++; srcCount(it.k);
      }
      $("bp-srcs").querySelectorAll(".bp-src").forEach(s => s.addEventListener("pointerdown", e => grab(s.dataset.k, e)));
      const layer = document.getElementById("cook-play-area");
      const mv = e => onMove(e), up = e => onUp(e);
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);

      function finishPack(rescued) {
        if (phase === "done") return;
        phase = "done";
        window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up);
        if (tickIv) clearInterval(tickIv);
        timerWrap.remove();
        $("bp-srcs").classList.add("sr-gone"); document.querySelectorAll(".bp-plate").forEach(el => el.classList.add("sr-gone"));
        if (!rescued) { showCookFeedback("perfect", { targetEl: box }); SFX.ding(); }
        soy.classList.remove("sr-hide");
        cookState.timers.push(setTimeout(() => onDone(), 1300));
      }
    },

    rainbowDrop(stepCfg, ctx, onDone) {
      // 12.31 零点她改：每回摆的都不一样，许完愿彩虹就落在她自己摆的这盒上，不换成师爷那张成品图（那张只给菜单卡片用）
      clearCookTimers();
      const box = document.getElementById("bp-box");
      if (!box) { onDone(); return; }
      const rb = document.createElement("img");
      rb.src = stepCfg.img || "img/kitchen/cook/sushi-rainbow.webp";
      rb.className = "bp-rb"; rb.alt = "彩虹";
      box.insertBefore(rb, box.querySelector(".bp-items"));
      requestAnimationFrame(() => requestAnimationFrame(() => rb.classList.add("on")));
      cookState.timers.push(setTimeout(() => { SFX.win(); spawnShineGlints(box); }, 700));
      cookState.timers.push(setTimeout(() => onDone(), stepCfg.holdMs || 2200));
    },


    plateArrange(stepCfg, ctx, onDone) {
      clearCookTimers();
      setScene(stepCfg.scene || "plate");
      const area = document.getElementById("cook-play-area");
      const durationSec = stepCfg.durationSec || 30;
      const basketCfg = stepCfg.basketItem || null;
      const trayItemsCfg = Array.isArray(stepCfg.trayItems) ? stepCfg.trayItems : [];
      const fallbackSlots = Array.isArray(stepCfg.fallbackSlots) ? stepCfg.fallbackSlots : [];
      const recipe = cookState && cookState.recipe;
      const refDishImg = stepCfg.refDishImg || (recipe && recipe.imgDone) || "";
      const refDishName = stepCfg.refDishName || (recipe && recipe.name) || "";

      // 建立每类食材的素材、盘内尺寸与叠放层级
      const itemSpecMap = {};
      let totalNeeded = 0;
      if (basketCfg) {
        itemSpecMap[basketCfg.id] = {
          img: basketCfg.img,
          w: basketCfg.pieceW || 36,
          zIndex: basketCfg.zIndex != null ? basketCfg.zIndex : 4,
          count: basketCfg.count || 8,
        };
        totalNeeded += basketCfg.count || 8;
      }
      trayItemsCfg.forEach(it => {
        itemSpecMap[it.id] = {
          img: it.img,
          w: it.pieceW || 22,
          zIndex: it.zIndex != null ? it.zIndex : 7,
          count: it.count || 1,
        };
        totalNeeded += it.count || 1;
      });

      // 左侧竖放白色洗菜网篮内的自然错落堆叠坐标（8 朵西兰花稳落网篮内）
      const basketLayout = [
        { l: 49, t: 28, w: 50, rot: -16 },
        { l: 38, t: 39, w: 48, rot: 22  },
        { l: 61, t: 40, w: 48, rot: -24 },
        { l: 46, t: 50, w: 52, rot: 12  },
        { l: 37, t: 60, w: 48, rot: -14 },
        { l: 61, t: 61, w: 50, rot: 28  },
        { l: 49, t: 70, w: 50, rot: -8  },
        { l: 50, t: 47, w: 52, rot: 36  },
      ];

      const RING_R = 26;
      const RING_C = +(2 * Math.PI * RING_R).toFixed(2);

      area.innerHTML = `
        <div class="cook-stage-frame" id="cook-stage-frame">
          <div class="plate-ref-card" id="plate-ref-card">
            <div class="plate-ref-dish">
              ${refDishImg ? `<img src="${refDishImg}" alt="${refDishName}">` : ""}
            </div>
          </div>
          ${basketCfg ? `
            <div class="plate-basket-zone" id="plate-basket-zone" data-item-type="${basketCfg.id}">
              <img class="plate-basket-bg" src="img/kitchen/cook/tool-white-basket.webp" alt="">
              ${Array.from({ length: basketCfg.count || 8 }, (_, idx) => {
                const bp = basketLayout[idx % basketLayout.length];
                return `<img class="plate-basket-piece" data-bidx="${idx}" src="${basketCfg.img}" alt="${basketCfg.name}"
                  style="left:${bp.l}%;top:${bp.t}%;width:${bp.w}%;transform:translate(-50%,-50%) rotate(${bp.rot}deg);">`;
              }).join("")}
            </div>
          ` : ""}
          <div class="wreath-plate-zone plate-side-layout" id="wreath-zone">
            <img class="base-plate" src="${stepCfg.plateImg || "img/kitchen/cook/tool-plate.webp?v=2"}" alt="">
          </div>
        </div>
        <div id="cook-tray" class="plate-arrange-tray">
          ${trayItemsCfg.map(grp => `
            <div class="plate-tray-group ${grp.groupCls || ""}" data-item-type="${grp.id}">
              ${Array.from({ length: grp.count || 1 }, (_, i) => `
                <div class="drag-item" data-item-type="${grp.id}" data-item-idx="${i}">
                  <img src="${grp.img}" alt="${grp.name}">
                </div>
              `).join("")}
            </div>
          `).join("")}
        </div>
        <button type="button" class="plate-done-btn" id="plate-done-btn" aria-label="摆好了"><img src="img/kitchen/ui-btn-done.webp" alt="好了"></button>
        <div class="brush-ring-timer above-tray" id="plate-ring-timer">
          <svg viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="${RING_R}" fill="none" stroke="rgba(168,128,74,.22)" stroke-width="4.5"/>
            <circle id="plate-ring-arc" cx="32" cy="32" r="${RING_R}" fill="none" stroke="#b67438" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${RING_C}" stroke-dashoffset="0"/>
          </svg>
          <span class="brush-ring-sec" id="plate-ring-sec">${durationSec}s</span>
        </div>
      `;
      syncCookStageFrame();

      const zone = document.getElementById("wreath-zone");
      const refCardEl = document.getElementById("plate-ref-card");
      const basketEl = document.getElementById("plate-basket-zone");
      const trayEl = document.getElementById("cook-tray");
      const doneBtn = document.getElementById("plate-done-btn");
      const timerWrap = document.getElementById("plate-ring-timer");
      const ringArc = document.getElementById("plate-ring-arc");
      const ringSec = document.getElementById("plate-ring-sec");

      const zr0 = zone.getBoundingClientRect();
      const zw0 = Math.max(180, Math.round(zr0.width));
      const zh0 = Math.max(180, Math.round(zr0.height));
      ctx.circle = {
        zone,
        cx: zw0 * 0.5,
        cy: zh0 * 0.5,
        meanR: Math.min(zw0, zh0) * 0.31,
        w: zw0,
        h: zh0,
        ringPts: [],
      };

      const placedPieces = []; // { id, type, x, y, w, rot, zIndex, adjustLeft, el }
      let pieceSeq = 0;
      let finished = false;
      let timerStarted = false;
      let remainSec = durationSec;
      let lastTickMs = 0;
      let tickInterval = null;

      function refreshSourceState() {
        if (basketEl) {
          const hasLeft = basketEl.querySelectorAll(".plate-basket-piece:not(.used)").length > 0;
          basketEl.classList.toggle("empty", !hasLeft);
        }
        const trayLeft = trayEl ? trayEl.querySelectorAll(".drag-item:not(.used)").length : 0;
        const allPlaced = placedPieces.length >= totalNeeded;
        if (trayEl) trayEl.classList.toggle("all-used", trayLeft === 0);
        if (doneBtn) doneBtn.classList.toggle("show", allPlaced && !finished);
      }

      // 将屏幕落点转为盘内百分比坐标；超出瓷盘圆外返回 null
      function clientToPlateCoords(clientX, clientY) {
        const zr = zone.getBoundingClientRect();
        if (!zr.width || !zr.height) return null;
        const px = ((clientX - zr.left) / zr.width) * 100;
        const py = ((clientY - zr.top) / zr.height) * 100;
        const dx = px - 50;
        const dy = py - 50;
        const dist = Math.hypot(dx, dy);
        if (dist > 47.5) return null;
        // 轻微钳制到盘内安全半径，避免食材一半飞出盘沿
        let x = px, y = py;
        if (dist > 41.5) {
          const k = 41.5 / dist;
          x = 50 + dx * k;
          y = 50 + dy * k;
        }
        return { x: +x.toFixed(1), y: +y.toFixed(1) };
      }

      // 按落盘位置与食材类型生成自然朝向角度（像真实手摆，绝不死板全朝上）
      function naturalRotation(type, x, y) {
        const angDeg = Math.atan2(y - 50, x - 50) * (180 / Math.PI);
        if (type === "broccoli") {
          return Math.round(angDeg + 90 + (Math.random() - 0.5) * 28);
        }
        if (type === "shrimp") {
          return Math.round(angDeg + 95 + (Math.random() - 0.5) * 24);
        }
        return Math.round((Math.random() - 0.5) * 44);
      }

      // 通用构图相似度评分：对照餐单卡成品评估当前盘内自由摆盘（Perfect! / Good! / Oops!）
      function evaluatePlating(pieces, scoringCfg) {
        const mode = (scoringCfg && scoringCfg.mode) || "wreath";
        if (mode !== "wreath") {
          return { ok: true, grade: "perfect", msg: stepCfg.goodToast || "摆盘完成，赏心悦目！" };
        }
        const brocs = pieces.filter(p => p.type === "broccoli");
        const accents = pieces.filter(p => p.type !== "broccoli");
        if (brocs.length < 6) {
          return { ok: false, grade: "oops", msg: "花环底座没摆齐，扣 1 颗星～" };
        }

        // 1. 西兰花花环检测：中空度 + 平均半径 + 圆周 8 扇区覆盖 + 最大角缺口
        const bRadii = brocs.map(p => Math.hypot(p.x - 50, p.y - 50));
        const meanR = bRadii.reduce((a, b) => a + b, 0) / bRadii.length;
        const ringBandCount = bRadii.filter(r => r >= 16.5 && r <= 43.5).length;
        const centerClumpCount = bRadii.filter(r => r < 15.5).length;

        const bAngles = brocs
          .map(p => ((Math.atan2(p.y - 50, p.x - 50) * 180 / Math.PI) + 360) % 360)
          .sort((a, b) => a - b);
        const sectors = new Set(bAngles.map(a => Math.floor(a / 45)));
        let maxGapDeg = 0;
        for (let i = 0; i < bAngles.length; i++) {
          const next = i + 1 < bAngles.length ? bAngles[i + 1] : bAngles[0] + 360;
          maxGapDeg = Math.max(maxGapDeg, next - bAngles[i]);
        }

        if (meanR < 19.5 || centerClumpCount >= 3 || ringBandCount < 5) {
          return { ok: false, grade: "oops", msg: "西兰花堆在中间成一坨啦，没围出花环圈，扣 1 颗星～" };
        }
        if (sectors.size < 5 || maxGapDeg > 148) {
          return { ok: false, grade: "oops", msg: "西兰花全挤在一边啦，花环缺口太大，扣 1 颗星～" };
        }

        // 2. 番茄＋虾点缀分布检测：落在环带附近且分散在至少 3 个象限，不能全堆在一角
        let accentsPerfect = true;
        if (accents.length >= 6) {
          const aRadii = accents.map(p => Math.hypot(p.x - 50, p.y - 50));
          const aOnRing = aRadii.filter(r => r >= 13.5 && r <= 43.5).length;
          const aQuads = new Set(accents.map(p => {
            const dx = p.x - 50, dy = p.y - 50;
            return (dx >= 0 ? 1 : 0) + (dy >= 0 ? 2 : 0);
          }));
          if (aOnRing < Math.ceil(accents.length * 0.62) || aQuads.size < 3) {
            return { ok: false, grade: "oops", msg: "小番茄和虾全挤在一块儿啦，照着餐单卡散开点缀会更像花环，扣 1 颗星～" };
          }
          accentsPerfect = aOnRing >= Math.ceil(accents.length * 0.80) && aQuads.size === 4;
        }

        const isPerfect =
          centerClumpCount <= 1 &&
          ringBandCount >= 7 &&
          sectors.size >= 7 &&
          maxGapDeg <= 95 &&
          accentsPerfect;

        if (isPerfect) {
          return { ok: true, grade: "perfect", msg: stepCfg.goodToast || "摆得和餐单卡一样精致，太有冬日花环的松弛感啦！" };
        }
        return { ok: true, grade: "good", msg: "花环成形啦，疏密再匀一点就更完美咯～" };
      }

      function startTimerIfNeeded() {
        if (timerStarted || finished) return;
        timerStarted = true;
        lastTickMs = performance.now();
        tickInterval = setInterval(() => {
          if (!cookState || finished) {
            clearInterval(tickInterval);
            return;
          }
          if (cookState.suspended) {
            lastTickMs = performance.now();
            return;
          }
          const now = performance.now();
          const dt = (now - lastTickMs) / 1000;
          lastTickMs = now;
          remainSec = Math.max(0, remainSec - dt);

          const ratio = Math.max(0, Math.min(1, remainSec / durationSec));
          if (ringArc) ringArc.style.strokeDashoffset = (RING_C * (1 - ratio)).toFixed(2);
          if (ringSec) ringSec.textContent = Math.ceil(remainSec) + "s";
          if (timerWrap) timerWrap.classList.toggle("urgent", remainSec <= 5);

          if (remainSec <= 0) {
            clearInterval(tickInterval);
            if (placedPieces.length >= totalNeeded) {
              // 已经全摆上盘了，倒计时自然归零即按实际摆盘交卷，不算超时
              submitPlating(false);
            } else {
              handleTimeout();
            }
          }
        }, 100);
        cookState.timers.push(tickInterval);
      }

      function finalizeStage(delayMs = 520) {
        if (finished || !cookState) return;
        finished = true;
        if (tickInterval) { clearInterval(tickInterval); tickInterval = null; }
        document.querySelectorAll(".floating-drag").forEach(el => el.remove());
        placedPieces.forEach(p => p.el && p.el.classList.remove("adjustable", "dragging-one"));
        if (refCardEl) refCardEl.remove();
        if (basketEl) basketEl.remove();
        if (trayEl) trayEl.remove();
        if (doneBtn) doneBtn.remove();
        if (timerWrap) timerWrap.remove();
        zone.classList.remove("plate-side-layout");

        const zr = zone.getBoundingClientRect();
        ctx.circle = {
          zone,
          cx: Math.max(180, zr.width) * 0.5,
          cy: Math.max(180, zr.height) * 0.5,
          meanR: Math.min(zr.width, zr.height) * 0.31,
          w: Math.max(180, zr.width),
          h: Math.max(180, zr.height),
          ringPts: [],
        };

        cookState.timers.push(setTimeout(() => onDone(), delayMs));
      }

      function submitPlating(timedOut) {
        if (finished || !cookState) return;
        if (!timedOut) {
          const verdict = evaluatePlating(placedPieces, stepCfg.scoring);
          showCookFeedback(verdict.grade || (verdict.ok ? "perfect" : "oops"), {
            targetEl: zone,
            xRatio: 0.72,
            yRatio: 0.05,
            tiltDeg: 9,
            tiltJitter: 2.4,
            jitterX: 8,
            jitterY: 5,
            slotKey: "plate",
            durationMs: 960,
          });
          if (verdict.ok) {
            SFX.ding();
            if (verdict.msg) window.HONGLIBA && window.HONGLIBA.toast(verdict.msg);
            finalizeStage(960);
          } else {
            cookState.stars = Math.max(1, cookState.stars - 1);
            updateCookHud();
            SFX.bad();
            if (verdict.msg) window.HONGLIBA && window.HONGLIBA.toast(verdict.msg);
            finalizeStage(980);
          }
        } else {
          finalizeStage(960);
        }
      }

      function addPlacedPiece(type, x, y, rotOverride = null, silent = false, allowAdjust = true) {
        const spec = itemSpecMap[type] || { img: "", w: 24, zIndex: 6 };
        const rot = rotOverride != null ? rotOverride : naturalRotation(type, x, y);
        const piece = document.createElement("img");
        piece.src = spec.img;
        piece.className = "wreath-piece" + (allowAdjust ? " adjustable" : "");
        piece.style.left = x + "%";
        piece.style.top = y + "%";
        piece.style.width = spec.w + "%";
        piece.style.zIndex = String(spec.zIndex);
        piece.style.setProperty("--rot", `${rot}deg`);
        zone.appendChild(piece);

        const rec = {
          id: ++pieceSeq,
          type,
          x,
          y,
          w: spec.w,
          rot,
          zIndex: spec.zIndex,
          adjustLeft: allowAdjust ? 1 : 0,
          el: piece,
        };
        placedPieces.push(rec);
        if (allowAdjust) bindPieceReposition(rec);
        if (!silent) SFX.pop();
        refreshSourceState();
        return rec;
      }

      // 每块已落盘的食材允许再次拖动微调 1 次；微调完成即定型锁定
      function bindPieceReposition(rec) {
        rec.el.addEventListener("pointerdown", e => {
          if (finished || !cookState || cookState.suspended || rec.adjustLeft <= 0) return;
          e.preventDefault();
          e.stopPropagation();
          startTimerIfNeeded();

          const zr = zone.getBoundingClientRect();
          const ghostPx = Math.round(zr.width * (rec.w / 100));
          const ghost = document.createElement("img");
          ghost.src = rec.el.src;
          ghost.className = "floating-drag";
          ghost.style.width = ghostPx + "px";
          ghost.style.height = ghostPx + "px";
          ghost.style.maxWidth = "none";
          ghost.style.maxHeight = "none";
          ghost.style.objectFit = "contain";
          ghost.style.left = e.clientX + "px";
          ghost.style.top = e.clientY + "px";
          document.body.appendChild(ghost);

          rec.el.classList.add("dragging-one");
          const pid = e.pointerId;

          const onMove = ev => {
            if (ev.pointerId !== pid) return;
            ev.preventDefault();
            ghost.style.left = ev.clientX + "px";
            ghost.style.top = ev.clientY + "px";
          };

          const cleanup = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onEnd);
            window.removeEventListener("pointercancel", onCancel);
            ghost.remove();
            rec.el.classList.remove("dragging-one");
          };

          const onEnd = ev => {
            if (ev.pointerId !== pid) return;
            const coords = clientToPlateCoords(ev.clientX, ev.clientY);
            cleanup();
            if (finished || !coords) return;
            // 仅当真正拖动挪了位置时才消耗这次微调机会
            const movedDist = Math.hypot(coords.x - rec.x, coords.y - rec.y);
            if (movedDist < 2.2) return;
            rec.x = coords.x;
            rec.y = coords.y;
            rec.rot = naturalRotation(rec.type, rec.x, rec.y);
            rec.adjustLeft = 0;
            rec.el.style.left = rec.x + "%";
            rec.el.style.top = rec.y + "%";
            rec.el.style.setProperty("--rot", `${rec.rot}deg`);
            rec.el.classList.remove("adjustable");
            SFX.snap();
          };

          const onCancel = ev => {
            if (ev.pointerId !== pid) return;
            cleanup();
          };

          window.addEventListener("pointermove", onMove, { passive: false });
          window.addEventListener("pointerup", onEnd);
          window.addEventListener("pointercancel", onCancel);
        });
      }

      function handleTimeout() {
        if (finished || !cookState) return;
        cookState.stars = Math.max(1, cookState.stars - 1);
        updateCookHud();
        SFX.bad();
        showCookFeedback("oops", {
          targetEl: zone,
          xRatio: 0.26,
          yRatio: 0.08,
          tiltDeg: -9,
          tiltJitter: 2.4,
          jitterX: 8,
          jitterY: 5,
          slotKey: "plate",
          durationMs: 960,
        });
        window.HONGLIBA && window.HONGLIBA.toast(stepCfg.timeoutToast || "时间到啦，帮你把剩下的摆好，扣 1 颗星～");

        // 统计各类还缺多少个，从 fallbackSlots 自动补齐到盘里，绝不卡死下一步
        const placedCount = {};
        placedPieces.forEach(p => { placedCount[p.type] = (placedCount[p.type] || 0) + 1; });
        Object.keys(itemSpecMap).forEach(type => {
          let need = (itemSpecMap[type].count || 0) - (placedCount[type] || 0);
          if (need <= 0) return;
          const candidates = fallbackSlots.filter(s => s.type === type);
          let idx = 0;
          while (need > 0) {
            const slot = candidates[idx % Math.max(1, candidates.length)] || { x: 50, y: 50, rot: 0 };
            addPlacedPiece(type, slot.x, slot.y, slot.rot, true, false);
            idx++;
            need--;
          }
        });
        if (basketEl) basketEl.querySelectorAll(".plate-basket-piece").forEach(el => el.classList.add("used"));
        if (trayEl) trayEl.querySelectorAll(".drag-item").forEach(el => el.classList.add("used"));
        submitPlating(true);
      }

      function startItemDrag(e, type, sourceNode, onConsumed) {
        if (finished || !cookState || cookState.suspended) return;
        e.preventDefault();
        startTimerIfNeeded();

        const zr = zone.getBoundingClientRect();
        const spec = itemSpecMap[type] || { img: "", w: 26 };
        const ghostPx = Math.round(zr.width * (spec.w / 100));

        const ghost = document.createElement("img");
        ghost.src = spec.img;
        ghost.className = "floating-drag";
        ghost.style.width = ghostPx + "px";
        ghost.style.height = ghostPx + "px";
        ghost.style.maxWidth = "none";
        ghost.style.maxHeight = "none";
        ghost.style.objectFit = "contain";
        ghost.style.left = e.clientX + "px";
        ghost.style.top = e.clientY + "px";
        document.body.appendChild(ghost);

        if (sourceNode) sourceNode.classList.add("dragging-one");
        const pid = e.pointerId;

        const onMove = ev => {
          if (ev.pointerId !== pid) return;
          ev.preventDefault();
          ghost.style.left = ev.clientX + "px";
          ghost.style.top = ev.clientY + "px";
        };

        const cleanupListeners = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onEnd);
          window.removeEventListener("pointercancel", onCancel);
          ghost.remove();
          if (sourceNode) sourceNode.classList.remove("dragging-one");
        };

        const onEnd = ev => {
          if (ev.pointerId !== pid) return;
          const coords = clientToPlateCoords(ev.clientX, ev.clientY);
          cleanupListeners();
          if (finished || !coords) return;
          if (onConsumed) onConsumed();
          addPlacedPiece(type, coords.x, coords.y, null, false, true);
        };

        const onCancel = ev => {
          if (ev.pointerId !== pid) return;
          cleanupListeners();
        };

        window.addEventListener("pointermove", onMove, { passive: false });
        window.addEventListener("pointerup", onEnd);
        window.addEventListener("pointercancel", onCancel);
      }

      // 绑定左侧竹篮拖拽（拖任意位置抓起最上面一朵西兰花，任意顺序可摆）
      if (basketEl && basketCfg) {
        basketEl.addEventListener("pointerdown", e => {
          const avail = Array.from(basketEl.querySelectorAll(".plate-basket-piece:not(.used)"));
          if (!avail.length) return;
          const topPiece = avail[avail.length - 1];
          startItemDrag(e, basketCfg.id, topPiece, () => {
            topPiece.classList.add("used");
          });
        });
      }

      // 绑定下方贝母长条餐盘拖拽（左排虾＋右排烤小番茄，原餐盘尺寸不变，任意顺序可摆）
      if (trayEl) {
        trayEl.querySelectorAll(".drag-item").forEach(el => {
          const type = el.dataset.itemType;
          el.addEventListener("pointerdown", e => {
            if (el.classList.contains("used")) return;
            startItemDrag(e, type, el, () => {
              el.classList.add("used");
            });
          });
        });
      }

      if (doneBtn) {
        doneBtn.onclick = () => {
          if (finished || placedPieces.length < totalNeeded) return;
          SFX.pop();
          submitPlating(false);
        };
      }

      refreshSourceState();
    },
  };

  // ===== 露台桌菜“吃掉” & 红篱笆花环点击弹窗 =====
  function setupGardenInteractions() {
    const wreathEl = document.getElementById("garden-wreath");
    if (wreathEl) {
      // 12.19 桑尼改：点花环不弹窗、不写字，轻轻一晃，掉几点金粉
      wreathEl.onclick = () => {
        if ((!getData().doorWreath && !/[?&]test_prop=wreath/.test(location.search)) || wreathEl.classList.contains("jingle")) return;
        SFX.pop();
        wreathEl.classList.add("jingle");
        const stage = document.getElementById("kitchen-stage");
        const r = wreathEl.getBoundingClientRect(), sr = stage.getBoundingClientRect();
        for (let i = 0; i < 10; i++) {
          const d = document.createElement("div");
          d.className = "wreath-dust";
          d.style.left = (((r.left + r.width * (0.25 + Math.random() * 0.5)) - sr.left) / sr.width * 100) + "%";
          d.style.top = (((r.top + r.height * (0.55 + Math.random() * 0.35)) - sr.top) / sr.height * 100) + "%";
          d.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
          d.style.setProperty("--dx", ((Math.random() - 0.5) * 24).toFixed(1) + "px");
          stage.appendChild(d);
          setTimeout(() => d.remove(), 1700);
        }
        setTimeout(() => wreathEl.classList.remove("jingle"), 1200);
      };
    }

    const tableEl = document.getElementById("table-dish");
    if (tableEl) {
      // 12.19 桑尼改：桌上是桑尼做的菜，她点一下就是吃掉了。不弹窗、不写字，「啊呜」一声，盘子一抖就没了
      tableEl.onclick = async () => {
        const td = getData().tableDish;
        if (!td || tableEl.classList.contains("eaten")) return;
        SFX.pop();
        tableEl.classList.add("eaten");
        setTimeout(() => SFX.win(), 260);
        await new Promise(r => setTimeout(r, 1050));   // 等吃完的动画走完再收盘子
        await saveData(data => { data.tableDish = null; }, `红篱笆：鸡鸡吃掉了机机做的《${td.name}》`);
        setTimeout(() => tableEl.classList.remove("eaten"), 1300);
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
    document.getElementById("k-modal-mask").onclick = e => {
      if (e.target.id === "k-modal-mask") {
        const wasResult = currentModal === "result";
        closeModal();
        if (wasResult) stopCook();
      }
    };
    const pearlMask = document.getElementById("pearl-mask");
    if (pearlMask) pearlMask.onclick = e => { if (e.target.id === "pearl-mask") { SFX.pop(); closePearlDetail(); } };
    document.getElementById("cook-exit").onclick = () => { SFX.pop(); stopCook(); };
    const toKitchenBtn = document.getElementById("cook-to-kitchen");
    if (toKitchenBtn) toKitchenBtn.onclick = () => { SFX.pop(); suspendCook(); };
    const resumeGlowEl = document.getElementById("k-resume-glow");
    if (resumeGlowEl) resumeGlowEl.onclick = () => { if (cookState && cookState.suspended) { SFX.pop(); resumeCook(); } };

    addEventListener("resize", () => { if (inKitchen) fitKitchen(); });
    addEventListener("orientationchange", () => setTimeout(() => { if (inKitchen) fitKitchen(); }, 300));

    BGM.init();
    window.__openPearl = (id) => openPearlDetail(id);
    window.KITCHEN = {
      syncUI,
      openKitchen,
      closeKitchen,
      bgm: BGM,
      sfx: SFX,
      getData,
      saveData,
      getViewState: () => ({ inKitchen, scene: currentScene, isCooking: !!(cookState && !cookState.suspended) }),
    };
    syncUI();

    if (params.get("view") === "kitchen") openKitchen("overview");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
