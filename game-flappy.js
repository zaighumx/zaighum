window.ZGAMES = window.ZGAMES || [];

// Flappy Zaighum — flagship rebuild. Zaighum flies over Karachi at sunset,
// threading the gaps between landmark towers (HBL Plaza, UBL Tower, State
// Bank, Icon Tower). Gold rupee coins in the gaps are worth 5.
var FLAPPY_BEST = 0;

// His winged-face picture (uploaded 16 Dec 2026) — face + white wings,
// background removed. This IS the flying character now.
var FLAPPY_FACE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAPAAAACgCAMAAAAFBRFXAAABBmlDQ1BJQ0MgUHJvZmlsZQAAeJxjYGCSYAACJgEGhty8kqIgdyeFiMgoBQYkkJhcXMCAGzAyMHy7BiIZGC7r4lGHC3CmpBYnA+kPQFxSBLQcaGQKkC2SDmFXgNhJEHYPiF0UEuQMZC8AsjXSkdhJSOzykoISIPsESH1yQRGIfQfItsnNKU1GuJuBJzUvNBhIRwCxDEMxQxCDO4MTGX7ACxDhmb+IgcHiKwMD8wSEWNJMBobtrQwMErcQYipAP/C3MDBsO1+QWJQIFmIBYqa0NAaGT8sZGHgjGRiELzAwcEVj2oGICxx+VQD71Z0hHwjTGXIYUoEingx5DMkMekCWEYMBgyGDGQBMpUCRBqmilgAAAwBQTFRFAAAABwUG+/v986iI+7aVGBQW6Zl219ruLyYosbnTJxkY0ohq5eb08qJ7/MOoTjYy+7yiJBwi2ZR2rGlQxszl54psi1lIzXhWusLabkY5NzQ365uElWRT/v7+3uDytHNaTEZLRSwns3llMiEdd1RJOjo6jEgxazkqpKzJ15qDfn5+xMjXympNHBshVVVVJycnbUtDkpitJSUlzXtjvMXi2IJcTiYaZmdyq1g5Ghoac3iKhoeTODg4SUlJlVI5WUE7V1lldnZ4U1Ra09XarVpGt4Rwp6iwNjY2OjpDRkZGm6TDKSkpNDQ0m6K6qamqJQwHRTxEaGdnt7e5KysrRkZGV1dYVlZWdXV1ODg3yVZMlnRqiIiIlpaV5IdbXGFwlpeaqUgx26ONh4aHhoyjt7e3RhsRVlZWZi0cZmZm+K2i9tfQRUVFgzso5HladHV0fYKV8oyDPUFJY2Jj6efrHiAkazEc19fXNjY1SEdIdnZ2iIiHlZSU43ppKioqVVVVtGE9R0dHVlZXZWVlzc3NJiYmaWhod3d3iYiImZmZmZmZqkxEyk1F0Kyq1rOzycnJ/sCeGhoaFxcYLCwskGpmiYmJl5/Arjwitra2yVg32traDQ0NW1tbZywifFA/Z1thYmFhaG2BeHh4cXFxjS0Zh4eGt7e30mph0Y+D/dC97uDXHiAfHyAgIB8gICAePz8/Pz9DVQAAXjEfQTs7QD4+QT9BQUE8TExMWlpgX2JfaR8QYVxcYl9iY2Ndf2FTfX2BgB8Shy4gkDIcn09GnHFegn9/hYV5g4ODmZmZrTARoW5jtouEoZ6eoJugqpuipayspKOjs7Ozt7/gx00qwGQ9y8vLy8vL4G1O425g78fI4Ofn///3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAt9k3pgAAAQB0Uk5TAP7////9///+//7//////v/+///////////9//8F///+/v/+/wT/////Bf///gOw///N//////7/1P//clD//v///v////+L/27/Bq3/DP//MP+TMDNPKlT//xYR//////8o/w7/cf8L//+M//9P///8Sw3//w3R0HFJK/9tjv+uyHYMWq2Nc1F0/////zD/CbUu/7P//zD/JVyk////kv+u0v+RU//////808nfJEwD/y+vyDMeLWj/N3Up/0n//////2IXyZr///9KLv8ok2n///9FbP///yEgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHzIGS8AAC0BSURBVHja3X2HY9rYsjeKLCEkOwIEAgkw1WBssMG9t7gmduL0bHrf3Wx2s73v3Xb7u73f13v5eu+9997/mm9mzlEBlyT73m6cPXFsDDLop5n5TTlzjgKBL2AM9DiPMpcz/+Pdd8+99I2//8nX1n53XLHf3vzkX5y8nMHXevoCfX2BL8HI3Mbvr7330oWNu18ZfHtJkWAI3pCkwa98cuYkgIbr0pN56vECikuzMy98ZCstIAVJLaqqpPBnJeX0uUzgOMAdeJrB9vXg+X/rLcmBqebzqqIriqoWlXw+D4/gC4aKr25u/OevzT79Gv29318CNKqqAiyFAVQVm5DDA9BueAKuBIkaHg2+B0Lue1qNOfPNF4bQXtUiqC8osFrMI0RQYPpNkeycUlRsvAj6PKAlNXjhNaYdTxdSMMbMSxsfkYWCcFF5iypIFIEyXABYVQUkMKkuIV44Kq+goDe/8R/+38+fOqL6a7Mfc7QAUUCVRQmC/qq6rTrUhfhcpUbjxosCV8H+3dzMzcDAc08NVwUyv8XkiKarkhJLDDk+0JG1ULJKBK4EPAVfEeci8MPAnpG/ngovBeLNvGPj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';
var FLAPPY_IMG = new Image();
FLAPPY_IMG.src = FLAPPY_FACE;

