window.ZGAMES = window.ZGAMES || [];

// Flappy Zaighum — flagship rebuild. Zaighum flies over Karachi at sunset,
// threading the gaps between landmark towers (HBL Plaza, UBL Tower, State
// Bank, Icon Tower). Gold rupee coins in the gaps are worth 5.
var FLAPPY_BEST = 0;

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
      // Two feathered wings, one on each side of the head at ear level,
      // like his winged-head picture — white with pale-blue feather shading
      // and a dark outline, flapping up and down together. Drawn first so
      // the head covers their bases; never a tail.
      var wa = Math.sin(wingPhase) * 0.7 - 0.1;
      function drawWing(dir){
        ctx.save();
        ctx.translate(dir * 9, 0);
        ctx.rotate(-dir * wa);
        ctx.scale(dir, 1);
        var feathers = [
          { x: 12, y: 6, rx: 11, ry: 5, rot: 0.35 },
          { x: 15, y: 0, rx: 14, ry: 5.5, rot: -0.05 },
          { x: 14, y: -6, rx: 13, ry: 5, rot: -0.45 }
        ];
        for (var i = 0; i < feathers.length; i++){
          var f = feathers[i];
          ctx.save();
          ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.ellipse(0, 0, f.rx, f.ry, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#0f2236'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.8)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(6, -4); ctx.quadraticCurveTo(14, -7, 22, -8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(7, 1); ctx.quadraticCurveTo(15, -1, 23, -1); ctx.stroke();
        ctx.restore();
      }
      drawWing(-1);
      drawWing(1);
      if (hasFace) window.drawZaighum(ctx, 0, 0, 17);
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
