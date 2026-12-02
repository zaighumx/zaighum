window.ZGAMES = window.ZGAMES || [];
window.ZGAMES.push(
{
  id: 'flappy-zaighum', name: 'Flappy Zaighum', tag: 'Arcade',
  desc: 'Tap or press Space to fly Zaighum through gaps between Karachi landmarks.',
  play: function(api){
    var y = 220, vy = 0, started = false, dead = false, score = 0;
    var pipes = [], names = ['HBL Plaza', 'UBL Tower', 'State Bank', 'Icon Tower'];
    var ni = 0, spawnT = 0;
    function flap(){ if (dead) return; if (!started) started = true; vy = -7.5; api.beep(500, 0.06); }
    api.key(function(e){ if (e.key === ' ' || e.key === 'ArrowUp') flap(); });
    api.click(function(){ flap(); });
    function draw(){
      api.clear('#fdeeda');
      api.ctx.fillStyle = '#b9975b';
      api.ctx.beginPath(); api.ctx.arc(400, 70, 34, 0, Math.PI * 2); api.ctx.fill();
      for (var i = 0; i < pipes.length; i++){
        var p = pipes[i], w = 66;
        api.ctx.fillStyle = '#0f2236';
        api.ctx.fillRect(p.x, 0, w, p.gapY);
        api.ctx.fillRect(p.x, p.gapY + p.gap, w, 440 - p.gapY - p.gap);
        api.ctx.fillStyle = '#b9975b';
        api.ctx.fillRect(p.x, 0, w, 6);
        api.ctx.fillRect(p.x, p.gapY + p.gap - 6, w, 6);
        api.ctx.fillStyle = '#eef1ee';
        api.ctx.font = '11px sans-serif';
        api.ctx.textAlign = 'center';
        api.ctx.fillText(p.name, p.x + w / 2, p.gapY - 10);
        api.ctx.fillText(p.name, p.x + w / 2, p.gapY + p.gap + 20);
      }
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(0, 440, 480, 40);
      api.ctx.fillStyle = '#b9975b';
      api.ctx.beginPath(); api.ctx.arc(100, y, 16, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#0f2236';
      api.ctx.beginPath(); api.ctx.arc(106, y - 4, 3, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.moveTo(114, y); api.ctx.lineTo(124, y + 3); api.ctx.lineTo(114, y + 6); api.ctx.fill();
      if (!started) api.text('Tap or press Space — Zaighum flies!', 240, 200, 20, '#0f2236');
      api.text('Score: ' + score, 240, 30, 20, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      if (!started){ draw(); return; }
      vy += 0.4; y += vy;
      var speed = 2.1 + score * 0.07;
      spawnT += dt;
      if (spawnT > 1400){ spawnT = 0; pipes.push({x: 480, gapY: 70 + Math.random() * 200, gap: 135, name: names[ni % 4]}); ni++; }
      for (var i = pipes.length - 1; i >= 0; i--){
        var p = pipes[i]; p.x -= speed;
        if (!p.passed && p.x + 66 < 84){ p.passed = true; score++; api.score(score); api.beep(760, 0.08); }
        if (p.x < -80) pipes.splice(i, 1);
      }
      if (y < 8 || y > 424){ end(); return; }
      for (var j = 0; j < pipes.length; j++){
        var q = pipes[j];
        if (100 + 15 > q.x && 100 - 15 < q.x + 66 && (y - 15 < q.gapY || y + 15 > q.gapY + q.gap)){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum crashed!', 'Zaighum flew past ' + score + ' Karachi landmarks.');
    }
  }
},
{
  id: 'snake-classic', name: 'Zaighum\'s Job Hunt Snake', tag: 'Arcade',
  desc: 'Zaighum the snake collects job offer letters across Karachi — every letter grows his CV. Walls and his own tail end the run.',
  play: function(api){
    var N = 20, C = 24, dead = false, score = 0, acc = 0, step = 140;
    var snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}], dir = {x: 1, y: 0}, q = [];
    var food = {x: 15, y: 10};
    function place(){ do { food = {x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N)}; } while (snake.some(function(p){ return p.x === food.x && p.y === food.y; })); }
    function setDir(x, y){ var l = q.length ? q[q.length - 1] : dir; if (l.x === -x && l.y === -y) return; if (l.x === x && l.y === y) return; if (q.length < 3) q.push({x: x, y: y}); }
    api.key(function(e){ var k = e.key; if (k === 'ArrowUp' || k === 'w' || k === 'W') setDir(0, -1); else if (k === 'ArrowDown' || k === 's' || k === 'S') setDir(0, 1); else if (k === 'ArrowLeft' || k === 'a' || k === 'A') setDir(-1, 0); else if (k === 'ArrowRight' || k === 'd' || k === 'D') setDir(1, 0); });
    api.touch(function(dx, dy){ if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1); });
    function draw(){
      api.clear();
      api.ctx.fillStyle = 'rgba(238,241,238,0.9)'; api.ctx.fillRect(0, 0, 480, 24);
      api.text('Score: ' + score, 240, 17, 15, '#0f2236');
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.arc(food.x * C + 12, food.y * C + 12, 8, 0, Math.PI * 2); api.ctx.fill();
      for (var i = 0; i < snake.length; i++){ api.ctx.fillStyle = i === 0 ? '#0a4f45' : '#0e6b5e'; api.ctx.fillRect(snake[i].x * C + 1, snake[i].y * C + 1, C - 2, C - 2); }
    }
    function stepFn(){
      if (q.length) dir = q.shift();
      var h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(function(p){ return p.x === h.x && p.y === h.y; })){ end(); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y){ score++; api.score(score); api.beep(660, 0.08); place(); }
      else snake.pop();
      draw();
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      acc += dt;
      while (acc >= step && !dead){ acc -= step; stepFn(); }
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum got stuck!', 'Zaighum collected ' + score + ' offer letters.');
    }
  }
},
{
  id: 'snake-rush', name: 'Zaighum\'s Rush-Hour Snake', tag: 'Arcade',
  desc: 'A faster Zaighum races through Karachi rush hour collecting offer letters. Walls wrap around, but his own tail still ends the run.',
  play: function(api){
    var N = 20, C = 24, dead = false, score = 0, acc = 0, step = 95;
    var snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}], dir = {x: 1, y: 0}, q = [];
    var food = {x: 15, y: 10};
    function place(){ do { food = {x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N)}; } while (snake.some(function(p){ return p.x === food.x && p.y === food.y; })); }
    function setDir(x, y){ var l = q.length ? q[q.length - 1] : dir; if (l.x === -x && l.y === -y) return; if (l.x === x && l.y === y) return; if (q.length < 3) q.push({x: x, y: y}); }
    api.key(function(e){ var k = e.key; if (k === 'ArrowUp' || k === 'w' || k === 'W') setDir(0, -1); else if (k === 'ArrowDown' || k === 's' || k === 'S') setDir(0, 1); else if (k === 'ArrowLeft' || k === 'a' || k === 'A') setDir(-1, 0); else if (k === 'ArrowRight' || k === 'd' || k === 'D') setDir(1, 0); });
    api.touch(function(dx, dy){ if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1); });
    function draw(){
      api.clear();
      api.ctx.fillStyle = 'rgba(238,241,238,0.9)'; api.ctx.fillRect(0, 0, 480, 24);
      api.text('Letters: ' + score + '  (walls wrap!)', 240, 17, 15, '#0f2236');
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.arc(food.x * C + 12, food.y * C + 12, 8, 0, Math.PI * 2); api.ctx.fill();
      for (var i = 0; i < snake.length; i++){ api.ctx.fillStyle = i === 0 ? '#0a4f45' : '#0e6b5e'; api.ctx.fillRect(snake[i].x * C + 1, snake[i].y * C + 1, C - 2, C - 2); }
    }
    function stepFn(){
      if (q.length) dir = q.shift();
      var h = {x: (snake[0].x + dir.x + N) % N, y: (snake[0].y + dir.y + N) % N};
      if (snake.some(function(p){ return p.x === h.x && p.y === h.y; })){ end(); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y){ score++; api.score(score); api.beep(660, 0.08); place(); }
      else snake.pop();
      draw();
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      acc += dt;
      while (acc >= step && !dead){ acc -= step; stepFn(); }
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum got stuck!', 'Zaighum collected ' + score + ' offer letters in the rush.');
    }
  }
},
{
  id: 'snake-maze', name: 'Zaighum\'s Gulshan Maze', tag: 'Arcade',
  desc: 'Zaighum winds through Gulshan-e-Jauhar collecting 10 offer letters. Eat all 10 to land the interview!',
  play: function(api){
    var N = 20, C = 24, dead = false, score = 0, acc = 0, step = 150;
    var snake = [{x: 3, y: 3}, {x: 2, y: 3}, {x: 1, y: 3}], dir = {x: 1, y: 0}, q = [];
    var food = {x: 16, y: 16};
    var blocks = [];
    for (var by = 5; by <= 14; by++){ blocks.push({x: 5, y: by}); blocks.push({x: 14, y: by}); }
    for (var bx = 7; bx <= 12; bx++){ blocks.push({x: bx, y: 10}); }
    function isBlock(x, y){ return blocks.some(function(b){ return b.x === x && b.y === y; }); }
    function place(){ do { food = {x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N)}; } while (isBlock(food.x, food.y) || snake.some(function(p){ return p.x === food.x && p.y === food.y; })); }
    function setDir(x, y){ var l = q.length ? q[q.length - 1] : dir; if (l.x === -x && l.y === -y) return; if (l.x === x && l.y === y) return; if (q.length < 3) q.push({x: x, y: y}); }
    api.key(function(e){ var k = e.key; if (k === 'ArrowUp' || k === 'w' || k === 'W') setDir(0, -1); else if (k === 'ArrowDown' || k === 's' || k === 'S') setDir(0, 1); else if (k === 'ArrowLeft' || k === 'a' || k === 'A') setDir(-1, 0); else if (k === 'ArrowRight' || k === 'd' || k === 'D') setDir(1, 0); });
    api.touch(function(dx, dy){ if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0); else setDir(0, dy > 0 ? 1 : -1); });
    function draw(){
      api.clear();
      api.ctx.fillStyle = 'rgba(238,241,238,0.9)'; api.ctx.fillRect(0, 0, 480, 24);
      api.text('Letters: ' + score + ' / 10', 240, 17, 15, '#0f2236');
      api.ctx.fillStyle = '#0f2236';
      blocks.forEach(function(b){ api.ctx.fillRect(b.x * C, b.y * C, C, C); });
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.arc(food.x * C + 12, food.y * C + 12, 8, 0, Math.PI * 2); api.ctx.fill();
      for (var i = 0; i < snake.length; i++){ api.ctx.fillStyle = i === 0 ? '#0a4f45' : '#0e6b5e'; api.ctx.fillRect(snake[i].x * C + 1, snake[i].y * C + 1, C - 2, C - 2); }
    }
    function stepFn(){
      if (q.length) dir = q.shift();
      var h = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
      if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || isBlock(h.x, h.y) || snake.some(function(p){ return p.x === h.x && p.y === h.y; })){ end(false); return; }
      snake.unshift(h);
      if (h.x === food.x && h.y === food.y){
        score++; api.score(score); api.beep(660, 0.08);
        if (score >= 10){ draw(); end(true); return; }
        place();
      } else snake.pop();
      draw();
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      acc += dt;
      while (acc >= step && !dead){ acc -= step; stepFn(); }
    });
    function end(won){
      if (dead) return; dead = true; api.stop();
      if (won){ api.beep(880, 0.15); api.over('Interview landed!', 'Zaighum collected all 10 offer letters!'); }
      else { api.beep(180, 0.3, 'sawtooth'); api.over('Zaighum got stuck!', 'Zaighum collected ' + score + ' / 10 offer letters.'); }
    }
  }
},
{
  id: 'zaighum-runner', name: 'Zaighum Runner', tag: 'Arcade',
  desc: 'Zaighum sprints through Gulshan on his way to an interview. Jump the rickshaws and bins with Space or a tap.',
  play: function(api){
    var py = 400, vy = 0, jumping = false, score = 0, dead = false;
    var obs = [], spawnT = 0, dist = 0;
    function jump(){ if (dead || jumping) return; jumping = true; vy = -12.5; api.beep(480, 0.07); }
    api.key(function(e){ if (e.key === ' ' || e.key === 'ArrowUp') jump(); });
    api.click(function(){ jump(); });
    function draw(){
      api.clear('#fdeeda');
      api.ctx.fillStyle = '#b9975b';
      api.ctx.beginPath(); api.ctx.arc(420, 60, 28, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#334155';
      api.ctx.fillRect(0, 400, 480, 80);
      api.ctx.fillStyle = '#b9975b';
      for (var d = 0; d < 480; d += 48) api.ctx.fillRect((d - (dist % 48)), 436, 24, 4);
      obs.forEach(function(o){
        if (o.kind === 'rickshaw'){
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.fillRect(o.x, 400 - o.h, o.w, o.h);
          api.ctx.fillStyle = '#b9975b';
          api.ctx.fillRect(o.x + 4, 400 - o.h - 10, o.w - 8, 10);
          api.ctx.fillStyle = '#0f2236';
          api.ctx.beginPath(); api.ctx.arc(o.x + 12, 400, 7, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.beginPath(); api.ctx.arc(o.x + o.w - 12, 400, 7, 0, Math.PI * 2); api.ctx.fill();
        } else {
          api.ctx.fillStyle = '#0f2236';
          api.ctx.fillRect(o.x, 400 - o.h, o.w, o.h);
          api.ctx.fillStyle = '#d64545';
          api.ctx.fillRect(o.x, 400 - o.h, o.w, 5);
        }
      });
      api.ctx.fillStyle = '#b9975b';
      api.ctx.beginPath(); api.ctx.arc(85, py - 44, 13, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(72, py - 34, 26, 34);
      api.text('Score: ' + score, 240, 30, 20, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      var speed = 3.2 + score * 0.12;
      dist += speed;
      spawnT += dt;
      if (spawnT > 950 + Math.random() * 500){
        spawnT = 0;
        var rick = Math.random() < 0.5;
        obs.push({x: 480, w: rick ? 54 : 26, h: rick ? 34 : 30, kind: rick ? 'rickshaw' : 'bin'});
      }
      if (jumping){ vy += 0.7; py += vy; if (py >= 400){ py = 400; vy = 0; jumping = false; } }
      for (var i = obs.length - 1; i >= 0; i--){
        var o = obs[i]; o.x -= speed;
        if (o.x + o.w < 70){ obs.splice(i, 1); score++; api.score(score); continue; }
        if (o.x < 98 && o.x + o.w > 72 && py > 400 - o.h - 30){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum tripped!', 'Zaighum dodged ' + score + ' obstacles on his way to the interview.');
    }
  }
},
{
  id: 'traffic-dodge', name: 'Zaighum\'s Shahrah-e-Faisal Dash', tag: 'Arcade',
  desc: 'Zaighum rides his bike KMW-7902 down Shahrah-e-Faisal, dodging traffic to reach the bank on time. Left / Right or swipe.',
  play: function(api){
    var lanes = [120, 240, 360], lane = 1, score = 0, dead = false;
    var cars = [], spawnT = 0;
    function move(d){ lane = Math.max(0, Math.min(2, lane + d)); api.beep(420, 0.04); }
    api.key(function(e){ if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1); else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1); });
    api.touch(function(dx){ if (Math.abs(dx) > 20) move(dx > 0 ? 1 : -1); });
    function draw(){
      api.clear();
      api.ctx.fillStyle = '#334155';
      api.ctx.fillRect(80, 0, 320, 480);
      api.ctx.fillStyle = '#b9975b';
      for (var y = 0; y < 480; y += 48){ api.ctx.fillRect(196, y, 6, 26); api.ctx.fillRect(276, y, 6, 26); }
      cars.forEach(function(c){
        api.ctx.fillStyle = c.color;
        api.ctx.fillRect(lanes[c.lane] - 22, c.y, 44, 66);
        api.ctx.fillStyle = '#eef1ee';
        api.ctx.fillRect(lanes[c.lane] - 16, c.y + 10, 32, 16);
      });
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(lanes[lane] - 22, 390, 44, 66);
      api.ctx.fillStyle = '#eef1ee';
      api.ctx.fillRect(lanes[lane] - 16, 400, 32, 16);
      api.ctx.fillStyle = 'rgba(238,241,238,0.92)';
      api.ctx.fillRect(0, 0, 480, 34);
      api.text('Score: ' + score, 240, 24, 18, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      var speed = 4 + score * 0.12;
      spawnT += dt;
      if (spawnT > Math.max(420, 800 - score * 12)){
        spawnT = 0;
        var l = Math.floor(Math.random() * 3);
        cars.push({lane: l, y: -80, color: ['#d64545', '#b9975b', '#0f2236'][Math.floor(Math.random() * 3)]});
      }
      for (var i = cars.length - 1; i >= 0; i--){
        var c = cars[i]; c.y += speed;
        if (c.y > 480){ cars.splice(i, 1); score++; api.score(score); continue; }
        if (c.lane === lane && Math.abs(c.y - 390) < 62){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum crashed!', 'Zaighum slipped past ' + score + ' cars on Shahrah-e-Faisal.');
    }
  }
},
{
  id: 'catch-rupee', name: 'Zaighum Catches the Rupees', tag: 'Arcade',
  desc: 'Zaighum catches falling rupees with his basket for his Rs 60,000 salary dream. Dodge the rejection letters! 3 lives.',
  play: function(api){
    var bx = 240, lives = 3, score = 0, dead = false, items = [], spawnT = 0;
    api.key(function(e){ if (e.key === 'ArrowLeft' || e.key === 'a') bx = Math.max(50, bx - 24); else if (e.key === 'ArrowRight' || e.key === 'd') bx = Math.max(50, Math.min(430, bx + 24)); });
    api.click(function(x){ bx = Math.max(50, Math.min(430, x)); });
    function draw(){
      api.clear();
      items.forEach(function(it){
        if (it.kind === 'coin'){
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(it.x, it.y, 13, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.fillStyle = '#0f2236';
          api.ctx.font = '11px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText('Rs', it.x, it.y + 4);
        } else {
          api.ctx.fillStyle = '#0f2236';
          api.ctx.beginPath(); api.ctx.arc(it.x, it.y, 13, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.strokeStyle = '#d64545'; api.ctx.lineWidth = 3;
          api.ctx.beginPath(); api.ctx.moveTo(it.x, it.y - 13); api.ctx.lineTo(it.x + 8, it.y - 22); api.ctx.stroke();
        }
      });
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(bx - 45, 440, 90, 16);
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(bx - 45, 440, 90, 5);
      api.text('Score: ' + score + '   Lives: ' + lives, 240, 24, 18, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > 560){ spawnT = 0; items.push({x: 30 + Math.random() * 420, y: -16, vy: 2.6 + Math.random() * 1.6, kind: Math.random() < 0.72 ? 'coin' : 'bomb'}); }
      for (var i = items.length - 1; i >= 0; i--){
        var it = items[i]; it.y += it.vy;
        if (it.y > 436 && it.y < 470 && Math.abs(it.x - bx) < 48){
          items.splice(i, 1);
          if (it.kind === 'coin'){ score++; api.score(score); api.beep(760, 0.08); }
          else { lives--; api.beep(160, 0.25, 'sawtooth'); if (lives <= 0){ end(); return; } }
          continue;
        }
        if (it.y > 490) items.splice(i, 1);
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum\'s basket busted!', 'Zaighum banked ' + score + ' rupees toward his salary.');
    }
  }
},
{
  id: 'whack-bank', name: 'Zaighum Serves the Queue', tag: 'Arcade',
  desc: 'Zaighum is on counter duty — customer tokens pop up in the queue. Serve them fast, 30 seconds!',
  play: function(api){
    var score = 0, t = 30, token = -1, over2 = false;
    function moveToken(){ token = Math.floor(Math.random() * 9); }
    moveToken();
    function draw(){
      api.clear();
      api.text('Time: ' + t + 's    Score: ' + score, 240, 30, 20, '#0f2236');
      for (var i = 0; i < 9; i++){
        var cx = 90 + (i % 3) * 150, cy = 120 + Math.floor(i / 3) * 130;
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(cx - 55, cy - 55, 110, 110);
        api.ctx.strokeStyle = '#dde3e0'; api.ctx.strokeRect(cx - 55, cy - 55, 110, 110);
        if (i === token){
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(cx, cy, 42, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.fillStyle = '#0f2236';
          api.ctx.font = 'bold 16px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText('TOKEN', cx, cy + 5);
        }
      }
    }
    draw();
    api.interval(function(){ if (over2) return; moveToken(); draw(); }, 700);
    api.interval(function(){
      if (over2) return;
      t--;
      if (t <= 0){ over2 = true; api.stop(); api.over('Shift over!', 'Zaighum served ' + score + ' customers at the counter.'); return; }
      draw();
    }, 1000);
    api.click(function(x, y){
      if (over2) return;
      var col = Math.floor((x - 35) / 150), row = Math.floor((y - 65) / 130);
      if (col < 0 || col > 2 || row < 0 || row > 2) return;
      if (row * 3 + col === token){ score++; api.score(score); api.beep(760, 0.07); moveToken(); draw(); }
    });
  }
},
{
  id: 'vault-breakout', name: 'Zaighum Cracks the Vault', tag: 'Arcade',
  desc: 'Zaighum must crack the bank vault, brick by brick. Move the paddle with arrows or a tap. 3 lives.',
  play: function(api){
    var px = 195, lives = 3, score = 0, dead = false;
    var ball = {x: 240, y: 300, vx: 2.6, vy: -3};
    var bricks = [];
    for (var r = 0; r < 5; r++) for (var c = 0; c < 8; c++) bricks.push({x: 14 + c * 58, y: 56 + r * 24, alive: true, col: ['#0e6b5e', '#b9975b', '#d64545', '#0f2236', '#0e6b5e'][r]});
    api.key(function(e){ if (e.key === 'ArrowLeft' || e.key === 'a') px = Math.max(0, px - 20); else if (e.key === 'ArrowRight' || e.key === 'd') px = Math.max(0, Math.min(390, px + 20)); });
    api.click(function(x){ px = Math.max(0, Math.min(390, x - 45)); });
    function resetBall(){ ball = {x: 240, y: 300, vx: 2.6, vy: -3}; }
    function draw(){
      api.clear();
      bricks.forEach(function(b){ if (!b.alive) return; api.ctx.fillStyle = b.col; api.ctx.fillRect(b.x, b.y, 52, 18); });
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(px, 445, 90, 12);
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.arc(ball.x, ball.y, 8, 0, Math.PI * 2); api.ctx.fill();
      api.text('Score: ' + score + '   Lives: ' + lives, 240, 30, 18, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      var f = dt / 16;
      ball.x += ball.vx * f; ball.y += ball.vy * f;
      if (ball.x < 8 || ball.x > 472) ball.vx = -ball.vx;
      if (ball.y < 8) ball.vy = -ball.vy;
      if (ball.y > 440 && ball.y < 458 && ball.x > px && ball.x < px + 90){
        ball.vy = -Math.abs(ball.vy);
        ball.vx += (ball.x - (px + 45)) / 45;
        ball.vx = Math.max(-5, Math.min(5, ball.vx));
        api.beep(520, 0.05);
      }
      for (var i = 0; i < bricks.length; i++){
        var b = bricks[i];
        if (!b.alive) continue;
        if (ball.x > b.x - 8 && ball.x < b.x + 60 && ball.y > b.y - 8 && ball.y < b.y + 26){
          b.alive = false; ball.vy = -ball.vy; score++; api.score(score); api.beep(700, 0.06);
          break;
        }
      }
      if (bricks.every(function(b){ return !b.alive; })){ end(true); return; }
      if (ball.y > 480){
        lives--;
        if (lives <= 0){ end(false); return; }
        resetBall();
      }
      draw();
    });
    function end(won){
      if (dead) return; dead = true; api.stop();
      if (won){ api.beep(880, 0.2); api.over('Vault cracked!', 'Zaighum broke every brick. Score: ' + score + '.'); }
      else { api.beep(180, 0.3, 'sawtooth'); api.over('Zaighum is out of lives!', 'Zaighum smashed ' + score + ' bricks.'); }
    }
  }
},
{
  id: 'counter-pong', name: 'Zaighum vs the Counter', tag: 'Arcade',
  desc: 'Zaighum plays pong against the bank counter — first to 5 points wins the shift.',
  play: function(api){
    var py = 195, ay = 195, ps = 0, as = 0, dead = false;
    var ball = {x: 240, y: 240, vx: 3.4, vy: 2.2};
    api.key(function(e){ if (e.key === 'ArrowUp' || e.key === 'w') py = Math.max(0, py - 22); else if (e.key === 'ArrowDown' || e.key === 's') py = Math.min(390, py + 22); });
    api.touch(function(dx, dy){ py = Math.max(0, Math.min(390, py + dy)); });
    function resetBall(dir){
      ball = {x: 240, y: 240, vx: 3.4 * dir, vy: (Math.random() < 0.5 ? -1 : 1) * (1.5 + Math.random() * 1.5)};
    }
    function draw(){
      api.clear();
      api.ctx.strokeStyle = '#dde3e0'; api.ctx.setLineDash([8, 8]);
      api.ctx.beginPath(); api.ctx.moveTo(240, 0); api.ctx.lineTo(240, 480); api.ctx.stroke();
      api.ctx.setLineDash([]);
      api.ctx.fillStyle = '#0e6b5e'; api.ctx.fillRect(16, py, 12, 90);
      api.ctx.fillStyle = '#d64545'; api.ctx.fillRect(452, ay, 12, 90);
      api.ctx.fillStyle = '#0f2236';
      api.ctx.beginPath(); api.ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2); api.ctx.fill();
      api.text('Zaighum ' + ps + '  :  ' + as + ' Counter', 240, 30, 22, '#0f2236');
      api.text('First to 5 — Zaighum serves!', 240, 56, 14, '#334155');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      var f = dt / 16;
      ball.x += ball.vx * f; ball.y += ball.vy * f;
      if (ball.y < 9 || ball.y > 471) ball.vy = -ball.vy;
      if (ball.x < 37 && ball.y > py - 9 && ball.y < py + 99){ ball.vx = Math.abs(ball.vx) + 0.15; ball.vy += (ball.y - (py + 45)) / 40; }
      if (ball.x > 443 && ball.y > ay - 9 && ball.y < ay + 99){ ball.vx = -Math.abs(ball.vx) - 0.15; ball.vy += (ball.y - (ay + 45)) / 40; }
      var target = ball.y - 45;
      if (ay < target) ay = Math.min(390, ay + 2.7);
      else if (ay > target) ay = Math.max(0, ay - 2.7);
      if (ball.x < 0){ as++; api.beep(200, 0.2, 'sawtooth'); if (as >= 5){ end(false); return; } resetBall(-1); }
      if (ball.x > 480){ ps++; api.score(ps); api.beep(760, 0.1); if (ps >= 5){ end(true); return; } resetBall(1); }
      draw();
    });
    function end(won){
      if (dead) return; dead = true; api.stop();
      if (won) api.over('Zaighum wins 5-' + as + '!', 'Zaighum beat the bank counter.');
      else api.over('Counter wins 5-' + ps, 'The bank counter was faster than Zaighum.');
    }
  }
},
{
  id: 'space-banker', name: 'Zaighum, Space Banker', tag: 'Arcade',
  desc: 'Banker Zaighum flies his ship past the State Bank of the stars, blasting asteroids (sales offers!) with Space. 3 lives.',
  play: function(api){
    var sx = 240, lives = 3, score = 0, dead = false, lastShot = 0;
    var bullets = [], rocks = [], spawnT = 0;
    api.key(function(e){
      if (e.key === 'ArrowLeft' || e.key === 'a') sx = Math.max(24, sx - 20);
      else if (e.key === 'ArrowRight' || e.key === 'd') sx = Math.min(456, sx + 20);
      else if (e.key === ' '){ var now = Date.now(); if (now - lastShot > 200){ lastShot = now; bullets.push({x: sx, y: 420}); api.beep(900, 0.05, 'square'); } }
    });
    api.click(function(x){ sx = Math.max(24, Math.min(456, x)); var now = Date.now(); if (now - lastShot > 200){ lastShot = now; bullets.push({x: sx, y: 420}); api.beep(900, 0.05, 'square'); } });
    api.touch(function(dx){ sx = Math.max(24, Math.min(456, sx + dx)); });
    function draw(){
      api.clear('#0f2236');
      api.ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 40; s++){ api.ctx.fillRect((s * 97) % 480, (s * 53) % 480, 2, 2); }
      rocks.forEach(function(r){
        api.ctx.fillStyle = '#64748b';
        api.ctx.beginPath(); api.ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillStyle = '#334155';
        api.ctx.beginPath(); api.ctx.arc(r.x - r.r / 3, r.y - r.r / 4, r.r / 4, 0, Math.PI * 2); api.ctx.fill();
      });
      bullets.forEach(function(b){ api.ctx.fillStyle = '#b9975b'; api.ctx.fillRect(b.x - 2, b.y, 4, 14); });
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.beginPath(); api.ctx.moveTo(sx, 410); api.ctx.lineTo(sx - 18, 440); api.ctx.lineTo(sx + 18, 440); api.ctx.closePath(); api.ctx.fill();
      api.text('Score: ' + score + '   Lives: ' + lives, 240, 24, 18, '#eef1ee');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > 750){ spawnT = 0; rocks.push({x: 30 + Math.random() * 420, y: -20, r: 12 + Math.random() * 14, vy: 2 + Math.random() * 1.6 + score * 0.03}); }
      for (var i = bullets.length - 1; i >= 0; i--){
        var b = bullets[i]; b.y -= 9;
        if (b.y < 0){ bullets.splice(i, 1); continue; }
        for (var j = rocks.length - 1; j >= 0; j--){
          var r = rocks[j];
          if (Math.abs(b.x - r.x) < r.r + 4 && Math.abs(b.y - r.y) < r.r + 4){
            rocks.splice(j, 1); bullets.splice(i, 1); score++; api.score(score); api.beep(700, 0.07); break;
          }
        }
      }
      for (var k = rocks.length - 1; k >= 0; k--){
        var rk = rocks[k]; rk.y += rk.vy;
        if (rk.y > 480){ rocks.splice(k, 1); lives--; api.beep(160, 0.2, 'sawtooth'); if (lives <= 0){ end(); return; } continue; }
        if (Math.abs(rk.x - sx) < rk.r + 16 && Math.abs(rk.y - 425) < rk.r + 14){
          rocks.splice(k, 1); lives--; api.beep(160, 0.25, 'sawtooth');
          if (lives <= 0){ end(); return; }
        }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum\'s ship destroyed!', 'Zaighum shot down ' + score + ' asteroids.');
    }
  }
},
{
  id: 'mango-slice', name: 'Zaighum\'s Mango Season', tag: 'Arcade',
  desc: 'It is mango season in Karachi — Zaighum slices flying mangoes for the family. Never slice a bomb! 30 seconds.',
  play: function(api){
    var score = 0, t = 30, dead = false, items = [], spawnT = 0;
    function draw(){
      api.clear();
      api.text('Time: ' + t + 's    Score: ' + score, 240, 28, 20, '#0f2236');
      items.forEach(function(it){
        if (it.kind === 'mango'){
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(it.x, it.y, 20, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.beginPath(); api.ctx.ellipse(it.x + 8, it.y - 20, 10, 5, 0.6, 0, Math.PI * 2); api.ctx.fill();
        } else {
          api.ctx.fillStyle = '#0f2236';
          api.ctx.beginPath(); api.ctx.arc(it.x, it.y, 20, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.strokeStyle = '#d64545'; api.ctx.lineWidth = 3;
          api.ctx.beginPath(); api.ctx.moveTo(it.x, it.y - 20); api.ctx.lineTo(it.x + 10, it.y - 32); api.ctx.stroke();
          api.ctx.fillStyle = '#d64545';
          api.ctx.beginPath(); api.ctx.arc(it.x + 10, it.y - 32, 4, 0, Math.PI * 2); api.ctx.fill();
        }
      });
      api.text('Slice mangoes for Ammi, not bombs!', 240, 460, 15, '#334155');
    }
    draw();
    api.interval(function(){
      if (dead) return;
      t--;
      if (t <= 0){ dead = true; api.stop(); api.over('Mango season over!', 'Zaighum sliced ' + score + ' mangoes.'); }
      else draw();
    }, 1000);
    api.click(function(x, y){
      if (dead) return;
      for (var i = items.length - 1; i >= 0; i--){
        var it = items[i];
        if (Math.abs(it.x - x) < 32 && Math.abs(it.y - y) < 32){
          if (it.kind === 'bomb'){ dead = true; api.stop(); api.beep(140, 0.4, 'sawtooth'); api.over('Boom!', 'Zaighum sliced a bomb. He still sliced ' + score + ' mangoes.'); return; }
          items.splice(i, 1); score++; api.score(score); api.beep(800, 0.06);
          draw(); return;
        }
      }
    });
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > 650){ spawnT = 0; items.push({x: 40 + Math.random() * 400, y: 500, vx: (Math.random() - 0.5) * 4, vy: -(8 + Math.random() * 3.5), kind: Math.random() < 0.7 ? 'mango' : 'bomb'}); }
      for (var i = items.length - 1; i >= 0; i--){
        var it = items[i];
        it.vy += 0.3; it.x += it.vx; it.y += it.vy;
        if (it.y > 520) items.splice(i, 1);
      }
      draw();
    });
  }
},
{
  id: 'balloon-pop', name: 'Zaighum\'s Clifton Beach Day', tag: 'Arcade',
  desc: 'Zaighum pops balloons over Clifton Beach on his day off. Tap to pop them — 30 seconds!',
  play: function(api){
    var score = 0, t = 30, dead = false, bals = [], spawnT = 0;
    var cols = ['#d64545', '#b9975b', '#0e6b5e', '#0f2236'];
    function draw(){
      api.clear('#e6f2ef');
      api.ctx.fillStyle = '#b9975b';
      api.ctx.fillRect(0, 430, 480, 50);
      bals.forEach(function(b){
        api.ctx.strokeStyle = '#334155'; api.ctx.lineWidth = 1;
        api.ctx.beginPath(); api.ctx.moveTo(b.x, b.y + 24); api.ctx.lineTo(b.x, b.y + 52); api.ctx.stroke();
        api.ctx.fillStyle = b.col;
        api.ctx.beginPath(); api.ctx.ellipse(b.x, b.y, 22, 26, 0, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillStyle = 'rgba(255,255,255,0.5)';
        api.ctx.beginPath(); api.ctx.arc(b.x - 7, b.y - 8, 5, 0, Math.PI * 2); api.ctx.fill();
      });
      api.text('Time: ' + t + 's    Score: ' + score, 240, 28, 20, '#0f2236');
    }
    draw();
    api.interval(function(){
      if (dead) return;
      t--;
      if (t <= 0){ dead = true; api.stop(); api.over('Beach day over!', 'Zaighum popped ' + score + ' balloons at Clifton.'); }
      else draw();
    }, 1000);
    api.click(function(x, y){
      if (dead) return;
      for (var i = bals.length - 1; i >= 0; i--){
        var b = bals[i];
        if (Math.abs(b.x - x) < 26 && Math.abs(b.y - y) < 30){
          bals.splice(i, 1); score++; api.score(score); api.beep(980, 0.06); draw(); return;
        }
      }
    });
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > 550){ spawnT = 0; bals.push({x: 40 + Math.random() * 400, y: 500, vy: 1.2 + Math.random() * 1.2, ph: Math.random() * 6, col: cols[Math.floor(Math.random() * 4)]}); }
      for (var i = bals.length - 1; i >= 0; i--){
        var b = bals[i]; b.y -= b.vy; b.ph += 0.05; b.x += Math.sin(b.ph) * 0.6;
        if (b.y < -40) bals.splice(i, 1);
      }
      draw();
    });
  }
},
{
  id: 'jump-master', name: 'Zaighum\'s Big Jump', tag: 'Arcade',
  desc: 'Zaighum leaps between Karachi rooftops toward the State Bank. Press Space when the platform lines up!',
  play: function(api){
    var score = 0, dead = false, state = 'idle';
    var px = 120, py = 380, vx = 0, vy = 0;
    var tx = 260, tw = 90, tdir = 1, tspeed = 2;
    api.key(function(e){ if (e.key === ' ') doJump(); });
    api.click(function(){ doJump(); });
    function doJump(){
      if (dead || state !== 'idle') return;
      state = 'jump'; vx = 6.8; vy = -11.5; api.beep(520, 0.07);
    }
    function draw(){
      api.clear();
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(40, 380, 160, 20);
      api.ctx.fillRect(tx, 380, tw, 20);
      api.ctx.fillStyle = '#b9975b';
      api.ctx.fillRect(tx, 380, tw, 6);
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(40, 380, 160, 6);
      api.ctx.fillStyle = '#b9975b';
      api.ctx.beginPath(); api.ctx.arc(px, py - 16, 14, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(px - 8, py - 6, 16, 8);
      api.text('Score: ' + score, 240, 30, 20, '#0f2236');
      if (state === 'idle') api.text('Press Space to jump when the platform is in range — Zaighum is counting on you!', 240, 120, 16, '#334155');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      if (state === 'idle'){
        tx += tdir * tspeed;
        if (tx < 220){ tx = 220; tdir = 1; }
        if (tx + tw > 460){ tx = 460 - tw; tdir = -1; }
      } else {
        px += vx; py += vy; vy += 0.55;
        if (py >= 380){
          py = 380;
          if (px >= tx - 6 && px <= tx + tw + 6){
            state = 'idle'; px = 120; score++; api.score(score); api.beep(760, 0.09);
            tspeed = Math.min(5, tspeed + 0.25); tw = Math.max(55, tw - 3);
            tx = 260; tdir = 1;
          } else { end(); return; }
        }
        if (px > 480){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum missed the platform!', 'Zaighum landed ' + score + ' jumps.');
    }
  }
},
{
  id: 'heli-rescue', name: 'Zaighum\'s Rescue Flight', tag: 'Arcade',
  desc: 'Zaighum flies the rescue helicopter over Karachi. Hold Space or tap to rise, release to fall. Fly through the gaps.',
  play: function(api){
    var y = 240, vy = 0, thrust = false, score = 0, dead = false, rot = 0;
    var walls = [], spawnT = 0;
    function lift(){ if (dead) return; thrust = true; api.timeout(function(){ thrust = false; }, 220); }
    api.key(function(e){ if (e.key === ' ') lift(); });
    api.click(function(){ lift(); });
    function draw(){
      api.clear('#dcebf5');
      api.ctx.fillStyle = '#0f2236';
      walls.forEach(function(w){
        api.ctx.fillRect(w.x, 0, 56, w.gapY);
        api.ctx.fillRect(w.x, w.gapY + w.gap, 56, 480 - w.gapY - w.gap);
      });
      api.ctx.save();
      api.ctx.translate(110, y);
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(-46, -4, 26, 8);
      api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 4;
      rot += 0.5;
      api.ctx.beginPath(); api.ctx.moveTo(-34 * Math.cos(rot), -14 - 6 * Math.sin(rot)); api.ctx.lineTo(34 * Math.cos(rot), -14 + 6 * Math.sin(rot)); api.ctx.stroke();
      api.ctx.fillStyle = '#eef1ee';
      api.ctx.beginPath(); api.ctx.arc(12, -3, 5, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.restore();
      api.text('Score: ' + score, 240, 28, 20, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      vy += thrust ? -0.55 : 0.38;
      vy = Math.max(-6, Math.min(6, vy));
      y += vy;
      var speed = 2.2 + score * 0.06;
      spawnT += dt;
      if (spawnT > 1500){ spawnT = 0; walls.push({x: 480, gapY: 60 + Math.random() * 240, gap: 145}); }
      for (var i = walls.length - 1; i >= 0; i--){
        var w = walls[i]; w.x -= speed;
        if (!w.passed && w.x + 56 < 84){ w.passed = true; score++; api.score(score); api.beep(760, 0.08); }
        if (w.x < -60) walls.splice(i, 1);
      }
      if (y < 12 || y > 468){ end(); return; }
      for (var j = 0; j < walls.length; j++){
        var q = walls[j];
        if (110 + 24 > q.x && 110 - 24 < q.x + 56 && (y - 13 < q.gapY || y + 13 > q.gapY + q.gap)){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum\'s helicopter is down!', 'Zaighum flew through ' + score + ' gaps.');
    }
  }
},
{
  id: 'meteor-dodge', name: 'Zaighum Dodges the Meteors', tag: 'Arcade',
  desc: 'Zaighum steers his ship through a storm of rejection letters. Every one dodged is a point.',
  play: function(api){
    var sx = 240, sy = 380, score = 0, dead = false;
    var mets = [], spawnT = 0;
    function move(dx, dy){ sx = Math.max(20, Math.min(460, sx + dx)); sy = Math.max(40, Math.min(450, sy + dy)); }
    api.key(function(e){ var k = e.key; if (k === 'ArrowUp' || k === 'w') move(0, -22); else if (k === 'ArrowDown' || k === 's') move(0, 22); else if (k === 'ArrowLeft' || k === 'a') move(-22, 0); else if (k === 'ArrowRight' || k === 'd') move(22, 0); });
    api.touch(function(dx, dy){ move(dx, dy); });
    function draw(){
      api.clear('#0f2236');
      api.ctx.fillStyle = '#ffffff';
      for (var s = 0; s < 36; s++){ api.ctx.fillRect((s * 113) % 480, (s * 71) % 480, 2, 2); }
      mets.forEach(function(m){
        api.ctx.fillStyle = '#d64545';
        api.ctx.beginPath(); api.ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillStyle = '#b9975b';
        api.ctx.beginPath(); api.ctx.arc(m.x - m.r / 3, m.y - m.r / 3, m.r / 4, 0, Math.PI * 2); api.ctx.fill();
      });
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.beginPath(); api.ctx.moveTo(sx, sy - 18); api.ctx.lineTo(sx - 15, sy + 14); api.ctx.lineTo(sx + 15, sy + 14); api.ctx.closePath(); api.ctx.fill();
      api.text('Dodged: ' + score, 240, 26, 20, '#eef1ee');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > Math.max(280, 620 - score * 6)){ spawnT = 0; mets.push({x: 20 + Math.random() * 440, y: -20, r: 10 + Math.random() * 12, vy: 2.4 + Math.random() * 2 + score * 0.02}); }
      for (var i = mets.length - 1; i >= 0; i--){
        var m = mets[i]; m.y += m.vy;
        if (m.y > 490){ mets.splice(i, 1); score++; api.score(score); continue; }
        var dx = m.x - sx, dy = m.y - sy;
        if (dx * dx + dy * dy < (m.r + 15) * (m.r + 15)){ end(); return; }
      }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum was hit by a meteor!', 'Zaighum dodged ' + score + ' meteors.');
    }
  }
},
{
  id: 'k2-climber', name: 'Zaighum Climbs K2', tag: 'Arcade',
  desc: 'Zaighum climbs toward his dream job — 100 metres up. Climb with Up, dodge falling rocks with Left / Right.',
  play: function(api){
    var px = 240, height = 0, lives = 3, dead = false;
    var rocks = [], spawnT = 0;
    api.key(function(e){
      if (dead) return;
      if (e.key === 'ArrowLeft' || e.key === 'a') px = Math.max(30, px - 22);
      else if (e.key === 'ArrowRight' || e.key === 'd') px = Math.min(450, px + 22);
      else if (e.key === 'ArrowUp' || e.key === 'w'){ height = Math.min(100, height + 4); api.score(height); api.beep(600, 0.05); if (height >= 100){ end(true); } draw(); }
    });
    api.touch(function(dx, dy){ if (Math.abs(dx) > Math.abs(dy)) px = Math.max(30, Math.min(450, px + dx)); else if (dy < -20){ height = Math.min(100, height + 4); api.score(height); if (height >= 100) end(true); } });
    function draw(){
      api.clear('#dcebf5');
      api.ctx.fillStyle = '#334155';
      api.ctx.beginPath(); api.ctx.moveTo(60, 460); api.ctx.lineTo(240, 60); api.ctx.lineTo(420, 460); api.ctx.closePath(); api.ctx.fill();
      api.ctx.fillStyle = '#ffffff';
      api.ctx.beginPath(); api.ctx.moveTo(212, 120); api.ctx.lineTo(240, 60); api.ctx.lineTo(268, 120); api.ctx.lineTo(250, 132); api.ctx.lineTo(240, 118); api.ctx.lineTo(230, 132); api.ctx.closePath(); api.ctx.fill();
      rocks.forEach(function(r){
        api.ctx.fillStyle = '#0f2236';
        api.ctx.beginPath(); api.ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); api.ctx.fill();
      });
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.arc(px, 430, 14, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#b9975b';
      api.ctx.fillRect(px - 20, 424, 40, 6);
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(20, 20, 200, 16);
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(20, 20, 200 * height / 100, 16);
      api.text('Height: ' + height + 'm   Lives: ' + lives, 240, 56, 18, '#0f2236');
    }
    draw();
    api.loop(function(dt){
      if (dead) return;
      spawnT += dt;
      if (spawnT > 700){ spawnT = 0; rocks.push({x: 40 + Math.random() * 400, y: -16, r: 10 + Math.random() * 8, vy: 3 + Math.random() * 1.6}); }
      for (var i = rocks.length - 1; i >= 0; i--){
        var r = rocks[i]; r.y += r.vy;
        if (r.y > 480){ rocks.splice(i, 1); continue; }
        if (Math.abs(r.x - px) < r.r + 14 && Math.abs(r.y - 430) < r.r + 14){
          rocks.splice(i, 1); lives--; api.beep(160, 0.25, 'sawtooth');
          if (lives <= 0){ end(false); return; }
        }
      }
      draw();
    });
    function end(won){
      if (dead) return; dead = true; api.stop();
      if (won){ api.beep(880, 0.2); api.over('Zaighum reached the summit!', 'Zaighum climbed all 100m to his dream job.'); }
      else { api.beep(180, 0.3, 'sawtooth'); api.over('Zaighum was knocked off the mountain!', 'Zaighum climbed ' + height + 'm.'); }
    }
  }
},
{
  id: 'rickshaw-racer', name: 'Zaighum\'s Rickshaw Shift', tag: 'Arcade',
  desc: 'Zaighum drives the rickshaw through Karachi, collecting fares and dodging cars. 45-second shift, 3 lives.',
  play: function(api){
    var lanes = [120, 240, 360], lane = 1, score = 0, lives = 3, t = 45, dead = false, invuln = 0;
    var items = [], spawnT = 0;
    function move(d){ lane = Math.max(0, Math.min(2, lane + d)); api.beep(420, 0.04); }
    api.key(function(e){ if (e.key === 'ArrowLeft' || e.key === 'a') move(-1); else if (e.key === 'ArrowRight' || e.key === 'd') move(1); });
    api.touch(function(dx){ if (Math.abs(dx) > 20) move(dx > 0 ? 1 : -1); });
    function draw(){
      api.clear();
      api.ctx.fillStyle = '#334155';
      api.ctx.fillRect(80, 0, 320, 480);
      api.ctx.fillStyle = '#b9975b';
      for (var y = 0; y < 480; y += 48){ api.ctx.fillRect(196, y, 6, 26); api.ctx.fillRect(276, y, 6, 26); }
      items.forEach(function(it){
        if (it.kind === 'coin'){
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(lanes[it.lane], it.y, 13, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.fillStyle = '#0f2236'; api.ctx.font = '11px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText('Rs', lanes[it.lane], it.y + 4);
        } else {
          api.ctx.fillStyle = '#d64545';
          api.ctx.fillRect(lanes[it.lane] - 22, it.y - 30, 44, 60);
          api.ctx.fillStyle = '#eef1ee';
          api.ctx.fillRect(lanes[it.lane] - 16, it.y - 20, 32, 14);
        }
      });
      if (invuln <= 0 || Math.floor(invuln / 100) % 2 === 0){
        api.ctx.fillStyle = '#0e6b5e';
        api.ctx.fillRect(lanes[lane] - 22, 380, 44, 56);
        api.ctx.fillStyle = '#b9975b';
        api.ctx.fillRect(lanes[lane] - 18, 368, 36, 12);
        api.ctx.fillStyle = '#0f2236';
        api.ctx.beginPath(); api.ctx.arc(lanes[lane] - 12, 436, 7, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.beginPath(); api.ctx.arc(lanes[lane] + 12, 436, 7, 0, Math.PI * 2); api.ctx.fill();
      }
      api.ctx.fillStyle = 'rgba(238,241,238,0.92)';
      api.ctx.fillRect(0, 0, 480, 34);
      api.text('Fares: ' + score + '   Lives: ' + lives + '   Time: ' + t + 's', 240, 24, 17, '#0f2236');
    }
    draw();
    api.interval(function(){
      if (dead) return;
      t--;
      if (t <= 0){ dead = true; api.stop(); api.over('Zaighum\'s shift is complete!', 'Zaighum collected ' + score + ' fares.'); }
      else draw();
    }, 1000);
    api.loop(function(dt){
      if (dead) return;
      if (invuln > 0) invuln -= dt;
      var speed = 4.5 + score * 0.06;
      spawnT += dt;
      if (spawnT > 620){ spawnT = 0; items.push({lane: Math.floor(Math.random() * 3), y: -40, kind: Math.random() < 0.45 ? 'coin' : 'car'}); }
      for (var i = items.length - 1; i >= 0; i--){
        var it = items[i]; it.y += speed;
        if (it.y > 500){ items.splice(i, 1); continue; }
        if (it.lane === lane && Math.abs(it.y - 408) < 52){
          items.splice(i, 1);
          if (it.kind === 'coin'){ score++; api.score(score); api.beep(760, 0.07); }
          else if (invuln <= 0){
            lives--; invuln = 1200; api.beep(160, 0.25, 'sawtooth');
            if (lives <= 0){ dead = true; api.stop(); api.over('Zaighum\'s rickshaw wrecked!', 'Zaighum collected ' + score + ' fares.'); return; }
          }
        }
      }
      draw();
    });
  }
},
{
  id: 'bubble-shooter', name: 'Zaighum\'s Gulshan Bubbles', tag: 'Arcade',
  desc: 'Zaighum clears the bubbles over Gulshan-e-Iqbal. Click to aim and shoot. Match 3+ of a color to clear them all!',
  play: function(api){
    var cols = ['#d64545', '#b9975b', '#0e6b5e', '#0f2236'];
    var CW = 60, CH = 50, ROWS = 7, COLS = 8;
    var grid = [], cur = 0, shots = 0, score = 0, dead = false, flying = null;
    function rndCol(){ return Math.floor(Math.random() * 4); }
    for (var r = 0; r < 4; r++){ var row = []; for (var c = 0; c < COLS; c++) row.push(rndCol()); grid.push(row); }
    cur = rndCol();
    function cx(c){ return 30 + c * CW; }
    function cy(r){ return 25 + r * CH; }
    function draw(){
      api.clear();
      for (var r = 0; r < grid.length; r++) for (var c = 0; c < COLS; c++){
        if (grid[r][c] === null) continue;
        api.ctx.fillStyle = cols[grid[r][c]];
        api.ctx.beginPath(); api.ctx.arc(cx(c), cy(r), 23, 0, Math.PI * 2); api.ctx.fill();
      }
      if (flying){
        api.ctx.fillStyle = cols[flying.col];
        api.ctx.beginPath(); api.ctx.arc(flying.x, flying.y, 23, 0, Math.PI * 2); api.ctx.fill();
      }
      api.ctx.fillStyle = cols[cur];
      api.ctx.beginPath(); api.ctx.arc(240, 448, 23, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2;
      api.ctx.beginPath(); api.ctx.arc(240, 448, 23, 0, Math.PI * 2); api.ctx.stroke();
      api.text('Score: ' + score + '   Shots: ' + shots, 240, 14, 14, '#334155');
      api.text('Click above to aim — Zaighum shoots!', 240, 478, 13, '#334155');
    }
    function connected(r0, c0){
      var col = grid[r0][c0], seen = {}, stack = [[r0, c0]], out = [];
      seen[r0 + ',' + c0] = true;
      while (stack.length){
        var p = stack.pop(); out.push(p);
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){
          var nr = p[0] + d[0], nc = p[1] + d[1];
          if (nr < 0 || nr >= grid.length || nc < 0 || nc >= COLS) return;
          if (grid[nr][nc] !== col || seen[nr + ',' + nc]) return;
          seen[nr + ',' + nc] = true; stack.push([nr, nc]);
        });
      }
      return out;
    }
    function dropFloating(){
      var keep = {}, stack = [];
      for (var c = 0; c < COLS; c++) if (grid[0][c] !== null) stack.push([0, c]);
      while (stack.length){
        var p = stack.pop(); var k = p[0] + ',' + p[1];
        if (keep[k] || grid[p[0]][p[1]] === null) continue;
        keep[k] = true;
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function(d){
          var nr = p[0] + d[0], nc = p[1] + d[1];
          if (nr < 0 || nr >= grid.length || nc < 0 || nc >= COLS) return;
          if (grid[nr][nc] !== null) stack.push([nr, nc]);
        });
      }
      var dropped = 0;
      for (var r = 0; r < grid.length; r++) for (var cc = 0; cc < COLS; cc++){
        if (grid[r][cc] !== null && !keep[r + ',' + cc]){ grid[r][cc] = null; dropped++; }
      }
      return dropped;
    }
    function attach(x, y, col){
      var best = null, bd = 1e9;
      for (var r = 0; r < grid.length; r++) for (var c = 0; c < COLS; c++){
        if (grid[r][c] !== null) continue;
        var d = (cx(c) - x) * (cx(c) - x) + (cy(r) - y) * (cy(r) - y);
        if (d < bd){ bd = d; best = [r, c]; }
      }
      if (!best) return;
      grid[best[0]][best[1]] = col;
      if (best[0] >= ROWS - 1){ end(false); return; }
      var grp = connected(best[0], best[1]);
      if (grp.length >= 3){
        grp.forEach(function(p){ grid[p[0]][p[1]] = null; });
        score += grp.length; api.score(score); api.beep(800, 0.1);
        score += dropFloating(); api.score(score);
      }
      shots++;
      if (shots % 8 === 0){
        var nr = []; for (var c2 = 0; c2 < COLS; c2++) nr.push(rndCol());
        grid.unshift(nr);
        if (grid.length > ROWS){ end(false); return; }
      }
      var any = false;
      grid.forEach(function(row){ row.forEach(function(v){ if (v !== null) any = true; }); });
      if (!any){ end(true); return; }
      cur = rndCol();
      draw();
    }
    api.click(function(x, y){
      if (dead || flying) return;
      if (y > 420) return;
      var dx = x - 240, dy = y - 448, len = Math.sqrt(dx * dx + dy * dy);
      if (len < 10) return;
      flying = {x: 240, y: 448, vx: dx / len * 9, vy: dy / len * 9, col: cur};
      api.beep(600, 0.05);
    });
    draw();
    api.loop(function(dt){
      if (dead || !flying) return;
      var f = flying;
      f.x += f.vx * dt / 16; f.y += f.vy * dt / 16;
      if (f.x < 24){ f.x = 24; f.vx = -f.vx; }
      if (f.x > 456){ f.x = 456; f.vx = -f.vx; }
      var hit = f.y <= 25 + 23;
      if (!hit){
        for (var r = 0; r < grid.length && !hit; r++) for (var c = 0; c < COLS; c++){
          if (grid[r][c] === null) continue;
          var dx = f.x - cx(c), dy = f.y - cy(r);
          if (dx * dx + dy * dy < 46 * 46){ hit = true; break; }
        }
      }
      if (hit || f.y < 0){ var col = f.col; flying = null; attach(f.x, Math.max(f.y, 25), col); }
      draw();
    });
    function end(won){
      if (dead) return; dead = true; api.stop();
      if (won){ api.beep(880, 0.2); api.over('Zaighum cleared the board!', 'Zaighum\'s score: ' + score + '.'); }
      else { api.beep(180, 0.3, 'sawtooth'); api.over('The bubbles reached the bottom!', 'Zaighum\'s score: ' + score + '.'); }
    }
  }
},
{
  id: 'stack-tower', name: 'Zaighum Stacks the Tower', tag: 'Arcade',
  desc: 'Zaighum stacks the new State Bank tower, block by block. Click or press Space to drop the sliding block!',
  play: function(api){
    var BH = 22, dead = false, score = 0;
    var tower = [{x: 130, w: 220}];
    var cur = {x: 0, w: 220, dir: 1, speed: 2.2};
    function camY(){ return Math.max(0, tower.length * BH - 330); }
    function draw(){
      api.clear();
      var off = camY();
      for (var i = 0; i < tower.length; i++){
        api.ctx.fillStyle = ['#0e6b5e', '#b9975b', '#0f2236'][i % 3];
        api.ctx.fillRect(tower[i].x, 438 - i * BH + off, tower[i].w, BH - 2);
      }
      api.ctx.fillStyle = '#d64545';
      api.ctx.fillRect(cur.x, 438 - tower.length * BH + off, cur.w, BH - 2);
      api.text('Height: ' + score, 240, 26, 20, '#0f2236');
      api.text('Click or press Space to drop — Zaighum builds!', 240, 52, 14, '#334155');
    }
    function drop(){
      if (dead) return;
      var top = tower[tower.length - 1];
      var lo = Math.max(cur.x, top.x), hi = Math.min(cur.x + cur.w, top.x + top.w);
      if (hi - lo <= 4){ end(); return; }
      tower.push({x: lo, w: hi - lo});
      score++; api.score(score); api.beep(700, 0.07);
      cur = {x: 0, w: hi - lo, dir: score % 2 === 0 ? 1 : -1, speed: Math.min(6, 2.2 + score * 0.18)};
      draw();
    }
    api.key(function(e){ if (e.key === ' ') drop(); });
    api.click(function(){ drop(); });
    draw();
    api.loop(function(dt){
      if (dead) return;
      cur.x += cur.dir * cur.speed * dt / 16;
      if (cur.x < 0){ cur.x = 0; cur.dir = 1; }
      if (cur.x + cur.w > 480){ cur.x = 480 - cur.w; cur.dir = -1; }
      draw();
    });
    function end(){
      if (dead) return; dead = true; api.stop();
      api.beep(180, 0.3, 'sawtooth');
      api.over('Zaighum\'s tower toppled!', 'Zaighum stacked ' + score + ' blocks.');
    }
  }
},
{
  id: 'memory-landmarks', name: 'Zaighum\'s Karachi Landmarks Memory', tag: 'Puzzle',
  desc: 'Zaighum flips cards to match the Karachi landmarks he flies past every day. Match all 8 pairs!',
  play: function(api){
    var words = ['HBL Plaza', 'UBL Tower', 'State Bank', 'Icon Tower', 'Clifton', 'Quaid Tomb', 'Empress', 'Mohatta'];
    var deck = [], flipped = [], matched = {}, lock = false, pairs = 0, moves = 0, done = false;
    words.forEach(function(w){ deck.push(w); deck.push(w); });
    for (var i = deck.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp; }
    function draw(){
      api.clear();
      api.text('Pairs: ' + pairs + ' / 8    Moves: ' + moves, 240, 26, 18, '#0f2236');
      for (var k = 0; k < 16; k++){
        var cx = 28 + (k % 4) * 108, cy = 44 + Math.floor(k / 4) * 108;
        var face = matched[k] || flipped.indexOf(k) >= 0;
        if (face){
          api.ctx.fillStyle = matched[k] ? '#e6f2ef' : '#ffffff';
          api.ctx.fillRect(cx, cy, 100, 100);
          api.ctx.strokeStyle = matched[k] ? '#0e6b5e' : '#dde3e0'; api.ctx.lineWidth = 2;
          api.ctx.strokeRect(cx, cy, 100, 100);
          api.ctx.fillStyle = '#0f2236'; api.ctx.font = '13px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText(deck[k], cx + 50, cy + 54);
        } else {
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.fillRect(cx, cy, 100, 100);
          api.ctx.fillStyle = '#eef1ee'; api.ctx.font = 'bold 28px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText('?', cx + 50, cy + 60);
        }
      }
    }
    draw();
    api.click(function(x, y){
      if (done || lock) return;
      var col = Math.floor((x - 28) / 108), row = Math.floor((y - 44) / 108);
      if (col < 0 || col > 3 || row < 0 || row > 3) return;
      var idx = row * 4 + col;
      if (matched[idx] || flipped.indexOf(idx) >= 0) return;
      flipped.push(idx); api.beep(600, 0.05); draw();
      if (flipped.length === 2){
        moves++;
        if (deck[flipped[0]] === deck[flipped[1]]){
          matched[flipped[0]] = true; matched[flipped[1]] = true;
          pairs++; api.score(pairs); api.beep(880, 0.1);
          flipped = [];
          draw();
          if (pairs === 8){ done = true; api.over('Zaighum matched them all!', 'Zaighum matched all 8 Karachi landmarks in ' + moves + ' moves.'); }
        } else {
          lock = true;
          api.timeout(function(){ flipped = []; lock = false; draw(); }, 650);
        }
      }
    });
  }
},
{
  id: 'memory-bank', name: 'Zaighum\'s Bank Terms Memory', tag: 'Puzzle',
  desc: 'Zaighum matches the banking words from his 9 certificates. Match all 8 pairs!',
  play: function(api){
    var words = ['Cheque', 'Deposit', 'Credit', 'Debit', 'Loan', 'ATM', 'Branch', 'Vault'];
    var deck = [], flipped = [], matched = {}, lock = false, pairs = 0, moves = 0, done = false;
    words.forEach(function(w){ deck.push(w); deck.push(w); });
    for (var i = deck.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp; }
    function draw(){
      api.clear();
      api.text('Pairs: ' + pairs + ' / 8    Moves: ' + moves, 240, 26, 18, '#0f2236');
      for (var k = 0; k < 16; k++){
        var cx = 28 + (k % 4) * 108, cy = 44 + Math.floor(k / 4) * 108;
        var face = matched[k] || flipped.indexOf(k) >= 0;
        if (face){
          api.ctx.fillStyle = matched[k] ? '#e6f2ef' : '#ffffff';
          api.ctx.fillRect(cx, cy, 100, 100);
          api.ctx.strokeStyle = matched[k] ? '#0e6b5e' : '#dde3e0'; api.ctx.lineWidth = 2;
          api.ctx.strokeRect(cx, cy, 100, 100);
          api.ctx.fillStyle = '#0f2236'; api.ctx.font = 'bold 16px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText(deck[k], cx + 50, cy + 55);
        } else {
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.fillRect(cx, cy, 100, 100);
          api.ctx.fillStyle = '#eef1ee'; api.ctx.font = 'bold 28px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText('?', cx + 50, cy + 60);
        }
      }
    }
    draw();
    api.click(function(x, y){
      if (done || lock) return;
      var col = Math.floor((x - 28) / 108), row = Math.floor((y - 44) / 108);
      if (col < 0 || col > 3 || row < 0 || row > 3) return;
      var idx = row * 4 + col;
      if (matched[idx] || flipped.indexOf(idx) >= 0) return;
      flipped.push(idx); api.beep(600, 0.05); draw();
      if (flipped.length === 2){
        moves++;
        if (deck[flipped[0]] === deck[flipped[1]]){
          matched[flipped[0]] = true; matched[flipped[1]] = true;
          pairs++; api.score(pairs); api.beep(880, 0.1);
          flipped = [];
          draw();
          if (pairs === 8){ done = true; api.over('Zaighum matched them all!', 'Zaighum matched all 8 bank terms in ' + moves + ' moves.'); }
        } else {
          lock = true;
          api.timeout(function(){ flipped = []; lock = false; draw(); }, 650);
        }
      }
    });
  }
},
{
  id: 'rupee-2048', name: 'Zaighum\'s Rupee 2048', tag: 'Puzzle',
  desc: 'Zaighum slides rupee tiles toward his Rs 60,000 salary — combine equal tiles to reach 2048!',
  play: function(api){
    var g = [], score = 0, dead = false, won = false;
    for (var i = 0; i < 16; i++) g.push(0);
    function spawn(){
      var empty = [];
      for (var i = 0; i < 16; i++) if (g[i] === 0) empty.push(i);
      if (!empty.length) return;
      g[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
    }
    spawn(); spawn();
    var tileCols = {2: '#ffffff', 4: '#e6f2ef', 8: '#b9975b', 16: '#0e6b5e', 32: '#0a4f45', 64: '#d64545', 128: '#0f2236', 256: '#334155', 512: '#b9975b', 1024: '#0e6b5e', 2048: '#d64545'};
    function draw(){
      api.clear();
      api.text('Score: ' + score + '   — reach 2048, Zaighum!', 240, 24, 18, '#0f2236');
      for (var i = 0; i < 16; i++){
        var x = 20 + (i % 4) * 112, y = 40 + Math.floor(i / 4) * 112;
        api.ctx.fillStyle = g[i] ? (tileCols[g[i]] || '#0f2236') : '#ffffff';
        api.ctx.fillRect(x, y, 104, 104);
        api.ctx.strokeStyle = '#dde3e0'; api.ctx.strokeRect(x, y, 104, 104);
        if (g[i]){
          api.ctx.fillStyle = (g[i] <= 8) ? '#0f2236' : '#ffffff';
          api.ctx.font = 'bold ' + (g[i] < 100 ? 30 : g[i] < 1000 ? 26 : 22) + 'px sans-serif';
          api.ctx.textAlign = 'center';
          api.ctx.fillText(g[i], x + 52, y + 60);
        }
      }
    }
    function slideLine(a){
      var arr = a.filter(function(v){ return v !== 0; });
      var gained = 0;
      for (var i = 0; i < arr.length - 1; i++){
        if (arr[i] === arr[i + 1]){ arr[i] *= 2; gained += arr[i]; arr.splice(i + 1, 1); }
      }
      while (arr.length < 4) arr.push(0);
      return {line: arr, gained: gained};
    }
    function move(dir){
      if (dead || won) return;
      var lines = [];
      if (dir === 'left') lines = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15]];
      if (dir === 'right') lines = [[3, 2, 1, 0], [7, 6, 5, 4], [11, 10, 9, 8], [15, 14, 13, 12]];
      if (dir === 'up') lines = [[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15]];
      if (dir === 'down') lines = [[12, 8, 4, 0], [13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3]];
      var changed = false;
      lines.forEach(function(ln){
        var vals = ln.map(function(ix){ return g[ix]; });
        var res = slideLine(vals);
        score += res.gained;
        for (var i = 0; i < 4; i++){ if (g[ln[i]] !== res.line[i]) changed = true; g[ln[i]] = res.line[i]; }
      });
      if (!changed) return;
      api.score(score); api.beep(600, 0.05);
      spawn();
      draw();
      if (g.indexOf(2048) >= 0){ won = true; api.over('Zaighum reached 2048!', 'Zaighum\'s salary pot: ' + score + '.'); return; }
      var stuck = g.indexOf(0) < 0;
      if (stuck){
        for (var r = 0; r < 4 && stuck; r++) for (var c = 0; c < 4 && stuck; c++){
          if (c < 3 && g[r * 4 + c] === g[r * 4 + c + 1]) stuck = false;
          if (r < 3 && g[r * 4 + c] === g[(r + 1) * 4 + c]) stuck = false;
        }
      }
      if (stuck){ dead = true; api.over('No moves left for Zaighum!', 'Zaighum\'s salary pot: ' + score + '.'); }
    }
    api.key(function(e){ var k = e.key; if (k === 'ArrowLeft' || k === 'a') move('left'); else if (k === 'ArrowRight' || k === 'd') move('right'); else if (k === 'ArrowUp' || k === 'w') move('up'); else if (k === 'ArrowDown' || k === 's') move('down'); });
    api.touch(function(dx, dy){ if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left'); else move(dy > 0 ? 'down' : 'up'); });
    draw();
  }
},
{
  id: 'minesweeper-mini', name: 'Zaighum\'s Minefield Interview', tag: 'Puzzle',
  desc: 'Zaighum must cross the interview minefield — one wrong step and it is over. 8x8, 10 mines. Click to reveal, FLAG to mark mines!',
  play: function(api){
    var N = 8, MINES = 10, C = 52, OX = 32, OY = 64;
    var mines = {}, counts = [], rev = [], flag = [], flagMode = false, revealed = 0, dead = false, won = false;
    for (var i = 0; i < N * N; i++){ counts.push(0); rev.push(false); flag.push(false); }
    var placed = 0;
    while (placed < MINES){ var m = Math.floor(Math.random() * 64); if (!mines[m]){ mines[m] = true; placed++; } }
    function rc(ix){ return [Math.floor(ix / N), ix % N]; }
    for (var k = 0; k < 64; k++){
      if (mines[k]) continue;
      var p = rc(k), n = 0;
      for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++){
        var nr = p[0] + dr, nc = p[1] + dc;
        if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
        if (mines[nr * N + nc]) n++;
      }
      counts[k] = n;
    }
    var numCols = {1: '#0e6b5e', 2: '#b9975b', 3: '#d64545', 4: '#0f2236', 5: '#334155', 6: '#0e6b5e', 7: '#d64545', 8: '#0f2236'};
    function draw(){
      api.clear();
      api.text('Mines: ' + MINES + '    Revealed: ' + revealed + ' / ' + (64 - MINES), 140, 34, 16, '#0f2236');
      api.ctx.fillStyle = flagMode ? '#d64545' : '#0e6b5e';
      api.ctx.fillRect(300, 12, 148, 40);
      api.text(flagMode ? 'FLAG: ON' : 'FLAG: OFF', 374, 38, 17, '#ffffff');
      for (var i = 0; i < 64; i++){
        var x = OX + (i % N) * C, y = OY + Math.floor(i / N) * C;
        if (rev[i]){
          api.ctx.fillStyle = '#ffffff';
          api.ctx.fillRect(x, y, C, C);
          if (mines[i]){
            api.ctx.fillStyle = '#d64545';
            api.ctx.beginPath(); api.ctx.arc(x + C / 2, y + C / 2, 14, 0, Math.PI * 2); api.ctx.fill();
          } else if (counts[i] > 0){
            api.ctx.fillStyle = numCols[counts[i]];
            api.ctx.font = 'bold 22px sans-serif'; api.ctx.textAlign = 'center';
            api.ctx.fillText(counts[i], x + C / 2, y + C / 2 + 8);
          }
        } else {
          api.ctx.fillStyle = '#bcd4cf';
          api.ctx.fillRect(x, y, C, C);
          if (flag[i]){
            api.ctx.fillStyle = '#d64545';
            api.ctx.beginPath(); api.ctx.moveTo(x + 26, y + 12); api.ctx.lineTo(x + 40, y + 22); api.ctx.lineTo(x + 26, y + 30); api.ctx.closePath(); api.ctx.fill();
            api.ctx.fillStyle = '#0f2236';
            api.ctx.fillRect(x + 24, y + 12, 3, 28);
          }
        }
        api.ctx.strokeStyle = '#dde3e0'; api.ctx.strokeRect(x, y, C, C);
      }
    }
    function reveal(ix){
      if (rev[ix] || flag[ix]) return;
      rev[ix] = true; revealed++; api.score(revealed);
      if (counts[ix] === 0){
        var p = rc(ix);
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++){
          var nr = p[0] + dr, nc = p[1] + dc;
          if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
          reveal(nr * N + nc);
        }
      }
    }
    draw();
    api.click(function(x, y){
      if (dead || won) return;
      if (x >= 300 && x <= 448 && y >= 12 && y <= 52){ flagMode = !flagMode; api.beep(500, 0.05); draw(); return; }
      var col = Math.floor((x - OX) / C), row = Math.floor((y - OY) / C);
      if (col < 0 || col >= N || row < 0 || row >= N) return;
      var ix = row * N + col;
      if (flagMode){
        if (!rev[ix]){ flag[ix] = !flag[ix]; api.beep(500, 0.05); draw(); }
        return;
      }
      if (flag[ix] || rev[ix]) return;
      if (mines[ix]){
        for (var i = 0; i < 64; i++) if (mines[i]) rev[i] = true;
        draw(); dead = true; api.beep(140, 0.4, 'sawtooth');
        api.over('Boom! Zaighum hit a mine.', 'Zaighum revealed ' + revealed + ' safe cells.');
        return;
      }
      reveal(ix); api.beep(660, 0.05); draw();
      if (revealed === 64 - MINES){ won = true; api.beep(880, 0.2); api.over('Zaighum cleared the minefield!', 'Zaighum revealed all ' + revealed + ' safe cells.'); }
    });
  }
},
{
  id: 'sudoku-6', name: 'Zaighum\'s Sudoku 6x6', tag: 'Puzzle',
  desc: 'Zaighum sharpens his numbers before the bank test. Click a cell, press 1-6, then CHECK. Fill the whole grid!',
  play: function(api){
    var sol = [], user = [], given = [], sel = null, wrong = {}, msg = '', done = false;
    for (var r = 0; r < 6; r++){
      sol.push([]); user.push([]); given.push([]);
      for (var c = 0; c < 6; c++){
        var v = (3 * r + Math.floor(r / 2) + c) % 6 + 1;
        sol[r].push(v); user[r].push(0); given[r].push(false);
      }
    }
    var perm = [1, 2, 3, 4, 5, 6];
    for (var i = 5; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    for (var r2 = 0; r2 < 6; r2++) for (var c2 = 0; c2 < 6; c2++) sol[r2][c2] = perm[sol[r2][c2] - 1];
    function swapRows(a, b){ var t = sol[a]; sol[a] = sol[b]; sol[b] = t; }
    function swapCols(a, b){ for (var r3 = 0; r3 < 6; r3++){ var t = sol[r3][a]; sol[r3][a] = sol[r3][b]; sol[r3][b] = t; } }
    for (var b = 0; b < 3; b++) if (Math.random() < 0.5) swapRows(b * 2, b * 2 + 1);
    if (Math.random() < 0.5) swapRows(0, 2);
    if (Math.random() < 0.5) swapRows(0, 4);
    for (var s = 0; s < 2; s++) if (Math.random() < 0.5) swapCols(s * 3, s * 3 + 1);
    if (Math.random() < 0.5) swapCols(0, 3);
    for (var r4 = 0; r4 < 6; r4++) for (var c4 = 0; c4 < 6; c4++){
      if (Math.random() < 0.55){ user[r4][c4] = sol[r4][c4]; given[r4][c4] = true; }
    }
    function draw(){
      api.clear();
      api.text(msg || 'Click a cell, press 1-6, then CHECK — Zaighum is counting on you!', 240, 20, 15, '#334155');
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++){
        var x = 30 + c * 70, y = 30 + r * 70;
        api.ctx.fillStyle = (sel && sel[0] === r && sel[1] === c) ? '#e6f2ef' : '#ffffff';
        api.ctx.fillRect(x, y, 70, 70);
        api.ctx.strokeStyle = '#dde3e0'; api.ctx.lineWidth = 1;
        api.ctx.strokeRect(x, y, 70, 70);
        if (user[r][c]){
          api.ctx.fillStyle = wrong[r + ',' + c] ? '#d64545' : given[r][c] ? '#0f2236' : '#0e6b5e';
          api.ctx.font = 'bold 26px sans-serif'; api.ctx.textAlign = 'center';
          api.ctx.fillText(user[r][c], x + 35, y + 46);
        }
      }
      api.ctx.lineWidth = 3; api.ctx.strokeStyle = '#0f2236';
      api.ctx.strokeRect(30, 30, 420, 420);
      api.ctx.beginPath(); api.ctx.moveTo(240, 30); api.ctx.lineTo(240, 450); api.ctx.stroke();
      api.ctx.beginPath(); api.ctx.moveTo(30, 170); api.ctx.lineTo(450, 170); api.ctx.stroke();
      api.ctx.beginPath(); api.ctx.moveTo(30, 310); api.ctx.lineTo(450, 310); api.ctx.stroke();
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(180, 456, 120, 22);
      api.text('CHECK', 240, 472, 15, '#ffffff');
    }
    draw();
    api.click(function(x, y){
      if (done) return;
      if (x >= 180 && x <= 300 && y >= 456 && y <= 478){
        wrong = {};
        var correct = 0, filled = 0, bad = 0;
        for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++){
          if (user[r][c]){ filled++; if (user[r][c] === sol[r][c]) correct++; else { wrong[r + ',' + c] = true; bad++; } }
        }
        api.score(correct);
        if (filled === 36 && bad === 0){ done = true; api.beep(880, 0.2); api.over('Zaighum solved the Sudoku!', 'Zaighum filled all 36 cells correctly.'); return; }
        msg = bad > 0 ? bad + ' wrong — Zaighum, fix the red cells!' : filled + ' / 36 filled, ' + correct + ' correct so far — keep going, Zaighum!';
        api.beep(bad > 0 ? 220 : 660, 0.1);
        draw();
        return;
      }
      var col = Math.floor((x - 30) / 70), row = Math.floor((y - 30) / 70);
      if (col < 0 || col > 5 || row < 0 || row > 5) return;
      sel = [row, col]; draw();
    });
    api.key(function(e){
      if (done || !sel) return;
      var k = e.key;
      if (k >= '1' && k <= '6'){
        if (!given[sel[0]][sel[1]]){ user[sel[0]][sel[1]] = parseInt(k, 10); delete wrong[sel[0] + ',' + sel[1]]; api.beep(600, 0.05); draw(); }
      } else if (k === '0' || k === 'Backspace'){
        if (!given[sel[0]][sel[1]]){ user[sel[0]][sel[1]] = 0; delete wrong[sel[0] + ',' + sel[1]]; draw(); }
      }
    });
  }
}
);
