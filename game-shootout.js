// Zaighum's Penalty Shootout — fun-first rebuild (3 Dec 2026).
// Full-body player cut from his 3D-style character sheet (blue #99 kit,
// captain's armband): idle/standing, run-up, left-foot kick, right-foot
// kick, goal celebration, miss reaction. Sunset pitch, Karachi skyline,
// the hiring manager in goal — a proper articulated keeper with a real
// dive, a spinning ball with a ground shadow, goal juice (shake, confetti,
// crowd), and now SKILL shooting: click to lock the aim, then lock the
// power on a fast-sweeping bar. The keeper telegraphs his dive with a
// visible lean and shuffle — strike when he leans the wrong way. Weak
// shots get saved, perfect rockets cannot be stopped, overhits balloon
// over the bar, and shots on the woodwork clang off the post. Score 4 of
// 5 to reach the next round against a quicker keeper; the run ends when a
// round falls short. 5 shots per round, commentary lines, verdict ending.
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
  desc: 'Two clicks to shoot: lock your aim, then time the power bar. The keeper telegraphs his dive — strike when he leans the wrong way. Score 4 of 5 to reach the next round against a quicker keeper.',
  play: function(api){
    var ctx = api.ctx, W = 480, H = 480;
    // Goal mouth (far end, near the stands) and penalty spot (near end).
    var GX0 = 130, GX1 = 350, GY0 = 168, GY1 = 282;
    var SPOT = { x: 240, y: 408 };
    var BALL0 = { x: 270, y: 426 }; // ball rests at Zaighum's feet
    var PH = 130; // player draw height
    var shots = 0, goals = 0, done = false;
    var round = 1, roundsWon = 0, totalGoals = 0, totalShots = 0;
    var phase = 'aim'; // 'aim' | 'power' | 'runup' | 'kick' | 'fly' | 'show' | 'break'
    var results = []; // true = goal, false = saved, 'wide' = wide / post / overhit
    var msg = '', msgColor = '#ffd682';
    var t = 0;
    var ret = { x: 240, y: 222, ox: 0, oy: 0 }; // aim reticle + keyboard offset
    var ball = { x: BALL0.x, y: BALL0.y, r: 13, t: 0, spin: 0 };
    var fly = null; // {sx, sy, cx, cy, ex, ey, dur}
    var trail = [];
    var keeper = { x: 240, y: 268, tx: 240, ty: 252, lean: 0, leanT: 0, e: 0, third: 1, lockLean: 0, lockX: 240 };
    var outcome = null, burstAt = null;
    // Juice state.
    var shake = 0; // screen-shake magnitude (px), decays in the loop
    var crowdEnergy = 0; // >0 cheering (crowd jumps), <0 slumped (crowd greys out)
    var confetti = [];
    var confettiSeed = 0;
    var ballInNet = false, rippleStart = 0;
    // Player animation state.
    var player = { pose: 'idle', x: 240, y: 368, runT: 0, kickT: 0, kickPose: 'kickR', slump: 0 };
    var pendingShot = null; // {tx, ty, power} while aiming / running up
    // Power bar state: the needle sweeps 0 -> 1 -> 0, one way per 700ms.
    var power = { p: 0, dir: 1 };
    var breakTitle = '', breakSub = '';
    // Commentary lines — picked deterministically by shot count so every
    // shot reads differently without a random roll deciding the outcome.
    var GOAL_LINES = ['GOAL! Top bins!', 'GOAL! Clinical finish!', 'GOAL! What a strike!', 'GOAL! Buried in the corner!', 'GOAL! No chance for the keeper!', 'GOAL! Beaten all ends up!'];
    var ROCKET_LINES = ['GOAL! An absolute rocket!', 'GOAL! Unstoppable — top corner!', 'GOAL! He leathered it in!'];
    var SAVE_LINES = ['SAVED! Keeper read it like a book!', 'SAVED! What a stop!', 'SAVED! The keeper had it covered!', 'SAVED! Denied by the big gloves!'];
    var WIDE_LINES = ['Wide! Inches away!', 'Wide! The bank groans!', 'Wide! Dragged it past the post!'];
    var POST_LINES = ['Off the woodwork!', 'CLANG! Off the post!', 'So close — the post denies him!'];
    var OVER_LINES = ['Too much power — over the bar!', 'Over the bar and into Row Z!', 'He smashed it into the stands!'];
    function pickLine(lines){ return lines[totalShots % lines.length]; }

    function thirdOf(x){
      if (x < 200) return 0;
      if (x > 280) return 2;
      return 1;
    }
    function thirdX(third){ return [172, 240, 308][third]; }

    // Power zones on the bar: weak < 0.25, good < 0.70, perfect < 0.85,
    // overhit above that.
    function powerZone(p){
      if (p < 0.25) return 'weak';
      if (p < 0.70) return 'good';
      if (p < 0.85) return 'perfect';
      return 'over';
    }
    // The keeper's telegraph: in later rounds he shuffles faster and his
    // lean is subtler — never an invisible dice increase.
    function leanAmp(){ return 0.35 - Math.min(0.13, (round - 1) * 0.06); }
    function leanSpeed(){ return 1 + (round - 1) * 0.35; }
    function shuffleAmp(){ return 14 + (round - 1) * 6; }
    function shuffleSpeed(){ return 1 + (round - 1) * 0.25; }

    function crowd(){
      if (!ZVSO) return;
      var r = ZVSO.rnd(42);
      var cols = ['#f5f0dc', '#ffd682', '#2dd4bf', '#ff7ab8', '#ffffff', '#b78cff'];
      var grey = ['#5b6472', '#6b7280', '#4b5563', '#7a828f'];
      var slumped = crowdEnergy < -0.05;
      for (var i = 0; i < 130; i++){
        ctx.fillStyle = slumped ? grey[(r() * grey.length) | 0] : cols[(r() * cols.length) | 0];
        ctx.globalAlpha = (0.5 + r() * 0.5) * (slumped ? 0.55 : 1);
        // The crowd jumps on a goal, each dot bouncing on its own beat.
        var yOff = 0;
        if (crowdEnergy > 0.05) yOff = -Math.abs(Math.sin(t * 0.018 + i * 0.9)) * 6 * crowdEnergy;
        ctx.fillRect(8 + r() * 464, 206 + r() * 44 + yOff, 3, 3);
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
      // Subtle grass texture: deterministic speckles so the pitch is not flat.
      if (ZVSO){
        var pr = ZVSO.rnd(77);
        for (var s = 0; s < 140; s++){
          ctx.fillStyle = s % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
          ctx.fillRect(6 + pr() * 468, 292 + pr() * 182, 2, 2);
        }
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

    function drawNetRipple(){
      // The net shudders where a goal ball lands in it.
      if (!ballInNet) return;
      var age = t - rippleStart;
      if (age > 700) return;
      var pr = age / 700;
      for (var i = 0; i < 3; i++){
        ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, 0.55 - pr * 0.4 - i * 0.12).toFixed(2) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ball.x, ball.y, 10 + i * 8 + pr * 14, 0, Math.PI * 2); ctx.stroke();
      }
    }

    function drawKeeper(){
      // A proper articulated goalkeeper: navy jersey with trim and MGR on
      // the CHEST, a head with hair and eyes, arms with white gloves, legs
      // with boots. e = 0 ready stance, e = 1 full dive (body rotated
      // horizontal, arms reaching, legs trailing).
      var kx = keeper.x, ky = keeper.y;
      var e = keeper.e || 0;
      var bounce = 0, tap = 0;
      if (phase === 'aim' || phase === 'power'){ bounce = Math.sin(t * 0.005) * 2; tap = Math.sin(t * 0.012) * 2; }
      // Ground shadow.
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(kx, ky + 36, 24 - 6 * e, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.translate(kx, ky + bounce);
      ctx.rotate(keeper.lean);
      // Legs: socks + boots, trailing behind when diving.
      var footL = { x: -11 - 3 * e, y: 36 + 2 * e }, footR = { x: 11 + 3 * e, y: 36 + 2 * e };
      ctx.strokeStyle = '#f5f0dc'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, 8); ctx.lineTo(-10, 22); ctx.lineTo(footL.x, footL.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(10, 22); ctx.lineTo(footR.x, footR.y); ctx.stroke();
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.ellipse(footL.x, footL.y + 1, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(footR.x, footR.y + 1, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Shorts.
      ctx.fillStyle = '#0f2236';
      ctx.fillRect(-17, 4, 34, 12);
      // Torso: navy jersey with a teal trim stripe.
      ctx.fillStyle = '#16264d';
      ctx.beginPath();
      ctx.moveTo(-17, 8); ctx.lineTo(-17, -14);
      ctx.quadraticCurveTo(-17, -24, -8, -24); ctx.lineTo(8, -24);
      ctx.quadraticCurveTo(17, -24, 17, -14); ctx.lineTo(17, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2dd4bf'; ctx.fillRect(-17, -4, 34, 4);
      // MGR on the chest — never on the face.
      ctx.fillStyle = '#ffd682'; ctx.font = 'bold 8px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('MGR', 0, -13);
      // Arms: ready (down/out, gloves tapping) -> dive (both up, reaching).
      var glx = (-22) + ((-6) - (-22)) * e, gly = (10 + tap) + ((-52) - (10 + tap)) * e;
      var grx = 22 + (6 - 22) * e, gry = (10 - tap) + ((-54) - (10 - tap)) * e;
      ctx.strokeStyle = '#16264d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-15, -18); ctx.lineTo(glx, gly); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(15, -18); ctx.lineTo(grx, gry); ctx.stroke();
      // White gloves.
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(glx, gly, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(grx, gry, 7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9aa5c4'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(glx, gly, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(grx, gry, 7, 0, Math.PI * 2); ctx.stroke();
      // Head: skin, hair, eyes — no text on the face.
      ctx.fillStyle = '#e8b98a';
      ctx.beginPath(); ctx.arc(0, -34, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1c1410';
      ctx.beginPath(); ctx.arc(0, -36, 11, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(-4, -33, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -33, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function drawBall(){
      // Ground shadow: stays on the pitch, shrinks and fades as the ball rises.
      if (!ballInNet){
        var u = Math.max(0, Math.min(1, ball.t));
        var shY = 426 - (426 - ball.y) * 0.6;
        ctx.fillStyle = 'rgba(0,0,0,' + (0.30 - 0.18 * u).toFixed(2) + ')';
        ctx.beginPath(); ctx.ellipse(ball.x, shY, 12 - 6 * u, (12 - 6 * u) * 0.35, 0, 0, Math.PI * 2); ctx.fill();
      }
      for (var i = 0; i < trail.length; i++){
        var p = trail[i];
        ctx.globalAlpha = 0.08 + (i / trail.length) * 0.22;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(p.x, p.y, ball.r * (0.4 + 0.5 * i / trail.length), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Spinning pentagon pattern (rotation tied to flight).
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      var sp = ball.spin || 0;
      ctx.fillStyle = '#0f2236';
      ctx.beginPath();
      for (var k = 0; k < 5; k++){
        var a = sp + k * Math.PI * 2 / 5 - Math.PI / 2;
        var px = ball.x + Math.cos(a) * ball.r * 0.45;
        var py = ball.y + Math.sin(a) * ball.r * 0.45;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      for (var j = 0; j < 3; j++){
        var a2 = sp * 1.4 + j * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(ball.x + Math.cos(a2) * ball.r * 0.78, ball.y + Math.sin(a2) * ball.r * 0.78, ball.r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(15,34,54,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.stroke();
    }

    function spawnConfetti(){
      var r = ZVSO ? ZVSO.rnd(500 + confettiSeed++) : null;
      var cols = ['#ffd682', '#2dd4bf', '#ff7ab8', '#ffffff', '#ffb347'];
      for (var i = 0; i < 36; i++){
        var rv = function(){ return r ? r() : Math.random(); };
        confetti.push({
          x: 150 + rv() * 180, y: 170 + rv() * 40,
          vx: (rv() - 0.5) * 2.4, vy: -1 - rv() * 2,
          size: 3 + rv() * 4, color: cols[(rv() * cols.length) | 0],
          rot: rv() * Math.PI, vr: (rv() - 0.5) * 0.2, life: 1400
        });
      }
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

    function drawReticle(x, y){
      ctx.strokeStyle = '#ffd682'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 19, y); ctx.lineTo(x - 7, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 7, y); ctx.lineTo(x + 19, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 19); ctx.lineTo(x, y - 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x, y + 19); ctx.stroke();
    }

    function drawPowerBar(){
      // The power bar: WEAK / GOOD / PERFECT / OVER zones, needle sweeps.
      var bx = 110, bw = 260, by = 304, bh = 20;
      var zones = [
        { x0: 0, x1: 0.25, c: '#64748b', l: 'WEAK' },
        { x0: 0.25, x1: 0.70, c: '#2dd4bf', l: 'GOOD' },
        { x0: 0.70, x1: 0.85, c: '#ffd682', l: 'PERFECT' },
        { x0: 0.85, x1: 1, c: '#d64545', l: 'OVER' }
      ];
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(10, 16, 34, 0.55)';
      ctx.fillRect(bx - 8, by - 22, bw + 16, bh + 44);
      for (var zi = 0; zi < zones.length; zi++){
        var z = zones[zi];
        ctx.fillStyle = z.c;
        ctx.fillRect(bx + z.x0 * bw, by, (z.x1 - z.x0) * bw, bh);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText(z.l, bx + (z.x0 + z.x1) / 2 * bw, by + bh + 10);
      }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = '#ffd682';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('POWER', 240, by - 12);
      // The sweeping needle.
      var nx = bx + power.p * bw;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(nx, by - 5); ctx.lineTo(nx, by + bh + 5); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(nx - 5, by - 5); ctx.lineTo(nx + 5, by - 5); ctx.lineTo(nx, by - 11); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function draw(){
      ctx.save();
      if (shake > 0.3) ctx.translate(Math.sin(t * 0.13) * shake, Math.cos(t * 0.11) * shake);
      if (ZVSO){ ZVSO.sunset(ctx, W, H); ZVSO.skyline(ctx, W, 200, 5); }
      else api.clear('#1b1040');
      // Floodlight glow at the top corners.
      if (ZVSO){
        ZVSO.glowDisc(ctx, 36, 6, 80, 'rgba(255, 236, 180, 0.30)');
        ZVSO.glowDisc(ctx, 444, 6, 80, 'rgba(255, 236, 180, 0.30)');
        ctx.fillStyle = '#fff6d8';
        ctx.beginPath(); ctx.arc(36, 6, 6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(444, 6, 6, 0, Math.PI * 2); ctx.fill();
      }
      // Stands + crowd + advertising boards.
      ctx.fillStyle = '#120a24'; ctx.fillRect(0, 200, 480, 56);
      crowd();
      ctx.fillStyle = '#0e6b5e'; ctx.fillRect(0, 256, 480, 32);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('STATE BANK  •  KMW-7902  •  Rs 60,000', 240, 272);
      drawPitch();
      // A goal ball lands IN the net: drawn behind the mesh, with a ripple.
      if (ballInNet) drawBall();
      drawGoal();
      if (ballInNet) drawNetRipple();
      drawKeeper();
      drawPlayer();
      if (!ballInNet) drawBall();
      // Swaying aim reticle (aim phase only). Later rounds sway faster.
      if (phase === 'aim'){
        var swayF = (1 + shots * 0.16) * (1 + (round - 1) * 0.15);
        var rx = 240 + Math.sin(t * 0.0016 * swayF) * 88 * (1 + shots * 0.05);
        var ry = 222 + Math.sin(t * 0.0023 * swayF) * 34 * (1 + shots * 0.05);
        // Arrow keys nudge the aim (ret.ox / ret.oy) — the old code stored
        // the nudge but never applied it, so the arrows did nothing.
        rx = Math.max(GX0 + 12, Math.min(GX1 - 12, rx + ret.ox));
        ry = Math.max(GY0 + 12, Math.min(GY1 - 12, ry + ret.oy));
        ret.x = rx; ret.y = ry;
        drawReticle(rx, ry);
      } else if (phase === 'power'){
        // The locked aim stays frozen on the goal while the power sweeps.
        drawReticle(ret.x, ret.y);
        drawPowerBar();
      }
      // HUD.
      if (ZVSO) ZVSO.neonText(ctx, "ZAIGHUM'S PENALTY SHOOTOUT", 240, 22, 19, '#ffd682');
      else hudSO(ctx, "ZAIGHUM'S PENALTY SHOOTOUT", 240, 22, 19, '#ffd682');
      if (typeof window !== 'undefined' && window.drawPlayer) window.drawPlayer(ctx, 'face', 56, 48, 42);
      hudSO(ctx, 'Round ' + round + '  •  Shot ' + Math.min(shots + 1, 5) + ' of 5  •  Goals ' + goals, 240, 48, 16, '#ffffff');
      // Result dots.
      for (var d = 0; d < 5; d++){
        ctx.fillStyle = d < results.length ? (results[d] === true ? '#2dd4bf' : (results[d] === false ? '#d64545' : '#9aa5c4')) : 'rgba(255,255,255,0.25)';
        ctx.beginPath(); ctx.arc(200 + d * 20, 452, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(200 + d * 20, 452, 7, 0, Math.PI * 2); ctx.stroke();
      }
      // Hint / result message / round banner.
      if (phase === 'aim'){
        if (shots === 4) hudSO(ctx, 'FINAL SHOT — the bank is watching!', 240, 330, 19, '#ffd682');
        else if (shots === 3) hudSO(ctx, 'Shot 4 — stay calm, pick your corner!', 240, 330, 17, '#ffd682');
        else if (round > 1) hudSO(ctx, 'Round ' + round + ' — the keeper is quicker now. Click a spot, then lock the power!', 240, 330, 14, '#f5f0dc');
        else hudSO(ctx, 'Click a spot in the goal — then lock the power!', 240, 330, 14, '#f5f0dc');
      } else if (phase === 'power'){
        hudSO(ctx, 'Click again — or press Space — to lock the power!', 240, 330, 14, '#f5f0dc');
      } else if (phase === 'break'){
        if (ZVSO) ZVSO.neonText(ctx, breakTitle, 240, 210, 34, '#ffd682');
        else hudSO(ctx, breakTitle, 240, 210, 34, '#ffd682');
        hudSO(ctx, breakSub, 240, 252, 15, '#f5f0dc');
      } else if (msg){
        if (ZVSO) ZVSO.neonText(ctx, msg, 240, 330, 26, msgColor);
        else hudSO(ctx, msg, 240, 330, 26, msgColor);
      }
      if (burstAt) { if (ZVSO) ZVSO.burst(ctx, burstAt.x, burstAt.y, '#ffb347', 18, 3); }
      // Confetti pieces falling after a goal.
      for (var ci = 0; ci < confetti.length; ci++){
        var c = confetti[ci];
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, c.life / 400));
        ctx.fillStyle = c.color; ctx.fillRect(-c.size / 2, -c.size / 2, c.size, c.size * 0.6);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (ZVSO) ZVSO.vignette(ctx, W, H);
      ctx.restore();
    }

    // Click 1: lock the aim. Click 2 (or Space): lock the power and shoot.
    function lockAim(tx, ty){
      if (done || phase !== 'aim') return;
      pendingShot = { tx: tx, ty: ty, power: null };
      ret.x = tx; ret.y = ty; // freeze the reticle on the locked spot
      power.p = 0; power.dir = 1;
      phase = 'power';
      api.beep(440, 0.06, 'triangle');
      draw();
    }

    function lockPower(){
      if (done || phase !== 'power') return;
      pendingShot.power = powerZone(power.p);
      // The keeper plants his feet here: the lean you see at the lock is
      // the dive he is about to make. No hidden changes during the run-up.
      keeper.lockLean = keeper.lean;
      keeper.lockX = keeper.x;
      // Left-foot kick for the left side of the goal, right-foot for the right.
      player.kickPose = (pendingShot.tx < 240) ? 'kickL' : 'kickR';
      player.pose = 'run'; player.runT = 0;
      phase = 'runup';
      api.beep(160, 0.1, 'triangle');
      draw();
    }

    function launchBall(){
      var tx = pendingShot.tx, ty = pendingShot.ty, pz = pendingShot.power;
      var inGoal = tx >= GX0 && tx <= GX1 && ty >= GY0 && ty <= GY1;
      var ballThird = thirdOf(tx);
      // The keeper dives the way he was leaning at the lock. A set keeper
      // (near-zero lean) reads the shot and dives to the ball's third.
      var lk = keeper.lockLean;
      var diveDir = lk > 0.12 ? 1 : (lk < -0.12 ? -1 : 0);
      var keeperThird = diveDir === 0 ? ballThird : (diveDir < 0 ? 0 : 2);
      keeper.third = keeperThird;
      keeper.tx = thirdX(keeperThird);
      keeper.ty = 252;
      var dir = keeper.tx < 240 ? -1 : keeper.tx > 240 ? 1 : 0;
      // Full horizontal dive on the sides, a small lean for a central dive.
      keeper.leanT = dir * 1.25 + (dir === 0 ? 0.12 : 0);
      // Placement: how tight to the woodwork.
      var postDist = Math.min(Math.abs(tx - GX0), Math.abs(tx - GX1));
      var barDist = Math.abs(ty - GY0);
      var tight = postDist <= 16 || barDist <= 12;
      var postBand = inGoal && (postDist <= 7 || barDist <= 7);
      // Skill-based resolution — no flat dice roll:
      // overhit balloons over the bar; a shot on the woodwork clangs off
      // unless it is perfect; a perfect rocket beats the keeper even when
      // he guesses right; a weak ball is always saved; a good ball scores
      // when the keeper dives the wrong way or when it is placed too tight
      // for him to reach.
      if (pz === 'over'){ outcome = 'overhit'; }
      else if (!inGoal){ outcome = 'wide'; }
      else if (postBand && pz !== 'perfect'){ outcome = 'post'; }
      else if (pz === 'perfect'){ outcome = 'goal'; }
      else if (pz === 'weak'){ outcome = 'save'; }
      else { outcome = (keeperThird !== ballThird || tight) ? 'goal' : 'save'; }
      if (outcome === 'save'){
        // The gloves must meet the ball: place the keeper's body so the
        // glove offset (54px along the dive, from the rotated arms) lands
        // exactly on the ball.
        keeper.tx = tx - Math.sin(keeper.leanT) * 54;
        keeper.ty = ty + Math.cos(keeper.leanT) * 54;
        keeper.tx = Math.max(GX0 + 20, Math.min(GX1 - 20, keeper.tx));
        keeper.ty = Math.max(GY0 + 30, Math.min(GY1 + 10, keeper.ty));
      }
      keeper.e = 0;
      // Flight: duration by power; overhit balloons over the bar; a post
      // shot rebounds out off the woodwork.
      var dur = pz === 'weak' ? 640 : (pz === 'perfect' ? 330 : (pz === 'over' ? 460 : 480));
      var ex = tx, ey = ty;
      if (outcome === 'overhit'){ ey = Math.max(GY0 - 46, ty - 80); }
      else if (outcome === 'post'){ ex = tx + (tx < 240 ? -20 : 20); ey = ty + 34; }
      var bow = (tx < keeper.tx ? -1 : 1) * 26;
      fly = { sx: BALL0.x, sy: BALL0.y, cx: (BALL0.x + ex) / 2 + bow, cy: (BALL0.y + ey) / 2 - 46, ex: ex, ey: ey, dur: dur };
      ball.t = 0; ball.spin = 0; trail = []; burstAt = null;
      player.pose = player.kickPose; player.kickT = 0;
      player.x = 232; player.y = 402;
      phase = 'kick';
      api.beep(200, 0.12, 'triangle');
      draw();
    }

    function resolveShot(){
      phase = 'show';
      var pz = pendingShot.power;
      if (outcome === 'goal'){
        goals++; totalGoals++; api.score(totalGoals);
        results.push(true);
        if (pz === 'perfect') msg = pickLine(ROCKET_LINES);
        else if (Math.min(Math.abs(pendingShot.tx - GX0), Math.abs(pendingShot.tx - GX1)) <= 7 || Math.abs(pendingShot.ty - GY0) <= 7) msg = 'GOAL! In off the post!';
        else if (Math.min(Math.abs(pendingShot.tx - GX0), Math.abs(pendingShot.tx - GX1)) <= 16 || Math.abs(pendingShot.ty - GY0) <= 12) msg = pickLine(['GOAL! Top bins!', 'GOAL! Buried in the corner!', 'GOAL! Right in the postage stamp!']);
        else msg = pickLine(GOAL_LINES);
        msgColor = '#ffd682';
        burstAt = { x: fly.ex, y: fly.ey };
        // The ball lands IN the net and the net ripples.
        ballInNet = true; rippleStart = t; trail = [];
        shake = 9; crowdEnergy = 1; spawnConfetti();
        // Clinching the round on the final shot: the kneeling celebration.
        player.pose = (shots + 1 >= 5 && goals + 1 >= 4) ? 'kneel' : 'celebrate';
        player.x = 240; player.y = 368; player.slump = 0;
        api.beep(880, 0.15);
        api.timeout(function(){ api.beep(1320, 0.25); }, 140);
        api.timeout(function(){ burstAt = { x: 150, y: 200 }; draw(); }, 250);
        api.timeout(function(){ burstAt = { x: 330, y: 200 }; draw(); }, 500);
      } else if (outcome === 'save'){
        results.push(false);
        msg = pz === 'weak' ? 'SAVED! Too weak — an easy take for the keeper!' : pickLine(SAVE_LINES);
        msgColor = '#ff7a7a';
        shake = 3; crowdEnergy = -1;
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(180, 0.3, 'sawtooth');
      } else if (outcome === 'post'){
        results.push('wide');
        msg = pickLine(POST_LINES); msgColor = '#ffd682';
        shake = 6; crowdEnergy = -1;
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(2400, 0.12, 'square');
        api.timeout(function(){ api.beep(180, 0.2, 'sawtooth'); }, 120);
      } else if (outcome === 'overhit'){
        results.push('wide');
        msg = pickLine(OVER_LINES); msgColor = '#f5f0dc';
        crowdEnergy = -1;
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(300, 0.25, 'sine');
      } else {
        results.push('wide');
        msg = pickLine(WIDE_LINES); msgColor = '#f5f0dc';
        crowdEnergy = -1;
        player.pose = 'miss'; player.x = 240; player.y = 368; player.slump = 5;
        api.beep(240, 0.15, 'sine');
      }
      shots++; totalShots++;
      draw();
      api.timeout(function(){
        burstAt = null; ballInNet = false; shake = 0;
        if (shots >= 5){
          if (goals >= 4){
            // Round won: a breather, then a quicker keeper next round.
            roundsWon++;
            phase = 'break';
            breakTitle = 'ROUND ' + (round + 1);
            breakSub = round === 1 ? 'The first-team keeper — faster shuffles, subtler lean' : 'Round ' + (round + 1) + ' — the keeper is even quicker now';
            msg = '';
            keeper.x = 240; keeper.y = 268; keeper.lean = 0; keeper.leanT = 0; keeper.e = 0; keeper.third = 1;
            keeper.tx = 240; keeper.ty = 252;
            ball.x = BALL0.x; ball.y = BALL0.y; ball.r = 13; ball.t = 0; ball.spin = 0;
            trail = [];
            draw();
            api.timeout(function(){ nextRound(); }, 1800);
            return;
          }
          endRun();
          return;
        }
        phase = 'aim';
        keeper.x = 240; keeper.y = 268; keeper.lean = 0; keeper.leanT = 0; keeper.e = 0; keeper.third = 1;
        keeper.tx = 240; keeper.ty = 252;
        ball.x = BALL0.x; ball.y = BALL0.y; ball.r = 13; ball.t = 0; ball.spin = 0;
        trail = []; msg = ''; outcome = null; pendingShot = null;
        player.pose = 'idle'; player.x = 240; player.y = 368; player.slump = 0;
        draw();
      }, 1400);
    }

    function nextRound(){
      round++;
      shots = 0; goals = 0; results = [];
      phase = 'aim';
      keeper.x = 240; keeper.y = 268; keeper.lean = 0; keeper.leanT = 0; keeper.e = 0; keeper.third = 1;
      keeper.tx = 240; keeper.ty = 252;
      ball.x = BALL0.x; ball.y = BALL0.y; ball.r = 13; ball.t = 0; ball.spin = 0;
      trail = []; msg = ''; outcome = null; pendingShot = null;
      player.pose = 'idle'; player.x = 240; player.y = 368; player.slump = 0;
      draw();
    }

    function endRun(){
      done = true;
      api.stop();
      api.beep(2200, 0.12); api.timeout(function(){ api.beep(2200, 0.12); }, 180);
      api.timeout(function(){ api.beep(2200, 0.3); }, 360);
      var title, sub;
      if (roundsWon >= 3){ title = 'Signed by the Bank!'; sub = 'Zaighum conquered ' + roundsWon + ' rounds and scored ' + totalGoals + ' goals — the State Bank wants him.'; }
      else if (roundsWon === 2){ title = 'Bank Regular'; sub = 'Zaighum survived ' + roundsWon + ' rounds and scored ' + totalGoals + ' goals — a proper squad player.'; }
      else if (roundsWon === 1){ title = 'Trialist'; sub = 'Zaighum reached Round 2 and scored ' + totalGoals + ' goals — the bank will call him back for another look.'; }
      else if (goals >= 2){ title = 'Trialist'; sub = 'Zaighum scored ' + goals + ' of 5 — the bank will call him back for another look.'; }
      else { title = 'Back to Training'; sub = 'Zaighum scored ' + goals + ' of 5 — more practice at the Jauhar ground.'; }
      api.over(title, sub);
    }

    api.loop(function(dt){
      t += dt;
      if (shake > 0) shake = Math.max(0, shake - dt * 0.025);
      if (crowdEnergy !== 0){
        crowdEnergy *= Math.pow(0.5, dt / 900);
        if (Math.abs(crowdEnergy) < 0.02) crowdEnergy = 0;
      }
      for (var ci = confetti.length - 1; ci >= 0; ci--){
        var cf = confetti[ci];
        cf.vy += dt * 0.012;
        cf.x += cf.vx * dt / 16; cf.y += cf.vy * dt / 16;
        cf.rot += cf.vr * dt / 16; cf.life -= dt;
        if (cf.life <= 0 || cf.y > 480) confetti.splice(ci, 1);
      }
      // The keeper telegraphs while the player aims and locks power:
      // he shuffles side to side and leans toward the side he will dive.
      if (phase === 'aim' || phase === 'power'){
        keeper.x = 240 + Math.sin(t * 0.0013 * shuffleSpeed()) * shuffleAmp();
        keeper.lean = Math.sin(t * 0.0022 * leanSpeed()) * leanAmp();
      }
      // The power needle sweeps one way per 700ms while it is on screen.
      if (phase === 'power'){
        power.p += power.dir * dt / 700;
        if (power.p >= 1){ power.p = 1; power.dir = -1; }
        else if (power.p <= 0){ power.p = 0; power.dir = 1; }
      }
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
        ball.spin += dt * (pendingShot && pendingShot.power === 'perfect' ? 0.04 : 0.02);
        var u2 = Math.min(ball.t, 1);
        var iu = 1 - u2;
        ball.x = iu * iu * fly.sx + 2 * iu * u2 * fly.cx + u2 * u2 * fly.ex;
        ball.y = iu * iu * fly.sy + 2 * iu * u2 * fly.cy + u2 * u2 * fly.ey;
        ball.r = 13 - 5 * u2;
        trail.push({ x: ball.x, y: ball.y });
        if (trail.length > 8) trail.shift();
        // Keeper dives toward his chosen spot with an ease-out — a quicker
        // keeper in later rounds gets there faster.
        var e = 1 - (1 - u2) * (1 - u2);
        var eK = Math.min(1, u2 * (1.15 + (round - 1) * 0.12));
        var ek = 1 - (1 - eK) * (1 - eK);
        keeper.e = ek;
        keeper.x = 240 + (keeper.tx - 240) * ek;
        keeper.y = 268 + (keeper.ty - 268) * ek;
        keeper.lean = (keeper.leanT || 0) * ek;
        if (u2 >= 1) resolveShot();
      }
      draw();
    });

    api.click(function(x, y){
      if (phase === 'aim') lockAim(x, y);
      else if (phase === 'power') lockPower();
    });
    api.key(function(e){
      if (phase === 'aim'){
        if (e.key === 'ArrowLeft') ret.ox = Math.max(-90, ret.ox - 16);
        else if (e.key === 'ArrowRight') ret.ox = Math.min(90, ret.ox + 16);
        else if (e.key === 'ArrowUp') ret.oy = Math.max(-40, ret.oy - 12);
        else if (e.key === 'ArrowDown') ret.oy = Math.min(40, ret.oy + 12);
        else if (e.key === ' ' || e.key === 'Enter') lockAim(ret.x, ret.y);
      } else if (phase === 'power'){
        if (e.key === ' ' || e.key === 'Enter') lockPower();
      }
    });
    draw();
  }
});
