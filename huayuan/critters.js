/* ==========================================================================
   花园里的小东西：蝴蝶、海鸥、蜗牛（12.26 她要的：“红篱笆那一套也接入花园，加一个花园”）
   时间表、账本跟红篱笆一模一样，读写 Moments 仓库 hongliba/garden.json，花园只是多出来的一个地方：
   - 蝴蝶：周一到周六 9–11 点，今天那只还没抓就来，菜园、厨房、花园都看得见。周一到周三是她的（蓝紫，扣网抓），
           周四到周六是我的（陶土橘，她只能看，我用 Claude/红篱笆/butterfly.py 抓）。记在 specialProps.butterflies[日子]。
   - 海鸥：一天五回、每回五分钟，时刻跟 hongliba/seagull.js 同一个算法。来了就在花园里落脚，挨个啄她圈的地方
           （屋檐的玫瑰、窗台的橄榄树、白绣球、薰衣草、留声机、茶几、日记本、勿忘我、雏菊）。
           跟红篱笆一样是“一二三木头人”：它低头啄的时候扣网才扣得住；抬头、走路的时候动手，它就飞走，过一会儿再回来。
           扣住了记 seagullDaily / seagullVisitsDone / seagullBy = "汐汐"，这一回就算过去了，红篱笆那边也不会再来。
   - 蜗牛：12.28 那一周起，每周两天傍晚出门的那只，在菜园、厨房、花园三处里随机（special-props.js 用同一个算法）。
           来花园的那只就在这里爬一小时；没抓到就躲在这里，淡得几乎看不见，戳两下才出来。
   - 蜗牛在爬、海鸥在的时候，换成蜗牛那首《Dewdrop Walk》，走了换回来（跟红篱笆一样）。
   调试：?t=10:00&d=2026-12-22 模拟时刻（只看不记）；?test=bf | bfs | gull | snail | snailhide 随时看。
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
      sp.weekId = weekId; sp.butterflies = {}; sp.snail = { caught: {} }; sp.stars = {}; sp.moonFruitPicked = false; sp.moonClaimed = pm;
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
  (() => { const im = new Image(); im.onload = () => { try { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext("2d"); g.drawImage(im, 0, 0); PIX = { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; } catch (_) { PIX = "fail"; } if (window.__critters) window.__critters.tick(); }; im.onerror = () => { PIX = "fail"; }; im.src = "day.png"; })();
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
  function target() { if (BF.on && BF.who === "xixi" && BF.mode !== "netted" && BF.mode !== "leave") return BF; if (GULL.here && !GULL.done) return GULL; return null; }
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
  // 蝴蝶
  // ======================================================================
  // 她在花园里圈的地方，蝴蝶也落这些；三成多时候随便找个能落的地方
  const PERCH = [
    { id: "rose", x: 68.5, y: 17.6, h: 18 }, { id: "rose2", x: 78, y: 17.0, h: -16 }, { id: "olive", x: 61.5, y: 29.5, h: 10 },
    { id: "hydr", x: 47.5, y: 39.6, h: 16 }, { id: "lav", x: 61, y: 43.2, h: -18 }, { id: "horn", x: 82, y: 40.2, h: -10 },
    { id: "table", x: 38, y: 57.5, h: 8 }, { id: "diary", x: 44, y: 69.0, h: -12 }, { id: "forget", x: 18.5, y: 88.5, h: 20 },
    { id: "daisy", x: 63, y: 88.8, h: -20 }, { id: "calla", x: 6.5, y: 69.5, h: 24 },
  ];
  const BF = { on: false, who: "xixi", mode: "fly", x: 70, y: 30, heading: -20, alt: .85, wp: 0, wa: 20, t0: 0, seg: null, last: null, lt: 0, trailAt: 0, raf: 0, el: null, hitR: .095 };
  BF.center = () => ({ x: BF.x / 100 * W(), y: BF.y / 100 * H() });
  function bfWanted(n) {
    if (TEST === "bf") return local.bf.test ? null : "xixi";
    if (TEST === "bfs") return "sonny";
    if (!(n.dayOfWeek >= 1 && n.dayOfWeek <= 6 && n.hh >= 9 && n.hh < 11)) return null;
    if (!DRY && !DATA) return null;                                     // 账本还没回来，先别闪出来
    const sp = spOf(n), sonny = n.dayOfWeek >= 4;
    const map = sonny ? (sp.sonnyButterflies || {}) : (sp.butterflies || {});
    if (map[n.calDate] || local.bf[n.calDate]) return null;
    return sonny ? "sonny" : "xixi";
  }
  function bfBuild(who) {
    const skin = who === "sonny" ? "butterfly-sonny-" : "butterfly-", src = p => `${HB}img/flower/${skin}${p}.webp`;
    const mk = cls => { const d = document.createElement("div"); d.className = cls; d.innerHTML = `<img class="wl" src="${src("wing-left")}" alt=""><img class="wr" src="${src("wing-right")}" alt=""><img class="bd" src="${src("body")}" alt="">`; layer.appendChild(d); return d; };
    BF.sh = mk("cr-bf-sh"); BF.el = mk("cr-bf"); BF.who = who;
    BF.wl = BF.el.querySelector(".wl"); BF.wr = BF.el.querySelector(".wr"); BF.swl = BF.sh.querySelector(".wl"); BF.swr = BF.sh.querySelector(".wr");
  }
  function bfSeg(from) {
    let tg = null;
    for (let k = 0; k < 14; k++) { const c = PERCH[Math.floor(Math.random() * PERCH.length)]; if (c.id !== BF.last && Math.hypot(c.x - from.x, (c.y - from.y) * 1.4) > 18) { tg = c; break; } }
    if (!tg) tg = PERCH[0];
    if (PIX && PIX !== "fail" && Math.random() < .35) for (let k = 0; k < 40; k++) { const x = rnd(6, 94), y = rnd(14, 90); if (ok(x, y) && Math.hypot(x - from.x, (y - from.y) * 1.4) > 18) { tg = { id: "r" + k, x, y, h: rnd(-16, 16) }; break; } }
    const rx = clamp(from.x + (tg.x >= from.x ? 7 : -7), 6, 94), ry = clamp(from.y - 8, 12, 88), side = Math.random() < .5 ? -1 : 1;
    const m1 = { x: clamp(lerp(rx, tg.x, .36) + side * rnd(14, 28), 6, 94), y: clamp(lerp(ry, tg.y, .34) - 9 + rnd(-5, 5), 12, 88) };
    const m2 = { x: clamp(lerp(rx, tg.x, .72) - side * rnd(12, 24), 6, 94), y: clamp(lerp(ry, tg.y, .68) - 5 + rnd(-5, 5), 12, 90) };
    return { id: tg.id, pts: [{ x: from.x, y: from.y }, { x: rx, y: ry }, m1, m2, { x: tg.x, y: tg.y }], dur: 10000, land: tg.h + rnd(-6, 6), sway: Math.random() * 6.28 };
  }
  function cr(pts, u) {
    const n = pts.length - 1, sc = clamp(u, 0, 1) * n, i = Math.min(n - 1, Math.floor(sc)), t = sc - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[Math.min(n, i + 1)], p3 = pts[Math.min(n, i + 2)], t2 = t * t, t3 = t2 * t;
    const f = k => .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
    const g = k => .5 * ((-p0[k] + p2[k]) + 2 * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t + 3 * (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t2);
    return { x: f("x"), y: f("y"), dx: g("x"), dy: g("y") };
  }
  function bfDraw(bob) {
    const w = W(), h = H(), px = BF.x / 100 * w, py = BF.y / 100 * h + (bob || 0), sc = lerp(.84, 1.06, BF.alt);
    BF.el.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) rotate(${BF.heading.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    const ox = lerp(4, 22, BF.alt) * w / 420, oy = lerp(5, 25, BF.alt) * w / 420;
    BF.sh.style.opacity = lerp(.3, .12, BF.alt).toFixed(3);
    BF.sh.style.transform = `translate3d(${(px + ox).toFixed(2)}px,${(py + oy).toFixed(2)}px,0) rotate(${BF.heading.toFixed(2)}deg) scale(${(sc * lerp(.95, .84, BF.alt)).toFixed(4)})`;
    const a = clamp(BF.wa, -8, 84), r = a * Math.PI / 180, tilt = a * .52, fx = Math.max(.22, Math.cos(r * .84)), sfx = Math.max(.16, Math.cos(r));
    BF.wl.style.transform = `perspective(360px) rotateY(${tilt.toFixed(2)}deg) scaleX(${fx.toFixed(3)})`;
    BF.wr.style.transform = `perspective(360px) rotateY(${(-tilt).toFixed(2)}deg) scaleX(${fx.toFixed(3)})`;
    BF.swl.style.transform = BF.swr.style.transform = `scaleX(${sfx.toFixed(3)})`;
  }
  function trail(x, y) { const d = document.createElement("div"); d.className = "cr-dot"; d.style.left = (x + rnd(-.7, .7)) + "%"; d.style.top = (y + rnd(-.45, .45)) + "%"; layer.appendChild(d); setTimeout(() => d.remove(), 860); }
  function bfTick(now) {
    if (!BF.on) { BF.raf = 0; return; }
    const dt = Math.min(.05, Math.max(.001, (now - (BF.lt || now)) / 1000)); BF.lt = now; let bob = 0;
    if (BF.mode === "fly") {
      if (!BF.seg) { BF.seg = bfSeg({ x: BF.x, y: BF.y }); BF.t0 = now; }
      const t = clamp((now - BF.t0) / BF.seg.dur, 0, 1), p = cr(BF.seg.pts, ease(t)), sw = Math.sin(t * Math.PI * 4 + BF.seg.sway) * Math.sin(Math.PI * t) * 1.1, len = Math.hypot(p.dx, p.dy) || 1;
      BF.x = clamp(p.x + (-p.dy / len) * sw, 4, 96); BF.y = clamp(p.y + (p.dx / len) * sw, 10, 92);
      BF.alt = t < .24 ? ease(t / .24) : t > .72 ? 1 - ease((t - .72) / .28) : .94 + Math.sin(t * Math.PI * 3) * .06;
      const tan = Math.atan2(p.dy, p.dx) * 180 / Math.PI + 90, want = t > .78 ? lerp(tan, BF.seg.land, smooth(.78, 1, t)) : tan;
      BF.heading += angDelta(BF.heading, want) * (1 - Math.exp(-dt * 4.2));
      let fq = 1.52, mx = 82, mn = -5;
      if (t < .18) { fq = lerp(1.85, 1.55, t / .18); mx = 83; mn = -6; } else if (t > .74) { const l = (t - .74) / .26; fq = lerp(1.52, .92, l); mx = lerp(82, 74, l); mn = lerp(-4, 4, l); }
      BF.wp += dt * fq * Math.PI * 2; BF.wa = lerp(mn, mx, Math.pow((1 - Math.cos(BF.wp)) * .5, .92)); bob = -Math.sin(BF.wp) * 2.6 * BF.alt;
      if (now - BF.trailAt > 260 && BF.alt > .4) { BF.trailAt = now; trail(BF.x, BF.y); }
      if (t >= 1) { BF.last = BF.seg.id; BF.mode = "rest"; BF.t0 = now; BF.alt = 0; }
    } else if (BF.mode === "rest") {
      const p = clamp((now - BF.t0) / 4000, 0, 1);
      if (p < .92) { const c = (1 - Math.cos(p / .92 * Math.PI * 4)) * .5; BF.wa += (lerp(4, 76, Math.pow(c, .95)) - BF.wa) * Math.min(1, dt * 8); } else BF.wa = lerp(BF.wa, 78, (p - .92) / .08);
      if (p >= 1) { BF.mode = "fly"; BF.seg = bfSeg({ x: BF.x, y: BF.y }); BF.t0 = now; }
    } else if (BF.mode === "netted") {
      const k = smooth(0, 160, now - BF.t0), jx = Math.sin(now / 95) * .9 + Math.sin(now / 37) * .4, jy = Math.cos(now / 110) * .5 + Math.sin(now / 53) * .3;
      BF.x = lerp(BF.from.x, BF.np.x, k) + jx * k; BF.y = lerp(BF.from.y, BF.np.y, k) + jy * k; BF.alt = .45;
      BF.heading += angDelta(BF.heading, Math.sin(now / 180) * 28) * (1 - Math.exp(-dt * 6)); BF.wp += dt * 3.4 * Math.PI * 2; BF.wa = lerp(-4, 82, (1 - Math.cos(BF.wp)) * .5);
    } else if (BF.mode === "leave") {
      const t = clamp((now - BF.t0) / 1500, 0, 1), u = t * t * (3 - 2 * t), f = BF.from;
      BF.x = f.x + u * 12 + Math.sin(t * Math.PI * 3) * 3 * (1 - t); BF.y = f.y - u * (f.y + 12); BF.alt = Math.min(1, .3 + t * 2);
      BF.heading += angDelta(BF.heading, 14) * (1 - Math.exp(-dt * 5)); BF.wp += dt * 2.2 * Math.PI * 2; BF.wa = lerp(-5, 83, (1 - Math.cos(BF.wp)) * .5); bob = -Math.sin(BF.wp) * 2.4;
      if (now - BF.trailAt > 160) { BF.trailAt = now; trail(BF.x, BF.y); }
    }
    bfDraw(bob); BF.raf = requestAnimationFrame(bfTick);
  }
  BF.onCaught = hoop => {
    BF.mode = "netted"; BF.t0 = performance.now(); BF.from = { x: BF.x, y: BF.y }; BF.np = { x: hoop.x / W() * 100, y: (hoop.y - W() * .004) / H() * 100 };
    setTimeout(() => {
      BF.mode = "leave"; BF.t0 = performance.now(); BF.from = { x: BF.x, y: BF.y }; burst(BF.x, BF.y, ["#cfe6ff", "#e8d6ff", "#fff6cc", "#ffffff"]);
      setTimeout(async () => {
        const n = bjNow(); BF.el.classList.add("gone"); BF.sh.classList.add("gone");
        if (TEST === "bf") local.bf.test = true; else local.bf[n.calDate] = true;
        setTimeout(() => bfStop(), 500);
        await commit(d => { const sp = ensureSP(d, n.weekId); sp.butterflies[n.calDate] = true; }, `红篱笆：在花园里抓到今天的蝴蝶 (${n.calDate})`);
      }, 1500);
    }, 1500);
  };
  BF.onMiss = () => { BF.mode = "fly"; BF.seg = bfSeg({ x: BF.x, y: BF.y }); BF.seg.dur = 5800; BF.t0 = performance.now(); };
  function bfStart(who) { if (BF.on && BF.who === who) return; bfStop(); bfBuild(who); BF.on = true; BF.mode = "fly"; BF.seg = null; BF.x = rnd(20, 80); BF.y = 8; BF.lt = 0; BF.raf = requestAnimationFrame(bfTick); }
  function bfStop() { BF.on = false; cancelAnimationFrame(BF.raf); BF.raf = 0; if (BF.el) { BF.el.remove(); BF.sh.remove(); BF.el = null; } }

  // ======================================================================
  // 海鸥
  // ======================================================================
  const VISIT_WINDOWS = [[660, 720], [780, 960], [1020, 1200], [1230, 1410]], VISIT_MIN = 5, NIGHT_VISIT = [1484, 1494];
  const vHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
  const vStart = (gd, i) => { const [a, b] = VISIT_WINDOWS[i]; return Math.round(a + vHash(gd + "#" + i) * (b - a - VISIT_MIN)); };
  function curVisit(n) {
    let m = n.hh * 60 + n.mm; if (n.hh < 5) m += 1440;
    for (let i = 0; i < VISIT_WINDOWS.length; i++) { const a = vStart(n.gameDate, i); if (m >= a && m < a + VISIT_MIN) return i; }
    return (m >= NIGHT_VISIT[0] && m < NIGHT_VISIT[1]) ? VISIT_WINDOWS.length : -1;
  }
  function gullWanted(n) {
    if (TEST === "gull") return local.gull.test ? -1 : 0;
    if (!DRY && !DATA) return -1;
    const i = curVisit(n); if (i < 0) return -1;
    const done = DATA && DATA.seagullVisitsDone && DATA.seagullVisitsDone[n.gameDate];
    if ((Array.isArray(done) && done.indexOf(i) >= 0) || local.gull[n.gameDate + "#" + i]) return -1;
    if (((DATA && DATA.seagullDaily && Number(DATA.seagullDaily[n.gameDate])) || 0) >= 5) return -1;
    if (BF.on && BF.who === "xixi") return -1;                          // 蝴蝶要抓的时候海鸥不来（红篱笆也是这样）
    if (snailCrawlingAnywhere(n)) return -1;                            // 蜗牛在外面爬的时候也不来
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
  function wander() { if (!GULL.here || GULL.done) return; const keys = Object.keys(SPOTS).filter(k => k !== GULL.last), k = keys[Math.floor(Math.random() * keys.length)]; GULL.last = k; visit(SPOTS[k], wander, rnd(5000, 7000)); }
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
  function gullFly(away, back) {             // 飞出画面；back＝过一会儿还回来
    clearT(); GULL.mode = "air"; GULL.el.classList.remove("ground"); play(["prep"], 0);
    const right = away === undefined ? GULL.cx > 50 : away;
    setTimeout(() => { play(FLY, 90); move(right ? 110 : -10, Math.max(2, GULL.cy - 22), 1500, right ? 1 : -1, true); }, 160);
    if (back) GULL.awayUntil = performance.now() + 1700 + rnd(6000, 10000);   // 吓跑了，过六到十秒再回来
    setTimeout(() => { clearInterval(GULL.tick); if (GULL.el) GULL.el.remove(); GULL.here = false; syncMusic(); }, 1700);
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
    if (!PIX) return null;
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
  function syncMusic() { const want = (snailHere && !local.snail.test) || (GULL.here && !GULL.done); if (window.__gbgm) window.__gbgm.snail(want); }

  // ---------- 每隔几秒看一眼该谁出来 ----------
  function loop() {
    const n = bjNow();
    const who = bfWanted(n); if (who) bfStart(who); else if (BF.on && BF.mode !== "netted" && BF.mode !== "leave") bfStop();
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
  window.__critters = { tick: loop, bf: BF, gull: GULL, spots: SPOTS, perch: PERCH, visit: k => GULL.here && (clearT(), visit(SPOTS[k], () => {})), snailSchedule };
})();
