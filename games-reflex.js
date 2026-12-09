(function(){
window.ZGAMES = window.ZGAMES || [];
var INK = '#0f2236', MUT = '#334155', TEAL = '#0e6b5e', GOLD = '#b9975b', RED = '#d64545', BG = '#eef1ee';
function circ(ctx, x, y, r, fill){ ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
function rect(ctx, x, y, w, h, fill){ ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function startScr(api, title, lines){
  api.clear(BG);
  api.text(title, 240, 80, 26, INK);
  for (var i = 0; i < lines.length; i++) api.text(lines[i], 240, 150 + i * 34, 18, MUT);
  api.text('Tap or press Space to start', 240, 420, 18, TEAL);
}
function hud(api, sc, lives){
  api.text('Score: ' + sc, 240, 28, 20, INK);
  if (lives !== undefined) api.text('Lives: ' + lives, 240, 54, 16, RED);
}
function rnd(n){ return Math.floor(Math.random() * n); }

window.ZGAMES.push(
{
  id: 'ref-reaction', name: 'Green Light Reaction', tag: 'Reflex',
  desc: 'Tap the instant the light turns green — too early is a false start.',
  play: function(api){
    var state = 'start', waitT = 0, greenT = 0, ended = false, sc = 0;
    function draw(){
      api.clear(BG);
      api.text('GREEN LIGHT REACTION', 240, 60, 24, INK);
      if (state === 'start'){
        circ(api.ctx, 240, 240, 110, '#94a3b8');
        api.text('Wait for GREEN, then tap!', 240, 200, 20, '#ffffff');
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
      } else if (state === 'wait'){
        circ(api.ctx, 240, 240, 110, RED);
        api.text('WAIT...', 240, 240, 30, '#ffffff');
        api.text('Do NOT tap yet!', 240, 400, 18, MUT);
      } else {
        circ(api.ctx, 240, 240, 110, '#22c55e');
        api.text('TAP NOW!', 240, 240, 30, '#ffffff');
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function tap(){
      if (ended) return;
      if (state === 'start'){ state = 'wait'; waitT = 800 + Math.random() * 2200; draw(); return; }
      if (state === 'wait'){ api.beep(180, 0.25, 'sawtooth'); end('False start!', 'You tapped before the light turned green.'); return; }
      var ms = Math.round(greenT);
      sc = Math.max(50, 1000 - ms);
      api.score(sc);
      api.beep(760, 0.1);
      end('Reaction: ' + ms + ' ms', 'Score: ' + sc + ' — faster tap, higher score.');
    }
    api.key(function(e){ if (e && e.key) tap(); });
    api.click(function(){ tap(); });
    draw();
    api.loop(function(dt){
      if (ended) return;
      if (state === 'wait'){ waitT -= dt; if (waitT <= 0){ state = 'green'; greenT = 0; } }
      else if (state === 'green'){ greenT += dt; if (greenT > 2500){ end('Too slow!', 'The light was green for 2.5 seconds.'); return; } }
      draw();
    });
  }
},
{
  id: 'ref-colour-tap', name: 'Colour Tap', tag: 'Reflex',
  desc: 'Tap only the colour named on screen — wrong taps cost a life.',
  play: function(api){
    var cols = [{ n: 'RED', c: '#d64545' }, { n: 'TEAL', c: '#0e6b5e' }, { n: 'GOLD', c: '#b9975b' }, { n: 'BLUE', c: '#2563eb' }];
    var xs = [70, 190, 310, 430], target = 0, lives = 3, sc = 0, roundT = 4000, state = 'start', ended = false;
    function newTarget(){ target = rnd(4); roundT = 4000; }
    function draw(){
      api.clear(BG);
      api.text('COLOUR TAP', 240, 60, 24, INK);
      hud(api, sc, lives);
      if (state === 'start'){
        api.text('Tap the circle that matches', 240, 150, 18, MUT);
        api.text('the colour named on screen.', 240, 184, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      api.text('Tap: ' + cols[target].n, 240, 120, 30, cols[target].c);
      api.text(Math.ceil(roundT / 1000) + 's', 240, 160, 18, MUT);
      for (var i = 0; i < 4; i++){
        circ(api.ctx, xs[i], 270, 46, cols[i].c);
        api.text(cols[i].n, xs[i], 340, 16, INK);
      }
      api.text('Wrong tap or timeout = lose a life', 240, 400, 16, MUT);
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'Final score: ' + sc);
      else newTarget();
    }
    function tapColour(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; newTarget(); draw(); return; }
      for (var i = 0; i < 4; i++){
        var dx = x - xs[i], dy = y - 270;
        if (dx * dx + dy * dy <= 46 * 46){
          if (i === target){ sc += 10; api.score(sc); api.beep(660, 0.08); newTarget(); }
          else loseLife();
          draw();
          return;
        }
      }
    }
    api.key(function(e){ if (e && e.key) tapColour(240, 270); });
    api.click(function(x, y){ if (typeof x === 'number' && typeof y === 'number') tapColour(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      roundT -= dt;
      if (roundT <= 0) loseLife();
      draw();
    });
  }
},
{
  id: 'ref-white-tiles', name: "Don't Tap White", tag: 'Reflex',
  desc: 'Tap the dark tiles as they scroll — never touch a white one.',
  play: function(api){
    var rows = [], off = 0, lives = 3, sc = 0, state = 'start', ended = false;
    var i;
    for (i = 0; i < 6; i++) rows.push({ dark: rnd(4), hit: false });
    function draw(){
      api.clear(BG);
      for (var r = 0; r < 6; r++){
        var y0 = 40 + off - 88 + r * 88;
        for (var c = 0; c < 4; c++){
          var fill = '#ffffff';
          if (c === rows[r].dark) fill = rows[r].hit ? TEAL : INK;
          rect(api.ctx, c * 120, y0, 120, 88, fill);
          api.ctx.strokeStyle = '#cbd5e1'; api.ctx.lineWidth = 1;
          api.ctx.strokeRect(c * 120, y0, 120, 88);
        }
      }
      rect(api.ctx, 0, 0, 480, 40, BG);
      api.text('Score: ' + sc + '   Lives: ' + lives, 240, 26, 18, INK);
      if (state === 'start'){
        rect(api.ctx, 0, 180, 480, 120, 'rgba(238,241,238,0.92)');
        api.text("DON'T TAP WHITE", 240, 220, 26, INK);
        api.text('Tap only the dark tiles. Tap white = lose a life.', 240, 256, 16, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'You tapped ' + sc / 10 + ' dark tiles. Score: ' + sc);
    }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (typeof x !== 'number' || typeof y !== 'number') return;
      if (y < 40) return;
      var col = Math.floor(x / 120);
      var row = Math.floor((y - 40 - off + 88) / 88);
      if (col < 0 || col > 3 || row < 0 || row > 5) return;
      var t = rows[row];
      if (t.hit) return;
      if (col === t.dark){ t.hit = true; sc += 10; api.score(sc); api.beep(660, 0.06); }
      else loseLife();
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(60, 200); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      var spd = 0.09 + sc * 0.0015;
      off += dt * spd;
      if (off >= 88){
        off -= 88;
        var bottom = rows.pop();
        if (!bottom.hit) loseLife();
        rows.unshift({ dark: rnd(4), hit: false });
      }
      draw();
    });
  }
},
{
  id: 'ref-quick-draw', name: 'Quick Draw: Chai Tap', tag: 'Reflex',
  desc: 'Tap the cup the moment it appears — beat your own best time.',
  play: function(api){
    var state = 'start', round = 0, cup = null, waitT = 0, showT = 0, best = 9999, sc = 0, ended = false;
    function nextRound(){
      round++;
      if (round > 5){
        end('Chai time over!', 'Score: ' + sc + (best < 9999 ? ' — Best tap: ' + best + ' ms' : ' — no cup tapped.'));
        return;
      }
      state = 'wait'; waitT = 600 + Math.random() * 1800; cup = null;
    }
    function draw(){
      api.clear(BG);
      api.text('QUICK DRAW: CHAI TAP', 240, 60, 24, INK);
      hud(api, sc, undefined);
      api.text('Round ' + Math.min(round, 5) + ' / 5' + (best < 9999 ? '   Best: ' + best + ' ms' : ''), 240, 90, 16, MUT);
      if (state === 'start'){
        api.text('A cup of chai will appear.', 240, 180, 18, MUT);
        api.text('Tap it as fast as you can!', 240, 214, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      if (state === 'show' && cup){
        rect(api.ctx, cup.x - 34, cup.y - 20, 68, 56, '#b45309');
        rect(api.ctx, cup.x - 34, cup.y - 20, 68, 10, '#92400e');
        api.ctx.strokeStyle = '#92400e'; api.ctx.lineWidth = 6;
        api.ctx.beginPath(); api.ctx.arc(cup.x + 42, cup.y + 8, 14, -Math.PI / 2, Math.PI / 2); api.ctx.stroke();
        api.ctx.strokeStyle = '#94a3b8'; api.ctx.lineWidth = 3;
        api.ctx.beginPath(); api.ctx.moveTo(cup.x - 12, cup.y - 28); api.ctx.quadraticCurveTo(cup.x - 18, cup.y - 42, cup.x - 10, cup.y - 52); api.ctx.stroke();
        api.ctx.beginPath(); api.ctx.moveTo(cup.x + 12, cup.y - 28); api.ctx.quadraticCurveTo(cup.x + 18, cup.y - 42, cup.x + 10, cup.y - 52); api.ctx.stroke();
        api.text('TAP!', cup.x, cup.y + 80, 22, RED);
      } else if (state === 'wait'){
        api.text('Wait for it...', 240, 240, 22, MUT);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ round = 0; nextRound(); draw(); return; }
      if (state === 'show' && cup && typeof x === 'number' && typeof y === 'number'){
        var dx = x - cup.x, dy = y - (cup.y + 8);
        if (dx * dx + dy * dy <= 60 * 60){
          var ms = Math.round(showT);
          if (ms < best) best = ms;
          sc += Math.max(50, 1500 - ms);
          api.score(sc);
          api.beep(760, 0.08);
          nextRound();
        }
      }
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(240, 240); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state === 'start') return;
      if (state === 'wait'){ waitT -= dt; if (waitT <= 0){ state = 'show'; cup = { x: 90 + Math.random() * 300, y: 130 + Math.random() * 220 }; showT = 0; } }
      else if (state === 'show'){ showT += dt; if (showT > 1500) nextRound(); }
      draw();
    });
  }
}
);

window.ZGAMES.push(
{
  id: 'ref-rupee-catch', name: 'Rupee Catch', tag: 'Reflex',
  desc: 'Catch the falling rupees and dodge the stones.',
  play: function(api){
    var bx = 240, tx = 240, items = [], spawnT = 0, timeLeft = 45000, lives = 3, sc = 0, state = 'start', ended = false;
    function draw(){
      api.clear('#dbeafe');
      api.text('RUPEE CATCH', 240, 40, 24, INK);
      api.text('Score: ' + sc + '   Lives: ' + lives + '   Time: ' + Math.ceil(timeLeft / 1000) + 's', 240, 70, 18, INK);
      for (var i = 0; i < items.length; i++){
        var it = items[i];
        if (it.kind === 'R'){ circ(api.ctx, it.x, it.y, 20, GOLD); api.text('Rs', it.x, it.y + 6, 14, INK); }
        else { circ(api.ctx, it.x, it.y, 18, '#64748b'); circ(api.ctx, it.x - 6, it.y - 5, 5, '#475569'); }
      }
      api.ctx.fillStyle = '#92400e';
      api.ctx.beginPath(); api.ctx.moveTo(bx - 55, 420); api.ctx.lineTo(bx + 55, 420); api.ctx.lineTo(bx + 42, 455); api.ctx.lineTo(bx - 42, 455); api.ctx.closePath(); api.ctx.fill();
      rect(api.ctx, 0, 460, 480, 20, TEAL);
      if (state === 'start'){
        api.text('Catch rupees in the basket.', 240, 200, 18, MUT);
        api.text('Stones cost a life. 45 seconds!', 240, 234, 18, MUT);
        api.text('Tap or use arrow keys to move', 240, 420, 18, TEAL);
        api.text('Tap or press Space to start', 240, 300, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'You caught Rs ' + sc + ' in rupees.');
    }
    api.key(function(e){
      if (ended || !e || !e.key) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (e.key === 'ArrowLeft') tx = Math.max(50, tx - 50);
      else if (e.key === 'ArrowRight') tx = Math.min(430, tx + 50);
    });
    api.click(function(x, y){
      if (ended || typeof x !== 'number') return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      tx = Math.max(50, Math.min(430, x));
    });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      timeLeft -= dt;
      if (timeLeft <= 0){ end('Time up!', 'You caught Rs ' + sc + ' in rupees.'); return; }
      bx += (tx - bx) * 0.25;
      spawnT -= dt;
      if (spawnT <= 0){
        spawnT = Math.max(380, 700 - sc * 2);
        items.push({ x: 30 + Math.random() * 420, y: -20, kind: Math.random() < 0.7 ? 'R' : 'S', v: 0.13 + Math.random() * 0.06 + sc * 0.0008 });
      }
      for (var i = items.length - 1; i >= 0; i--){
        var it = items[i];
        it.y += it.v * dt;
        if (it.y > 410 && it.y < 460 && Math.abs(it.x - bx) < 58){
          if (it.kind === 'R'){ sc += 10; api.score(sc); api.beep(660, 0.06); }
          else loseLife();
          items.splice(i, 1);
        } else if (it.y > 480) items.splice(i, 1);
      }
      draw();
    });
  }
},
{
  id: 'ref-pigeon-dodge', name: 'Pigeon Dodge', tag: 'Reflex',
  desc: 'Dodge the pigeons crossing the road — one hit ends the run.',
  play: function(api){
    var lane = 1, lanes = [170, 250, 330], birds = [], spawnT = 0, elapsed = 0, dodged = 0, state = 'start', ended = false;
    function draw(){
      api.clear('#e2e8f0');
      rect(api.ctx, 0, 120, 480, 280, '#475569');
      api.ctx.strokeStyle = '#f8fafc'; api.ctx.lineWidth = 4; api.ctx.setLineDash([24, 24]);
      api.ctx.beginPath(); api.ctx.moveTo(0, 210); api.ctx.lineTo(480, 210); api.ctx.stroke();
      api.ctx.beginPath(); api.ctx.moveTo(0, 290); api.ctx.lineTo(480, 290); api.ctx.stroke();
      api.ctx.setLineDash([]);
      api.text('PIGEON DODGE', 240, 50, 24, INK);
      api.text('Dodged: ' + dodged + '   Time: ' + Math.floor(elapsed / 1000) + 's / 40s', 240, 84, 18, INK);
      for (var i = 0; i < birds.length; i++){
        var b = birds[i];
        circ(api.ctx, b.x, b.y, 16, '#94a3b8');
        circ(api.ctx, b.x + 14, b.y - 6, 8, '#94a3b8');
        api.ctx.fillStyle = '#f59e0b';
        api.ctx.beginPath(); api.ctx.moveTo(b.x + 20, b.y - 6); api.ctx.lineTo(b.x + 28, b.y - 3); api.ctx.lineTo(b.x + 20, b.y - 1); api.ctx.closePath(); api.ctx.fill();
        api.ctx.fillStyle = '#94a3b8';
        api.ctx.beginPath(); api.ctx.moveTo(b.x - 4, b.y - 12); api.ctx.lineTo(b.x - 18, b.y - 26); api.ctx.lineTo(b.x - 2, b.y - 4); api.ctx.closePath(); api.ctx.fill();
      }
      circ(api.ctx, 80, lanes[lane], 20, TEAL);
      api.text('YOU', 80, lanes[lane] + 5, 12, '#ffffff');
      if (state === 'start'){
        api.text('Pigeons are crossing the road!', 240, 440, 18, MUT);
        api.text('Up / Down arrows or tap a lane to dodge.', 240, 466, 16, MUT);
        api.text('Tap or press Space to start', 240, 140, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function setLane(l){ if (ended) return; if (state === 'start'){ state = 'play'; draw(); return; } lane = Math.max(0, Math.min(2, l)); }
    api.key(function(e){
      if (ended || !e || !e.key) return;
      if (e.key === 'ArrowUp' || e.key === 'w') setLane(lane - 1);
      else if (e.key === 'ArrowDown' || e.key === 's') setLane(lane + 1);
      else if (state === 'start'){ state = 'play'; draw(); }
    });
    api.click(function(x, y){
      if (ended || typeof y !== 'number') return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      setLane(y < 210 ? 0 : (y < 290 ? 1 : 2));
    });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      elapsed += dt;
      api.score(dodged * 10 + Math.floor(elapsed / 1000));
      if (elapsed >= 40000){ end('You made it across!', 'Dodged ' + dodged + ' pigeons in 40 seconds.'); return; }
      spawnT -= dt;
      if (spawnT <= 0){
        spawnT = 650 + Math.random() * 600;
        birds.push({ x: 500, y: lanes[rnd(3)], v: 0.28 + Math.random() * 0.18 + elapsed * 0.000004 });
      }
      for (var i = birds.length - 1; i >= 0; i--){
        var b = birds[i];
        b.x -= b.v * dt;
        if (Math.abs(b.x - 80) < 34 && Math.abs(b.y - lanes[lane]) < 32){
          end('Pigeon strike!', 'You survived ' + Math.floor(elapsed / 1000) + 's and dodged ' + dodged + ' pigeons.');
          return;
        }
        if (b.x < -30){ birds.splice(i, 1); dodged++; }
      }
      draw();
    });
  }
},
{
  id: 'ref-traffic-light', name: 'Red Light, Green Light', tag: 'Reflex',
  desc: "Move on green, freeze on red — get caught moving and you're out.",
  play: function(api){
    var x = 40, light = 'green', lightT = 2500, state = 'start', ended = false;
    function draw(){
      api.clear(BG);
      api.text('RED LIGHT, GREEN LIGHT', 240, 50, 22, INK);
      circ(api.ctx, 240, 120, 44, light === 'green' ? '#22c55e' : RED);
      api.text(light === 'green' ? 'GREEN — MOVE!' : 'RED — FREEZE!', 240, 120, 16, '#ffffff');
      api.text('Progress: ' + Math.round((x - 40) / 400 * 100) + '%', 240, 190, 18, INK);
      rect(api.ctx, 20, 300, 440, 10, '#94a3b8');
      rect(api.ctx, 20, 300, Math.max(0, x - 20), 10, TEAL);
      circ(api.ctx, x, 280, 20, TEAL);
      api.text('YOU', x, 285, 12, '#ffffff');
      rect(api.ctx, 440, 250, 8, 60, GOLD);
      api.text('FINISH', 440, 335, 14, INK);
      if (state === 'start'){
        api.text('Tap or press a key to step forward —', 240, 380, 18, MUT);
        api.text('only while the light is GREEN.', 240, 410, 18, MUT);
        api.text('Tap or press Space to start', 240, 440, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function step(){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (light === 'green'){
        x += 22;
        api.score(Math.floor((x - 40) / 22) * 10);
        api.beep(520, 0.05);
        if (x >= 440) end('You crossed!', 'Made it to the finish on the greens.');
      } else {
        api.beep(180, 0.25, 'sawtooth');
        end('Caught moving on red!', 'You reached ' + Math.round((x - 40) / 400 * 100) + '% of the crossing.');
      }
      draw();
    }
    api.key(function(e){ if (e && e.key) step(); });
    api.click(function(){ step(); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      lightT -= dt;
      if (lightT <= 0){
        light = light === 'green' ? 'red' : 'green';
        lightT = light === 'green' ? 1500 + Math.random() * 1500 : 1200 + Math.random() * 1300;
      }
      draw();
    });
  }
},
{
  id: 'ref-count-tap', name: 'Count the Rickshaws', tag: 'Reflex',
  desc: 'Tap the screen exactly the number of times shown — no more, no less.',
  play: function(api){
    var target = 0, count = 0, lives = 3, round = 0, sc = 0, state = 'start', ended = false;
    function newRound(){
      round++;
      if (round > 10){ end('Counting complete!', 'Final score: ' + sc + ' / 100'); return; }
      target = 1 + rnd(6);
      count = 0;
    }
    function draw(){
      api.clear(BG);
      api.text('COUNT THE RICKSHAWS', 240, 50, 22, INK);
      hud(api, sc, lives);
      if (state === 'start'){
        api.text('A number appears. Tap that many times,', 240, 150, 18, MUT);
        api.text('then tap DONE. Wrong count = lose a life.', 240, 184, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      api.text('Tap exactly', 240, 120, 20, MUT);
      api.text(String(target), 240, 190, 64, TEAL);
      api.text('times', 240, 240, 20, MUT);
      api.text('Your taps: ' + count, 240, 290, 24, INK);
      for (var i = 0; i < count; i++) circ(api.ctx, 150 + i * 20, 330, 7, GOLD);
      rect(api.ctx, 140, 400, 200, 55, TEAL);
      api.text('DONE', 240, 436, 26, '#ffffff');
      api.text('Round ' + round + ' / 10', 240, 380, 16, MUT);
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'Final score: ' + sc);
      else newRound();
    }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; newRound(); draw(); return; }
      if (typeof x === 'number' && typeof y === 'number' && x >= 140 && x <= 340 && y >= 400 && y <= 455){
        if (count === target){ sc += 10; api.score(sc); api.beep(760, 0.1); newRound(); }
        else loseLife();
        draw();
        return;
      }
      if (count < 9){ count++; api.beep(520, 0.04); }
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(240, 240); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){ if (ended) return; draw(); });
  }
}
);

window.ZGAMES.push(
{
  id: 'ref-aim-trainer', name: 'Aim Trainer', tag: 'Reflex',
  desc: 'Tap the targets the moment they appear — speed and accuracy both count.',
  play: function(api){
    var tgt = null, left = 20, sc = 0, tT = 0, state = 'start', ended = false;
    function spawn(){
      if (left <= 0){ end('Training done!', 'Final score: ' + sc + ' across 20 targets.'); return; }
      tgt = { x: 60 + Math.random() * 360, y: 100 + Math.random() * 320, r: 26 };
      tT = 1200;
    }
    function draw(){
      api.clear(BG);
      api.text('AIM TRAINER', 240, 50, 24, INK);
      api.text('Score: ' + sc + '   Targets left: ' + left, 240, 84, 18, INK);
      if (state === 'start'){
        api.text('Targets pop up for just over a second.', 240, 200, 18, MUT);
        api.text('Tap them fast — quicker taps score more.', 240, 234, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      if (tgt){
        circ(api.ctx, tgt.x, tgt.y, tgt.r, RED);
        circ(api.ctx, tgt.x, tgt.y, tgt.r * 0.62, '#ffffff');
        circ(api.ctx, tgt.x, tgt.y, tgt.r * 0.3, RED);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; spawn(); draw(); return; }
      if (tgt && typeof x === 'number' && typeof y === 'number'){
        var dx = x - tgt.x, dy = y - tgt.y;
        if (dx * dx + dy * dy <= (tgt.r + 8) * (tgt.r + 8)){
          sc += 100 + Math.round(tT / 10);
          api.score(sc);
          api.beep(760, 0.06);
          left--;
          spawn();
        }
      }
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(240, 240); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      if (tgt){ tT -= dt; if (tT <= 0){ left--; spawn(); } }
      draw();
    });
  }
},
{
  id: 'ref-quick-math', name: 'Quick Sums', tag: 'Reflex',
  desc: 'Answer the sums before the timer runs out — three strikes and it\'s over.',
  play: function(api){
    var q = null, opts = [], ans = 0, strikes = 0, qn = 0, sc = 0, qT = 0, state = 'start', ended = false;
    function newQ(){
      qn++;
      if (qn > 10){ end('Quiz complete!', 'Final score: ' + sc + ' / 100'); return; }
      var a = 2 + rnd(9), b = 2 + rnd(9), op = Math.random() < 0.5 ? '+' : '-';
      if (op === '-' && b > a){ var t = a; a = b; b = t; }
      ans = op === '+' ? a + b : a - b;
      q = a + ' ' + op + ' ' + b + ' = ?';
      opts = [ans];
      while (opts.length < 4){
        var d = ans + rnd(11) - 5;
        if (d !== ans && d >= 0 && opts.indexOf(d) < 0) opts.push(d);
      }
      for (var i = opts.length - 1; i > 0; i--){ var j = rnd(i + 1); var tmp = opts[i]; opts[i] = opts[j]; opts[j] = tmp; }
      qT = 6000;
    }
    function draw(){
      api.clear(BG);
      api.text('QUICK SUMS', 240, 50, 24, INK);
      api.text('Score: ' + sc + '   Strikes: ' + strikes + ' / 3', 240, 84, 18, INK);
      if (state === 'start'){
        api.text('Solve each sum before the timer runs out.', 240, 180, 18, MUT);
        api.text('Tap an answer, or press keys 1-4.', 240, 214, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      api.text(q, 240, 150, 40, INK);
      api.text('Time: ' + Math.ceil(qT / 1000) + 's   Question ' + qn + ' / 10', 240, 200, 18, MUT);
      var xs = [140, 340], ys = [270, 370];
      for (var i = 0; i < 4; i++){
        rect(api.ctx, xs[i % 2] - 80, ys[Math.floor(i / 2)] - 35, 160, 70, '#ffffff');
        api.ctx.strokeStyle = TEAL; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(xs[i % 2] - 80, ys[Math.floor(i / 2)] - 35, 160, 70);
        api.text((i + 1) + '. ' + opts[i], xs[i % 2], ys[Math.floor(i / 2)] + 8, 24, INK);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function strike(){
      strikes++;
      api.beep(180, 0.2, 'sawtooth');
      if (strikes >= 3) end('Three strikes!', 'Final score: ' + sc);
      else newQ();
    }
    function pick(i){
      if (ended) return;
      if (state === 'start'){ state = 'play'; newQ(); draw(); return; }
      if (i < 0 || i > 3) return;
      if (opts[i] === ans){ sc += 10; api.score(sc); api.beep(760, 0.08); newQ(); }
      else strike();
      draw();
    }
    api.key(function(e){
      if (ended || !e || !e.key) return;
      if (e.key >= '1' && e.key <= '4') pick(Number(e.key) - 1);
      else if (state === 'start'){ state = 'play'; newQ(); draw(); }
    });
    api.click(function(x, y){
      if (ended || typeof x !== 'number' || typeof y !== 'number') return;
      if (state === 'start'){ state = 'play'; newQ(); draw(); return; }
      var col = x < 240 ? 0 : 1, row = y < 320 ? 0 : 1;
      if (y >= 235 && y <= 405) pick(row * 2 + col);
    });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      qT -= dt;
      if (qT <= 0) strike();
      draw();
    });
  }
},
{
  id: 'ref-timing-bar', name: 'Perfect Timing', tag: 'Reflex',
  desc: 'Stop the moving bar inside the gold zone — five perfect stops wins.',
  play: function(api){
    var pos = 40, dir = 1, speed = 0.35, perfect = 0, miss = 0, sc = 0, state = 'start', ended = false;
    function draw(){
      api.clear(BG);
      api.text('PERFECT TIMING', 240, 60, 24, INK);
      api.text('Score: ' + sc + '   Perfect: ' + perfect + ' / 5   Misses: ' + miss + ' / 3', 240, 94, 18, INK);
      rect(api.ctx, 40, 220, 400, 40, '#ffffff');
      api.ctx.strokeStyle = INK; api.ctx.lineWidth = 2; api.ctx.strokeRect(40, 220, 400, 40);
      rect(api.ctx, 205, 220, 70, 40, GOLD);
      api.text('GOLD', 240, 208, 16, GOLD);
      rect(api.ctx, pos - 4, 210, 8, 60, RED);
      if (state === 'start'){
        api.text('The red bar slides back and forth.', 240, 320, 18, MUT);
        api.text('Tap or press Space to stop it in the gold zone.', 240, 354, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
      } else {
        api.text('Tap / Space to STOP the bar', 240, 330, 18, MUT);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function stopBar(){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (Math.abs(pos - 240) <= 35){
        perfect++; sc += 100; api.score(sc); api.beep(880, 0.1);
        if (perfect >= 5){ end('Perfect timing!', 'Five perfect stops — score: ' + sc); return; }
        speed += 0.06;
      } else {
        miss++; api.beep(180, 0.2, 'sawtooth');
        if (miss >= 3){ end('Out of chances!', 'Perfect stops: ' + perfect + ' — score: ' + sc); return; }
      }
      draw();
    }
    api.key(function(e){ if (e && e.key) stopBar(); });
    api.click(function(){ stopBar(); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      pos += dir * speed * dt;
      if (pos > 440){ pos = 440; dir = -1; }
      if (pos < 40){ pos = 40; dir = 1; }
      draw();
    });
  }
},
{
  id: 'ref-jump-duck', name: 'Jump or Duck', tag: 'Reflex',
  desc: 'Jump the low bars and duck the high ones — mistime it and you fall.',
  play: function(api){
    var py = 360, vy = 0, duckT = 0, obs = [], spawnT = 0, elapsed = 0, lives = 3, sc = 0, state = 'start', ended = false, lastSc = -1;
    function draw(){
      api.clear('#fef3c7');
      api.text('JUMP OR DUCK', 240, 50, 24, INK);
      api.text('Score: ' + sc + '   Lives: ' + lives + '   ' + Math.floor(elapsed / 1000) + 's / 45s', 240, 84, 18, INK);
      rect(api.ctx, 0, 360, 480, 120, '#a16207');
      rect(api.ctx, 0, 360, 480, 8, '#78350f');
      for (var i = 0; i < obs.length; i++){
        var o = obs[i];
        if (o.kind === 'low') rect(api.ctx, o.x, 320, 34, 40, RED);
        else rect(api.ctx, o.x, 296, 34, 30, '#7c3aed');
        api.text(o.kind === 'low' ? 'JUMP' : 'DUCK', o.x + 17, o.kind === 'low' ? 310 : 286, 11, INK);
      }
      var bodyH = duckT > 0 ? 18 : 34;
      rect(api.ctx, 66, py - bodyH, 28, bodyH, TEAL);
      circ(api.ctx, 80, py - bodyH - 12, 13, TEAL);
      if (state === 'start'){
        api.text('Low red bar = JUMP (Up / Space / tap top).', 240, 420, 18, MUT);
        api.text('High purple bar = DUCK (Down / tap bottom).', 240, 450, 18, MUT);
        api.text('Tap or press Space to start', 240, 140, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function jump(){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (py >= 360 && vy === 0){ vy = -11; api.beep(440, 0.06); }
    }
    function duck(){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      duckT = 500;
    }
    api.key(function(e){
      if (ended || !e || !e.key) return;
      if (e.key === 'ArrowUp' || e.key === ' ' || e.key === 'w') jump();
      else if (e.key === 'ArrowDown' || e.key === 's') duck();
      else if (state === 'start'){ state = 'play'; draw(); }
    });
    api.click(function(x, y){
      if (ended || typeof y !== 'number') return;
      if (y < 240) jump(); else duck();
    });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      elapsed += dt;
      sc = Math.floor(elapsed / 100);
      if (sc !== lastSc){ lastSc = sc; api.score(sc); }
      if (elapsed >= 45000){ end('You survived the run!', 'Score: ' + sc + ' — 45 seconds of jumps and ducks.'); return; }
      if (vy !== 0 || py < 360){
        vy += 0.55; py += vy;
        if (py >= 360){ py = 360; vy = 0; }
      }
      if (duckT > 0) duckT -= dt;
      spawnT -= dt;
      if (spawnT <= 0){
        spawnT = 850 + Math.random() * 700;
        obs.push({ x: 500, kind: Math.random() < 0.5 ? 'low' : 'high' });
      }
      var spd = 0.26 + elapsed * 0.000004;
      for (var i = obs.length - 1; i >= 0; i--){
        var o = obs[i];
        o.x -= spd * dt;
        if (Math.abs(o.x + 17 - 80) < 42){
          var hit = o.kind === 'low' ? py > 315 : duckT <= 0;
          if (hit){
            lives--;
            api.beep(180, 0.25, 'sawtooth');
            obs.splice(i, 1);
            if (lives <= 0){ end('You fell!', 'Score: ' + sc + ' — survived ' + Math.floor(elapsed / 1000) + ' seconds.'); return; }
            continue;
          }
        }
        if (o.x < -50) obs.splice(i, 1);
      }
      draw();
    });
  }
}
);

window.ZGAMES.push(
{
  id: 'ref-odd-one-out', name: 'Odd One Out', tag: 'Reflex',
  desc: "Spot the shape that doesn't match and tap it before time runs out.",
  play: function(api){
    var grid = [], odd = 0, kind = 0, lives = 3, round = 0, sc = 0, rT = 0, state = 'start', ended = false;
    function newRound(){
      round++;
      if (round > 10){ end('Sharp eyes!', 'Final score: ' + sc + ' / 100'); return; }
      kind = rnd(3);
      odd = rnd(9);
      grid = [];
      for (var i = 0; i < 9; i++) grid.push(i === odd ? 'odd' : 'same');
      rT = 5000;
    }
    function draw(){
      api.clear(BG);
      api.text('ODD ONE OUT', 240, 50, 24, INK);
      hud(api, sc, lives);
      if (state === 'start'){
        api.text('Nine shapes appear. One is different.', 240, 150, 18, MUT);
        api.text('Tap it before the 5-second timer ends.', 240, 184, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      api.text('Round ' + round + ' / 10   Time: ' + Math.ceil(rT / 1000) + 's', 240, 100, 18, INK);
      for (var i = 0; i < 9; i++){
        var cx = 140 + (i % 3) * 100, cy = 190 + Math.floor(i / 3) * 100;
        var isOdd = grid[i] === 'odd';
        if (kind === 0){
          if (isOdd) rect(api.ctx, cx - 28, cy - 28, 56, 56, TEAL);
          else circ(api.ctx, cx, cy, 30, TEAL);
        } else if (kind === 1){
          circ(api.ctx, cx, cy, 30, isOdd ? GOLD : RED);
        } else {
          circ(api.ctx, cx, cy, isOdd ? 14 : 30, TEAL);
        }
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'Final score: ' + sc);
      else newRound();
    }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; newRound(); draw(); return; }
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = Math.floor((x - 90) / 100), row = Math.floor((y - 140) / 100);
      if (col < 0 || col > 2 || row < 0 || row > 2) return;
      var idx = row * 3 + col;
      if (idx === odd){ sc += 10; api.score(sc); api.beep(760, 0.08); newRound(); }
      else loseLife();
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(240, 240); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      rT -= dt;
      if (rT <= 0) loseLife();
      draw();
    });
  }
},
{
  id: 'ref-hot-potato', name: 'Hot Potato', tag: 'Reflex',
  desc: 'Keep passing the potato — hold it when the timer blows and you lose.',
  play: function(api){
    var holding = true, fuse = 0, awayT = 0, lives = 3, sc = 0, passes = 0, state = 'start', ended = false;
    function newFuse(){ fuse = 2000 + Math.random() * 2500; holding = true; }
    function draw(){
      api.clear(BG);
      api.text('HOT POTATO', 240, 60, 24, INK);
      api.text('Score: ' + sc + '   Passes: ' + passes + '   Lives: ' + lives, 240, 94, 18, INK);
      if (state === 'start'){
        api.text('You are holding a hot potato.', 240, 180, 18, MUT);
        api.text('Tap or press Space to PASS it before the fuse blows!', 240, 214, 18, MUT);
        api.text('It comes back after a moment — pass it again.', 240, 248, 18, MUT);
        api.text('Tap or press Space to start', 240, 420, 18, TEAL);
        return;
      }
      if (holding){
        circ(api.ctx, 240, 240, 70, '#92400e');
        circ(api.ctx, 220, 220, 10, '#78350f');
        circ(api.ctx, 260, 255, 8, '#78350f');
        circ(api.ctx, 250, 215, 6, '#78350f');
        api.text('HOLDING IT!', 240, 240, 20, '#ffffff');
        rect(api.ctx, 90, 340, 300, 22, '#e2e8f0');
        rect(api.ctx, 90, 340, 300 * Math.max(0, fuse / 4500), 22, fuse < 1200 ? RED : GOLD);
        api.text('FUSE', 240, 380, 16, MUT);
      } else {
        api.text('Potato passed! It will come back...', 240, 240, 22, TEAL);
        api.text('Get ready to pass it again!', 240, 280, 18, MUT);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function pass(){
      if (ended) return;
      if (state === 'start'){ state = 'play'; newFuse(); draw(); return; }
      if (holding){
        holding = false;
        awayT = 800 + Math.random() * 1000;
        passes++;
        sc += 5;
        api.score(sc);
        api.beep(660, 0.06);
        draw();
      }
    }
    api.key(function(e){ if (e && e.key) pass(); });
    api.click(function(){ pass(); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      if (holding){
        fuse -= dt;
        if (fuse <= 0){
          lives--;
          api.beep(140, 0.4, 'sawtooth');
          if (lives <= 0){ end('Boom! The potato blew up.', 'You passed it ' + passes + ' times. Score: ' + sc); return; }
          newFuse();
        }
      } else {
        awayT -= dt;
        if (awayT <= 0) newFuse();
      }
      draw();
    });
  }
},
{
  id: 'ref-speed-sort', name: 'Left or Right', tag: 'Reflex',
  desc: 'Sort the falling items left or right as fast as they come.',
  play: function(api){
    var item = null, lives = 3, sc = 0, speed = 0.16, state = 'start', ended = false;
    function spawn(){
      var chai = Math.random() < 0.5;
      item = { x: 240, y: 70, side: chai ? 'L' : 'R', label: chai ? 'CHAI' : 'LASSI' };
    }
    function draw(){
      api.clear(BG);
      api.text('LEFT OR RIGHT', 240, 50, 24, INK);
      api.text('Score: ' + sc + '   Lives: ' + lives, 240, 84, 18, INK);
      rect(api.ctx, 20, 300, 150, 140, '#dbeafe');
      rect(api.ctx, 310, 300, 150, 140, '#fef3c7');
      api.text('CHAI', 95, 350, 22, '#1d4ed8');
      api.text('LEFT', 95, 385, 16, MUT);
      api.text('LASSI', 385, 350, 22, '#92400e');
      api.text('RIGHT', 385, 385, 16, MUT);
      if (state === 'start'){
        api.text('Chai goes LEFT, Lassi goes RIGHT.', 240, 180, 18, MUT);
        api.text('Sort each item while it falls through the zone.', 240, 214, 18, MUT);
        api.text('Arrow keys, or tap the left / right side.', 240, 248, 18, MUT);
        api.text('Tap or press Space to start', 240, 460, 18, TEAL);
        return;
      }
      if (item){
        circ(api.ctx, item.x, item.y, 34, item.side === 'L' ? '#2563eb' : '#d97706');
        api.text(item.label, item.x, item.y + 6, 15, '#ffffff');
        api.ctx.strokeStyle = TEAL; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(190, 300, 100, 140);
        api.text('SORT ZONE', 240, 290, 13, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.2, 'sawtooth');
      if (lives <= 0) end('Out of lives!', 'You sorted ' + sc / 10 + ' items. Score: ' + sc);
      else spawn();
    }
    function sort(side){
      if (ended) return;
      if (state === 'start'){ state = 'play'; spawn(); draw(); return; }
      if (!item) return;
      if (item.y < 300 || item.y > 440) return;
      if (side === item.side){ sc += 10; api.score(sc); api.beep(760, 0.06); speed += 0.008; spawn(); }
      else loseLife();
      draw();
    }
    api.key(function(e){
      if (ended || !e || !e.key) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') sort('L');
      else if (e.key === 'ArrowRight' || e.key === 'd') sort('R');
      else if (state === 'start'){ state = 'play'; spawn(); draw(); }
    });
    api.click(function(x, y){
      if (ended || typeof x !== 'number') return;
      sort(x < 240 ? 'L' : 'R');
    });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      if (item){
        item.y += speed * dt;
        if (item.y > 450) loseLife();
      }
      draw();
    });
  }
},
{
  id: 'ref-mango-chilli', name: 'Mango, Not Chilli', tag: 'Reflex',
  desc: 'Tap the mangoes as they pop up — never tap a chilli.',
  play: function(api){
    var cells = [], spawnT = 0, timeLeft = 30000, lives = 3, sc = 0, state = 'start', ended = false;
    var i;
    for (i = 0; i < 9; i++) cells.push({ kind: null, t: 0 });
    function draw(){
      api.clear(BG);
      api.text('MANGO, NOT CHILLI', 240, 50, 24, INK);
      api.text('Score: ' + sc + '   Lives: ' + lives + '   Time: ' + Math.ceil(timeLeft / 1000) + 's', 240, 84, 18, INK);
      for (var c = 0; c < 9; c++){
        var cx = 140 + (c % 3) * 100, cy = 160 + Math.floor(c / 3) * 100;
        circ(api.ctx, cx, cy, 42, '#e2e8f0');
        if (cells[c].kind === 'mango'){
          circ(api.ctx, cx, cy, 30, '#f59e0b');
          rect(api.ctx, cx - 3, cy - 42, 6, 14, TEAL);
          api.ctx.fillStyle = TEAL;
          api.ctx.beginPath(); api.ctx.ellipse(cx + 14, cy - 38, 12, 6, -0.5, 0, Math.PI * 2); api.ctx.fill();
        } else if (cells[c].kind === 'chilli'){
          api.ctx.fillStyle = RED;
          api.ctx.beginPath(); api.ctx.moveTo(cx - 24, cy - 10);
          api.ctx.quadraticCurveTo(cx - 28, cy + 26, cx + 6, cy + 26);
          api.ctx.quadraticCurveTo(cx + 26, cy + 24, cx + 26, cy - 6);
          api.ctx.quadraticCurveTo(cx + 10, cy + 8, cx - 24, cy - 10);
          api.ctx.fill();
          rect(api.ctx, cx + 20, cy - 18, 6, 14, TEAL);
        }
      }
      if (state === 'start'){
        api.text('Mangoes are worth 10 points. Chillies cost a life.', 240, 440, 18, MUT);
        api.text('Tap or press Space to start', 240, 466, 18, TEAL);
      }
    }
    function end(t, s){ if (ended) return; ended = true; api.stop(); api.over(t, s); }
    function loseLife(){
      lives--;
      api.beep(180, 0.25, 'sawtooth');
      if (lives <= 0) end('Ouch! Too many chillies.', 'Final score: ' + sc);
    }
    function tap(x, y){
      if (ended) return;
      if (state === 'start'){ state = 'play'; draw(); return; }
      if (typeof x !== 'number' || typeof y !== 'number') return;
      var col = Math.floor((x - 90) / 100), row = Math.floor((y - 110) / 100);
      if (col < 0 || col > 2 || row < 0 || row > 2) return;
      var idx = row * 3 + col;
      var cell = cells[idx];
      if (!cell.kind) return;
      if (cell.kind === 'mango'){ sc += 10; api.score(sc); api.beep(760, 0.06); cell.kind = null; }
      else { cell.kind = null; loseLife(); }
      draw();
    }
    api.key(function(e){ if (e && e.key) tap(140, 160); });
    api.click(function(x, y){ tap(x, y); });
    draw();
    api.loop(function(dt){
      if (ended || state !== 'play') return;
      timeLeft -= dt;
      if (timeLeft <= 0){ end('Time up!', 'Final score: ' + sc); return; }
      spawnT -= dt;
      if (spawnT <= 0){
        spawnT = 650;
        var free = [];
        for (var i = 0; i < 9; i++) if (!cells[i].kind) free.push(i);
        if (free.length){
          var slot = free[rnd(free.length)];
          cells[slot] = { kind: Math.random() < 0.7 ? 'mango' : 'chilli', t: 1000 };
        }
      }
      for (var j = 0; j < 9; j++){
        if (cells[j].kind){ cells[j].t -= dt; if (cells[j].t <= 0) cells[j].kind = null; }
      }
      draw();
    });
  }
}
);
})();
