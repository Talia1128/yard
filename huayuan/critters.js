/* ==========================================================================
   花园里的小东西：蝴蝶、海鸥、蜗牛（12.26 她要的：“红篱笆那一套也接入花园，加一个花园”）
   时间表、账本跟红篱笆一模一样，读写 Moments 仓库 hongliba/garden.json，花园只是多出来的一个地方：
   - 蝴蝶：抓还是在菜园、厨房抓（周一到周三她的蓝紫，周四到周六我的陶土橘）。花园里只有一对：这周她抓到第一只，
           就有一只蓝的；我抓到第一只，就有一只橘的；一直飞到周日 23:59，下周重来。停 4–5 秒、飞 10 秒，只给人看，不抓（12.26 夜她定）。
   - 海鸥（12.28 傍晚她改的）：花园这只是独立的，跟红篱笆那五回不搭界，不抓、不记账、不换歌。
           每天三段在花园里待着：上午 9:00–11:00、下午 14:00–17:00、晚上 20:00–23:00，挨个啄她圈的地方
           （屋檐的玫瑰、窗台的橄榄树、白绣球、薰衣草、留声机、茶几、日记本、勿忘我、雏菊），偶尔飞回海上兜一圈再落回来，到点飞走。
           戳它一下就吓飞了，这一段不回来，下一段再偷偷摸摸跑回来（她说像狗狗）。
   - 蜗牛：12.28 那一周起，每周两天傍晚出门的那只，在菜园、厨房、花园三处里随机（special-props.js 用同一个算法）。
           来花园的那只就在这里爬一小时；没抓到就躲在这里，淡得几乎看不见，戳两下才出来。
   - 蜗牛在花园爬的时候，换成蜗牛那首《Dewdrop Walk》，走了换回来（跟红篱笆一样）；海鸥来了歌不换。
   调试：?t=10:00&d=2026-12-22 模拟时刻（只看不记）；?test=bf（两只一起飞）| gull | snail | snailhide 随时看。
   ========================================================================== */
