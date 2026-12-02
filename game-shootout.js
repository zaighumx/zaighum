// Zaighum's Penalty Shootout — professional rebuild (3 Dec 2026).
// Full-body player cut from his 3D-style character sheet (blue #99 kit,
// captain's armband): idle/standing, run-up, left-foot kick, right-foot
// kick, goal celebration, miss reaction. Sunset pitch, Karachi skyline,
// the hiring manager in goal. 5 shots, swaying aim reticle, curved ball
// flight with trail, keeper dives, GOAL / SAVED / Wide, decider 5th shot,
// verdict ending.
window.ZGAMES = window.ZGAMES || [];

var ZVSO = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;

function faceSO(ctx, x, y, r){
  if (typeof window !== 'undefined' && window.drawZaighum){ window.drawZaighum(ctx, x, y, r); return; }
  ctx.fillStyle = '#0e6b5e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold ' + Math.max(10, Math.round(r)) + 'px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('Z', x, y + r * 0.35);
}
function hudSO(ctx, str, x, y, size, color, align){
  ctx.save();
  ctx.font = '700 ' + size + 'px "IBM Plex Sans", system-ui, sans-serif';
  ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.75)'; ctx.shadowBlur = 6;
  ctx.fillStyle = color || '#ffffff';
  ctx.fillText(str, x, y);
  ctx.restore();
}

