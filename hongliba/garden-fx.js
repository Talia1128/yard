/* ==========================================================================
   红篱笆 · 菜园小动态（12.19 桑尼写，纯代码、不用画图）
   - 露台桌上小黄杯：一直冒几缕热气
   - 杭州真在下雪（天气牌的编号是雪）：菜园里飘雪
   - 天黑以后、没下雪没下雨：菜园里有萤火虫
   - 厨房总图：下雪时也飘雪（近景做菜时不下）
   菜园的只在菜园页画；进厨房换成厨房的雪；切到后台就停，省电。样子不对，她说了算，改这里的数字就行。
   ========================================================================== */
(function () {
  "use strict";
  const BW = 852, BH = 1846;               // 菜园底图像素
  const CUP = { x: 659, y: 1214 };          // 小黄杯杯口中心（底图像素）
  const FIELD = { x0: 40, x1: 812, y0: 640, y1: 1250 }; // 萤火虫飞的范围：田和两边的篱笆

  const stage = document.getElementById("stage");
  if (!stage) return;
  const cv = document.createElement("canvas");
  cv.id = "g-fx";
  Object.assign(cv.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "6" });
  stage.appendChild(cv);
  const g = cv.getContext("2d");

  let cw = 0, ch = 0, k = 1, dpr = 1;
  function resize() {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    cw = Math.max(1, Math.round(r.width * dpr));
    ch = Math.max(1, Math.round(r.height * dpr));
    cv.width = cw; cv.height = ch;
    k = cw / BW;                            // 底图 1 像素 = 画布 k 像素
  }
  resize();
  addEventListener("resize", () => setTimeout(resize, 50));
  addEventListener("orientationchange", () => setTimeout(resize, 350));

  const rnd = (a, b) => a + Math.random() * (b - a);
  // 预览用：网址后面加 ?fx=snow 看雪、?fx=fireflies 看萤火虫（不管真实天气和时间）
  const FORCE = new URLSearchParams(location.search).get("fx");

  // ---------- 天气 ----------
  let wx = -1;
  const isSnow = c => (c >= 71 && c <= 77) || c === 85 || c === 86;
  const isRain = c => (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95;
  function loadWx() {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=30.29&longitude=120.25&current=weather_code&timezone=Asia%2FShanghai")
      .then(r => r.json()).then(j => { wx = j.current.weather_code; }).catch(() => {});
  }
  loadWx();
  setInterval(loadWx, 15 * 60 * 1000);

  function nightLvl() {
    const el = document.getElementById("night");
    const v = el ? parseFloat(el.style.opacity) : 0;
    return isNaN(v) ? 0 : v;
  }

  // ---------- 热气 ----------
  const steam = [];
  function spawnSteam() {
    steam.push({ t: 0, life: rnd(2600, 3600), dx: rnd(-10, 10), sway: rnd(6, 12), ph: rnd(0, 6.28), r0: rnd(5, 8) });
  }
  let steamTimer = 0;
  function drawSteam(dt) {
    steamTimer -= dt;
    if (steamTimer <= 0) { spawnSteam(); steamTimer = rnd(380, 620); }
    for (let i = steam.length - 1; i >= 0; i--) {
      const s = steam[i];
      s.t += dt;
      const p = s.t / s.life;
      if (p >= 1) { steam.splice(i, 1); continue; }
      const x = (CUP.x + s.dx * p + Math.sin(s.ph + p * 5) * s.sway * p) * k;
      const y = (CUP.y - 8 - p * 110) * k;
      const r = (s.r0 + p * 16) * k;
      const a = 0.42 * Math.sin(Math.PI * Math.min(1, p * 1.15));
      const grd = g.createRadialGradient(x, y, 0, x, y, r);
      grd.addColorStop(0, `rgba(255,255,255,${a})`);
      grd.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
  }

  // ---------- 雪 ----------
  const flakes = [];
  function makeFlake(top) {
    return { x: rnd(0, BW), y: top ? rnd(-60, -5) : rnd(0, BH), r: rnd(3.2, 7.5), vy: rnd(40, 90), sway: rnd(10, 26), ph: rnd(0, 6.28), a: rnd(0.55, 0.95) };
  }
  function drawSnow(ctx, kk, arr, dt, on) {
    const want = on ? 90 : 0;
    while (arr.length < want) arr.push(makeFlake(false));
    for (let i = arr.length - 1; i >= 0; i--) {
      const f = arr[i];
      f.y += f.vy * dt / 1000;
      f.ph += dt / 1000;
      if (f.y > BH + 10) {
        if (arr.length > want) { arr.splice(i, 1); continue; }
        Object.assign(f, makeFlake(true));
      }
      const x = (f.x + Math.sin(f.ph) * f.sway) * kk, y = f.y * kk;
      ctx.fillStyle = `rgba(255,255,255,${f.a})`;
      ctx.beginPath(); ctx.arc(x, y, f.r * kk, 0, 6.2832); ctx.fill();
    }
  }

  // ---------- 萤火虫 ----------
  const flies = [];
  function makeFly() {
    return { x: rnd(FIELD.x0, FIELD.x1), y: rnd(FIELD.y0, FIELD.y1), vx: rnd(-14, 14), vy: rnd(-10, 10), ph: rnd(0, 6.28), sp: rnd(0.8, 1.6), fade: 0 };
  }
  function drawFlies(dt, lvl, on) {
    const want = on ? 14 : 0;
    while (flies.length < want) flies.push(makeFly());
    const s = dt / 1000;
    for (let i = flies.length - 1; i >= 0; i--) {
      const f = flies[i];
      f.fade = Math.max(0, Math.min(1, f.fade + (on ? s / 2 : -s / 1.5)));
      if (!on && f.fade <= 0) { flies.splice(i, 1); continue; }
      f.vx += rnd(-12, 12) * s; f.vy += rnd(-10, 10) * s;
      f.vx = Math.max(-18, Math.min(18, f.vx)); f.vy = Math.max(-14, Math.min(14, f.vy));
      f.x += f.vx * s; f.y += f.vy * s;
      if (f.x < FIELD.x0 || f.x > FIELD.x1) f.vx *= -1;
      if (f.y < FIELD.y0 || f.y > FIELD.y1) f.vy *= -1;
      f.ph += s * f.sp * 2;
      const glow = (0.35 + 0.65 * Math.max(0, Math.sin(f.ph))) * f.fade * lvl;
      if (glow < 0.02) continue;
      const x = f.x * k, y = f.y * k, R = 22 * k;
      const grd = g.createRadialGradient(x, y, 0, x, y, R);
      grd.addColorStop(0, `rgba(255,250,180,${0.9 * glow})`);
      grd.addColorStop(0.18, `rgba(230,245,130,${0.55 * glow})`);
      grd.addColorStop(0.5, `rgba(200,235,110,${0.16 * glow})`);
      grd.addColorStop(1, "rgba(190,230,100,0)");
      g.fillStyle = grd;
      g.beginPath(); g.arc(x, y, R, 0, 6.2832); g.fill();
      g.fillStyle = `rgba(255,255,220,${Math.min(1, 1.2 * glow)})`;
      g.beginPath(); g.arc(x, y, 2.4 * k, 0, 6.2832); g.fill();
    }
  }

  // ---------- 主循环 ----------
  function viewState() {
    const K = window.KITCHEN;
    return (K && K.getViewState && K.getViewState()) || {};
  }

  // ---------- 厨房总图也下雪（只在总图，近景做菜时不下）----------
  const kstage = document.getElementById("kitchen-stage");
  let kcv = null, kg = null, kk = 1, kflakes = [];
  if (kstage) {
    kcv = document.createElement("canvas");
    kcv.id = "k-fx";
    Object.assign(kcv.style, { position: "absolute", left: "0", top: "0", width: "100%", height: "100%", pointerEvents: "none", zIndex: "10" });
    kstage.appendChild(kcv);
    kg = kcv.getContext("2d");
  }
  function kresize() {
    const r = kstage.getBoundingClientRect();
    kcv.width = Math.max(1, Math.round(r.width * dpr));
    kcv.height = Math.max(1, Math.round(r.height * dpr));
    kk = kcv.width / BW;                     // 厨房总图也是 852 宽
  }
  function drawKitchen(dt) {
    if (!kcv) return;
    const v = viewState();
    const want = FORCE === "snow" || (FORCE !== "fireflies" && isSnow(wx));
    const on = want && v.scene === "overview" && !v.isCooking;
    if (kcv.width !== Math.round(kstage.getBoundingClientRect().width * dpr)) kresize();
    kg.clearRect(0, 0, kcv.width, kcv.height);
    if (on || kflakes.length) drawSnow(kg, kk, kflakes, dt, on);
    if (!on) kflakes.length = 0;
  }
  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = last ? Math.min(100, now - last) : 16;
    last = now;
    if (document.hidden) return;
    if (viewState().inKitchen) { drawKitchen(dt); return; }
    if (cv.width !== Math.round(stage.getBoundingClientRect().width * dpr)) resize();
    g.clearRect(0, 0, cw, ch);
    const lvl = FORCE === "fireflies" ? 1 : nightLvl();
    const snowing = FORCE === "snow" ? true : FORCE === "fireflies" ? false : isSnow(wx);
    const fliesOn = FORCE === "fireflies" || (lvl > 0.5 && wx >= 0 && !snowing && !isRain(wx));
    drawFlies(dt, lvl, fliesOn);
    drawSteam(dt);
    drawSnow(g, k, flakes, dt, snowing);
  }
  requestAnimationFrame(tick);
})();