(() => {
  "use strict";
  const Q = new URLSearchParams(location.search), TEST = (Q.get("test") || "").toLowerCase();
  const SIM = !!(Q.get("t") || Q.get("d")), DRY = SIM || !!TEST;
  const G = document.getElementById("g"), HB = "../hongliba/";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a);
  const ease = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const angDelta = (f, t) => ((t - f + 180) % 360 + 360) % 360 - 180;
  const W = () => G.clientWidth || 400, H = () => G.clientHeight || 820, HW = () => W() / H();

  // ---------- 样式 ----------
  const css = document.createElement("style");
  css.textContent = `
  .cr-layer { position: absolute; inset: 0; z-index: 7; pointer-events: none; overflow: hidden; }
  .cr-layer > * { pointer-events: none; }
  .cr-net { position: absolute; left: 0; top: 0; width: 0; height: 0; z-index: 20; will-change: transform; }
  .cr-net img { position: absolute; display: block; max-width: none; filter: drop-shadow(0 5px 9px rgba(26,22,16,.3)); transform-origin: 0 0; opacity: 0; transform: scale(.9); transition: opacity .12s ease, transform .16s ease; }
  .cr-net.in-hand img { opacity: 1; transform: scale(1); }
  .cr-net.in-hand img.off { opacity: 0; transition: opacity .05s linear; }
  .cr-net.quick img { transition: none; }
  .cr-net.swing { transition: transform .09s ease-out; }
  .cr-net.chop { transition: transform .1s cubic-bezier(.55,0,.9,.5); }
  .cr-net.pinning img:not(.off) { animation: cr-pin .5s ease-in-out infinite alternate; }
  @keyframes cr-pin { from { transform: scale(1) rotate(0); } to { transform: scale(1.01) rotate(-.8deg); } }
  .cr-net.lift img:not(.off) { animation: none; opacity: 0; transform: translate(4%,-10%) rotate(-6deg) scale(.96); transition: opacity .38s ease, transform .38s ease; }
  .cr-bf, .cr-bf-sh { position: absolute; left: 0; top: 0; width: calc(var(--kw) * .106); height: calc(var(--kw) * .106); margin-left: calc(var(--kw) * -.053); margin-top: calc(var(--kw) * -.053); will-change: transform; }
  .cr-bf { z-index: 3; }
  .cr-bf-sh { z-index: 1; filter: brightness(0) blur(3.5px); opacity: .22; }
  .cr-bf img, .cr-bf-sh img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; backface-visibility: visible; will-change: transform; }
  .cr-bf .wl, .cr-bf-sh .wl { z-index: 1; transform-origin: 49.84% 48%; }
  .cr-bf .wr, .cr-bf-sh .wr { z-index: 1; transform-origin: 50.16% 48%; }
  .cr-bf .bd, .cr-bf-sh .bd { z-index: 3; }
  .cr-bf.gone { opacity: 0; transition: opacity .45s ease; }
  .cr-dot { position: absolute; width: 4px; height: 4px; border-radius: 50%; transform: translate(-50%,-50%); background: radial-gradient(circle, rgba(255,250,224,.95), rgba(182,206,255,.52), transparent); animation: cr-dot .8s ease-out forwards; }
  @keyframes cr-dot { 0% { opacity: .8; } 100% { opacity: 0; transform: translate(-50%,-50%) translate(0,7px) scale(.2); } }
  .cr-burst { position: absolute; width: 6px; height: 6px; border-radius: 50%; transform: translate(-50%,-50%); animation: cr-burst .85s ease-out forwards; }
  @keyframes cr-burst { 0% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%,-50%) translate(var(--bx),var(--by)) scale(.4); } }
  .cr-gull { position: absolute; aspect-ratio: 1; transform: translate(-50%,-78%) scaleX(var(--f,1)); z-index: 4; }
  .cr-gull img { width: 100%; height: 100%; display: block; }
  .cr-gull::after { content: ""; position: absolute; left: 30%; right: 30%; bottom: 19.5%; height: 5%; border-radius: 50%; background: rgba(60,50,30,.28); filter: blur(1px); opacity: 0; transition: opacity .4s; z-index: -1; }
  .cr-gull.ground::after { opacity: 1; }
  .cr-snail { position: absolute; width: 9.2%; aspect-ratio: 1.25; transform: translate(-50%,-50%); padding: 0; border: 0; background: none; pointer-events: auto !important; cursor: pointer; z-index: 6; -webkit-tap-highlight-color: transparent; }
  .cr-snail::before { content: ""; position: absolute; inset: -44%; border-radius: 50%; }
  .cr-snail img { display: block; width: 100%; height: 100%; object-fit: contain; transform-origin: 50% 85%; filter: drop-shadow(0 2px 3px rgba(26,22,38,.34)); transition: opacity .35s, filter .3s; }
  .cr-snail.flip img { transform: scaleX(-1); }
  .cr-snail.crawl img { animation: cr-creep 2.6s ease-in-out infinite; }
  .cr-snail.crawl.flip img { animation: cr-creep-f 2.6s ease-in-out infinite; }
  @keyframes cr-creep { 0%,100% { transform: scale(1,1); } 50% { transform: scale(1.06,.95); } }
  @keyframes cr-creep-f { 0%,100% { transform: scale(-1,1); } 50% { transform: scale(-1.06,.95); } }
  .cr-snail.hide img { opacity: .045; filter: saturate(.45) contrast(.7); }
  .cr-snail.hide.peek img { opacity: .36; filter: drop-shadow(0 0 8px rgba(232,208,255,.85)); }
  .cr-snail.got img { opacity: 1; filter: drop-shadow(0 0 12px rgba(255,232,186,.95)) drop-shadow(0 0 22px rgba(196,228,255,.85)); animation: cr-got 2.3s ease-in-out forwards; }
  @keyframes cr-got { 0% { transform: scale(1); } 30% { transform: scale(1.35) translateY(-10%); } 100% { transform: scale(.2) translateY(-60%); opacity: 0; } }
  .cr-trail { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; }
  .cr-layer > .cr-rb { position: absolute; width: 11%; aspect-ratio: 320 / 149; transform: translate(-50%, -50%); pointer-events: auto; cursor: pointer; z-index: 4; -webkit-tap-highlight-color: transparent; }
  .cr-rb::before { content: ""; position: absolute; inset: -40%; }
  .cr-rb img { width: 100%; height: 100%; display: block; pointer-events: none; animation: cr-rb-breathe 3.6s ease-in-out infinite; }
  .cr-rb.peek img { animation: cr-rb-peek .7s ease-out 1, cr-rb-breathe 3.6s ease-in-out .7s infinite; }
  .cr-rb.got { pointer-events: none; }
  .cr-rb.got img { animation: cr-got 2.3s ease-in-out forwards; }
  @keyframes cr-rb-breathe { 0%,100% { opacity: .62; transform: scale(.94); filter: drop-shadow(0 0 3px rgba(255,240,220,.5)); } 50% { opacity: .95; transform: scale(1.03); filter: drop-shadow(0 0 10px rgba(255,236,214,.9)); } }
  @keyframes cr-rb-peek { 0% { transform: scale(1); } 40% { transform: scale(1.18) translateY(-6%); filter: drop-shadow(0 0 14px rgba(255,240,210,1)); } 100% { transform: scale(1); } }
  `;
  document.head.appendChild(css);
  const layer = document.createElement("div"); layer.className = "cr-layer"; G.appendChild(layer);
  const kw = () => G.style.setProperty("--kw", W() + "px"); kw(); addEventListener("resize", kw);

  // ---------- 时间（跟红篱笆 special-props.js 的 getBJNow 一样，早上五点换游戏日） ----------
  function bjNow() {
    const real = new Date(Date.now() + 8 * 3600e3), tP = Q.get("t"), dP = Q.get("d");
    let y = real.getUTCFullYear(), mo = real.getUTCMonth(), da = real.getUTCDate(), hh = real.getUTCHours(), mm = real.getUTCMinutes(), ss = real.getUTCSeconds();
    if (dP && /^\d{4}-\d{2}-\d{2}$/.test(dP)) { const p = dP.split("-").map(Number); y = p[0]; mo = p[1] - 1; da = p[2]; }
    if (tP && /^\d{1,2}:\d{2}$/.test(tP)) { const p = tP.split(":").map(Number); hh = p[0]; mm = p[1]; ss = 0; }
    const ms = Date.UTC(y, mo, da, hh, mm, ss), dt = new Date(ms);
    const gameDate = new Date(ms - 5 * 3600e3).toISOString().slice(0, 10), calDate = dt.toISOString().slice(0, 10);
    const gd = new Date(gameDate + "T00:00:00Z"), weekId = new Date(gd.getTime() - ((gd.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
    return { hh, mm, mins: hh * 60 + mm + ss / 60, dayOfWeek: dt.getUTCDay(), gameDate, calDate, weekId };
  }
  const addDays = (d, k) => new Date(Date.parse(d + "T00:00:00Z") + k * 864e5).toISOString().slice(0, 10);
  const hashStr = s => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };

  // ---------- 账本：Moments/hongliba/garden.json（跟红篱笆同一个读写法） ----------
  const KEY = (localStorage.getItem("hongliba_gh_token") || localStorage.getItem("snail_yard_gh_token") || "").trim();
  const URL_ = "https://api.github.com/repos/Talia1128/Moments/contents/hongliba/garden.json";
  const hdr = () => ({ Authorization: "Bearer " + KEY, Accept: "application/vnd.github+json" });
  const dec = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s+/g, "")), c => c.charCodeAt(0)));
  const enc = t => { const u = new TextEncoder().encode(t); let s = ""; u.forEach(c => s += String.fromCharCode(c)); return btoa(s); };
  let DATA = null;
  async function pull() {
    if (!KEY) return null;
    const r = await fetch(URL_ + "?t=" + Date.now(), { headers: hdr(), cache: "no-store" }).catch(() => null);
    if (!r || !r.ok) return null;
    const j = await r.json(); return { data: JSON.parse(dec(j.content)), sha: j.sha };
  }
  async function commit(mut, message) {
    if (DRY || !KEY) return;
    for (let i = 0; i < 3; i++) {
      const cur = await pull(); if (!cur) return;
      mut(cur.data);
      const r = await fetch(URL_, { method: "PUT", headers: { ...hdr(), "Content-Type": "application/json" },
        body: JSON.stringify({ message, content: enc(JSON.stringify(cur.data, null, 2) + "\n"), sha: cur.sha }) }).catch(() => null);
      if (r && r.ok) { DATA = cur.data; return; }
      if (!r || (r.status !== 409 && r.status !== 422)) return;
    }
  }
  // specialProps 跨周清零：照抄 special-props.js 的 ensureSpecialPropsObj
  function ensureSP(data, weekId) {
    if (!data.specialProps || typeof data.specialProps !== "object") data.specialProps = {};
    const sp = data.specialProps;
    if (sp.weekId !== weekId) {
      const pa = (sp.shell && Array.isArray(sp.shell.awardedStreaks)) ? sp.shell.awardedStreaks.slice(-12) : [];
      const pu = (sp.shell && Array.isArray(sp.shell.usedDays)) ? sp.shell.usedDays.slice(-12) : [];
      const pm = sp.moonClaimed && typeof sp.moonClaimed === "object" ? sp.moonClaimed : {};
      sp.weekId = weekId; sp.butterflies = {}; sp.snail = { caught: {} }; sp.stars = {}; sp.rainbows = {}; sp.moonFruitPicked = false; sp.moonClaimed = pm;
      sp.shell = { awardedStreaks: pa, usedDays: pu, pending: null };
    }
    if (!sp.butterflies) sp.butterflies = {};
    if (!sp.snail) sp.snail = { caught: {} };
    if (!sp.snail.caught) sp.snail.caught = {};
    if (!sp.stars) sp.stars = {};
    if (!sp.moonClaimed) sp.moonClaimed = {};
    if (!sp.shell) sp.shell = { awardedStreaks: [], usedDays: [], pending: null };
    return sp;
  }
  const spOf = n => (DATA && DATA.specialProps && DATA.specialProps.weekId === n.weekId) ? DATA.specialProps : {};
  const local = { bf: {}, gull: {}, snail: {} };     // 这一页刚抓到的，先记着，不等仓库回来

  // ---------- 声音（跟红篱笆一样现合成） ----------
  let actx = null;
  const tone = (fq, dur, type, vol, dl = 0) => { try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; actx = new AC(); }
    if (actx.state === "suspended") actx.resume();
    const o = actx.createOscillator(), v = actx.createGain(), t0 = actx.currentTime + dl, pk = Math.min(.48, vol * 3.2);
    o.type = type; o.frequency.value = fq; v.gain.setValueAtTime(.0001, t0); v.gain.exponentialRampToValueAtTime(pk, t0 + .008); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(v); v.connect(actx.destination); o.start(t0); o.stop(t0 + dur + .02); } catch (_) {} };
  const soundOn = () => !window.__tune || window.__tune.on();
  const SFX = {
    pop: () => soundOn() && (tone(620, .06, "triangle", .08), tone(930, .05, "sine", .05, .03)),
    win: () => soundOn() && [660, 880, 1175, 1568].forEach((f, i) => tone(f, .22, "sine", .07, i * .08)),
    leaf: () => soundOn() && (tone(950, .035, "sine", .07), tone(1500, .025, "triangle", .04, .006)),
    china: () => soundOn() && (tone(2650, .16, "sine", .08), tone(3980, .09, "sine", .045, .004)),
    paper: () => soundOn() && (tone(430, .04, "triangle", .09), tone(1150, .02, "triangle", .04, .004)),
    metal: () => soundOn() && (tone(3200, .11, "triangle", .06), tone(4700, .07, "sine", .04, .005)),
    wood: () => soundOn() && (tone(520, .05, "triangle", .1), tone(780, .03, "sine", .04, .004)),
    soft: () => soundOn() && (tone(240, .07, "sine", .1), tone(480, .03, "triangle", .03, .005)),
  };
  ["pointerdown", "touchend"].forEach(t => document.addEventListener(t, () => { try { if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); } if (actx && actx.state === "suspended") actx.resume(); } catch (_) {} }, true));
  function burst(x, y, cols, n = 14) {
    for (let i = 0; i < n; i++) {
      const d = document.createElement("div"), a = Math.PI * 2 * i / n + rnd(-.15, .15), r = rnd(24, 54);
      d.className = "cr-burst"; d.style.left = x + "%"; d.style.top = y + "%"; d.style.background = cols[i % cols.length]; d.style.boxShadow = `0 0 8px ${cols[i % cols.length]}`;
      d.style.setProperty("--bx", (Math.cos(a) * r).toFixed(1) + "px"); d.style.setProperty("--by", (Math.sin(a) * r - 10).toFixed(1) + "px");
      layer.appendChild(d); setTimeout(() => d.remove(), 900);
    }
  }

  // ---------- 能不能落脚：读白天那张图，偏蓝（天、海）和白云不算（跟红篱笆 crawlable 一样） ----------
  let PIX = null;
  // 12.27：这张像素图要占好几十兆内存，只有蜗牛来花园的时候才读（平时一周里大半天用不上），缩到一半宽也够判断
  let pixAsked = false;
  const needPix = () => { if (pixAsked) return; pixAsked = true; const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth / 2); c.height = Math.round(im.naturalHeight / 2); const g = c.getContext("2d"); g.drawImage(im, 0, 0, c.width, c.height); PIX = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; } catch (_) { PIX = "fail"; } if (window.__critters) window.__critters.tick(); }; im.onerror = () => { PIX = "fail"; }; im.src = "day.png"; };
  const ZONE = { x0: 4, x1: 96, y0: 13, y1: 93 }, AVOID = [{ x0: 0, x1: 26, y0: 0, y1: 15 }, { x0: 78, x1: 100, y0: 0, y1: 13 }];
  function ok(x, y) {
    if (x < ZONE.x0 || x > ZONE.x1 || y < ZONE.y0 || y > ZONE.y1) return false;
    if (AVOID.some(a => x >= a.x0 && x <= a.x1 && y >= a.y0 && y <= a.y1)) return false;
    if (!PIX || PIX === "fail") return true;
    const o = (Math.floor(y / 100 * PIX.h) * PIX.w + Math.floor(x / 100 * PIX.w)) * 4, r = PIX.d[o], g = PIX.d[o + 1], b = PIX.d[o + 2];
    if (b > r + 18 && b >= g - 6) return false;
    if (r > 225 && g > 225 && b > 225) return false;
    return true;
  }

  // ---------- 捕虫网（照 flower-butterfly.js：网柄尾巴在指尖，轻点＝网直接扣到点的地方，按住＝举着网走，松手扣下去） ----------
  const NET_W = .27, NET1 = { w: 1075, h: 1349, grip: [936, 1250], hoop: [424, 360] }, NET2 = { w: 1282, h: 1178, grip: [1152, 1088], hoop: [316, 448] };
  const SWOOP = -4, HOLD_MS = 130;
  const net = { el: null, i1: null, i2: null, pid: null, gx: 0, gy: 0, rot: 0, dy: 0, held: false, timer: 0, busy: false, who: null };
  const nScale = () => W() * NET_W / NET1.w;
  const hoopOff = (d, s, deg) => { const vx = (d.hoop[0] - d.grip[0]) * s, vy = (d.hoop[1] - d.grip[1]) * s, r = deg * Math.PI / 180; return { x: vx * Math.cos(r) - vy * Math.sin(r), y: vx * Math.sin(r) + vy * Math.cos(r) }; };
  const lp = e => { const r = G.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function buildNet() {
    const s = nScale(), el = document.createElement("div"); el.className = "cr-net";
    const mk = (d, src) => { const im = document.createElement("img"); im.src = HB + "img/props/" + src; im.alt = ""; im.draggable = false;
      Object.assign(im.style, { width: d.w * s + "px", height: d.h * s + "px", left: -d.grip[0] * s + "px", top: -d.grip[1] * s + "px", transformOrigin: `${d.grip[0] * s}px ${d.grip[1] * s}px` }); el.appendChild(im); return im; };
    net.i1 = mk(NET1, "net-1.webp"); net.i2 = mk(NET2, "net-2.webp"); net.i2.classList.add("off"); layer.appendChild(el); net.el = el;
  }
  const placeNet = () => { if (net.el) net.el.style.transform = `translate3d(${net.gx.toFixed(1)}px,${(net.gy + net.dy).toFixed(1)}px,0) rotate(${net.rot.toFixed(2)}deg)`; };
  function dropNet(instant) { clearTimeout(net.timer); const el = net.el; net.el = null; net.held = false; net.pid = null; if (!el) return; if (instant) return el.remove(); el.classList.add("lift"); setTimeout(() => el.remove(), 420); }
  // 谁在场、能不能扣：蝴蝶（她的那只）或者海鸥。离它太远的点，照常是点门
  function target() { return null; }      // 12.28 起花园里什么都不扣：蝴蝶在菜园、厨房抓，海鸥只看不抓（网的代码留着，不再用）
  // 戳海鸥：点在它身上，它吓一跳飞走，这一段时间不回来
  const SPOOK_KEY = "snail_garden_gull_spooked";
  const spooked = k => { try { return (JSON.parse(localStorage.getItem(SPOOK_KEY) || "{}"))[k]; } catch (_) { return false; } };
  const spook = k => { try { const o = JSON.parse(localStorage.getItem(SPOOK_KEY) || "{}"); Object.keys(o).forEach(x => { if (x.slice(0, 10) < k.slice(0, 10)) delete o[x]; }); o[k] = 1; localStorage.setItem(SPOOK_KEY, JSON.stringify(o)); } catch (_) {} };
  G.addEventListener("pointerdown", e => {
    if (!GULL.here || GULL.done || GULL.leaving) return;
    if (e.target.closest && e.target.closest(".tune, .sign, .cr-snail")) return;
    const p = lp(e), c = GULL.center();
    if (Math.hypot(p.x - c.x, p.y - c.y) > W() * .09) return;
    e.preventDefault(); e.stopPropagation();
    const n = bjNow(); if (TEST === "gull") local.gull.test = true; else spook(n.gameDate + "#" + GULL.visit);
    SFX.pop && SFX.pop(); GULL.leaving = true; gullFly(GULL.cx * W() / 100 > p.x, false);
  }, true);
  G.addEventListener("pointerdown", e => {
    const t = target(); if (!t || net.busy || net.pid !== null) return;
    if (e.target.closest && e.target.closest(".tune, .sign, .cr-snail")) return;
    const p = lp(e), c = t.center();
    if (Math.hypot(p.x - c.x, p.y - c.y) > W() * .26) return;            // 离得远，不当是要扣网
    e.preventDefault(); e.stopPropagation();
    try { G.setPointerCapture(e.pointerId); } catch (_) {}
    net.pid = e.pointerId; net.who = t; net.gx = p.x; net.gy = p.y; net.rot = 0; net.dy = 0; net.held = false;
    clearTimeout(net.timer);
    net.timer = setTimeout(() => { if (net.pid === null || net.busy) return; buildNet(); net.held = true; placeNet(); requestAnimationFrame(() => net.el && net.el.classList.add("in-hand")); t.onRaise && t.onRaise(); }, HOLD_MS);
  }, true);
  G.addEventListener("pointermove", e => { if (net.pid !== e.pointerId) return; const p = lp(e); net.gx = p.x; net.gy = p.y; if (net.held) placeNet(); }, true);
  G.addEventListener("pointerup", e => {
    if (net.pid !== e.pointerId) return; clearTimeout(net.timer); e.preventDefault(); e.stopPropagation();
    const p = lp(e), s = nScale(); net.pid = null;
    if (!net.held) { const v = hoopOff(NET1, s, 0); net.gx = p.x - v.x; net.gy = p.y - v.y; buildNet(); net.el.classList.add("in-hand", "quick"); placeNet(); }
    else { net.gx = p.x; net.gy = p.y; }
    swing(net.who);
  }, true);
  G.addEventListener("click", e => { if (net.busy || net.swallow) { e.preventDefault(); e.stopPropagation(); net.swallow = false; } }, true);
  function swing(t) {
    if (!net.el) return;
    net.busy = true; net.swallow = true; setTimeout(() => { net.swallow = false; }, 700);
    const s = nScale(), v1 = hoopOff(NET1, s, 0), aim = { x: net.gx + v1.x, y: net.gy + v1.y };
    const ready = t.catchable ? t.catchable() : true;
    if (!ready && t.onSwingAlert) t.onSwingAlert(aim);
    net.el.classList.add("swing"); net.rot = 11; placeNet();
    setTimeout(() => {
      if (!net.el) { net.busy = false; return; }
      SFX.pop();
      net.i1.classList.add("off"); net.i2.classList.remove("off");
      const v2 = hoopOff(NET2, s, SWOOP); net.gx = aim.x - v2.x; net.gy = aim.y - v2.y; net.rot = SWOOP; net.dy = W() * .02; net.el.classList.add("chop"); placeNet();
      const hoop = { x: net.gx + v2.x, y: net.gy + net.dy + v2.y }, c = t.center();
      const hit = Math.hypot(c.x - hoop.x, c.y - hoop.y) <= W() * t.hitR || Math.hypot(c.x - aim.x, c.y - aim.y) <= W() * (t.hitR - .01);
      if (hit && (ready || (t.catchable && t.catchable()))) {
        SFX.win(); t.onCaught(hoop);
        setTimeout(() => net.el && net.el.classList.add("pinning"), 150);
        setTimeout(() => { dropNet(false); setTimeout(() => { net.busy = false; }, 400); }, 1500);
      } else {
        t.onMiss && t.onMiss(hoop);
        setTimeout(() => { dropNet(false); setTimeout(() => { net.busy = false; }, 380); }, 400);
      }
    }, 95);
  }

  // ======================================================================
  // 蝴蝶（12.26 夜她改的）：抓还是在菜园和厨房抓；抓到的飞来花园，停一个地方 4–5 秒，飞 10 秒，再停。只给人看，不抓
  // ======================================================================
  // 落脚的地方：她圈过的，加上几样我挑的（都是花、叶子和我们的东西，不落在光秃秃的桌面上）
  const PERCH = [
    { id: "rose", x: 68.5, y: 17.6, h: 18 },   { id: "rose2", x: 78, y: 17.0, h: -16 },   { id: "olive", x: 61.5, y: 29.5, h: 10 },
    { id: "hydr", x: 47.5, y: 39.6, h: 16 },   { id: "lav", x: 61, y: 43.2, h: -18 },     { id: "horn", x: 82, y: 40.2, h: -10 },
    { id: "diary", x: 44, y: 69.0, h: -12 },   { id: "pillow", x: 85, y: 61.5, h: 14 },   { id: "calla", x: 6.5, y: 69.5, h: 24 },
    { id: "bells", x: 15, y: 76, h: 18 },      { id: "forget", x: 18.5, y: 88.5, h: 20 }, { id: "daisy", x: 63, y: 88.8, h: -20 },
    { id: "star", x: 90, y: 75, h: -22 },
  ];
  const BFS = {};
  // 12.26 夜她定：花园里只有一对。这周她抓到第一只，花园里就有一只蓝紫；我抓到第一只，就有一只陶土橘。
  // 一直飞到周日 23:59，下周一清空，再从头来
  function flying(n) {                        // 现在该在花园里飞的：[{key, who}]
    if (TEST === "bf") return [{ key: "t-x", who: "xixi" }, { key: "t-s", who: "sonny" }];
    if (!DATA) return [];
    const sp = DATA.specialProps || {}, cd = new Date(n.calDate + "T00:00:00Z");
    const mon = new Date(cd.getTime() - ((cd.getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10), sun = addDays(mon, 6);   // 按日历算这一周，周日过完就走
    const has = map => Object.keys(map || {}).some(d => map[d] && d >= mon && d <= sun);
    const out = [];
    if (has(sp.butterflies)) out.push({ key: "x" + mon, who: "xixi" });
    if (has(sp.sonnyButterflies)) out.push({ key: "s" + mon, who: "sonny" });
    return out;
  }
  const taken = me => Object.values(BFS).filter(b => b !== me).map(b => b.seg ? b.seg.id : b.last);
  function freePerch(me, from) {
    const busy = taken(me), pool = PERCH.filter(p => busy.indexOf(p.id) < 0 && p.id !== me.last && (!from || Math.hypot(p.x - from.x, (p.y - from.y) * 1.4) > 14));
    return (pool.length ? pool : PERCH)[Math.floor(Math.random() * (pool.length || PERCH.length))];
  }
  function bfSeg(me) {
    const from = { x: me.x, y: me.y }, tg = freePerch(me, from);
    const rx = clamp(from.x + (tg.x >= from.x ? 7 : -7), 6, 94), ry = clamp(from.y - 8, 12, 88), side = Math.random() < .5 ? -1 : 1;
    const m1 = { x: clamp(lerp(rx, tg.x, .36) + side * rnd(14, 28), 6, 94), y: clamp(lerp(ry, tg.y, .34) - 9 + rnd(-5, 5), 12, 88) };
    const m2 = { x: clamp(lerp(rx, tg.x, .72) - side * rnd(12, 24), 6, 94), y: clamp(lerp(ry, tg.y, .68) - 5 + rnd(-5, 5), 12, 90) };
    return { id: tg.id, pts: [from, { x: rx, y: ry }, m1, m2, { x: tg.x, y: tg.y }], dur: 10000, land: tg.h + rnd(-6, 6), sway: Math.random() * 6.28 };
  }
  function cr(pts, u) {
    const n = pts.length - 1, sc = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(sc)), t = sc - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(n, i + 1)], p3 = pts[Math.min(n, i + 2)], t2 = t * t, t3 = t2 * t;
    const f = k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
    const g = k => .5 * ((-p0[k] + p2[k]) + 2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t + 3 * (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t2);
    return { x: f("x"), y: f("y"), dx: g("x"), dy: g("y") };
  }
  function bfMake(key, who) {
    const skin = who === "sonny" ? "butterfly-sonny-" : "butterfly-", src = q => `${HB}img/flower/${skin}${q}.webp`;
    const mk = cls => { const d = document.createElement("div"); d.className = cls; d.innerHTML = `<img class="wl" src="${src("wing-left")}" alt=""><img class="wr" src="${src("wing-right")}" alt=""><img class="bd" src="${src("body")}" alt="">`; layer.appendChild(d); return d; };
    const b = { key, who, sh: mk("cr-bf-sh"), el: mk("cr-bf"), mode: "rest", alt: 0, wp: Math.random() * 6, wa: 40, seg: null, last: null, trailAt: 0, t0: performance.now(), rest: rnd(4000, 5000) };
    b.wl = b.el.querySelector(".wl"); b.wr = b.el.querySelector(".wr"); b.swl = b.sh.querySelector(".wl"); b.swr = b.sh.querySelector(".wr");
    const p = freePerch(b); b.x = p.x; b.y = p.y; b.heading = p.h; b.last = p.id; b.rest = rnd(1200, 5000);   // 进门时已经停在哪儿了
    BFS[key] = b; return b;
  }
  function bfDraw(b, bob) {
    const w = W(), h = H(), px = b.x / 100 * w, py = b.y / 100 * h + (bob || 0), sc = lerp(.84, 1.06, b.alt);
    b.el.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) rotate(${b.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    const ox = lerp(4, 22, b.alt) * w / 420, oy = lerp(5, 25, b.alt) * w / 420;
    b.sh.style.opacity = lerp(.3, .12, b.alt).toFixed(3);
    b.sh.style.transform = `translate3d(${(px + ox).toFixed(2)}px,${(py + oy).toFixed(2)}px,0) rotate(${b.heading.toFixed(2)}deg) scale(${(sc * lerp(.95, .84, b.alt)).toFixed(4)})`;
    const a = clamp(b.wa, -8, 84), r = a * Math.PI / 180, tilt = a * .52, fx = Math.max(.22, Math.cos(r * .84)), sfx = Math.max(.16, Math.cos(r));
    b.wl.style.transform = `perspective(360px) rotateY(${tilt.toFixed(2)}deg) scaleX(${fx.toFixed(3)})`;
    b.wr.style.transform = `perspective(360px) rotateY(${(-tilt).toFixed(2)}deg) scaleX(${fx.toFixed(3)})`;
    b.swl.style.transform = b.swr.style.transform = `scaleX(${sfx.toFixed(3)})`;
  }
  function trail(x, y) { const d = document.createElement("div"); d.className = "cr-dot"; d.style.left = (x + rnd(-.7, .7)) + "%"; d.style.top = (y + rnd(-.45, .45)) + "%"; layer.appendChild(d); setTimeout(() => d.remove(), 860); }
  let bfRaf = 0, bfLt = 0;
  function bfTick(now) {
    const list = Object.values(BFS); if (!list.length) { bfRaf = 0; return; }
    const dt = Math.min(.05, Math.max(.001, (now - (bfLt || now)) / 1000)); bfLt = now;
    for (const b of list) {
      let bob = 0;
      if (b.mode === "fly") {
        const t = clamp((now - b.t0) / b.seg.dur, 0, 1), p = cr(b.seg.pts, ease(t)), sw = Math.sin(t * Math.PI * 4 + b.seg.sway) * Math.sin(Math.PI * t) * 1.1, len = Math.hypot(p.dx, p.dy) || 1;
        b.x = clamp(p.x + (-p.dy / len) * sw, 4, 96); b.y = clamp(p.y + (p.dx / len) * sw, 10, 92);
        b.alt = t < .24 ? ease(t / .24) : t > .72 ? 1 - ease((t - .72) / .28) : .94 + Math.sin(t * Math.PI * 3) * .06;
        const tan = Math.atan2(p.dy, p.dx) * 180 / Math.PI + 90, want = t > .78 ? lerp(tan, b.seg.land, smooth(.78, 1, t)) : tan;
        b.heading += angDelta(b.heading, want) * (1 - Math.exp(-dt * 4.2));
        let fq = 1.52, mx = 82, mn = -5;
        if (t < .18) { fq = lerp(1.85, 1.55, t / .18); mx = 83; mn = -6; } else if (t > .74) { const l = (t - .74) / .26; fq = lerp(1.52, .92, l); mx = lerp(82, 74, l); mn = lerp(-4, 4, l); }
        b.wp += dt * fq * Math.PI * 2; b.wa = lerp(mn, mx, Math.pow((1 - Math.cos(b.wp)) * .5, .92)); bob = -Math.sin(b.wp) * 2.6 * b.alt;
        if (now - b.trailAt > 260 && b.alt > .4) { b.trailAt = now; trail(b.x, b.y); }
        if (t >= 1) { b.last = b.seg.id; b.seg = null; b.mode = "rest"; b.t0 = now; b.alt = 0; b.rest = rnd(4000, 5000); }
      } else {
        const p = clamp((now - b.t0) / b.rest, 0, 1);
        if (p < .92) { const c = (1 - Math.cos(p / .92 * Math.PI * 4)) * .5; b.wa += (lerp(4, 76, Math.pow(c, .95)) - b.wa) * Math.min(1, dt * 8); } else b.wa = lerp(b.wa, 78, (p - .92) / .08);
        if (p >= 1) { b.mode = "fly"; b.seg = bfSeg(b); b.t0 = now; }
      }
      bfDraw(b, bob);
    }
    bfRaf = requestAnimationFrame(bfTick);
  }
  function bfSync(n) {
    const want = flying(n), keys = want.map(x => x.key);
    Object.keys(BFS).forEach(k => { if (keys.indexOf(k) < 0) { BFS[k].el.remove(); BFS[k].sh.remove(); delete BFS[k]; } });
    want.forEach(x => { if (!BFS[x.key]) bfMake(x.key, x.who); });
    if (Object.keys(BFS).length && !bfRaf) { bfLt = 0; bfRaf = requestAnimationFrame(bfTick); }
  }

  // ======================================================================
  // 海鸥
  // ======================================================================
  // 12.28 傍晚她定：花园的海鸥自己一套时间，上午 9–11、下午 14–17、晚上 20–23 一直在（红篱笆那五回照旧，不相干）
  const GARDEN_WINDOWS = [[540, 660], [840, 1020], [1200, 1380]];
  function curVisit(n) { const m = n.hh * 60 + n.mm; for (let i = 0; i < GARDEN_WINDOWS.length; i++) if (m >= GARDEN_WINDOWS[i][0] && m < GARDEN_WINDOWS[i][1]) return i; return -1; }
  function gullWanted(n) {
    if (TEST === "gull") return local.gull.test ? -1 : 0;
    const i = curVisit(n); if (i < 0) return -1;
    if (spooked(n.gameDate + "#" + i)) return -1;                       // 被戳跑了，这一段不回来
    return i;
  }
  const SB = HB + "img/seagull/", SF = k => SB + k + ".webp?v=2";
  const FLY = ["fly-1", "fly-3", "fly-4", "fly-2"], WALK = ["walk-3", "walk-4", "walk-1", "walk-2"], PECK = ["peck-1", "peck-2", "peck-3", "peck-2"];
  // 她圈的地方：嘴尖要碰到的那一点、站哪一边、什么声音
  const SPOTS = {
    rose:   { x: 78.0, y: 17.0, f: 1, m: "leaf" },  olive: { x: 60.6, y: 33.2, f: -1, m: "leaf" },
    hydr:   { x: 47.0, y: 39.6, f: 1, m: "leaf" },  lav:   { x: 60.6, y: 43.0, f: -1, m: "leaf" },
    horn:   { x: 80.2, y: 43.4, f: 1, m: "metal" }, table: { x: 38.5, y: 57.8, f: 1, m: "wood" },
    diary:  { x: 44.8, y: 69.4, f: -1, m: "paper" }, forget: { x: 19.0, y: 89.0, f: 1, m: "leaf" },
    daisy:  { x: 63.5, y: 89.0, f: -1, m: "leaf" },
  };
  const gwAt = y => lerp(17, 29, clamp((y - 15) / 75, 0, 1));            // 越远越小
  const GULL = { here: false, done: false, visit: -1, mode: "", el: null, im: null, cx: 50, cy: 50, gw: 20, f: 1, T: [], tick: 0, mat: "leaf", last: "", hitR: .15, pecking: false, peckAt: 0 };
  GULL.center = () => ({ x: GULL.cx / 100 * W(), y: (GULL.cy / 100) * H() - GULL.gw / 100 * W() * .35 });
  const later = (ms, f) => GULL.T.push(setTimeout(f, ms));
  const clearT = () => { GULL.T.forEach(clearTimeout); GULL.T.length = 0; };
  [...FLY, ...WALK, ...PECK, "land", "stand", "prep"].forEach(k => { const i = new Image(); i.src = SF(k); });
  function play(names, ms) {
    clearInterval(GULL.tick); let k = 0;
    const show = nm => { GULL.im.src = SF(nm); GULL.pecking = PECK.indexOf(nm) >= 0; if (nm === "peck-3") { GULL.peckAt = performance.now(); (SFX[GULL.mat] || SFX.leaf)(); } };
    show(names[0]); if (names.length > 1) GULL.tick = setInterval(() => { k = (k + 1) % names.length; show(names[k]); }, ms);
  }
  function move(x, y, ms, f, fly) {
    const gw = gwAt(y), el = GULL.el;
    el.style.transition = `left ${ms}ms ${fly ? "cubic-bezier(.4,0,.6,1)" : "linear"}, top ${ms}ms ${fly ? "cubic-bezier(.3,.1,.4,1)" : "linear"}, width ${ms}ms ease-in-out`;
    el.style.left = x + "%"; el.style.top = y + "%"; el.style.width = gw + "%"; el.style.setProperty("--f", f); GULL.cx = x; GULL.cy = y; GULL.gw = gw; GULL.f = f;
  }
  // 走过去或者飞过去，嘴尖对准，啄两轮；budget＝上一站啄完到这一站落地一共几毫秒（她说 5–7 秒）
  function visit(sp, then, budget = 0) {
    const gw = gwAt(sp.y), tx = .23 * gw, ty = .10 * gw * HW(), f = sp.f, sx = sp.x - f * tx, sy = sp.y + ty, dx = sx - GULL.cx, dy = (sy - GULL.cy) / HW();
    const dir = dx === 0 ? f : Math.sign(dx), walk = Math.abs(sy - GULL.cy) < 1.6 && Math.abs(dx) < 22;
    const ms = walk ? Math.max(500, Math.abs(dx) * 190) : Math.max(1400, Math.min(3200, 1100 + Math.hypot(dx, dy) * 22));
    const wait = budget ? Math.max(500, budget - (walk ? ms : 180 + ms + 400)) : 0; let t = wait;
    GULL.mode = "watch";
    if (walk) { later(wait, () => { GULL.mode = "walk"; play(WALK, 160); move(sx, sy, ms, dir); }); t += ms; }
    else {
      later(wait, () => { GULL.mode = "air"; GULL.el.classList.remove("ground"); play(["prep"], 0); });
      later(wait + 180, () => { play(FLY, 100); move(sx, sy, ms, dir, true); });
      later(wait + 180 + ms, () => { play(["land"], 0); GULL.el.classList.add("ground"); });
      t += 180 + ms + 400;
    }
    later(t, () => { GULL.mode = "watch"; play(["stand"], 0); GULL.el.style.setProperty("--f", f); GULL.f = f; });
    later(t + 700, () => { GULL.mat = sp.m; GULL.mode = "peck"; play(PECK, 170); });
    later(t + 2100, () => { GULL.mode = "watch"; play(["stand"], 0); });
    later(t + 2800, () => { GULL.mode = "peck"; play(PECK, 170); });
    later(t + 4200, () => { GULL.mode = "watch"; play(["stand"], 0); then(); });
  }
  function wander() { if (!GULL.here || GULL.done) return; if (Math.random() < .04) { gullFly(undefined, true, rnd(20000, 60000)); return; } const keys = Object.keys(SPOTS).filter(k => k !== GULL.last), k = keys[Math.floor(Math.random() * keys.length)]; GULL.last = k; visit(SPOTS[k], wander, rnd(5000, 7000)); }
  function gullEnter(fromRight) {
    clearT(); GULL.done = false; GULL.here = true;
    const k = Object.keys(SPOTS)[Math.floor(Math.random() * 9)], sp = SPOTS[k]; GULL.last = k;
    const gw = gwAt(sp.y), sx = sp.x - sp.f * .23 * gw, sy = sp.y + .10 * gw * HW();
    if (!GULL.el) { GULL.el = document.createElement("div"); GULL.el.className = "cr-gull"; GULL.im = new Image(); GULL.im.alt = ""; GULL.el.appendChild(GULL.im); }
    GULL.el.style.transition = "none"; GULL.el.style.left = (fromRight ? 106 : -6) + "%"; GULL.el.style.top = "4%"; GULL.el.style.width = "14%"; GULL.el.classList.remove("ground");
    GULL.cx = fromRight ? 106 : -6; GULL.cy = 4; GULL.gw = 14; layer.appendChild(GULL.el);
    GULL.mode = "air"; play(FLY, 100);
    requestAnimationFrame(() => requestAnimationFrame(() => move(sx, sy, 2800, fromRight ? -1 : 1, true)));
    later(2800, () => { play(["land"], 0); GULL.el.classList.add("ground"); });
    later(3200, () => { GULL.mode = "watch"; play(["stand"], 0); GULL.el.style.setProperty("--f", sp.f); });
    later(3900, () => { GULL.mat = sp.m; GULL.mode = "peck"; play(PECK, 170); });
    later(5300, () => { GULL.mode = "watch"; play(["stand"], 0); });
    later(6000, wander);
    syncMusic();
  }
  function gullFly(away, back, gone) {       // 飞出画面；back＝过一会儿还回来（gone＝在海上兜多久，毫秒）
    clearT(); GULL.mode = "air"; GULL.el.classList.remove("ground"); play(["prep"], 0);
    const right = away === undefined ? GULL.cx > 50 : away;
    setTimeout(() => { play(FLY, 90); move(right ? 110 : -10, Math.max(2, GULL.cy - 22), 1500, right ? 1 : -1, true); }, 160);
    if (back) GULL.awayUntil = performance.now() + 1700 + (gone || rnd(6000, 10000));   // 兜一圈再回来
    setTimeout(() => { clearInterval(GULL.tick); if (GULL.el) GULL.el.remove(); GULL.here = false; GULL.leaving = false; syncMusic(); }, 1700);
  }
  // 一二三木头人：只有低头啄（peck 帧，抬头后 170ms 宽限）的时候扣得住
  GULL.catchable = () => GULL.mode === "peck" && (GULL.pecking || performance.now() - GULL.peckAt < 170);
  const alert = () => GULL.mode === "watch" || GULL.mode === "walk";
  GULL.onRaise = () => { if (alert()) { GULL.spooked = true; gullFly(GULL.cx < net.gx / W() * 100 ? false : true, true); } };
  GULL.onSwingAlert = aim => { if (alert() && !GULL.spooked) gullFly(GULL.cx * W() / 100 < aim.x ? false : true, true); };
  GULL.onMiss = () => { if (GULL.here && !GULL.done && (alert() || GULL.mode === "peck")) gullFly(undefined, true); GULL.spooked = false; };
  GULL.onCaught = () => {
    GULL.done = true; clearT(); clearInterval(GULL.tick); GULL.im.src = SF("prep");
    burst(GULL.cx, GULL.cy - 4, ["#ffffff", "#e2f0ff", "#f6e6ff", "#fff5cc"]);
    const n = bjNow(), i = GULL.visit;
    if (TEST === "gull") local.gull.test = true; else local.gull[n.gameDate + "#" + i] = true;
    syncMusic();
    setTimeout(() => gullFly(GULL.cx < 50, false), 1500);
    commit(d => {
      const dk = n.gameDate;
      d.seagullDaily = (d.seagullDaily && typeof d.seagullDaily === "object") ? d.seagullDaily : {};
      d.seagullDaily[dk] = Math.min(5, (Number(d.seagullDaily[dk]) || 0) + 1);
      d.seagullVisitsDone = (d.seagullVisitsDone && typeof d.seagullVisitsDone === "object") ? d.seagullVisitsDone : {};
      const arr = Array.isArray(d.seagullVisitsDone[dk]) ? d.seagullVisitsDone[dk] : []; if (arr.indexOf(i) < 0) arr.push(i); d.seagullVisitsDone[dk] = arr;
      d.seagullBy = (d.seagullBy && typeof d.seagullBy === "object") ? d.seagullBy : {};
      d.seagullBy[dk] = Object.assign({}, d.seagullBy[dk], { [i]: "汐汐" });
      [d.seagullBy, d.seagullVisitsDone, d.seagullDaily].forEach(o => { const ks = Object.keys(o).sort(); while (ks.length > 14) delete o[ks.shift()]; });
    }, `红篱笆：在花园里扣住今天第 ${i + 1} 回的海鸥 (${n.gameDate})`);
  };

  // ======================================================================
  // 蜗牛（12.28 那周起三处随机，算法跟 special-props.js 的 getWeeklySnailSchedule 一样）
  // ======================================================================
  const SNAIL_FROM = "2026-12-28";
  function snailSchedule(weekId) {
    const pairs = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) pairs.push([a, b]);
    const pick = pairs[(hashStr("snail-pair:" + weekId) >>> 7) % pairs.length];
    return pick.map((off, idx) => {
      const dateStr = addDays(weekId, off), hs = hashStr(`snail-slot:${weekId}:${idx}`), startMin = 18 * 60 + (hs % 13) * 5;
      const scene = weekId >= SNAIL_FROM ? ["garden", "kitchen", "huayuan"][(hs >>> 6) % 3] : ((hs >>> 6) % 2 === 0 ? "garden" : "kitchen");
      return { id: `${dateStr}#${idx}`, dateStr, startMin, endMin: startMin + 60, scene };
    });
  }
  function snailState(n) {
    if (TEST === "snail" || TEST === "snailhide") return local.snail.test ? null : { mode: TEST === "snail" ? "crawl" : "hide", slot: { id: "test-" + n.gameDate, dateStr: n.gameDate, scene: "huayuan" }, progress: TEST === "snail" ? .42 : 1, test: true };
    if (!DRY && !DATA) return null;
    const caught = Object.assign({}, (spOf(n).snail || {}).caught, local.snail);
    if (Object.keys(caught).length >= 2) return null;
    const S = snailSchedule(n.weekId);
    for (const s of S) if (!caught[s.dateStr] && n.calDate === s.dateStr && n.mins >= s.startMin && n.mins < s.endMin) return { mode: "crawl", slot: s, progress: clamp((n.mins - s.startMin) / 60, .04, .96) };
    for (const s of S) if (!caught[s.dateStr] && ((n.calDate === s.dateStr && n.mins >= s.endMin) || n.calDate > s.dateStr)) return { mode: "hide", slot: s, progress: 1 };
    return null;
  }
  const snailCrawlingAnywhere = n => { const s = snailState(n); return !!(s && s.mode === "crawl"); };
  const pathCache = {};
  function snailPath(slot) {
    if (pathCache[slot.id]) return pathCache[slot.id];
    if (!PIX) { needPix(); return null; }
    const R = k => (hashStr(`snail-spot:${slot.id}:${k}`) % 100000) / 100000, asp = 1 / HW(), LEN = 12;
    for (let k = 0; k < 600; k++) {
      const sx = R(k * 7 + 1) * 100, sy = R(k * 7 + 2) * 100, th = R(k * 7 + 3) * Math.PI * 2, bend = (R(k * 7 + 4) - .5) * .9, pts = []; let good = true;
      for (let j = 0; j <= 4; j++) { const t = j / 4, a = th + bend * (t - .5), x = sx + Math.cos(a) * LEN * t, y = sy + Math.sin(a) * LEN * t / asp; if (!ok(x, y)) { good = false; break; } pts.push([x, y]); }
      if (good) return (pathCache[slot.id] = pts);
    }
    return (pathCache[slot.id] = [[30, 80], [33, 79], [36, 78.5], [39, 78], [42, 77.6]]);
  }
  function sampleAt(pts, u) {                 // 折线上走到 u（0–1）的地方，和稍早一点的地方（看朝哪边）
    const pt = v => { const seg = pts.length - 1, s2 = clamp(v, 0, 1) * seg, i = Math.min(seg - 1, Math.floor(s2)), t = s2 - i; return [lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)]; };
    return { p: pt(u), prev: pt(Math.max(0, u - .06)) };
  }
  const SN = { el: null, svg: null, key: "", pokes: 0 };
  function snailRender(st) {
    const key = st ? st.mode + "|" + st.slot.id + "|" + Math.round(st.progress * 60) : "";
    if (key === SN.key) return; SN.key = key;
    if (SN.el && !SN.el.classList.contains("got")) { SN.el.remove(); SN.el = null; }
    if (SN.svg) { SN.svg.remove(); SN.svg = null; }
    if (!st || st.slot.scene !== "huayuan") return;
    const pts = snailPath(st.slot); if (!pts) { SN.key = ""; return; }
    const head = sampleAt(pts, st.progress), flip = head.p[0] < head.prev[0];
    // 爬痕：很淡的一道彩虹，躲起来的时候更淡
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "cr-trail"); svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("preserveAspectRatio", "none");
    const k = Math.max(2, Math.round(st.progress * 40)), line = []; for (let j = 0; j <= k; j++) line.push(sampleAt(pts, st.progress * j / k).p.map(v => v.toFixed(2)).join(","));
    svg.innerHTML = `<defs><linearGradient id="crg" x1="0" x2="1"><stop offset="0" stop-color="#f6d4f4"/><stop offset=".5" stop-color="#c8ecfa"/><stop offset="1" stop-color="#fff2be"/></linearGradient></defs><polyline points="${line.join(" ")}" fill="none" stroke="url(#crg)" stroke-width=".55" stroke-linecap="round" opacity="${st.mode === "crawl" ? .55 : .16}" vector-effect="non-scaling-stroke" style="stroke-width:3px"/>`;
    layer.appendChild(svg); SN.svg = svg;
    const b = document.createElement("button"); b.type = "button"; b.className = "cr-snail " + (st.mode === "crawl" ? "crawl" : "hide") + (flip ? " flip" : "");
    b.style.left = head.p[0] + "%"; b.style.top = head.p[1] + "%"; b.innerHTML = `<img src="${HB}img/props/snail.webp" alt="彩虹蜗牛" draggable="false">`; b.setAttribute("aria-label", "彩虹蜗牛");
    SN.pokes = 0;
    b.addEventListener("click", async e => {
      e.preventDefault(); e.stopPropagation();
      if (b.classList.contains("got")) return;
      if (st.mode === "hide" && SN.pokes === 0) { SN.pokes = 1; b.classList.add("peek"); SFX.pop(); burst(head.p[0], head.p[1], ["#f4d4f2", "#cef0fa", "#fff4cc"], 8); return; }
      b.classList.remove("hide", "peek", "crawl"); b.classList.add("got"); SFX.win(); burst(head.p[0], head.p[1], ["#f6d4f4", "#c8ecfa", "#fff2be", "#cbf4e4"]);
      const n = bjNow(); if (st.test) local.snail.test = true; else local.snail[st.slot.dateStr] = new Date().toISOString().slice(0, 16);
      setTimeout(() => { b.remove(); if (SN.el === b) SN.el = null; if (SN.svg) { SN.svg.remove(); SN.svg = null; } SN.key = ""; }, 2350);
      syncMusic();
      if (!st.test) await commit(d => { if (!d.basket || typeof d.basket !== "object") d.basket = {}; const sp = ensureSP(d, n.weekId); sp.snail.caught[st.slot.dateStr] = new Date().toISOString().slice(0, 16); d.basket["彩虹蜗牛壳"] = (d.basket["彩虹蜗牛壳"] || 0) + 1; }, `红篱笆：在花园里抓到彩虹蜗牛，化作彩虹蜗牛壳 (${st.slot.dateStr})`);
    });
    layer.appendChild(b); SN.el = b;
  }

  // ---------- 歌：蜗牛在花园爬、海鸥在花园的时候换蜗牛那首 ----------
  let snailHere = false;
  function syncMusic() { const want = snailHere && !local.snail.test;   // 海鸥来了不换歌（12.28）
  if (window.__gbgm) window.__gbgm.snail(want); }

  // ---------- 一抹彩虹（12.31 写，跟 special-props.js 同一个算法）：做菜周的周一到周六 14:00–16:00，
  //   菜园、厨房、花园三处随机一处；落在花园那天在这里画。周一二三归她，点一下收进篮子；周四五六归机机，她点只闪一下
  const RAINBOW_WEEKS = ["2027-01-04"];
  let RB = null;
  function rbWanted(n) {
    if (TEST === "rainbow" || TEST === "rainbow_sonny") return local.rb ? null : { day: n.calDate, owner: TEST === "rainbow" ? "xixi" : "sonny" };
    const mon = addDays(n.calDate, -((n.dayOfWeek + 6) % 7));
    if (!RAINBOW_WEEKS.includes(mon) || n.dayOfWeek === 0 || n.hh < 14 || n.hh >= 16) return null;
    if (["garden", "kitchen", "huayuan"][hashStr("rainbow:" + n.calDate) % 3] !== "huayuan") return null;
    const got = DATA && DATA.specialProps && DATA.specialProps.rainbows && DATA.specialProps.rainbows[n.calDate];
    if (got || local.rb === n.calDate) return null;
    return { day: n.calDate, owner: n.dayOfWeek <= 3 ? "xixi" : "sonny" };
  }
  function rbSpot(day) {
    needPix();
    for (let k = 0; k < 400; k++) {
      const x = 8 + (hashStr(`rbspot:${day}:${k}:x`) % 10000) / 10000 * 84, y = 22 + (hashStr(`rbspot:${day}:${k}:y`) % 10000) / 10000 * 66;
      if (ok(x, y)) return { x, y };
    }
    return { x: 30, y: 70 };
  }
  function rbSync(n) {
    const w = rbWanted(n);
    if (!w) { if (RB && !RB.got) { RB.el.remove(); RB = null; } return; }
    if (RB && RB.day === w.day) return;
    if (RB) RB.el.remove();
    const s = rbSpot(w.day), el = document.createElement("div");
    el.className = "cr-rb"; el.style.left = s.x + "%"; el.style.top = s.y + "%";
    el.innerHTML = `<img src="${HB}img/kitchen/sp-rainbow.webp" alt="" draggable="false">`;
    layer.appendChild(el); RB = { day: w.day, el, owner: w.owner, got: false };
    const stop = e => { e.stopPropagation(); e.preventDefault(); };
    el.addEventListener("pointerdown", stop);
    el.addEventListener("click", e => {
      stop(e); if (RB.got) return;
      if (RB.owner === "sonny") { el.classList.remove("peek"); void el.offsetWidth; el.classList.add("peek"); SFX.soft(); return; }
      RB.got = true; el.classList.add("got"); SFX.win(); burst(s.x, s.y, ["#ffd6dc", "#ffe9b0", "#d6f2d4", "#cfe6fb", "#e3d6f7"]);
      local.rb = w.day; setTimeout(() => { el.remove(); if (RB && RB.el === el) RB = null; }, 2400);
      if (TEST) return;
      commit(d => { const sp = ensureSP(d, n.weekId); sp.rainbows = sp.rainbows || {}; sp.rainbows[w.day] = "汐汐"; d.basket = d.basket || {}; d.basket["彩虹"] = (d.basket["彩虹"] || 0) + 1; }, `红篱笆：在花园收到今天下午那抹彩虹 (${w.day})`);
    });
  }

  // ---------- 每隔几秒看一眼该谁出来 ----------
  function loop() {
    const n = bjNow();
    bfSync(n);
    rbSync(n);
    const st = snailState(n); snailRender(st); snailHere = !!(st && st.mode === "crawl" && st.slot.scene === "huayuan" && !(local.snail[st.slot.dateStr] || local.snail.test));
    const v = gullWanted(n);
    if (v >= 0 && !GULL.here && !GULL.done && !net.busy && performance.now() > (GULL.awayUntil || 0)) { GULL.visit = v; GULL.spooked = false; gullEnter(Math.random() < .5); }
    else if (v < 0 && GULL.here && !GULL.done && GULL.mode !== "air") gullFly(undefined, false);
    if (v >= 0 && GULL.done && GULL.visit !== v) GULL.done = false;
    syncMusic();
  }
  (async () => {
    if (KEY && !DRY) { const c = await pull(); if (c) DATA = c.data; }
    loop(); setInterval(loop, 4000);
    if (KEY && !DRY) setInterval(async () => { const c = await pull(); if (c) DATA = c.data; }, 60000);
  })();
  window.__critters = { tick: loop, bfs: BFS, gull: GULL, spots: SPOTS, perch: PERCH, visit: k => GULL.here && (clearT(), visit(SPOTS[k], () => {})), snailSchedule };
})();