window.ZGAMES.push(
{
  id: 'penalty-shootout', name: "Zaighum's Penalty Shootout", tag: 'Arcade',
  desc: 'Zaighum takes five penalties past the hiring manager at sunset — idle, run-up, left- and right-foot kicks, celebrations and all. Score 4 to get signed by the bank.',
  play: function(api){
    var ctx = api.ctx, W = 480, H = 480;
    // Goal mouth (far end, near the stands) and penalty spot (near end).
    var GX0 = 130, GX1 = 350, GY0 = 168, GY1 = 282;
    var SPOT = { x: 240, y: 408 };
    var BALL0 = { x: 270, y: 426 }; // ball rests at Zaighum's feet
    var PH = 130; // player draw height
    var shots = 0, goals = 0, done = false;
    var phase = 'aim'; // 'aim' | 'runup' | 'kick' | 'fly' | 'show'
    var results = []; // true = goal, false = saved, 'wide' = wide
    var msg = '', msgColor = '#ffd682';
    var t = 0;
    var ret = { x: 240, y: 222, ox: 0, oy: 0 }; // aim reticle + keyboard offset
    var ball = { x: BALL0.x, y: BALL0.y, r: 13, t: 0 };
    var fly = null; // {sx, sy, cx, cy, ex, ey, dur}
    var trail = [];
    var keeper = { x: 240, y: 268, tx: 240, lean: 0, third: 1 };
    var outcome = null, burstAt = null;
    // Player animation state.
    var player = { pose: 'idle', x: 240, y: 368, runT: 0, kickT: 0, kickPose: 'kickR', slump: 0 };
    var pendingShot = null; // {tx, ty} while running up

    function thirdOf(x){
      if (x < 200) return 0;
      if (x > 280) return 2;
      return 1;
    }
    function thirdX(third){ return [172, 240, 308][third]; }

    function crowd(){
      if (!ZVSO) return;
      var r = ZVSO.rnd(42);
      var cols = ['#f5f0dc', '#ffd682', '#2dd4bf', '#ff7ab8', '#ffffff', '#b78cff'];
      for (var i = 0; i < 130; i++){
        ctx.fillStyle = cols[(r() * cols.length) | 0];
        ctx.globalAlpha = 0.5 + r() * 0.5;
        ctx.fillRect(8 + r() * 464, 206 + r() * 44, 3, 3);
      }
      ctx.globalAlpha = 1;
    }

    function drawPitch(){
      // Green pitch with mowing stripes, from the stands to the bottom.
      var g = ctx.createLinearGradient(0, 288, 0, 480);
      g.addColorStop(0, '#1d7a3a'); g.addColorStop(1, '#0f5c2a');
      ctx.fillStyle = g; ctx.fillRect(0, 288, 480, 192);
      for (var i = 0; i < 6; i++){
        if (i % 2 === 0){ ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(i * 80, 288, 80, 192); }
      }
      // Pitch lines: goal line, penalty box, penalty arc, spot.
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 288); ctx.lineTo(480, 288); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeRect(70, 288, 340, 92);
      ctx.beginPath(); ctx.arc(240, 380, 52, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(SPOT.x, SPOT.y, 4, 0, Math.PI * 2); ctx.fill();
      // Corner flags.
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, 288); ctx.lineTo(14, 262); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(466, 288); ctx.lineTo(466, 262); ctx.stroke();
      ctx.fillStyle = '#ffd682';
      ctx.beginPath(); ctx.moveTo(14, 262); ctx.lineTo(30, 266); ctx.lineTo(14, 271); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(466, 262); ctx.lineTo(450, 266); ctx.lineTo(466, 271); ctx.closePath(); ctx.fill();
    }

    function drawGoal(){
      // Net (behind), posts and crossbar.
      ctx.fillStyle = 'rgba(10, 16, 34, 0.55)';
      ctx.fillRect(GX0, GY0, GX1 - GX0, GY1 - GY0);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
      for (var x = GX0 + 14; x < GX1; x += 14){
        ctx.beginPath(); ctx.moveTo(x, GY0); ctx.lineTo(x, GY1); ctx.stroke();
      }
      for (var y = GY0 + 14; y < GY1; y += 14){
        ctx.beginPath(); ctx.moveTo(GX0, y); ctx.lineTo(GX1, y); ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(GX0, GY1); ctx.lineTo(GX0, GY0); ctx.lineTo(GX1, GY0); ctx.lineTo(GX1, GY1); ctx.stroke();
      ctx.strokeStyle = '#b9975b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(GX0, GY1); ctx.lineTo(GX0, GY0); ctx.lineTo(GX1, GY0); ctx.lineTo(GX1, GY1); ctx.stroke();
    }

    function drawKeeper(){
      var kx = keeper.x, ky = keeper.y;
      ctx.save();
      ctx.translate(kx, ky);
      ctx.rotate(keeper.lean);
      // Gloves first (behind body when diving).
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-16, -14, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(16, -14, 7, 0, Math.PI * 2); ctx.fill();
      // Body: navy shirt, arms out.
      ctx.fillStyle = '#16264d';
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-19, 14, 38, 30);
      ctx.fillStyle = '#0f2236';
      ctx.fillRect(-19, 40, 38, 8);
      // Head with MGR.
      ctx.fillStyle = '#f5f0dc';
      ctx.beginPath(); ctx.arc(0, -6, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#16264d'; ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MGR', 0, -5);
      ctx.restore();
    }

    function drawBall(){
      for (var i = 0; i < trail.length; i++){
        var p = trail[i];
        ctx.globalAlpha = 0.12 + (i / trail.length) * 0.25;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x, p.y, ball.r * (0.5 + 0.4 * i / trail.length), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f2236';
      ctx.beginPath(); ctx.arc(ball.x - ball.r * 0.3, ball.y - ball.r * 0.2, ball.r * 0.28, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ball.x + ball.r * 0.35, ball.y + ball.r * 0.3, ball.r * 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(15,34,54,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.stroke();
    }

    function drawPlayer(){
      // Full-body Zaighum from his character sheet; falls back to his face.
      var hasSprites = (typeof window !== 'undefined' && window.drawPlayer);
      var bob = 0;
      if (player.pose === 'idle') bob = Math.sin(t * 0.004) * 2;
      else if (player.pose === 'run') bob = -Math.abs(Math.sin(player.runT * Math.PI * 3)) * 5;
      if (ZVSO) ZVSO.glowDisc(ctx, player.x, player.y, 62, 'rgba(45, 212, 191, 0.35)');
      ctx.save();
      if (player.pose === 'miss'){
        // Turns his back and slumps on a miss.
        ctx.translate(player.x, player.y + bob + player.slump);
        ctx.rotate(0.05);
        ctx.translate(-player.x, -(player.y + bob + player.slump));
      }
      var drawn = false;
      if (hasSprites) drawn = window.drawPlayer(ctx, player.pose, player.x, player.y + bob, PH);
      if (!drawn) faceSO(ctx, player.x, player.y - 40 + bob, 19);
      ctx.restore();
    }

    function draw(){
      if (ZVSO){ ZVSO.sunset(ctx, W, H); ZVSO.skyline(ctx, W, 200, 5); }
      else api.clear('#1b1040');
      // Stands + crowd + advertising boards.
      ctx.fillStyle = '#120a24'; ctx.fillRect(0, 200, 480, 56);
      crowd();
      ctx.fillStyle = '#0e6b5e'; ctx.fillRect(0, 256, 480, 32);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STATE BANK  •  KMW-7902  •  Rs 60,000', 240, 272);
      drawPitch();
      drawGoal();
      drawKeeper();
      drawPlayer();
      drawBall();
      // Swaying aim reticle (aim phase only).
      if (phase === 'aim'){
        var rx = 240 + Math.sin(t * 0.0016) * 88 + ret.ox;
        var ry = 222 + Math.sin(t * 0.0023) * 34 + ret.oy;
        rx = Math.max(GX0 + 12, Math.min(GX1 - 12, rx));
        ry = Math.max(GY0 + 12, Math.min(GY1 - 12, ry));
        ret.x = rx; ret.y = ry;
        ctx.strokeStyle = '#ffd682'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(rx, ry, 13, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx - 19, ry); ctx.lineTo(rx - 7, ry); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx + 7, ry); ctx.lineTo(rx + 19, ry); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx, ry - 19); ctx.lineTo(rx, ry - 7); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(rx, ry + 7); ctx.lineTo(rx, ry + 19); ctx.stroke();
      }
      // HUD.
      if (ZVSO) ZVSO.neonText(ctx, "ZAIGHUM'S PENALTY SHOOTOUT", 240, 22, 19, '#ffd682');
      else hudSO(ctx, "ZAIGHUM'S PENALTY SHOOTOUT", 240, 22, 19, '#ffd682');
      if (typeof window !== 'undefined' && window.drawPlayer) window.drawPlayer(ctx, 'face', 56, 48, 42);
      hudSO(ctx, 'Shot ' + Math.min(shots + 1, 5) + ' of 5    •    Goals ' + goals, 240, 48, 16, '#ffffff');
      // Result dots.
      for (var d = 0; d < 5; d++){
        ctx.fillStyle = d < results.length ? (results[d] === true ? '#2dd4bf' : (results[d] === false ? '#d64545' : '#9aa5c4')) : 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.arc(200 + d * 20, 452, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(200 + d * 20, 452, 7, 0, Math.PI * 2); ctx.stroke();
      }
      // Hint / result message.
      if (phase === 'aim'){
        if (shots === 4) hudSO(ctx, 'FINAL SHOT — the bank is watching!', 240, 330, 19, '#ffd682');
        else hudSO(ctx, 'Click a spot in the goal — or move the aim with arrows and press Space', 240, 330, 14, '#f5f0dc');
      } else if (msg){
        if (ZVSO) ZVSO.neonText(ctx, msg, 240, 330, 26, msgColor);
        else hudSO(ctx, msg, 240, 330, 26, msgColor);
      }
      if (burstAt) { if (ZVSO) ZVSO.burst(ctx, burstAt.x, burstAt.y, '#ffb347', 18, 3); }
      if (ZVSO) ZVSO.vignette(ctx, W, H);
    }

    function shoot(tx, ty){
      if (done || phase !== 'aim') return;
      pendingShot = { tx: tx, ty: ty };
      // Left-foot kick for the left side of the goal, right-foot for the right.
      player.kickPose = (tx < 240) ? 'kickL' : 'kickR';
      player.pose = 'run'; player.runT = 0;
      phase = 'runup';
      api.beep(160, 0.1, 'triangle');
      draw();
    }

    function launchBall(){
      var tx = pendingShot.tx, ty = pendingShot.ty;
      var inGoal = tx >= GX0 && tx <= GX1 && ty >= GY0 && ty <= GY1;
      var st = thirdOf(tx);
      // The keeper guesses: better odds on central shots.
      var saveChance = st === 1 ? 0.55 : 0.35;
      var saved = inGoal && Math.random() < saveChance;
      keeper.third = saved ? st : (function(){
        var o = [0, 1, 2].filter(function(v){ return v !== st; });
        return o[(Math.random() * o.length) | 0];
      })();
      keeper.tx = thirdX(keeper.third);
      outcome = !inGoal ? 'wide' : (saved ? 'save' : 'goal');
      // Curved flight: control point bowed away from the keeper's dive.
      var bow = (tx < keeper.tx ? -1 : 1) * 26;
      fly = { sx: BALL0.x, sy: BALL0.y, cx: (BALL0.x + tx) / 2 + bow, cy: (BALL0.y + ty) / 2 - 46, ex: tx, ey: ty, dur: 480 };
      ball.t = 0; trail = []; burstAt = null;
      player.pose = player.kickPose; player.kickT = 0;
      player.x = 232; player.y = 402;
      phase = 'kick';
      api.beep(200, 0.12, 'triangle');
      draw();
    }

    function resolveShot(){
      phase = 'show';
      if (outcome === 'goal'){
        goals++; api.score(goals);
        results.push(true);
        msg = 'GOAL!'; msgColor = '#ffd682';
        burstAt = { x: fly.ex, y: fly.ey };
        // Clinching the win on the final shot: the kneeling celebration.
        player.pose = (shots + 1 >= 5 && goals + 1 >= 4) ? 'kneel' : 'celebrate';
        player.x = 240; player.y = 368; player.slump = 0;
        api.beep(880, 0.15);
        api.timeout(function(){ api.beep(1320, 0.25); }, 140);
        api.timeout(function(){ burstAt = { x: 150, y: 200 }; draw(); }, 250);
        api.timeout(function(){ burstAt = { x: 330, y: 200 }; draw(); }, 500);
      } else if (outcome === 'save'){
        results.push(false);
        msg = 'SAVED!'; msgColor = '#ff7a7a';
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(180, 0.3, 'sawtooth');
      } else {
        results.push('wide');
        msg = 'Wide!'; msgColor = '#f5f0dc';
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(240, 0.15, 'sine');
      }
      shots++;
      draw();
      api.timeout(function(){
        burstAt = null;
        if (shots >= 5){
          done = true;
          api.stop();
          api.beep(2200, 0.12); api.timeout(function(){ api.beep(2200, 0.12); }, 180);
          api.timeout(function(){ api.beep(2200, 0.3); }, 360);
          var title, sub;
          if (goals >= 4){ title = 'Signed by the Bank!'; sub = 'Zaighum scored ' + goals + ' of 5 — the State Bank wants him.'; }
          else if (goals >= 2){ title = 'Trialist'; sub = 'Zaighum scored ' + goals + ' of 5 — the bank will call him back for another look.'; }
          else { title = 'Back to Training'; sub = 'Zaighum scored ' + goals + ' of 5 — more practice at the Jauhar ground.'; }
          api.over(title, sub);
          return;
        }
        phase = 'aim';
        keeper.x = 240; keeper.y = 268; keeper.lean = 0; keeper.third = 1;
        ball.x = BALL0.x; ball.y = BALL0.y; ball.r = 13; ball.t = 0;
        trail = []; msg = ''; outcome = null; pendingShot = null;
        player.pose = 'idle'; player.x = 240; player.y = 368; player.slump = 0;
        draw();
      }, 1400);
    }

    api.loop(function(dt){
      t += dt;
      if (phase === 'runup'){
        player.runT += dt / 550;
        var u = Math.min(player.runT, 1);
        player.x = 140 + (215 - 140) * u;
        player.y = 445 + (410 - 445) * u;
        if (player.runT >= 1) launchBall();
      } else if (phase === 'kick'){
        player.kickT += dt;
        if (player.kickT >= 240){ phase = 'fly'; player.pose = 'idle'; player.x = 240; player.y = 368; }
      }
      if ((phase === 'kick' || phase === 'fly') && fly){
        ball.t += dt / fly.dur;
        var u2 = Math.min(ball.t, 1);
        var iu = 1 - u2;
        ball.x = iu * iu * fly.sx + 2 * iu * u2 * fly.cx + u2 * u2 * fly.ex;
        ball.y = iu * iu * fly.sy + 2 * iu * u2 * fly.cy + u2 * u2 * fly.ey;
        ball.r = 13 - 5 * u2;
        trail.push({ x: ball.x, y: ball.y });
        if (trail.length > 8) trail.shift();
        // Keeper dives toward his chosen corner with an ease-out.
        var e = 1 - (1 - u2) * (1 - u2);
        keeper.x = 240 + (keeper.tx - 240) * e;
        keeper.y = 268 - 16 * e;
        keeper.lean = (keeper.tx < 240 ? -1 : keeper.tx > 240 ? 1 : 0) * 0.45 * e;
        if (u2 >= 1) resolveShot();
      }
      draw();
    });

    api.click(function(x, y){
      if (phase === 'aim') shoot(x, y);
    });
    api.key(function(e){
      if (phase !== 'aim') return;
      if (e.key === 'ArrowLeft') ret.ox = Math.max(-90, ret.ox - 16);
      else if (e.key === 'ArrowRight') ret.ox = Math.min(90, ret.ox + 16);
      else if (e.key === 'ArrowUp') ret.oy = Math.max(-40, ret.oy - 12);
      else if (e.key === 'ArrowDown') ret.oy = Math.min(40, ret.oy + 12);
      else if (e.key === ' ' || e.key === 'Enter') shoot(ret.x, ret.y);
    });
    draw();
  }
});
