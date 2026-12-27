/* 花园夜里的萤火虫（12.27 她要的，照红篱笆菜园 garden-fx.js 的样子搬过来）
   天黑了（跟花园换夜图同一个钟点）、杭州没在下雨下雪，就有十几只在花园里慢慢飘、一明一暗。
   预览：网址后面加 ?fx=fireflies，白天也飞。切到后台就停，省电。 */
(function () {
  "use strict";
  const g = document.getElementById("g");
  if (!g) return;
  const FORCE = new URLSearchParams(location.search).get("fx") === "fireflies";
  if (!FORCE && !document.body.classList.contains("night")) return;
  const BW = 877;                                           // 花园底图像素宽
  const FIELD = { x0: 30, x1: 850, y0: 760, y1: 1720 };     // 飞的范围：茶几、草地、花丛那一片（底图像素）
  const cv = document.createElement("canvas");
  Object.assign(cv.style, { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 6 });
  g.appendChild(cv);
  const c = cv.getContext("2d");
  let cw = 1, ch = 1, k = 1;
  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    cw = cv.width = Math.max(1, Math.round(g.clientWidth * dpr));
    ch = cv.height = Math.max(1, Math.round(g.clientHeight * dpr));
    k = cw / BW;
  }
  resize();
  addEventListener("resize", () => setTimeout(resize, 50));

  let on = FORCE;                                           // 天气没回来之前先不飞，回来了没下雨才飞
  const wet = w => (w >= 51 && w <= 67) || (w >= 71 && w <= 77) || (w >= 80 && w <= 86) || w >= 95;
  function loadWx() {
    fetch("https://api.open-meteo.com/v1/forecast?latitude=30.29&longitude=120.25&current=weather_code&timezone=Asia%2FShanghai")
      .then(r => r.json()).then(j => { on = FORCE || !wet(j.current.weather_code); }).catch(() => { on = true; });
  }
  if (!FORCE) { loadWx(); setInterval(loadWx, 15 * 60 * 1000); }

  const rnd = (a, b) => a + Math.random() * (b - a);
  const flies = [];
  const make = () => ({ x: rnd(FIELD.x0, FIELD.x1), y: rnd(FIELD.y0, FIELD.y1), vx: rnd(-14, 14), vy: rnd(-10, 10), ph: rnd(0, 6.28), sp: rnd(0.8, 1.6), fade: 0 });
  let last = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = last ? Math.min(100, now - last) : 16; last = now;
    if (document.hidden || window.__subOpen) return;          // 分页盖在上面时不画
    if (cv.width !== Math.round(g.clientWidth * Math.min(2, devicePixelRatio || 1))) resize();
    c.clearRect(0, 0, cw, ch);
    while (on && flies.length < 14) flies.push(make());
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
      const glow = (0.35 + 0.65 * Math.max(0, Math.sin(f.ph))) * f.fade;
      if (glow < 0.02) continue;
      const x = f.x * k, y = f.y * k, R = 22 * k;
      const grd = c.createRadialGradient(x, y, 0, x, y, R);
      grd.addColorStop(0, `rgba(255,250,180,${0.9 * glow})`);
      grd.addColorStop(0.18, `rgba(230,245,130,${0.55 * glow})`);
      grd.addColorStop(0.5, `rgba(200,235,110,${0.16 * glow})`);
      grd.addColorStop(1, "rgba(190,230,100,0)");
      c.fillStyle = grd; c.beginPath(); c.arc(x, y, R, 0, 6.2832); c.fill();
      c.fillStyle = `rgba(255,255,220,${Math.min(1, 1.2 * glow)})`;
      c.beginPath(); c.arc(x, y, 2.4 * k, 0, 6.2832); c.fill();
    }
  }
  requestAnimationFrame(tick);
})();
