// Zaighum's Job Hunt Snake — flagship rebuild (quality-first).
// Smooth interpolated movement, Zaighum's real face as the head, glowing
// offer-letter envelopes, golden CV cards, Karachi building-block walls,
// sunset skyline backdrop, speed ramp, particles, popups and pause.
window.ZGAMES = window.ZGAMES || [];
window.ZGAMES.push(
{
  id: 'snake-classic',
  name: "Zaighum's Job Hunt Snake",
  tag: 'Arcade',
  desc: 'Zaighum the snake slides through Karachi collecting job offer letters — every 5th is a golden CV worth 5. Walls and his own tail end the run.',
  play: function(api){
    var ZV = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;
    var ctx = api.ctx, W = api.W, H = api.H;
    var N = 20, C = 24; // 20x20 grid, 24px cells = 480x480
    var best = 0;
    try { best = parseInt(localStorage.getItem('zg-best-snake-classic') || '0', 10) || 0; } catch (e) {}

    var snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
    var prev = snake.slice();
    var dir = {x: 1, y: 0}, queue = [];
    var food = {x: 15, y: 10}, foodKind = 'offer';
    var letters = 0, score = 0;
    var stepMs = 150, acc = 0, prog = 1;
    var state = 'start'; // 'start' | 'play' | 'pause' | 'over'
    var particles = [], popups = [];
    var pulse = 0;

    function isWall(x, y){ return x <= 0 || y <= 0 || x >= N - 1 || y >= N - 1; }
    function onSnake(x, y){ return snake.some(function(p){ return p.x === x && p.y === y; }); }

    function placeFood(){
      var tries = 0;
      do {
        food = {x: 1 + Math.floor(Math.random() * (N - 2)), y: 1 + Math.floor(Math.random() * (N - 2))};
        tries++;
      } while (onSnake(food.x, food.y) && tries < 200);
      foodKind = ((letters + 1) % 5 === 0) ? 'cv' : 'offer';
    }

    function faceAt(x, y, r, angle){
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      if (typeof window !== 'undefined' && window.drawZaighum) {
        window.drawZaighum(ctx, 0, 0, r);
      } else {
        ctx.fillStyle = '#0e6b5e';
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold ' + Math.round(r) + 'px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Z', 0, 1);
      }
      // small gold chevron at the front so the facing direction reads clearly
      ctx.fillStyle = '#ffd682';
      ctx.beginPath();
      ctx.moveTo(r + 1, 0); ctx.lineTo(r - 5, -5); ctx.lineTo(r - 5, 5);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function burst(x, y, color, n){
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, sp = 0.05 + Math.random() * 0.16;
        particles.push({x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.05, life: 500 + Math.random() * 300, max: 800, color: color, r: 2 + Math.random() * 2.5});
      }
    }

    function popup(x, y, text, color){
      popups.push({x: x, y: y, text: text, color: color, t: 0});
    }

    function setDir(x, y){
      var l = queue.length ? queue[queue.length - 1] : dir;
      if (l.x === -x && l.y === -y) return;
      if (l.x === x && l.y === y) return;
      if (queue.length < 3) queue.push({x: x, y: y});
    }

    function startGame(){
      if (state === 'start' || state === 'pause') { state = 'play'; api.beep(520, 0.07); }
    }

    function step(){
      if (queue.length) dir = queue.shift();
      var h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
      if (isWall(h.x, h.y)) { end('wall'); return; }
      if (onSnake(h.x, h.y)) { end('self'); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y) {
        var val = foodKind === 'cv' ? 5 : 1;
        letters++; score += val;
        api.score(score);
        var fx = food.x * C + C / 2, fy = food.y * C + C / 2;
        if (foodKind === 'cv') {
          api.beep(880, 0.09); api.timeout(function(){ api.beep(1320, 0.12); }, 90);
          burst(fx, fy, '#ffd682', 18);
          popup(fx, fy - 14, '+5  GOLDEN CV!', '#ffd682');
        } else {
          api.beep(660, 0.08);
          burst(fx, fy, '#2dd4bf', 12);
          popup(fx, fy - 14, '+1', '#ffffff');
        }
        if (letters % 3 === 0 && stepMs > 70) {
          stepMs = Math.max(70, stepMs - 8);
          popup(240, 120, 'Faster! Level up', '#ffb347');
        }
        placeFood();
      } else {
        snake.pop();
      }
    }

    function end(cause){
      state = 'over';
      api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.timeout(function(){ api.beep(120, 0.35, 'sawtooth'); }, 120);
      burst(snake[0].x * C + C / 2, snake[0].y * C + C / 2, '#d64545', 16);
      var title = cause === 'wall' ? 'Zaighum hit the wall!' : 'Zaighum got stuck!';
      var sub = 'Zaighum collected ' + letters + ' offer letter' + (letters === 1 ? '' : 's') +
        (score > best ? ' — a new best!' : ' — best is ' + Math.max(best, score) + '.') +
        ' The State Bank job is still waiting.';
      api.over(title, sub);
    }

    function drawWallCell(x, y){
      var px = x * C, py = y * C;
      ctx.fillStyle = '#160a2e';
      ctx.fillRect(px + 1, py + 1, C - 2, C - 2);
      ctx.fillStyle = 'rgba(255, 214, 130, 0.9)';
      if ((x * 31 + y * 17) % 4 < 2) ctx.fillRect(px + 6, py + 6, 4, 6);
      if ((x * 13 + y * 29) % 5 < 2) ctx.fillRect(px + 14, py + 13, 4, 6);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.fillRect(px + 1, py + 1, C - 2, 2);
    }

    function drawFood(){
      var cx = food.x * C + C / 2, cy = food.y * C + C / 2;
      var glowR = 20 + Math.sin(pulse * 0.12) * 4;
      if (ZV) ZV.glowDisc(ctx, cx, cy, glowR, foodKind === 'cv' ? 'rgba(255, 214, 130, 0.85)' : 'rgba(255, 179, 71, 0.7)');
      if (foodKind === 'cv') {
        ctx.fillStyle = '#ffd682';
        ctx.fillRect(cx - 11, cy - 8, 22, 16);
        ctx.strokeStyle = '#b9975b'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 11, cy - 8, 22, 16);
        ctx.fillStyle = '#0f2236'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('CV', cx, cy + 1);
      } else {
        ctx.fillStyle = '#fff8e6';
        ctx.fillRect(cx - 10, cy - 7, 20, 14);
        ctx.strokeStyle = '#b9975b'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 10, cy - 7, 20, 14);
        ctx.beginPath(); ctx.moveTo(cx - 10, cy - 7); ctx.lineTo(cx, cy + 1); ctx.lineTo(cx + 10, cy - 7); ctx.stroke();
        ctx.fillStyle = '#d64545';
        ctx.beginPath(); ctx.arc(cx, cy + 2, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f2236'; ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('OFFER', cx, cy - 3.5);
      }
    }

    function draw(){
      // backdrop: sunset skyline, then a dark translucent board
      if (ZV) { ZV.sunset(ctx, W, H); ZV.skyline(ctx, W, 470, 13); }
      else api.clear('#1b1040');
      ctx.fillStyle = 'rgba(8, 12, 28, 0.55)';
      ctx.fillRect(0, 0, W, H);
      // faint grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'; ctx.lineWidth = 1;
      ctx.beginPath();
      for (var g = 1; g < N; g++) { ctx.moveTo(g * C, 0); ctx.lineTo(g * C, H); ctx.moveTo(0, g * C); ctx.lineTo(W, g * C); }
      ctx.stroke();
      // walls as Karachi building blocks
      for (var x = 0; x < N; x++) { drawWallCell(x, 0); drawWallCell(x, N - 1); }
      for (var y = 1; y < N - 1; y++) { drawWallCell(0, y); drawWallCell(N - 1, y); }
      drawFood();
      // snake: smooth interpolated positions, teal fading to dark toward the tail
      for (var i = snake.length - 1; i >= 1; i--) {
        var p0 = prev[i] || prev[prev.length - 1];
        var px = (p0.x + (snake[i].x - p0.x) * prog) * C + C / 2;
        var py = (p0.y + (snake[i].y - p0.y) * prog) * C + C / 2;
        var f = i / snake.length;
        var rC = Math.round(14 + (10 - 14) * f), gC = Math.round(107 + (58 - 107) * f), bC = Math.round(94 + (50 - 94) * f);
        ctx.fillStyle = 'rgb(' + rC + ',' + gC + ',' + bC + ')';
        ctx.beginPath(); ctx.arc(px, py, C / 2 - 2.5, 0, Math.PI * 2); ctx.fill();
      }
      // head: glow + Zaighum's face, rotated to face travel direction
      var h0 = prev[0];
      var hx = (h0.x + (snake[0].x - h0.x) * prog) * C + C / 2;
      var hy = (h0.y + (snake[0].y - h0.y) * prog) * C + C / 2;
      if (ZV) ZV.glowDisc(ctx, hx, hy, 30, 'rgba(45, 212, 191, 0.5)');
      faceAt(hx, hy, 13, Math.atan2(dir.y, dir.x));
      // particles
      for (var pi = 0; pi < particles.length; pi++) {
        var pt = particles[pi];
        ctx.globalAlpha = Math.max(0, pt.life / pt.max);
        ctx.fillStyle = pt.color;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // popups
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (var pu = 0; pu < popups.length; pu++) {
        var pp = popups[pu];
        ctx.globalAlpha = Math.max(0, 1 - pp.t / 800);
        ctx.font = 'bold 14px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = pp.color;
        ctx.fillText(pp.text, pp.x, pp.y - pp.t * 0.03);
      }
      ctx.globalAlpha = 1;
      if (ZV) ZV.vignette(ctx, W, H);
      // overlays
      if (state === 'start') {
        ctx.fillStyle = 'rgba(8, 12, 28, 0.55)'; ctx.fillRect(0, 0, W, H);
        if (ZV) ZV.neonText(ctx, "ZAIGHUM'S JOB HUNT", 240, 150, 30, '#ffd682');
        else api.text("ZAIGHUM'S JOB HUNT", 240, 150, 28, '#ffd682');
        api.text('Zaighum the snake collects offer letters across Karachi.', 240, 195, 15, '#ffffff');
        api.text('Every 5th letter is a golden CV worth 5.', 240, 218, 15, '#ffd682');
        api.text('Arrows / WASD or swipe to steer  •  P to pause', 240, 260, 14, '#cbd5e1');
        if (best > 0) api.text('Best: ' + best + ' points', 240, 290, 14, '#cbd5e1');
        api.text('Press an arrow key or tap to start', 240, 330, 16, '#ffffff');
      } else if (state === 'pause') {
        ctx.fillStyle = 'rgba(8, 12, 28, 0.6)'; ctx.fillRect(0, 0, W, H);
        if (ZV) ZV.neonText(ctx, 'PAUSED', 240, 220, 34, '#2dd4bf');
        else api.text('PAUSED', 240, 220, 30, '#2dd4bf');
        api.text('Press P to keep hunting', 240, 265, 15, '#ffffff');
      }
    }

    api.key(function(e){
      var k = e.key;
      if (k === 'p' || k === 'P') {
        if (state === 'play') { state = 'pause'; draw(); }
        else if (state === 'pause') { state = 'play'; }
        return;
      }
      if (state === 'start') { startGame(); }
      if (state !== 'play') return;
      if (k === 'ArrowUp' || k === 'w' || k === 'W') setDir(0, -1);
      else if (k === 'ArrowDown' || k === 's' || k === 'S') setDir(0, 1);
      else if (k === 'ArrowLeft' || k === 'a' || k === 'A') setDir(-1, 0);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') setDir(1, 0);
    });
    api.touch(function(dx, dy){
      if (state === 'start') { startGame(); return; }
      if (state !== 'play') return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
      else setDir(0, dy > 0 ? 1 : -1);
    });
    api.click(function(){
      if (state === 'start') startGame();
    });

    draw();
    api.loop(function(dt){
      pulse++;
      if (state === 'play') {
        acc += dt;
        var guard = 0;
        while (acc >= stepMs && state === 'play' && guard++ < 5) {
          acc -= stepMs;
          prev = snake.slice();
          step();
        }
        prog = stepMs ? acc / stepMs : 1;
        for (var i = particles.length - 1; i >= 0; i--) {
          var pt = particles[i];
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 0.0004 * dt; pt.life -= dt;
          if (pt.life <= 0) particles.splice(i, 1);
        }
        for (var j = popups.length - 1; j >= 0; j--) {
          popups[j].t += dt;
          if (popups[j].t > 800) popups.splice(j, 1);
        }
      }
      draw();
    });
  }
}
);