window.ZGAMES.push(
{
  id: 'flappy-zaighum', name: 'Flappy Zaighum', tag: 'Arcade',
  desc: 'Zaighum flies over Karachi at sunset, threading the gaps between HBL Plaza, UBL Tower, State Bank and Icon Tower. Grab rupee coins worth 5.',
  play: function(api){
    var ZV = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;
    var hasFace = (typeof window !== 'undefined' && window.drawZaighum);
    var W = 480, H = 480, GROUND = 440, BX = 100, BR = 16;
    var names = ['HBL Plaza', 'UBL Tower', 'State Bank', 'Icon Tower'];

    var state = 'ready'; // ready | play | paused | dying | over
    var y = 230, vy = 0, tilt = 0, wingPhase = 0;
    var score = 0, speed = 140, gap = 150, scroll = 0, time = 0;
    var pipes = [], ni = 0, spawnX = 480;
    var popups = [], parts = [], burstFx = { t: 0, x: 240, y: 240 };
    var shakeT = 0, dieT = 0, bobT = 0, overCalled = false;

    // --- deterministic parallax skylines (built once, scrolled for wrap) ---
    function buildLayer(seed, count, wMin, wMax, hMin, hMax, color){
      var r = ZV ? ZV.rnd(seed) : Math.random;
      var list = [], x = 0, total = 0;
      for (var i = 0; i < count; i++){
        var bw = wMin + r() * (wMax - wMin);
        var bh = hMin + r() * (hMax - hMin);
        var wins = [];
        for (var wy = 8; wy < bh - 10; wy += 13)
          for (var wx = 6; wx < bw - 6; wx += 11)
            if (r() < 0.3) wins.push([wx, wy]);
        list.push({ x: x, w: bw, h: bh, wins: wins, spire: r() < 0.14 });
        x += bw + 6 + r() * 12;
      }
      total = x + 20;
      return { list: list, total: total, color: color };
    }
    var far = buildLayer(21, 14, 34, 62, 40, 110, '#241448');
    var near = buildLayer(37, 12, 40, 72, 80, 190, '#160a2e');
    var clouds = [];
    for (var c = 0; c < 5; c++)
      clouds.push({ x: Math.random() * 480, y: 30 + Math.random() * 110, s: 0.7 + Math.random() * 0.9, v: 6 + Math.random() * 8 });

    function drawLayer(layer, off){
      var ctx = api.ctx, x0 = -(off % layer.total);
      for (var rep = 0; rep < 2; rep++){
        var ox = x0 + rep * layer.total;
        for (var i = 0; i < layer.list.length; i++){
          var b = layer.list[i];
          ctx.fillStyle = layer.color;
          ctx.fillRect(ox + b.x, GROUND - b.h, b.w, b.h);
          if (b.spire){
            ctx.beginPath();
            ctx.moveTo(ox + b.x + b.w / 2 - 4, GROUND - b.h);
            ctx.lineTo(ox + b.x + b.w / 2, GROUND - b.h - 20);
            ctx.lineTo(ox + b.x + b.w / 2 + 4, GROUND - b.h);
            ctx.closePath(); ctx.fill();
          }
          ctx.fillStyle = 'rgba(255, 214, 130, 0.8)';
          for (var w = 0; w < b.wins.length; w++)
            ctx.fillRect(ox + b.x + b.wins[w][0], GROUND - b.h + b.wins[w][1], 5, 7);
        }
      }
    }

    function drawTower(p){
      var ctx = api.ctx, w = 66;
      // top tower
      ctx.fillStyle = '#1b1030';
      ctx.fillRect(p.x, 0, w, p.gapY);
      ctx.fillStyle = '#2c1b4d';
      ctx.fillRect(p.x + 4, 0, w - 8, p.gapY);
      // bottom tower
      ctx.fillStyle = '#1b1030';
      ctx.fillRect(p.x, p.gapY + p.gap, w, GROUND - p.gapY - p.gap);
      ctx.fillStyle = '#2c1b4d';
      ctx.fillRect(p.x + 4, p.gapY + p.gap, w - 8, GROUND - p.gapY - p.gap);
      // lit windows on both towers
      ctx.fillStyle = 'rgba(255, 214, 130, 0.85)';
      for (var wy = 10; wy < p.gapY - 12; wy += 18)
        for (var wx = p.x + 10; wx < p.x + w - 10; wx += 16)
          if (((wx * 7 + wy * 13) % 5) < 2) ctx.fillRect(wx, wy, 6, 8);
      for (var wy2 = p.gapY + p.gap + 10; wy2 < GROUND - 12; wy2 += 18)
        for (var wx2 = p.x + 10; wx2 < p.x + w - 10; wx2 += 16)
          if (((wx2 * 7 + wy2 * 13) % 5) < 2) ctx.fillRect(wx2, wy2, 6, 8);
      // (no name plates on the towers — plain buildings)
    }

    function drawBird(){
      var ctx = api.ctx;
      if (ZV) ZV.glowDisc(ctx, BX, y, 46, 'rgba(255, 214, 130, 0.45)');
      ctx.save();
      ctx.translate(BX, y);
      ctx.rotate(tilt);
      // His winged-face picture is the character: face with white wings
      // on both sides. Gentle flap pulse so the wings feel alive.
      if (FLAPPY_IMG.complete && FLAPPY_IMG.naturalWidth) {
        var fw = 88, fh = 59;
        var pulse = 1 + Math.sin(wingPhase) * 0.045;
        ctx.save();
        ctx.scale(1, pulse);
        ctx.drawImage(FLAPPY_IMG, -fw / 2, -fh / 2, fw, fh);
        ctx.restore();
      } else if (hasFace) window.drawZaighum(ctx, 0, 0, 17);
      else {
        ctx.fillStyle = '#0e6b5e';
        ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('Z', 0, 1);
      }
      ctx.restore();
    }

    function drawCoin(c){
      var ctx = api.ctx, pulse = 1 + Math.sin(time * 6) * 0.08;
      if (ZV) ZV.glowDisc(ctx, c.x, c.y, 26 * pulse, 'rgba(255, 179, 71, 0.55)');
      ctx.fillStyle = '#ffd682';
      ctx.beginPath(); ctx.arc(c.x, c.y, 13 * pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#7c2d12'; ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('Rs', c.x, c.y + 1);
    }

    function burst(x, y){
      burstFx.t = 12; burstFx.x = x; burstFx.y = y;
    }
    function popup(x, y, text, color){
      popups.push({ x: x, y: y, text: text, color: color, t: 1 });
    }
    function spawnDebris(){
      for (var i = 0; i < 26; i++){
        var a = Math.random() * Math.PI * 2, sp = 60 + Math.random() * 220;
        parts.push({ x: BX, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80,
          t: 0.7 + Math.random() * 0.5, color: ['#ffd682', '#ff2e88', '#2dd4bf', '#ffffff'][i % 4] });
      }
    }

    function flap(){
      if (state === 'over') return;
      if (state === 'ready'){ state = 'play'; }
      if (state === 'paused') return;
      if (state === 'dying') return;
      vy = -470;
      wingPhase = 0;
      api.beep(520, 0.06);
      for (var i = 0; i < 3; i++)
        parts.push({ x: BX - 16, y: y + 8, vx: -40 - Math.random() * 40, vy: 30 + Math.random() * 40,
          t: 0.35, color: 'rgba(255,255,255,0.8)' });
    }

    function crash(){
      if (state === 'dying' || state === 'over') return;
      state = 'dying';
      dieT = 0.7;
      shakeT = 0.4;
      spawnDebris();
      api.beep(160, 0.35, 'sawtooth');
    }
    function finish(){
      state = 'over';
      overCalled = true;
      if (score > FLAPPY_BEST) FLAPPY_BEST = score;
      api.stop();
      api.over('Zaighum crashed!', 'Zaighum flew past ' + score + ' Karachi landmarks. Best: ' + FLAPPY_BEST);
    }

    function spawnPipe(){
      // Gentle start: the first three gaps are wider, and the very first gap
      // is centred near the bird's start height so the first pass is fair.
      var g = score < 3 ? 172 : Math.max(118, 150 - (score - 3) * 1.2);
      gap = g;
      var gapY;
      if (pipes.length === 0 && score === 0){
        gapY = 230 - g / 2 + (Math.random() * 40 - 20);
      } else {
        gapY = 60 + Math.random() * (GROUND - 60 - g - 60);
      }
      var coin = null;
      if (Math.random() < 0.45) coin = { x: 480 + 33, y: gapY + g / 2, taken: false };
      pipes.push({ x: 480, gapY: gapY, gap: g, name: names[ni++ % 4], coin: coin, passed: false });
    }

    function update(dt){
      time += dt;
      wingPhase += dt * 16;
      if (shakeT > 0) shakeT -= dt;
      if (burstFx.t > 0) burstFx.t--;
      for (var i = popups.length - 1; i >= 0; i--){
        popups[i].y -= 34 * dt; popups[i].t -= dt * 1.4;
        if (popups[i].t <= 0) popups.splice(i, 1);
      }
      for (var j = parts.length - 1; j >= 0; j--){
        var pt = parts[j];
        pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 500 * dt; pt.t -= dt;
        if (pt.t <= 0) parts.splice(j, 1);
      }
      for (var k = 0; k < clouds.length; k++){
        clouds[k].x -= clouds[k].v * dt;
        if (clouds[k].x < -70){ clouds[k].x = 490; clouds[k].y = 30 + Math.random() * 110; }
      }

      if (state === 'ready'){
        bobT += dt;
        y = 230 + Math.sin(bobT * 3) * 8;
        tilt = Math.sin(bobT * 3) * 0.06;
        scroll += 36 * dt;
        return;
      }
      if (state === 'paused' || state === 'over') return;

      var slow = (state === 'dying') ? 0.3 : 1;
      var sdt = dt * slow;
      speed = Math.min(250, 120 + score * 3);
      scroll += speed * sdt;

      if (state === 'play'){
        vy += 1500 * sdt;
        y += vy * sdt;
        tilt = Math.max(-0.45, Math.min(1.1, vy / 550));
        if (y < 10){ y = 10; vy = 0; }
        if (pipes.length === 0 || pipes[pipes.length - 1].x < W - 250) spawnPipe();
        for (var p = 0; p < pipes.length; p++){
          var pipe = pipes[p];
          pipe.x -= speed * sdt;
          if (pipe.coin) pipe.coin.x -= speed * sdt;
          if (!pipe.passed && pipe.x + 66 < BX - BR){
            pipe.passed = true;
            score++; api.score(score);
            api.beep(880, 0.08);
            burst(BX + 30, y);
            popup(BX + 44, y - 24, '+1', '#ffd682');
          }
          if (pipe.coin && !pipe.coin.taken &&
              Math.abs(pipe.coin.x - BX) < 28 && Math.abs(pipe.coin.y - y) < 28){
            pipe.coin.taken = true;
            score += 5; api.score(score);
            api.beep(1180, 0.09); api.beep(1560, 0.12);
            burst(pipe.coin.x, pipe.coin.y);
            popup(pipe.coin.x, pipe.coin.y - 20, '+5 Rs', '#ffd682');
          }
          // tower collision
          if (BX + BR - 3 > pipe.x && BX - BR + 3 < pipe.x + 66 &&
              (y - BR + 3 < pipe.gapY || y + BR - 3 > pipe.gapY + pipe.gap)) crash();
        }
        while (pipes.length && pipes[0].x < -90) pipes.shift();
        if (y + BR >= GROUND) { y = GROUND - BR; crash(); }
      } else if (state === 'dying'){
        vy += 1500 * sdt;
        y += vy * sdt;
        tilt = Math.min(1.4, tilt + dt * 4);
        if (y + BR >= GROUND) y = GROUND - BR;
        dieT -= dt;
        if (dieT <= 0) finish();
      }
    }

    function draw(){
      var ctx = api.ctx;
      ctx.save();
      if (shakeT > 0){
        ctx.translate((Math.random() - 0.5) * 14 * shakeT / 0.4,
                      (Math.random() - 0.5) * 14 * shakeT / 0.4);
      }
      if (ZV) ZV.sunset(ctx, W, H); else api.clear('#1b1040');
      // drifting clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
      for (var i = 0; i < clouds.length; i++){
        var cl = clouds[i];
        ctx.beginPath();
        ctx.ellipse(cl.x, cl.y, 34 * cl.s, 10 * cl.s, 0, 0, Math.PI * 2);
        ctx.ellipse(cl.x + 22 * cl.s, cl.y + 4, 22 * cl.s, 8 * cl.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      drawLayer(far, scroll * 0.25);
      drawLayer(near, scroll * 0.55);
      // ground strip with scrolling dashes
      ctx.fillStyle = '#0d1526';
      ctx.fillRect(0, GROUND, W, H - GROUND);
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(0, GROUND, W, 3);
      ctx.fillStyle = '#ffb347';
      var dashOff = -(scroll % 34);
      for (var dx = dashOff; dx < W; dx += 34)
        ctx.fillRect(dx, GROUND + 18, 20, 4);
      // towers
      for (var p = 0; p < pipes.length; p++){
        drawTower(pipes[p]);
        if (pipes[p].coin && !pipes[p].coin.taken) drawCoin(pipes[p].coin);
      }
      drawBird();
      // burst particles
      if (burstFx.t > 0 && ZV) ZV.burst(ctx, burstFx.x, burstFx.y, '#ffd682', 16, 3);
      // debris + puffs
      for (var j = 0; j < parts.length; j++){
        var pt = parts[j];
        ctx.globalAlpha = Math.max(0, pt.t);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // score popups
      for (var k = 0; k < popups.length; k++){
        var pp = popups[k];
        ctx.globalAlpha = Math.max(0, pp.t);
        ctx.font = '700 20px "IBM Plex Sans", system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y);
      }
      ctx.globalAlpha = 1;
      // HUD
      ctx.font = '700 30px "IBM Plex Sans", system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(String(score), W / 2, 44);
      ctx.shadowBlur = 0;
      ctx.font = '600 13px "IBM Plex Sans", system-ui, sans-serif';
      ctx.fillStyle = '#ffd682';
      ctx.fillText('BEST ' + Math.max(FLAPPY_BEST, score), W / 2, 70);
      // start / pause screens
      if (state === 'ready'){
        if (ZV) ZV.neonText(ctx, 'FLAPPY ZAIGHUM', W / 2, 140, 34, '#ff2e88');
        else api.text('FLAPPY ZAIGHUM', W / 2, 140, 30, '#ffffff');
        api.text('Zaighum flies over Karachi at sunset', W / 2, 180, 16, '#ffe9c9');
        api.text('Tap, click or press Space to flap', W / 2, 320, 17, '#ffffff');
        api.text('Through the towers — grab Rs coins worth 5', W / 2, 346, 14, '#ffd682');
        if (FLAPPY_BEST > 0) api.text('Best: ' + FLAPPY_BEST + ' landmarks', W / 2, 380, 15, '#ffd682');
      }
      if (state === 'paused'){
        ctx.fillStyle = 'rgba(7, 11, 29, 0.55)';
        ctx.fillRect(0, 0, W, H);
        if (ZV) ZV.neonText(ctx, 'PAUSED', W / 2, 220, 36, '#2dd4bf');
        else api.text('PAUSED', W / 2, 220, 32, '#ffffff');
        api.text('Press P to keep flying', W / 2, 262, 16, '#ffffff');
      }
      if (ZV) ZV.vignette(ctx, W, H);
      ctx.restore();
    }

    api.key(function(e){
      if (e.key === ' ' || e.key === 'ArrowUp') flap();
      else if (e.key === 'p' || e.key === 'P'){
        if (state === 'play') state = 'paused';
        else if (state === 'paused') state = 'play';
      }
    });
    api.click(function(){ flap(); });
    draw();
    api.loop(function(dt){
      update(Math.min(dt, 50) / 1000);
      draw();
    });
  }
}
);
