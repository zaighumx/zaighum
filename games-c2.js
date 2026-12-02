window.ZGAMES = window.ZGAMES || [];
window.ZGAMES.push(
{
  id: 'lucky-7', name: "Zaighum's Lucky 7 Slots", tag: 'Board & Cards',
  desc: 'Zaighum spins the slots on his way to the bank — match 3 to win big!',
  play: function(api){
    var syms = ['7', 'CV', 'JOB', 'SBP', 'Rs'];
    var reels = ['7', '7', '7'], spins = 0, sc = 0, spinning = false, t = 0, acc = 0, lastWin = 0;
    function draw(msg){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 240, 205, 215, 'rgba(185, 151, 91, 0.35)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S LUCKY 7", 240, 60, 28, '#ffd682');
      else api.text("ZAIGHUM'S LUCKY 7", 240, 60, 28, '#0f2236');
      api.text('Zaighum: Rs ' + sc + '   Spins left: ' + (10 - spins), 240, 100, 18, '#ffffff');
      if (ZV) ZV.glowDisc(api.ctx, 44, 60, 34, 'rgba(45, 212, 191, 0.5)');
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 44, 60, 20);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(44, 60, 21, 0, Math.PI * 2); api.ctx.stroke();
      }
      if (lastWin > 0 && ZV) ZV.burst(api.ctx, 240, 205, '#ffd682', 18, 9);
      api.text('Salary goal: Rs ' + sc + ' / Rs 60,000', 240, 296, 15, '#ffd682');
      api.ctx.fillStyle = 'rgba(255,255,255,0.18)'; api.ctx.fillRect(120, 304, 240, 12);
      api.ctx.fillStyle = '#b9975b'; api.ctx.fillRect(120, 304, Math.min(240, 240 * sc / 60000), 12);
      for (var i = 0; i < 3; i++){
        api.ctx.fillStyle = '#ffffff';
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4;
        api.ctx.fillRect(90 + i * 110, 150, 90, 110);
        api.ctx.strokeRect(90 + i * 110, 150, 90, 110);
        api.text(reels[i], 135 + i * 110, 225, reels[i].length > 1 ? 30 : 52, reels[i] === '7' ? '#d64545' : reels[i] === 'JOB' ? '#b9975b' : reels[i] === 'SBP' ? '#0e6b5e' : '#0f2236');
      }
      api.ctx.fillStyle = spinning ? '#94a3b8' : '#b9975b';
      api.ctx.fillRect(170, 320, 140, 52);
      api.ctx.strokeStyle = '#ffd682'; api.ctx.lineWidth = 2; api.ctx.strokeRect(170, 320, 140, 52);
      api.text('SPIN', 240, 355, 24, '#ffffff');
      api.text(msg || 'Zaighum, tap SPIN or press Space', 240, 420, 17, '#ffffff');
      api.text('Match 3 = Rs 10,000 (three 7s = Rs 20,000) · Any pair = Rs 1,000', 240, 448, 14, '#cbd5e1');
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    function spin(){
      if (spinning || spins >= 10) return;
      spinning = true; spins++; t = 0; acc = 0; lastWin = 0;
      api.loop(function(dt){
        acc += dt; t += dt;
        if (acc > 90){
          acc = 0;
          for (var i = 0; i < 3; i++) reels[i] = syms[Math.floor(Math.random() * syms.length)];
          draw('Spinning for Zaighum...');
        }
        if (t > 900){
          api.stop(); spinning = false;
          var win = 0;
          if (reels[0] === reels[1] && reels[1] === reels[2]) win = reels[0] === '7' ? 20000 : 10000;
          else if (reels[0] === reels[1] || reels[1] === reels[2] || reels[0] === reels[2]) win = 1000;
          lastWin = win;
          if (win > 0){ sc += win; api.score(sc); api.beep(880, 0.15, 'triangle'); }
          else api.beep(220, 0.15, 'sawtooth');
          if (spins >= 10) api.over(sc >= 60000 ? 'Zaighum hit his Rs 60,000 salary goal!' : "Zaighum's lucky day ends", 'Zaighum banked Rs ' + sc + ' toward his Rs 60,000 salary');
          else draw(win > 0 ? 'Zaighum won Rs ' + win + '!' : 'No offer yet. Spin again, Zaighum!');
        }
      });
    }
    draw();
    api.click(function(x, y){ if (x > 170 && x < 310 && y > 320 && y < 372) spin(); });
    api.key(function(e){ if (e.key === ' ') spin(); });
  }
},
{
  id: 'spin-wheel', name: "Zaighum's Karachi Wheel", tag: 'Board & Cards',
  desc: 'Zaighum spins the wheel on Shahrah-e-Faisal — dodge the traffic jam slice!',
  play: function(api){
    var vals = [300, 200, 150, 75, 100, 50, 0, 0];
    var labels = ['SBP', 'JOB', 'CALL', 'CV', '100', '50', 'JAM', 'SALES'];
    var cols = ['#0e6b5e', '#b9975b', '#0f2236', '#d64545'];
    var rot = 0, spinning = false, vel = 0, spins = 0, sc = 0, lastWin = 0;
    function draw(msg){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.skyline(api.ctx, api.W, 415, 21, '#12082a'); ZV.glowDisc(api.ctx, 240, 250, 195, 'rgba(185, 151, 91, 0.30)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S KARACHI WHEEL", 240, 50, 24, '#ffd682');
      else api.text("ZAIGHUM'S KARACHI WHEEL", 240, 50, 24, '#0f2236');
      api.text('Zaighum: Rs ' + sc + '   Spins left: ' + (5 - spins), 240, 84, 17, '#ffffff');
      var cx = 240, cy = 250, r = 150;
      for (var i = 0; i < 8; i++){
        var a0 = rot + i * Math.PI / 4, a1 = a0 + Math.PI / 4;
        api.ctx.fillStyle = cols[i % 4];
        api.ctx.beginPath(); api.ctx.moveTo(cx, cy);
        api.ctx.arc(cx, cy, r, a0, a1); api.ctx.closePath(); api.ctx.fill();
        api.ctx.save();
        api.ctx.translate(cx, cy);
        api.ctx.rotate(a0 + Math.PI / 8);
        api.ctx.fillStyle = '#ffffff';
        api.ctx.font = 'bold 18px sans-serif';
        api.ctx.textAlign = 'left'; api.ctx.textBaseline = 'middle';
        api.ctx.fillText(labels[i], r - 62, 0);
        api.ctx.restore();
      }
      if (ZV) ZV.glowDisc(api.ctx, cx, cy, 48, 'rgba(45, 212, 191, 0.5)');
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, cx, cy, 26);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(cx, cy, 27, 0, Math.PI * 2); api.ctx.stroke();
      }
      else { api.ctx.fillStyle = '#0f2236'; api.ctx.beginPath(); api.ctx.arc(cx, cy, 18, 0, Math.PI * 2); api.ctx.fill(); }
      api.ctx.fillStyle = '#d64545';
      api.ctx.beginPath(); api.ctx.moveTo(cx - 12, cy - r - 14); api.ctx.lineTo(cx + 12, cy - r - 14); api.ctx.lineTo(cx, cy - r + 8); api.ctx.closePath(); api.ctx.fill();
      if (lastWin > 0 && ZV) ZV.burst(api.ctx, cx, cy, '#ffd682', 16, 7);
      api.ctx.fillStyle = spinning ? '#94a3b8' : '#b9975b';
      api.ctx.fillRect(170, 420, 140, 48);
      api.ctx.strokeStyle = '#ffd682'; api.ctx.lineWidth = 2; api.ctx.strokeRect(170, 420, 140, 48);
      api.text('SPIN', 240, 452, 22, '#ffffff');
      if (msg) api.text(msg, 240, 406, 16, '#ffffff');
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    function spin(){
      if (spinning || spins >= 5) return;
      spinning = true; spins++; lastWin = 0;
      vel = 10 + Math.random() * 6;
      api.loop(function(dt){
        rot += vel * dt / 1000;
        vel *= 0.97;
        draw();
        if (vel < 0.15){
          api.stop(); spinning = false;
          var ang = ((-rot - Math.PI / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          var idx = Math.floor(ang / (Math.PI / 4)) % 8;
          var v = vals[idx];
          lastWin = v;
          if (v > 0){ sc += v; api.score(sc); api.beep(880, 0.15, 'triangle'); }
          else api.beep(220, 0.3, 'sawtooth');
          if (spins >= 5) api.over('The wheel stops for Zaighum', 'Zaighum collected Rs ' + sc);
          else {
            var lm = ['State Bank! +Rs 300 for Zaighum!', 'Offer letter! +Rs 200 for Zaighum!', 'Interview call! +Rs 150 for Zaighum!', 'CV shortlisted! +Rs 75 for Zaighum!', '+Rs 100 for Zaighum!', '+Rs 50 for Zaighum!', 'Traffic jam on Shahrah-e-Faisal! Zero rupees.', 'Sales offer! Zaighum says no — Rs 0.'];
            draw(lm[idx]);
          }
        }
      });
    }
    draw();
    api.click(function(x, y){ if (x > 170 && x < 310 && y > 420 && y < 468) spin(); });
    api.key(function(e){ if (e.key === ' ') spin(); });
  }
},
{
  id: 'darts-lite', name: "Zaighum's Darts", tag: 'Board & Cards',
  desc: "Zaighum throws darts at the bank's target board — 5 darts, highest total wins.",
  play: function(api){
    var rings = [[100, 1], [80, 5], [60, 10], [40, 25], [20, 50]];
    var cols = ['#0f2236', '#ffffff', '#d64545', '#ffffff', '#b9975b'];
    var t = 0, darts = 0, sc = 0, cx = 240, cy = 220, tx = 240, ty = 220, lastMsg = '', lastPts = 0;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.sunset(api.ctx, api.W, api.H); ZV.skyline(api.ctx, api.W, 470, 33, '#160a2e'); ZV.palm(api.ctx, 28, 470, 0.9); ZV.palm(api.ctx, 454, 470, 0.8); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S DARTS", 240, 50, 28, '#ffd682');
      else api.text("ZAIGHUM'S DARTS", 240, 50, 28, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(70, 66, 340, 30);
      api.text('Zaighum: Rs ' + sc + '   Darts left: ' + (5 - darts), 240, 82, 17, '#ffffff');
      if (ZV) ZV.glowDisc(api.ctx, cx, cy, 130, 'rgba(255, 214, 130, 0.25)');
      for (var i = 0; i < 5; i++){
        api.ctx.fillStyle = cols[i];
        api.ctx.beginPath(); api.ctx.arc(cx, cy, rings[i][0], 0, Math.PI * 2); api.ctx.fill();
      }
      var ringNames = ['APPLIED', 'SHORTLIST', 'TEST', 'INTERVIEW', 'OFFER'];
      var ringCols = ['#ffffff', '#0f2236', '#ffffff', '#0f2236', '#0f2236'];
      for (var j = 0; j < 5; j++){
        api.text(ringNames[j], cx, cy - rings[j][0] + 13, 10, ringCols[j]);
      }
      api.ctx.strokeStyle = '#0e6b5e'; api.ctx.lineWidth = 2;
      api.ctx.beginPath(); api.ctx.moveTo(tx - 16, ty); api.ctx.lineTo(tx + 16, ty); api.ctx.stroke();
      api.ctx.beginPath(); api.ctx.moveTo(tx, ty - 16); api.ctx.lineTo(tx, ty + 16); api.ctx.stroke();
      api.ctx.beginPath(); api.ctx.arc(tx, ty, 10, 0, Math.PI * 2); api.ctx.stroke();
      if (lastPts >= 50 && ZV) ZV.burst(api.ctx, cx, cy, '#ffd682', 18, 11);
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(50, 366, 380, 26);
      api.text('OFFER 50 · INTERVIEW 25 · TEST 10 · SHORTLIST 5 · APPLIED 1', 240, 380, 15, '#ffffff');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(50, 404, 380, 30);
      api.text(lastMsg || 'Zaighum, click anywhere to throw a dart', 240, 420, 18, lastMsg ? '#2dd4bf' : '#ffffff');
      if (ZV) ZV.glowDisc(api.ctx, 52, 436, 32, 'rgba(45, 212, 191, 0.5)');
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 52, 436, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(52, 436, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('Zaighum', 52, 464, 11, '#ffd682');
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    api.loop(function(dt){
      t += dt;
      tx = 240 + 130 * Math.sin(t / 520);
      ty = 220 + 95 * Math.sin(t / 340 + 1);
      draw();
    });
    api.click(function(){
      if (darts >= 5) return;
      darts++;
      var d = Math.hypot(tx - cx, ty - cy), pts = 0;
      for (var i = 4; i >= 0; i--){ if (d <= rings[i][0]){ pts = rings[i][1]; break; } }
      lastPts = pts; sc += pts; api.score(sc);
      if (pts >= 25) api.beep(880, 0.12, 'triangle');
      else if (pts > 0) api.beep(520, 0.08);
      else api.beep(220, 0.15, 'sawtooth');
      lastMsg = pts > 0 ? 'Hit! +Rs ' + pts + ' for Zaighum' : 'Zaighum missed the board!';
      if (darts >= 5){ api.stop(); api.over("Zaighum's darts done", 'Zaighum scored Rs ' + sc); }
      else draw();
    });
  }
},
{
  id: 'bowling-lite', name: "Zaighum's Bowling", tag: 'Board & Cards',
  desc: 'Zaighum bowls at the Gulshan lanes — knock down all 10 pins for a strike!',
  play: function(api){
    var frame = 1, sc = 0, phase = 'aim', aimX = 240, power = 50, t = 0, msg = '', lastFallen = 0;
    var pinPos = [];
    (function(){
      var rows = [1, 2, 3, 4], y = 110;
      for (var r = 0; r < 4; r++){
        for (var c = 0; c < rows[r]; c++) pinPos.push({ x: 240 + (c - (rows[r] - 1) / 2) * 34, y: y });
        y += 30;
      }
    })();
    var pins = [];
    function resetPins(){ pins = pinPos.map(function(p){ return { x: p.x, y: p.y, down: false }; }); }
    resetPins();
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.sunset(api.ctx, api.W, api.H); ZV.skyline(api.ctx, api.W, 470, 44, '#160a2e'); ZV.palm(api.ctx, 26, 470, 0.9); ZV.palm(api.ctx, 456, 470, 0.8); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S BOWLING", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S BOWLING", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(70, 64, 340, 30);
      api.text('Frame ' + frame + ' of 5   Zaighum: ' + sc + ' letters', 240, 80, 17, '#ffffff');
      api.ctx.fillStyle = '#ffffff';
      api.ctx.fillRect(120, 100, 240, 260);
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3; api.ctx.strokeRect(120, 100, 240, 260);
      pins.forEach(function(p){
        if (p.down){
          api.ctx.fillStyle = '#cbd5e1';
          api.ctx.fillRect(p.x - 9, p.y - 6, 18, 12);
        } else {
          api.ctx.fillStyle = '#ffffff';
          api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2;
          api.ctx.fillRect(p.x - 9, p.y - 7, 18, 14);
          api.ctx.strokeRect(p.x - 9, p.y - 7, 18, 14);
          api.ctx.beginPath(); api.ctx.moveTo(p.x - 9, p.y - 7); api.ctx.lineTo(p.x, p.y); api.ctx.lineTo(p.x + 9, p.y - 7); api.ctx.stroke();
          api.ctx.fillStyle = '#d64545';
          api.ctx.beginPath(); api.ctx.arc(p.x, p.y + 2, 3, 0, Math.PI * 2); api.ctx.fill();
        }
      });
      if (phase === 'result' && lastFallen === 10 && ZV) ZV.burst(api.ctx, 240, 230, '#ffd682', 20, 13);
      if (phase === 'aim'){
        api.ctx.strokeStyle = '#d64545'; api.ctx.lineWidth = 3;
        api.ctx.beginPath(); api.ctx.moveTo(aimX, 100); api.ctx.lineTo(aimX, 360); api.ctx.stroke();
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(90, 386, 300, 28);
        api.text('Zaighum, click to lock your aim', 240, 400, 17, '#ffffff');
      } else if (phase === 'power'){
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.7)'; api.ctx.fillRect(120, 390, 240, 22);
        api.ctx.fillStyle = power > 70 ? '#d64545' : '#0e6b5e';
        api.ctx.fillRect(120, 390, 240 * power / 100, 22);
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(90, 416, 300, 28);
        api.text('Click to roll, Zaighum! Power: ' + Math.round(power), 240, 430, 17, '#ffffff');
      } else {
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(60, 394, 360, 28);
        api.text(msg, 240, 408, 18, '#2dd4bf');
        api.text("Click for Zaighum's next frame", 240, 440, 16, '#ffffff');
      }
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(120, 362, 240, 24);
      api.text('Rejection letters ahead!', 240, 374, 15, '#ff8a8a');
      if (ZV) ZV.glowDisc(api.ctx, 52, 438, 32, 'rgba(45, 212, 191, 0.5)');
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 52, 438, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(52, 438, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('Zaighum', 52, 464, 11, '#ffd682');
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    api.loop(function(dt){
      t += dt;
      if (phase === 'aim') aimX = 240 + 110 * Math.sin(t / 450);
      else if (phase === 'power') power = 50 + 50 * Math.sin(t / 280);
      draw();
    });
    api.click(function(){
      if (phase === 'aim'){ phase = 'power'; return; }
      if (phase === 'power'){
        var fallen = 0;
        pins.forEach(function(p){
          if (!p.down && Math.abs(p.x - aimX) < 20 + power * 0.55 && Math.random() < 0.85){ p.down = true; fallen++; }
        });
        lastFallen = fallen; sc += fallen; api.score(sc);
        if (fallen === 10){ msg = 'STRIKE! Zaighum knocked down all 10 rejection letters!'; api.beep(880, 0.2, 'triangle'); }
        else if (fallen > 0){ msg = 'Zaighum knocked down ' + fallen + ' rejection letter' + (fallen > 1 ? 's' : '') + '!'; api.beep(660, 0.1); }
        else { msg = 'Gutter ball! The rejection letters still stand.'; api.beep(220, 0.2, 'sawtooth'); }
        phase = 'result';
        return;
      }
      frame++;
      if (frame > 5){ api.stop(); api.over("Zaighum's bowling ends", 'Zaighum knocked down ' + sc + ' of 50 rejection letters'); }
      else { resetPins(); phase = 'aim'; }
    });
  }
},
{
  id: 'golf-putt', name: "Zaighum's Mini Golf", tag: 'Board & Cards',
  desc: 'Zaighum putts across the Clifton green — sink the ball to reach the bank.',
  play: function(api){
    var hole = 1, sc = 0, putts = 0;
    var ball = { x: 70, y: 400 }, cup = { x: 380, y: 140 };
    var ang = 0, charging = false, power = 0, moving = false, vx = 0, vy = 0;
    var fx = { x: 0, y: 0, t: 0 };
    function newHole(){
      cup.x = 300 + Math.random() * 130; cup.y = 110 + Math.random() * 120;
      ball.x = 70; ball.y = 400; vx = 0; vy = 0; moving = false; charging = false; power = 0; putts = 0;
      ang = Math.atan2(cup.y - ball.y, cup.x - ball.x);
    }
    newHole();
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.sunset(api.ctx, api.W, api.H); ZV.skyline(api.ctx, api.W, 470, 55, '#160a2e'); ZV.palm(api.ctx, 24, 470, 0.85); ZV.palm(api.ctx, 458, 470, 0.8); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S MINI GOLF", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S MINI GOLF", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(40, 64, 400, 30);
      api.text('Hole ' + hole + ' of 5   Zaighum: Rs ' + sc + '   Putts: ' + putts, 240, 80, 17, '#ffffff');
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.beginPath(); api.ctx.ellipse(240, 280, 210, 160, 0, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.fillStyle = '#b9975b';
      api.ctx.fillRect(cup.x - 17, cup.y - 42, 34, 30);
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(cup.x - 17, cup.y - 46, 34, 5);
      for (var ci = -1; ci <= 1; ci++){ api.ctx.fillRect(cup.x + ci * 11 - 2, cup.y - 38, 4, 24); }
      api.ctx.fillStyle = '#0f2236';
      api.ctx.beginPath(); api.ctx.arc(cup.x, cup.y, 12, 0, Math.PI * 2); api.ctx.fill();
      api.text('SBP', cup.x, cup.y + 28, 11, '#ffffff');
      if (!moving){
        api.ctx.strokeStyle = 'rgba(255,255,255,0.7)'; api.ctx.lineWidth = 2; api.ctx.setLineDash([6, 6]);
        api.ctx.beginPath(); api.ctx.moveTo(ball.x, ball.y);
        api.ctx.lineTo(ball.x + Math.cos(ang) * 70, ball.y + Math.sin(ang) * 70); api.ctx.stroke();
        api.ctx.setLineDash([]);
      }
      if (ZV) ZV.glowDisc(api.ctx, ball.x, ball.y, 24, 'rgba(45, 212, 191, 0.5)');
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, ball.x, ball.y, 11);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(ball.x, ball.y, 12, 0, Math.PI * 2); api.ctx.stroke();
      }
      else { api.ctx.fillStyle = '#ffffff'; api.ctx.beginPath(); api.ctx.arc(ball.x, ball.y, 9, 0, Math.PI * 2); api.ctx.fill(); }
      if (fx.t > 0 && ZV) ZV.burst(api.ctx, fx.x, fx.y, '#ffd682', 18, 15);
      if (charging){
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.7)'; api.ctx.fillRect(120, 434, 240, 20);
        api.ctx.fillStyle = power > 70 ? '#d64545' : '#b9975b';
        api.ctx.fillRect(120, 434, 240 * power / 100, 20);
      }
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.55)'; api.ctx.fillRect(30, 456, 420, 22);
      api.text('Aim with arrows · Space to putt — sink it into the State Bank!', 240, 467, 15, '#ffffff');
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    api.loop(function(dt){
      if (fx.t > 0) fx.t--;
      if (charging){ power += dt / 12; if (power > 100) power = 0; }
      if (moving){
        ball.x += vx * dt / 16; ball.y += vy * dt / 16;
        vx *= 0.97; vy *= 0.97;
        var d = Math.hypot(ball.x - cup.x, ball.y - cup.y);
        if (d < 14){
          moving = false;
          fx.x = cup.x; fx.y = cup.y; fx.t = 24;
          sc += Math.max(20, 100 - (putts - 1) * 20); api.score(sc); api.beep(880, 0.2, 'triangle');
          if (hole >= 5){ api.stop(); api.over("Zaighum's round finished", 'Zaighum scored Rs ' + sc); }
          else { hole++; newHole(); }
        } else if (Math.hypot(vx, vy) < 0.3 || ball.x < 20 || ball.x > 460 || ball.y < 20 || ball.y > 460){
          moving = false;
          if (ball.x < 20 || ball.x > 460 || ball.y < 20 || ball.y > 460){ ball.x = 70; ball.y = 400; }
        }
      }
      draw();
    });
    api.key(function(e){
      if (moving) return;
      if (e.key === 'ArrowLeft') ang -= 0.08;
      else if (e.key === 'ArrowRight') ang += 0.08;
      else if (e.key === ' '){
        if (!charging){ charging = true; power = 0; }
        else {
          charging = false; moving = true; putts++;
          var sp = 2 + power / 10;
          vx = Math.cos(ang) * sp; vy = Math.sin(ang) * sp;
          api.beep(440, 0.08);
        }
      }
    });
    draw();
  }
},
{
  id: 'karachi-quiz', name: "Zaighum's Karachi Quiz", tag: 'Quiz',
  desc: "Prove you know Zaighum's city — 10 questions about Karachi, his home.",
  play: function(api){
    var Q = [
      { q: 'Karachi is the capital of which province?', o: ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan'], a: 1 },
      { q: 'Which beach is famous in Karachi?', o: ['Clifton', 'Murree', 'Hingol', 'Thar'], a: 0 },
      { q: 'The Quaid-e-Azam mausoleum is called?', o: ['Badshahi Mosque', 'Mazar-e-Quaid', 'Minar-e-Pakistan', 'Faisal Mosque'], a: 1 },
      { q: 'Karachi airport is named after?', o: ['Allama Iqbal', 'Liaquat Ali Khan', 'Muhammad Ali Jinnah', 'Ayub Khan'], a: 2 },
      { q: 'Which is the main seaport of Karachi?', o: ['Port Qasim', 'Karachi Port', 'Gwadar Port', 'Pasni Port'], a: 1 },
      { q: 'Karachi was the capital of Pakistan until?', o: ['1947', '1951', '1959', '1971'], a: 2 },
      { q: 'Which river flows through Karachi?', o: ['Indus', 'Ravi', 'Lyari', 'Chenab'], a: 2 },
      { q: 'Burns Road in Karachi is famous for?', o: ['Food', 'Textiles', 'Fishing', 'Gold'], a: 0 },
      { q: 'Which is the tallest building in Karachi?', o: ['Bahria Icon Tower', 'HBL Plaza', 'UBL Tower', 'Ocean Tower'], a: 0 },
      { q: 'What is the old name of Karachi?', o: ['Kolachi', 'Karach', 'Korangi', 'Kiamari'], a: 0 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S KARACHI QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S KARACHI QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's Karachi test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'pakistan-quiz', name: "Zaighum's Pakistan Quiz", tag: 'Quiz',
  desc: "Zaighum's challenge — 10 questions about his country, Pakistan.",
  play: function(api){
    var Q = [
      { q: 'What is the capital of Pakistan?', o: ['Lahore', 'Karachi', 'Islamabad', 'Peshawar'], a: 2 },
      { q: 'Pakistan became independent in?', o: ['1945', '1947', '1948', '1950'], a: 1 },
      { q: 'What is the national language?', o: ['Punjabi', 'Urdu', 'English', 'Sindhi'], a: 1 },
      { q: 'The national animal of Pakistan is?', o: ['Lion', 'Markhor', 'Tiger', 'Leopard'], a: 1 },
      { q: 'Which is the largest province by area?', o: ['Punjab', 'Sindh', 'KPK', 'Balochistan'], a: 3 },
      { q: 'The national flower of Pakistan is?', o: ['Rose', 'Jasmine', 'Tulip', 'Lily'], a: 1 },
      { q: 'What is the currency of Pakistan?', o: ['Dinar', 'Rupee', 'Taka', 'Riyal'], a: 1 },
      { q: 'The highest mountain in Pakistan is?', o: ['Nanga Parbat', 'K2', 'Mount Everest', 'Broad Peak'], a: 1 },
      { q: 'The national sport of Pakistan is?', o: ['Cricket', 'Hockey', 'Squash', 'Football'], a: 1 },
      { q: 'The longest river in Pakistan is?', o: ['Indus', 'Ravi', 'Jhelum', 'Chenab'], a: 0 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S PAKISTAN QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S PAKISTAN QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's Pakistan test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'banking-quiz', name: "Zaighum's Banking Quiz", tag: 'Quiz',
  desc: "Zaighum's dream-job test — 10 questions about banking, his field.",
  play: function(api){
    var Q = [
      { q: 'What is the central bank of Pakistan?', o: ['National Bank', 'State Bank of Pakistan', 'Habib Bank', 'Meezan Bank'], a: 1 },
      { q: 'What does ATM stand for?', o: ['Automatic Teller Machine', 'Automated Teller Machine', 'Any Time Money', 'Auto Transfer Machine'], a: 1 },
      { q: 'What does KYC stand for?', o: ['Know Your Customer', 'Keep Your Cash', 'Know Your Card', 'Key Yearly Check'], a: 0 },
      { q: 'A cheque is what kind of document?', o: ['A loan paper', 'A written payment order', 'A bank card', 'A tax form'], a: 1 },
      { q: 'What do banks pay you on savings?', o: ['Tax', 'Interest', 'Fees', 'Rent'], a: 1 },
      { q: 'IBAN is used to identify what?', o: ['A bank branch', 'A bank account', 'A credit score', 'A currency'], a: 1 },
      { q: 'Which account is for daily use?', o: ['Fixed deposit', 'Current account', 'Savings bond', 'Locker'], a: 1 },
      { q: 'What is a debit card?', o: ['Borrows bank money', 'Spends your own money', 'A credit line', 'A gift card'], a: 1 },
      { q: 'What is the main job of a bank?', o: ['Sell gold', 'Take deposits and lend', 'Print money', 'Run shops'], a: 1 },
      { q: 'A loan is money that you?', o: ['Save', 'Borrow and repay', 'Invest free', 'Gift'], a: 1 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S BANKING QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S BANKING QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's banking test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'cricket-quiz', name: "Zaighum's Cricket Quiz", tag: 'Quiz',
  desc: "Zaighum's cricket challenge — 10 questions, howzat for a test?",
  play: function(api){
    var Q = [
      { q: 'How many players are on a cricket team?', o: ['9', '10', '11', '12'], a: 2 },
      { q: 'How many balls are in one over?', o: ['4', '5', '6', '8'], a: 2 },
      { q: 'Pakistan won the World Cup in?', o: ['1987', '1992', '1999', '2011'], a: 1 },
      { q: 'A batsman out on zero is called a?', o: ['Duck', 'Goose', 'Egg', 'Zero'], a: 0 },
      { q: 'A ball hit over the rope is worth?', o: ['4 runs', '5 runs', '6 runs', '8 runs'], a: 2 },
      { q: 'Three wickets in three balls is a?', o: ['Triple', 'Hat-trick', 'Treble', 'Streak'], a: 1 },
      { q: 'The Ashes is played by England and?', o: ['India', 'Australia', 'South Africa', 'New Zealand'], a: 1 },
      { q: 'How many stumps are on the pitch?', o: ['2', '3', '4', '5'], a: 1 },
      { q: 'Gaddafi Stadium is in which city?', o: ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi'], a: 1 },
      { q: 'Who is called the Little Master?', o: ['Sachin Tendulkar', 'Brian Lara', 'Ricky Ponting', 'Virat Kohli'], a: 0 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S CRICKET QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S CRICKET QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's cricket test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'gk-quiz', name: "Zaighum's General Knowledge Quiz", tag: 'Quiz',
  desc: "Zaighum's general knowledge challenge — 10 questions from around the world.",
  play: function(api){
    var Q = [
      { q: 'What is the largest planet?', o: ['Mars', 'Saturn', 'Jupiter', 'Neptune'], a: 2 },
      { q: 'What is the chemical symbol for water?', o: ['O2', 'CO2', 'H2O', 'NaCl'], a: 2 },
      { q: 'How many continents are there?', o: ['5', '6', '7', '8'], a: 2 },
      { q: 'What is the fastest land animal?', o: ['Lion', 'Cheetah', 'Horse', 'Deer'], a: 1 },
      { q: 'What is the capital of France?', o: ['Rome', 'Paris', 'Madrid', 'Berlin'], a: 1 },
      { q: 'How many days are in a leap year?', o: ['365', '366', '364', '367'], a: 1 },
      { q: 'What is the largest ocean?', o: ['Atlantic', 'Indian', 'Arctic', 'Pacific'], a: 3 },
      { q: 'Who wrote Romeo and Juliet?', o: ['Shakespeare', 'Dickens', 'Austen', 'Twain'], a: 0 },
      { q: 'Water boils at what temperature?', o: ['90 C', '95 C', '100 C', '120 C'], a: 2 },
      { q: 'How many minutes are in one hour?', o: ['30', '45', '60', '90'], a: 2 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S GK QUIZ", 240, 46, 24, '#ffd682');
      else api.text("ZAIGHUM'S GK QUIZ", 240, 46, 24, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's GK test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'math-quiz', name: "Zaighum's Math Quiz", tag: 'Quiz',
  desc: 'Zaighum counts rupees fast — 10 quick maths questions for the counter.',
  play: function(api){
    var Q = [
      { q: 'What is 7 + 8?', o: ['14', '15', '16', '17'], a: 1 },
      { q: 'What is 9 x 6?', o: ['52', '54', '56', '48'], a: 1 },
      { q: 'What is 100 - 37?', o: ['63', '67', '73', '53'], a: 0 },
      { q: 'What is 12 x 12?', o: ['124', '132', '144', '142'], a: 2 },
      { q: 'What is 56 / 8?', o: ['6', '7', '8', '9'], a: 1 },
      { q: 'What is 15 + 26?', o: ['41', '39', '43', '31'], a: 0 },
      { q: 'What is 8 x 7?', o: ['54', '56', '48', '64'], a: 1 },
      { q: 'What is 144 / 12?', o: ['11', '12', '13', '14'], a: 1 },
      { q: 'What is 25 + 25?', o: ['40', '45', '50', '55'], a: 2 },
      { q: 'What is 9 x 9?', o: ['79', '81', '89', '91'], a: 1 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S MATH QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S MATH QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's maths test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
},
{
  id: 'english-quiz', name: "Zaighum's English Words Quiz", tag: 'Quiz',
  desc: 'Zaighum polishes his English for the interview — 10 vocabulary questions.',
  play: function(api){
    var Q = [
      { q: 'What is a synonym of happy?', o: ['Sad', 'Joyful', 'Angry', 'Tired'], a: 1 },
      { q: 'What is the opposite of brave?', o: ['Bold', 'Cowardly', 'Strong', 'Calm'], a: 1 },
      { q: 'Benevolent means?', o: ['Cruel', 'Kind', 'Rich', 'Fast'], a: 1 },
      { q: 'What is the past tense of go?', o: ['Goed', 'Went', 'Gone', 'Goes'], a: 1 },
      { q: 'Which word is a noun?', o: ['Run', 'Quickly', 'Karachi', 'Blue'], a: 2 },
      { q: 'Enormous means?', o: ['Tiny', 'Very large', 'Round', 'Heavy'], a: 1 },
      { q: 'What is the opposite of ancient?', o: ['Old', 'Modern', 'Rusty', 'Big'], a: 1 },
      { q: 'Which spelling is correct?', o: ['Beautifull', 'Beautiful', 'Beautifel', 'Beutiful'], a: 1 },
      { q: 'Honest means?', o: ['Truthful', 'Clever', 'Rich', 'Lucky'], a: 0 },
      { q: 'What is the plural of child?', o: ['Childs', 'Childes', 'Children', 'Childrens'], a: 2 }
    ];
    var i = 0, sc = 0, lock = false, pick = -1;
    function draw(){
      var ZV = window.ZV;
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.glowDisc(api.ctx, 46, 84, 38, 'rgba(45, 212, 191, 0.45)'); }
      else api.clear();
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S ENGLISH QUIZ", 240, 46, 26, '#ffd682');
      else api.text("ZAIGHUM'S ENGLISH QUIZ", 240, 46, 26, '#0f2236');
      api.ctx.fillStyle = 'rgba(15, 34, 54, 0.65)';
      api.ctx.fillRect(36, 104, 408, 44);
      api.ctx.strokeStyle = 'rgba(255, 214, 130, 0.55)'; api.ctx.lineWidth = 1;
      api.ctx.strokeRect(36, 104, 408, 44);
      if (window.drawZaighum){
        window.drawZaighum(api.ctx, 46, 84, 18);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(46, 84, 19, 0, Math.PI * 2); api.ctx.stroke();
      }
      api.text('ZAIGHUM', 46, 112, 11, '#ffd682');
      api.text('Question ' + (i + 1) + ' of 10   Zaighum: ' + sc + ' pts', 240, 84, 16, '#ffffff');
      api.text(Q[i].q, 240, 127, 19, '#ffffff');
      for (var k = 0; k < 4; k++){
        var y = 190 + k * 62;
        api.ctx.fillStyle = pick >= 0 ? (k === Q[i].a ? '#0e6b5e' : (k === pick ? '#d64545' : 'rgba(255,255,255,0.12)')) : 'rgba(255,255,255,0.10)';
        api.ctx.strokeStyle = pick >= 0 && k === Q[i].a ? '#2dd4bf' : 'rgba(255,255,255,0.35)'; api.ctx.lineWidth = 1;
        api.ctx.fillRect(60, y - 24, 360, 48);
        api.ctx.strokeRect(60, y - 24, 360, 48);
        api.text('ABCD'[k] + ') ' + Q[i].o[k], 240, y + 1, 18, '#ffffff');
      }
      if (pick >= 0){
        if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 200, '#ffd682', 16, 5);
        if (window.drawZaighum){
          window.drawZaighum(api.ctx, 46, 452, 14);
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
          api.ctx.beginPath(); api.ctx.arc(46, 452, 15, 0, Math.PI * 2); api.ctx.stroke();
        }
        api.text(pick === Q[i].a ? "Zaighum says correct! +10" : "Zaighum missed it! Answer: " + Q[i].o[Q[i].a], 240, 452, 18, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    draw();
    api.click(function(x, y){
      if (lock || i >= 10) return;
      var k = Math.floor((y - 166) / 62);
      if (k < 0 || k > 3) return;
      lock = true; pick = k;
      if (k === Q[i].a){ sc += 10; api.score(sc); api.beep(660, 0.08); }
      else api.beep(220, 0.2, 'sawtooth');
      draw();
      api.timeout(function(){
        i++; pick = -1; lock = false;
        if (i >= 10) api.over("Zaighum's English test done", 'Zaighum scored ' + sc + ' out of 100');
        else draw();
      }, 900);
    });
  }
}
);
