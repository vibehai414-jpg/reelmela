/* ReelMela roller coaster loader v3 (Dec 2026 theme).
   Night mela scene on canvas: giant wheel, tents, string lights, lattice track with
   lift chain, drop, loop and camelback; 4-car train whose riders throw their arms up
   on the drops while the lead rider films a reel. Position = % loaded.
   API: var L = RMCoaster.show({label}); L.set(0-100); L.auto(ms); L.done(); */
(function () {
  if (window.RMCoaster && window.RMCoaster.v >= 3) return;
  var W = 1000, H = 560, G = 482;
  var C = { bg: '#100817', plum: '#2A1238', gold: '#FFB62E', genda: '#FFC93C', orange: '#FF7A29', rose: '#F04B69', pink: '#FF5DA2', cream: '#FFF3D6', teal: '#2ED3B7', purple: '#8B5CFF' };
  var CARS = ['#FFB62E', '#FF9A26', '#FF7A29', '#F04B69'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = '.rmc3{position:fixed;inset:0;z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:18px;' +
    'background:radial-gradient(ellipse at 84% -10%,rgba(255,122,41,.18),transparent 40%),radial-gradient(ellipse at 6% 30%,rgba(137,75,146,.16),transparent 45%),#100817;' +
    'color:#FFF9F1;font-family:Nunito,system-ui,sans-serif;transition:opacity .55s ease,transform .55s ease}' +
    '.rmc3.out{opacity:0;transform:scale(1.03);pointer-events:none}' +
    '.rmc3-top{display:flex;align-items:center;gap:10px;font-family:"Baloo 2",Nunito,sans-serif}' +
    '.rmc3-logo{font-weight:800;font-size:26px;letter-spacing:-.03em;line-height:1}' +
    '.rmc3-logo i{font-style:italic;background:linear-gradient(110deg,#FFB62E,#FF7A29 52%,#F04B69);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:2px}' +
    '.rmc3-tag{font:700 10px/1 "JetBrains Mono",monospace;letter-spacing:.18em;text-transform:uppercase;color:#D0C5D8;border:1px solid rgba(255,247,234,.2);border-radius:99px;padding:6px 10px}' +
    '.rmc3-stage{position:relative;width:min(96vw,820px)}' +
    '.rmc3-stage canvas{display:block;width:100%;height:auto;border-radius:22px;box-shadow:0 30px 80px -40px rgba(255,122,41,.45),inset 0 0 0 1px rgba(255,247,234,.08)}' +
    '.rmc3-cl{position:absolute;inset:0;pointer-events:none}' +
    '.rmc3-cloud{position:absolute;padding:6px 12px 7px;background:#FFF3D6;color:#2A1238;border-radius:16px;font-weight:800;font-size:13px;white-space:nowrap;box-shadow:0 8px 22px rgba(0,0,0,.45);transform:translate(-50%,-100%);animation:rmc3fl 2.4s cubic-bezier(.2,.7,.3,1) forwards}' +
    '.rmc3-cloud b{color:#F04B69;margin-right:5px;font-size:15px}' +
    '.rmc3-cloud:after{content:"";position:absolute;left:28%;bottom:-6px;border:7px solid transparent;border-top-color:#FFF3D6;border-bottom:0}' +
    '.rmc3-cloud.hot{background:#F04B69;color:#FFF3D6}.rmc3-cloud.hot b{color:#FFC93C}.rmc3-cloud.hot:after{border-top-color:#F04B69}' +
    '@keyframes rmc3fl{0%{opacity:0;transform:translate(-50%,-55%) scale(.3) rotate(-8deg)}14%{opacity:1;transform:translate(-50%,-100%) scale(1.08) rotate(2deg)}24%{transform:translate(-50%,-100%) scale(1)}78%{opacity:1}100%{opacity:0;transform:translate(-50%,-230%) scale(.9)}}' +
    '.rmc3-meta{display:flex;align-items:baseline;gap:14px;min-height:52px}' +
    '.rmc3-pct{font:800 46px/1 "Baloo 2",Nunito,sans-serif;font-variant-numeric:tabular-nums;background:linear-gradient(110deg,#FFB62E,#FF7A29 52%,#F04B69);-webkit-background-clip:text;background-clip:text;color:transparent;min-width:2.6ch;text-align:right}' +
    '.rmc3-pct small{font-size:22px}' +
    '.rmc3-msg{font-weight:700;font-size:15px;color:#D0C5D8;max-width:62vw}' +
    '.rmc3-ticket{position:relative;display:flex;align-items:center;gap:12px;width:min(92vw,460px);padding:10px 18px;background:#1B1024;border:1px dashed rgba(255,247,234,.22);border-radius:12px;font:700 10px/1 "JetBrains Mono",monospace;letter-spacing:.14em;color:#A99AB3;text-transform:uppercase}' +
    '.rmc3-ticket:before,.rmc3-ticket:after{content:"";position:absolute;top:50%;width:16px;height:16px;margin-top:-8px;border-radius:50%;background:#100817;border:1px dashed rgba(255,247,234,.22)}' +
    '.rmc3-ticket:before{left:-9px}.rmc3-ticket:after{right:-9px}' +
    '.rmc3-bar{flex:1;height:8px;border-radius:99px;background:rgba(255,247,234,.08);overflow:hidden}' +
    '.rmc3-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(110deg,#FFB62E,#FF7A29 52%,#F04B69);box-shadow:0 0 12px rgba(255,122,41,.7)}' +
    '@media(max-width:520px){.rmc3-logo{font-size:22px}.rmc3-pct{font-size:38px}.rmc3-msg{font-size:13px}.rmc3-stage canvas{border-radius:16px}.rmc3-cloud{font-size:11px;padding:5px 9px 6px}}';

  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* ---------- track ---------- */
  function catmull(keys, steps, out) {
    var k = [keys[0]].concat(keys, [keys[keys.length - 1]]);
    for (var i = 1; i < k.length - 2; i++) {
      var p0 = k[i - 1], p1 = k[i], p2 = k[i + 1], p3 = k[i + 2];
      for (var s = (i === 1 ? 0 : 1); s <= steps; s++) {
        var t = s / steps, t2 = t * t, t3 = t2 * t;
        out.push([
          0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
        ]);
      }
    }
  }
  var T = G - 12, LCX = 548, LR = 96, LCY = T - LR, DRIFT = 84;
  var pts = [], marks = {};
  catmull([[18, T], [150, T], [196, T - 6], [228, T - 40], [322, 196], [366, 140], [412, 200], [470, T - 70], [506, T - 4], [LCX, T]], 14, pts);
  marks.loopIn = pts.length - 1;
  for (var li = 1; li <= 90; li++) { var a = li / 90 * Math.PI * 2; pts.push([LCX + LR * Math.sin(a) + DRIFT * li / 90, LCY + LR * Math.cos(a)]); }
  marks.loopOut = pts.length - 1;
  var x0 = LCX + DRIFT;
  catmull([[x0, T], [x0 + 40, T - 4], [x0 + 82, T - 64], [x0 + 140, 290], [x0 + 178, 236], [x0 + 218, 292], [x0 + 268, T - 60], [x0 + 306, T - 4], [x0 + 340, T], [994, T]], 14, pts);
  var cum = [0];
  for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  var LEN = cum[cum.length - 1];
  function idxAt(x) { for (var i = 0; i < pts.length; i++) if (pts[i][0] >= x) return i; return pts.length - 1; }
  function idxAt2(x) { for (var i = marks.loopOut; i < pts.length; i++) if (pts[i][0] >= x) return i; return pts.length - 1; }
  var S = { station: cum[idxAt(160)], crest: cum[idxAt(366)], loopIn: cum[marks.loopIn], loopOut: cum[marks.loopOut], hump: cum[idxAt2(x0 + 178)], brake: LEN - 60 };
  function at(s) {
    s = Math.max(0, Math.min(LEN, s));
    var lo = 0, hi = cum.length - 1;
    while (hi - lo > 1) { var m = (lo + hi) >> 1; if (cum[m] <= s) lo = m; else hi = m; }
    var p = pts[lo], q = pts[hi], f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
    return { x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, a: Math.atan2(q[1] - p[1], q[0] - p[0]) };
  }

  /* ---------- static backdrop + track (drawn once) ---------- */
  function bulbsPath(ctx, x1, y1, x2, y2, sag) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); }
  var STRINGS = [[0, 330, 120, 318, 26], [120, 318, 250, 332, 30], [700, 300, 840, 318, 28], [840, 318, 1000, 306, 30]];
  function drawBackdrop(ctx) {
    var r = rnd(7);
    var sky = ctx.createLinearGradient(0, 0, 0, G);
    sky.addColorStop(0, '#0B0512'); sky.addColorStop(.55, '#1A0C26'); sky.addColorStop(1, '#3A1436');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    var gl = ctx.createRadialGradient(560, G, 10, 560, G, 520);
    gl.addColorStop(0, 'rgba(255,122,41,.30)'); gl.addColorStop(1, 'rgba(255,122,41,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    // moon
    var mg = ctx.createRadialGradient(905, 78, 10, 905, 78, 90);
    mg.addColorStop(0, 'rgba(255,243,214,.35)'); mg.addColorStop(1, 'rgba(255,243,214,0)');
    ctx.fillStyle = mg; ctx.fillRect(800, 0, 200, 180);
    ctx.fillStyle = '#FFF3D6'; ctx.beginPath(); ctx.arc(905, 78, 24, 0, 7); ctx.fill();
    ctx.fillStyle = '#140A1E'; ctx.beginPath(); ctx.arc(915, 71, 21, 0, 7); ctx.fill();
    // far skyline (small-town roofs, a temple shikhara, a water tank)
    ctx.fillStyle = '#1E0F2B'; ctx.beginPath(); ctx.moveTo(0, G);
    var x = 0; while (x < W) { var w = 18 + r() * 34, h = 14 + r() * 34; ctx.lineTo(x, G - h); ctx.lineTo(x + w, G - h); x += w; }
    ctx.lineTo(W, G); ctx.fill();
    ctx.beginPath(); ctx.moveTo(430, G - 30); ctx.lineTo(446, G - 92); ctx.lineTo(462, G - 30); ctx.fill();
    ctx.fillRect(444, G - 102, 4, 12);
    ctx.fillRect(760, G - 78, 26, 14); ctx.fillRect(766, G - 64, 3, 34); ctx.fillRect(777, G - 64, 3, 34);
    // tiny lit windows
    for (var k = 0; k < 70; k++) { ctx.fillStyle = r() > .5 ? 'rgba(255,201,60,.55)' : 'rgba(255,122,41,.4)'; ctx.fillRect(r() * W, G - 6 - r() * 34, 2, 2); }
    // ground
    var gr = ctx.createLinearGradient(0, G, 0, H);
    gr.addColorStop(0, '#22102C'); gr.addColorStop(1, '#0C0612');
    ctx.fillStyle = gr; ctx.fillRect(0, G, W, H - G);
    ctx.fillStyle = 'rgba(255,182,46,.18)'; ctx.fillRect(0, G, W, 1.5);
    // crowd up front, phones up, filming the ride
    var cr = rnd(11);
    for (var cx2 = -6; cx2 < W + 10; cx2 += 13 + cr() * 9) {
      var hy = 526 + cr() * 14, sh = 9 + cr() * 3;
      ctx.fillStyle = '#07030B'; ctx.beginPath(); ctx.ellipse(cx2, hy + 22, sh * 1.25, 20, 0, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(cx2, hy, sh * .62, 0, 7); ctx.fill();
      if (cr() < .3) {
        var px = cx2 + (cr() < .5 ? -1 : 1) * (6 + cr() * 4), py = hy - 14 - cr() * 10;
        ctx.strokeStyle = '#07030B'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx2, hy + 10); ctx.lineTo(px, py + 8); ctx.stroke();
        ctx.fillStyle = cr() < .5 ? '#2ED3B7' : '#FFF3D6'; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
        ctx.fillRect(px - 3, py - 1, 6, 10); ctx.shadowBlur = 0;
      }
    }
    // tents
    tent(ctx, 640, G, 70, 64, '#FF7A29'); tent(ctx, 710, G, 54, 50, '#F04B69'); tent(ctx, 880, G, 80, 70, '#FFB62E'); tent(ctx, 960, G, 50, 46, '#8B5CFF');
    tent(ctx, 300, G, 46, 40, '#F04B69'); tent(ctx, 20, G, 56, 52, '#FFB62E');
    // string-light wires
    ctx.strokeStyle = 'rgba(255,243,214,.25)'; ctx.lineWidth = 1;
    STRINGS.forEach(function (s) { bulbsPath(ctx, s[0], s[1], s[2], s[3], s[4]); ctx.stroke(); });
  }
  function tent(ctx, cx, gy, w, h, col) {
    var n = 6, x1 = cx - w / 2;
    for (var i = 0; i < n; i++) {
      ctx.fillStyle = i % 2 ? '#2C1638' : col; ctx.globalAlpha = i % 2 ? 1 : .55;
      ctx.beginPath(); ctx.moveTo(cx, gy - h); ctx.lineTo(x1 + w * i / n, gy - h * .35); ctx.lineTo(x1 + w * (i + 1) / n, gy - h * .35); ctx.fill();
      ctx.fillRect(x1 + w * i / n, gy - h * .35, w / n + .5, h * .35);
    }
    ctx.globalAlpha = 1; ctx.fillStyle = '#0E0614'; ctx.beginPath(); ctx.moveTo(cx - 7, gy); ctx.lineTo(cx, gy - h * .3); ctx.lineTo(cx + 7, gy); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(cx, gy - h); ctx.lineTo(cx, gy - h - 12); ctx.lineTo(cx + 10, gy - h - 8); ctx.lineTo(cx, gy - h - 5); ctx.fill();
  }
  function drawTrack(ctx) {
    // supports: lattice trestles under everything except the loop's upper half
    ctx.strokeStyle = '#4A2D5C'; ctx.lineWidth = 2.2;
    var cols = [];
    for (var x = 200; x < 990; x += 26) {
      if (x > LCX - LR - 10 && x < x0 + LR + 6) continue;
      var i = x < LCX ? idxAt(x) : idxAt2(x), p = pts[i];
      if (p[1] > T - 10) continue;
      cols.push(p); ctx.beginPath(); ctx.moveTo(p[0], p[1] + 6); ctx.lineTo(p[0], G); ctx.stroke();
    }
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(122,82,150,.55)';
    for (var c = 1; c < cols.length; c++) {
      var a = cols[c - 1], b = cols[c]; if (b[0] - a[0] > 40) continue;
      var top = Math.max(a[1], b[1]) + 8;
      for (var y = top; y < G - 14; y += 28) { ctx.beginPath(); ctx.moveTo(a[0], y); ctx.lineTo(b[0], y + 28); ctx.moveTo(b[0], y); ctx.lineTo(a[0], y + 28); ctx.stroke(); }
    }
    // loop A-frame
    ctx.strokeStyle = '#4A2D5C'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(LCX + DRIFT / 2 - 70, G); ctx.lineTo(LCX + DRIFT / 2, LCY - 4); ctx.lineTo(LCX + DRIFT / 2 + 70, G); ctx.stroke();
    ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(LCX + DRIFT / 2 - 40, G - 70); ctx.lineTo(LCX + DRIFT / 2 + 40, G - 70); ctx.stroke();
    // station platform + booth
    ctx.fillStyle = '#2A1638'; ctx.fillRect(14, T + 6, 168, G - T - 6);
    ctx.fillStyle = '#1B1024'; ctx.fillRect(40, T - 70, 104, 64);
    ctx.fillStyle = '#F04B69'; ctx.beginPath(); ctx.moveTo(30, T - 70); ctx.lineTo(92, T - 98); ctx.lineTo(154, T - 70); ctx.fill();
    for (var s2 = 0; s2 < 6; s2++) { ctx.fillStyle = s2 % 2 ? '#FFF3D6' : '#FF7A29'; ctx.fillRect(30 + s2 * 20.7, T - 70, 20.7, 9); }
    ctx.fillStyle = '#0E0614'; ctx.fillRect(48, T - 54, 88, 22);
    ctx.font = '800 15px "Baloo 2",Nunito,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFC93C'; ctx.fillText('REELMELA', 92, T - 38);
    ctx.font = '700 8px "JetBrains Mono",monospace'; ctx.fillStyle = '#A99AB3'; ctx.fillText('RIDE \u00b7 HARDA', 92, T - 18);
    // finish gate
    ctx.fillStyle = '#4A2D5C'; ctx.fillRect(948, T - 70, 4, 70); ctx.fillRect(990, T - 70, 4, 70);
    ctx.fillStyle = '#1B1024'; ctx.fillRect(940, T - 86, 60, 18);
    ctx.font = '800 10px "Baloo 2",Nunito,sans-serif'; ctx.fillStyle = '#2ED3B7'; ctx.fillText('MELA \u2713', 970, T - 73);
    // rails + ties
    ctx.lineCap = 'round';
    for (var t = 0; t < LEN; t += 11) {
      var q = at(t), nx = -Math.sin(q.a), ny = Math.cos(q.a);
      ctx.strokeStyle = '#6B4A7E'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(q.x - nx * 1, q.y - ny * 1); ctx.lineTo(q.x + nx * 7, q.y + ny * 7); ctx.stroke();
    }
    ctx.shadowColor = 'rgba(255,122,41,.6)'; ctx.shadowBlur = 8;
    [[-0.5, '#FFE4B0', 2.6], [5.5, 'rgba(255,182,46,.85)', 2]].forEach(function (r) {
      ctx.strokeStyle = r[1]; ctx.lineWidth = r[2]; ctx.beginPath();
      for (var i = 0; i < pts.length; i++) {
        var j = Math.min(i + 1, pts.length - 1), k = Math.max(i - 1, 0), a = Math.atan2(pts[j][1] - pts[k][1], pts[j][0] - pts[k][0]);
        var X = pts[i][0] - Math.sin(a) * r[0], Y = pts[i][1] + Math.cos(a) * r[0];
        if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y);
      }
      ctx.stroke();
    });
    ctx.shadowBlur = 0;
  }

  /* ---------- live layers ---------- */
  function drawWheel(ctx, t) {
    var cx = 118, cy = 250, R = 112, rot = reduce ? 0 : t / 9000;
    ctx.save(); ctx.globalAlpha = .9;
    ctx.strokeStyle = '#3B2350'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx - 70, G); ctx.lineTo(cx, cy); ctx.lineTo(cx + 70, G); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,182,46,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,182,46,.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R - 14, 0, 7); ctx.stroke();
    for (var i = 0; i < 12; i++) {
      var a = rot + i * Math.PI / 6, ex = cx + Math.cos(a) * R, ey = cy + Math.sin(a) * R;
      ctx.strokeStyle = 'rgba(255,182,46,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      var on = reduce || ((Math.floor(t / 400) + i) % 3);
      ctx.fillStyle = on ? (i % 2 ? '#FF5DA2' : '#FFC93C') : '#5A3A6A';
      ctx.beginPath(); ctx.arc(ex, ey, 2.4, 0, 7); ctx.fill();
      ctx.fillStyle = CARS[i % 4]; ctx.globalAlpha = .75;
      ctx.beginPath(); ctx.moveTo(ex - 7, ey + 3); ctx.lineTo(ex + 7, ey + 3); ctx.lineTo(ex + 5, ey + 13); ctx.lineTo(ex - 5, ey + 13); ctx.fill();
      ctx.globalAlpha = .9;
    }
    ctx.fillStyle = '#FFB62E'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 7); ctx.fill();
    ctx.restore();
  }
  var STARS = (function () { var r = rnd(42), s = []; for (var i = 0; i < 90; i++) s.push([r() * W, r() * 300, r() * 1.4 + .3, r() * 6]); return s; })();
  function drawStars(ctx, t) {
    for (var i = 0; i < STARS.length; i++) { var s = STARS[i]; ctx.globalAlpha = reduce ? .6 : .25 + .75 * Math.abs(Math.sin(t / 900 + s[3])); ctx.fillStyle = '#FFF3D6'; ctx.fillRect(s[0], s[1], s[2], s[2]); }
    ctx.globalAlpha = 1;
  }
  function drawBulbs(ctx, t) {
    STRINGS.forEach(function (s, si) {
      for (var i = 1; i < 12; i++) {
        var u = i / 12, mx = (s[0] + s[2]) / 2, my = Math.max(s[1], s[3]) + s[4];
        var x = (1 - u) * (1 - u) * s[0] + 2 * (1 - u) * u * mx + u * u * s[2], y = (1 - u) * (1 - u) * s[1] + 2 * (1 - u) * u * my + u * u * s[3];
        var on = reduce || ((Math.floor(t / 300) + i + si) % 4 !== 0), col = ['#FFC93C', '#FF5DA2', '#2ED3B7', '#FF7A29'][(i + si) % 4];
        ctx.fillStyle = on ? col : '#4A2D5C'; ctx.shadowColor = col; ctx.shadowBlur = on ? 8 : 0;
        ctx.beginPath(); ctx.arc(x, y + 2, 2.6, 0, 7); ctx.fill();
      }
    });
    ctx.shadowBlur = 0;
    // station marquee bulbs
    for (var b = 0; b < 9; b++) { var on2 = reduce || ((Math.floor(t / 250) + b) % 2); ctx.fillStyle = on2 ? '#FFC93C' : '#7A4A3A'; ctx.beginPath(); ctx.arc(50 + b * 10.5, T - 56, 1.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(50 + b * 10.5, T - 30, 1.6, 0, 7); ctx.fill(); }
  }
  function drawChain(ctx, t, moving) {
    var a = idxAt(232), b = idxAt(340);
    ctx.save(); ctx.strokeStyle = '#FFF3D6'; ctx.globalAlpha = .55; ctx.lineWidth = 1.6; ctx.setLineDash([3, 4]);
    ctx.lineDashOffset = moving && !reduce ? -t / 40 : 0;
    ctx.beginPath(); for (var i = a; i <= b; i++) { var p = pts[i]; if (i === a) ctx.moveTo(p[0], p[1] + 3); else ctx.lineTo(p[0], p[1] + 3); } ctx.stroke();
    ctx.restore();
  }
  function drawCar(ctx, q, i, excited, t, rec) {
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.a);
    var col = CARS[i];
    // riders (behind the car body)
    [-8, 7].forEach(function (rx, k) {
      var skin = ['#C98A5E', '#A86C47', '#E0A878', '#8C5636'][(i * 2 + k) % 4], hair = '#1A0F1F';
      var bob = reduce ? 0 : Math.sin(t / 120 + i + k) * (excited ? 1.4 : .4);
      ctx.strokeStyle = skin; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
      if (excited) { ctx.beginPath(); ctx.moveTo(rx - 3, -21); ctx.lineTo(rx - 7, -34 + bob); ctx.moveTo(rx + 3, -21); ctx.lineTo(rx + 6, -35 - bob); ctx.stroke(); }
      ctx.fillStyle = k ? '#2ED3B7' : '#8B5CFF'; ctx.fillRect(rx - 4, -22, 8, 8);
      ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(rx, -26 + bob * .3, 4.4, 0, 7); ctx.fill();
      ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(rx, -27.5 + bob * .3, 4.4, Math.PI, 0); ctx.fill();
      if (excited) { ctx.fillStyle = '#1A0F1F'; ctx.beginPath(); ctx.arc(rx + 1.5, -24.5, 1.3, 0, 7); ctx.fill(); }
      if (rec && k === 1) {
        ctx.strokeStyle = skin; ctx.beginPath(); ctx.moveTo(rx + 3, -20); ctx.lineTo(rx + 11, -30); ctx.stroke();
        ctx.fillStyle = '#0E0614'; ctx.fillRect(rx + 9, -38, 6, 10);
        ctx.fillStyle = '#2ED3B7'; ctx.fillRect(rx + 10, -37, 4, 7);
        if (reduce || Math.floor(t / 450) % 2) { ctx.fillStyle = '#FF4D5E'; ctx.beginPath(); ctx.arc(rx + 17, -38, 2, 0, 7); ctx.fill(); }
      }
    });
    // car body
    var g = ctx.createLinearGradient(0, -18, 0, 0); g.addColorStop(0, col); g.addColorStop(1, '#8A2A3E');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(-17, -4); ctx.lineTo(-17, -15); ctx.quadraticCurveTo(-17, -18, -13, -18); ctx.lineTo(10, -18);
    if (i === 0) { ctx.quadraticCurveTo(20, -18, 21, -6); ctx.lineTo(19, -4); } else { ctx.quadraticCurveTo(17, -18, 17, -14); ctx.lineTo(17, -4); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,243,214,.85)'; ctx.fillRect(-15, -12, 30, 2);
    ctx.fillStyle = '#0E0614'; ctx.font = '800 6px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillText(['R', 'E', 'E', 'L'][i], 0, -6);
    if (i === 0) { ctx.fillStyle = '#FFF3D6'; ctx.beginPath(); ctx.arc(18, -10, 2, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#0E0614'; ctx.beginPath(); ctx.arc(-10, -1, 3.2, 0, 7); ctx.arc(10, -1, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = '#A99AB3'; ctx.beginPath(); ctx.arc(-10, -1, 1.2, 0, 7); ctx.arc(10, -1, 1.2, 0, 7); ctx.fill();
    if (i > 0) { ctx.strokeStyle = '#2A1638'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(17, -4); ctx.lineTo(21, -4); ctx.stroke(); }
    ctx.restore();
  }

  function msgFor(s) {
    if (s < S.station) return 'Ticket check ho raha hai\u2026';
    if (s < S.crest - 30) return 'Chain chadh rahi hai\u2026 tak tak tak';
    if (s < S.crest + 20) return 'Upar se pura mela dikh raha hai!';
    if (s < S.loopIn) return 'Aaaaaah! Haath upar! \ud83c\udfa2';
    if (s < S.loopOut) return 'Loop mein ulta reel shoot ho raha hai';
    if (s < S.brake) return 'Ek aur jhatka\u2026 pakad ke baitho';
    return 'Mela ready! Utro, enjoy karo \ud83c\udf89';
  }
  var MILES = [[10, 'Chalo!'], [25, 'Woohoo!'], [50, 'Aaaah!', 1], [75, 'Reel on!'], [100, 'Pahunch gaye!', 1]];

  function show(opts) {
    opts = opts || {};
    if (!document.getElementById('rmc3-css')) { var st = document.createElement('style'); st.id = 'rmc3-css'; st.textContent = css; document.head.appendChild(st); }
    var el = document.createElement('div'); el.className = 'rmc3'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = '<div class="rmc3-top"><span class="rmc3-logo">Reel<i>Mela</i></span><span class="rmc3-tag"></span></div>' +
      '<div class="rmc3-stage"><canvas aria-hidden="true"></canvas><div class="rmc3-cl"></div></div>' +
      '<div class="rmc3-meta"><div class="rmc3-pct">0<small>%</small></div><div class="rmc3-msg"></div></div>' +
      '<div class="rmc3-ticket"><span>Admit one</span><div class="rmc3-bar"><i></i></div><span>No. ' + String(Math.floor(Math.random() * 9000) + 1000) + '</span></div>';
    el.querySelector('.rmc3-tag').textContent = opts.label || 'ReelMela Ride';
    (document.body || document.documentElement).appendChild(el);
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    var VW = (window.innerWidth || 1000) < 640 ? 540 : W, camX = 0;
    cv.width = VW * dpr; cv.height = H * dpr;
    var bg = document.createElement('canvas'); bg.width = W * dpr; bg.height = H * dpr;
    var bctx = bg.getContext('2d'); bctx.scale(dpr, dpr); drawBackdrop(bctx);
    var tr = document.createElement('canvas'); tr.width = W * dpr; tr.height = H * dpr;
    var tctx = tr.getContext('2d'); tctx.scale(dpr, dpr);
    var pctEl = el.querySelector('.rmc3-pct'), msgEl = el.querySelector('.rmc3-msg'), barEl = el.querySelector('.rmc3-bar i'), clEl = el.querySelector('.rmc3-cl');
    var target = 0, s = 0, v = 0, shown = -1, mi = 0, parts = [], dead = false, finishing = false, autoT = null, lastMsg = '', t0 = performance.now(), last = t0;
    function drawn() { drawTrack(tctx); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { tctx.clearRect(0, 0, W, H); drawn(); }); else drawn();
    drawn();
    function burst(x, y, n, spread) {
      if (reduce) return;
      var cols = ['#FFC93C', '#FF5DA2', '#2ED3B7', '#FF7A29', '#FFF3D6'];
      for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, sp = (spread || 3) * (.4 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, c: cols[i % 5], k: 'f' }); }
    }
    function confetti() {
      if (reduce) return;
      var cols = ['#FFB62E', '#FF7A29', '#F04B69', '#2ED3B7', '#8B5CFF', '#FFF3D6'];
      for (var i = 0; i < 120; i++) parts.push({ x: camX + Math.random() * VW, y: -20 - Math.random() * 200, vx: (Math.random() - .5) * 1.5, vy: 1.5 + Math.random() * 2.5, r: Math.random() * 6, life: 1.6, c: cols[i % 6], k: 'c' });
    }
    function cloud(q, txt, pct, hot) {
      var rc = cv.getBoundingClientRect(), sc = rc.width / VW;
      var d = document.createElement('div'); d.className = 'rmc3-cloud' + (hot ? ' hot' : '');
      d.innerHTML = '<b>' + pct + '%</b>' + txt;
      d.style.left = Math.max(40, Math.min(rc.width - 40, (q.x - camX) * sc)) + 'px'; d.style.top = Math.max(26, (q.y - 44) * sc) + 'px';
      clEl.appendChild(d); setTimeout(function () { d.remove(); }, 2500);
    }
    function frame(now) {
      if (dead) return;
      var dt = Math.min(50, now - last) / 16.7, t = now - t0; last = now;
      var goal = target / 100 * LEN, q0 = at(s);
      var onLift = s > S.station && s < S.crest, vmax = onLift ? 1.5 : (s < S.station ? 2.6 : 7.5);
      var downhill = Math.sin(q0.a); // >0 means heading down the screen
      var want = Math.max(0, Math.min(vmax + (onLift ? 0 : Math.max(0, downhill) * 4), (goal - s) * .09 + (goal > s + 1 ? .6 : 0)));
      if (reduce) { s = goal; v = 0; } else { v += (want - v) * (onLift ? .25 : .08) * dt; s = Math.min(goal, s + v * dt); }
      // compose
      var lx = at(s).x, camGoal = Math.max(0, Math.min(W - VW, lx - VW * .42)); camX = reduce || t < 50 ? camGoal : camX + (camGoal - camX) * Math.min(1, .08 * dt);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(bg, camX * dpr, 0, VW * dpr, H * dpr, 0, 0, VW * dpr, H * dpr); ctx.setTransform(dpr, 0, 0, dpr, -camX * dpr, 0);
      drawStars(ctx, t); drawWheel(ctx, t); drawBulbs(ctx, t);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(tr, camX * dpr, 0, VW * dpr, H * dpr, 0, 0, VW * dpr, H * dpr); ctx.setTransform(dpr, 0, 0, dpr, -camX * dpr, 0);
      drawChain(ctx, t, onLift && v > .2);
      var inLoop = s > S.loopIn - 20 && s < S.loopOut + 10, fast = v > 3.2;
      var excited = inLoop || (fast && downhill > .15) || (s > S.crest + 10 && s < S.loopIn);
      // speed streaks
      if (fast && !reduce) {
        var tail = at(s - 4 * 38 + 10);
        ctx.strokeStyle = 'rgba(255,243,214,.35)'; ctx.lineWidth = 1.2;
        for (var k = 0; k < 4; k++) { var o = (k - 1.5) * 6, nx = -Math.sin(tail.a), ny = Math.cos(tail.a), L2 = 16 + v * 3; ctx.beginPath(); ctx.moveTo(tail.x + nx * o - 10 * Math.cos(tail.a) - 0, tail.y + ny * o - 14 - 10 * Math.sin(tail.a)); ctx.lineTo(tail.x + nx * o - L2 * Math.cos(tail.a), tail.y + ny * o - 14 - L2 * Math.sin(tail.a)); ctx.stroke(); }
        if (Math.random() < .5) { var wq = at(s - 10); parts.push({ x: wq.x, y: wq.y, vx: -Math.cos(wq.a) * 2 + (Math.random() - .5), vy: -Math.sin(wq.a) * 2 - Math.random() * 1.5, life: .7, c: '#FFC93C', k: 'f' }); }
      }
      for (var c = 3; c >= 0; c--) drawCar(ctx, at(s - c * 38), c, excited, t, c === 0);
      // particles
      for (var p = parts.length - 1; p >= 0; p--) {
        var P = parts[p]; P.x += P.vx * dt; P.y += P.vy * dt;
        if (P.k === 'f') { P.vy += .05 * dt; P.vx *= .985; P.life -= .018 * dt; ctx.globalAlpha = Math.max(0, P.life); ctx.fillStyle = P.c; ctx.shadowColor = P.c; ctx.shadowBlur = 6; ctx.fillRect(P.x, P.y, 2.4, 2.4); }
        else { P.r += .1 * dt; P.life -= .006 * dt; ctx.globalAlpha = Math.min(1, P.life); ctx.fillStyle = P.c; ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(P.r); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore(); }
        if (P.life <= 0 || P.y > H + 20) parts.splice(p, 1);
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      // readouts
      var pct = Math.round(s / LEN * 100);
      if (pct !== shown) { shown = pct; pctEl.firstChild.nodeValue = pct; barEl.style.width = pct + '%'; }
      var m = msgFor(s); if (m !== lastMsg) { lastMsg = m; msgEl.textContent = m; }
      while (mi < MILES.length && pct >= MILES[mi][0]) {
        var lead = at(s); cloud(lead, MILES[mi][1], MILES[mi][0], MILES[mi][2]);
        if (MILES[mi][0] >= 25) burst(camX + 80 + Math.random() * (VW - 160), 70 + Math.random() * 110, 46, 3.2);
        mi++;
      }
      if (finishing && s >= LEN - 2) { finishing = false; end(); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    function end() {
      confetti(); burst(camX + VW * .3, 110, 60, 3.6); burst(camX + VW * .72, 90, 60, 3.6);
      setTimeout(function () { el.classList.add('out'); setTimeout(function () { dead = true; el.remove(); }, 600); }, reduce ? 200 : 900);
    }
    var api = {
      el: el,
      set: function (p) { p = +p || 0; if (p <= 1 && p > 0 && p !== 1) p *= 100; target = Math.max(target, Math.min(100, p)); return api; },
      auto: function (ms) {
        ms = ms || 2600; var st = performance.now(); clearInterval(autoT);
        autoT = setInterval(function () { if (finishing || dead) return clearInterval(autoT); api.set(92 * (1 - Math.exp(-(performance.now() - st) / (ms / 2.4)))); }, 60);
        return api;
      },
      done: function () {
        if (finishing || dead) return api; clearInterval(autoT); finishing = true; target = 100;
        setTimeout(function () { if (finishing) { s = LEN; } }, 4000); /* never hold the page longer */
        return api;
      }
    };
    return api;
  }
  window.RMCoaster = { v: 3, show: show };
})();
