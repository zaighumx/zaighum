window.ZGAMES = window.ZGAMES || [];
// Shared helpers: Zaighum's face (real photo via window.drawZaighum, teal 'Z' fallback)
// and the hiring-manager disc. zaighum-sprite.js is loaded by play.html before this file.
function zgFace(ctx, x, y, r){
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.fill();
  if (typeof window !== 'undefined' && window.drawZaighum) { window.drawZaighum(ctx, x, y, r); return; }
  ctx.fillStyle = '#0e6b5e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 ' + Math.round(r) + 'px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Z', x, y + 1);
}
function mgrDisc(ctx, x, y, r, label){
  ctx.fillStyle = '#0f2236';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 ' + Math.max(10, Math.round(r * 0.5)) + 'px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label || 'MGR', x, y + 1);
}

// Cinematic visuals for chunk C1 — window.ZV helpers (loaded by play.html before this file).
// Visuals only: no game logic lives here. Names are C1-prefixed so other chunks cannot clash.
var ZVC1 = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;
function c1Bg(ctx, kind){
  if (!ZVC1) {
    ctx.fillStyle = kind === 'felt' ? '#0e6b5e' : (kind === 'gold' ? '#241a08' : (kind === 'night' ? '#101736' : '#57204e'));
    ctx.fillRect(0, 0, 480, 480);
    return;
  }
  if (kind === 'felt') {
    var g = ctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, '#0a3d2e'); g.addColorStop(0.5, '#0e6b5e'); g.addColorStop(1, '#072a22');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 480);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (var i = 0; i < 40; i++) ctx.fillRect((i * 97) % 480, (i * 57) % 480, 3, 3);
    ctx.strokeStyle = 'rgba(185,151,91,0.55)'; ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 460, 460);
  } else if (kind === 'sunset') {
    ZVC1.sunset(ctx, 480, 480);
    ZVC1.skyline(ctx, 480, 472, 11);
    ZVC1.palm(ctx, 34, 472, 0.9);
    ZVC1.palm(ctx, 452, 472, 0.7);
  } else if (kind === 'night') {
    ZVC1.night(ctx, 480, 480);
    ZVC1.skyline(ctx, 480, 472, 23);
    ZVC1.palm(ctx, 34, 472, 0.9);
    ZVC1.palm(ctx, 452, 472, 0.7);
  } else if (kind === 'gold') {
    var g2 = ctx.createRadialGradient(240, 190, 20, 240, 240, 400);
    g2.addColorStop(0, '#3a2a10'); g2.addColorStop(0.55, '#241a08'); g2.addColorStop(1, '#120d04');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, 480, 480);
    ZVC1.stars(ctx, 480, 480, 40, 5);
    ZVC1.glowDisc(ctx, 240, 185, 130, 'rgba(255,214,130,0.25)');
  }
}
function c1Title(ctx, str, x, y, size){
  if (ZVC1) ZVC1.neonText(ctx, str, x, y, size, '#ffd682');
  else { ctx.save(); ctx.font = '700 ' + size + 'px "IBM Plex Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffd682'; ctx.fillText(str, x, y); ctx.restore(); }
}
function c1Hud(ctx, str, x, y, size, color){
  ctx.save();
  ctx.font = '700 ' + size + 'px "IBM Plex Sans", system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,20,35,0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color || '#ffffff';
  ctx.fillText(str, x, y);
  ctx.restore();
}
function c1Vig(ctx){ if (ZVC1) ZVC1.vignette(ctx, 480, 480); }
function c1GlowFace(ctx, x, y, r){
  if (ZVC1) ZVC1.glowDisc(ctx, x, y, r * 2.6, 'rgba(45,212,191,0.55)');
  zgFace(ctx, x, y, r);
}
function c1GlowMgr(ctx, x, y, r, label){
  if (ZVC1) ZVC1.glowDisc(ctx, x, y, r * 2.4, 'rgba(214,69,69,0.5)');
  mgrDisc(ctx, x, y, r, label);
}
function c1Burst(ctx, x, y){ if (ZVC1) ZVC1.burst(ctx, x, y, '#ffd682', 18, 3); }
window.ZGAMES.push(
  { id: 'coin-flip', name: "Zaighum's Lucky Coin", tag: 'Board & Cards',
    desc: 'Zaighum flips his last rupee coin before the interview — call heads or tails and build a lucky streak.',
    play: function(api){
      var streak = 0, side = 'H';
      function draw(msg){
        c1Bg(api.ctx, 'gold');
        c1Title(api.ctx, "ZAIGHUM'S LUCKY COIN", 240, 70, 28);
        c1Hud(api.ctx, "Zaighum's streak: " + streak + '   Banked: Rs ' + (streak * 1000) + ' / 60,000', 240, 112, 17, '#2dd4bf');
        // the coin itself: Zaighum's face on heads, a rupee on tails
        if (ZVC1) ZVC1.glowDisc(api.ctx, 240, 185, 100, 'rgba(255,214,130,0.45)');
        api.ctx.fillStyle = '#b9975b';
        api.ctx.beginPath(); api.ctx.arc(240, 185, 42, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2;
        api.ctx.beginPath(); api.ctx.arc(240, 185, 42, 0, Math.PI * 2); api.ctx.stroke();
        if (side === 'H') zgFace(api.ctx, 240, 185, 34);
        else api.text('Rs', 240, 187, 26, '#0f2236');
        api.text(msg || 'Heads or tails, Zaighum?', 240, 255, 18, '#e8eef2');
        api.text('[ HEADS ]', 140, 330, 24, '#ffffff');
        api.text('[ TAILS ]', 340, 330, 24, '#ffffff');
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (y < 300 || y > 360) return;
        var pick = x < 240 ? 'H' : 'T';
        var flip = Math.random() < 0.5 ? 'H' : 'T';
        side = flip;
        if (pick === flip) {
          streak++; api.score(streak); api.beep(660, 0.08);
          draw(flip === 'H' ? 'Heads! Lucky Zaighum!' : 'Tails! Lucky Zaighum!');
          c1Burst(api.ctx, 240, 185);
        } else {
          api.beep(220, 0.2, 'sawtooth');
          api.over("Zaighum's luck ran out", "Wrong call. Zaighum's streak: " + streak);
        }
      });
    }
  },
  { id: 'dice-duel', name: 'Zaighum vs The Bank: Dice Duel', tag: 'Board & Cards',
    desc: 'Zaighum rolls the dice against the bank hiring manager — out-roll him in 5 rounds.',
    play: function(api){
      var round = 0, pw = 0, aw = 0, pd = 0, ad = 0, state = 'roll', celebrate = false;
      function draw(msg){
        c1Bg(api.ctx, 'gold');
        c1Title(api.ctx, 'ZAIGHUM VS THE BANK', 240, 60, 28);
        api.text('Round ' + Math.min(round + 1, 5) + ' of 5', 240, 100, 18, '#e8eef2');
        c1Hud(api.ctx, 'Zaighum ' + pw + ' — ' + aw + ' Manager', 240, 130, 20, '#2dd4bf');
        api.text('Salary pot: Rs ' + (pw * 5000) + ' of Rs 60,000', 240, 156, 16, '#ffd682');
        api.text('ZAIGHUM', 120, 180, 20, '#ffffff');
        api.text('MANAGER', 360, 180, 20, '#ffffff');
        c1GlowFace(api.ctx, 120, 208, 19);
        c1GlowMgr(api.ctx, 360, 208, 19);
        api.text(pd ? String(pd) : '-', 120, 260, 64, '#ffffff');
        api.text(ad ? String(ad) : '-', 360, 260, 64, '#ffffff');
        api.text(msg || "Tap ROLL to throw Zaighum's die", 240, 360, 18, '#e8eef2');
        if (state === 'roll') api.text('[ ROLL ]', 240, 420, 24, '#2dd4bf');
        if (celebrate) { c1Burst(api.ctx, 120, 260); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (state !== 'roll' || y < 390 || y > 450) return;
        state = 'busy';
        pd = 1 + Math.floor(Math.random() * 6);
        ad = 1 + Math.floor(Math.random() * 6);
        draw('Zaighum rolled ' + pd + ' — Manager rolled ' + ad + '…');
        api.timeout(function(){
          if (pd > ad) { pw++; celebrate = true; api.beep(660, 0.1); }
          else if (ad > pd) { aw++; api.beep(220, 0.15, 'sawtooth'); }
          else api.beep(440, 0.08);
          api.score(pw);
          round++;
          if (round >= 5) {
            var t = pw > aw ? 'Zaighum wins the duel!' : (aw > pw ? 'Manager wins the duel' : 'A dead heat!');
            api.over(t, 'Final score: Zaighum ' + pw + ' — ' + aw + ' Manager');
          } else {
            state = 'roll';
            draw(pd > ad ? 'Zaighum takes the round!' : (ad > pd ? 'Manager takes the round.' : 'Round tied.'));
          }
        }, 900);
      });
    }
  },
  { id: 'rps-karachi', name: "Zaighum's Rock Paper Scissors", tag: 'Board & Cards',
    desc: 'Zaighum settles it Karachi-style — rock, paper or scissors against the hiring manager. First to 5 wins the interview.',
    play: function(api){
      var pw = 0, aw = 0, msg = 'Pick ROCK, PAPER or SCISSORS', celebrate = false;
      var last = { p: '', a: '' };
      var names = ['ROCK', 'PAPER', 'SCISSORS'];
      function draw(){
        c1Bg(api.ctx, 'sunset');
        c1Title(api.ctx, 'ROCK PAPER SCISSORS', 240, 60, 26);
        api.text("Zaighum's game — first to 5 wins the interview", 240, 95, 17, '#e8eef2');
        c1Hud(api.ctx, 'Zaighum ' + pw + ' — ' + aw + ' Manager', 240, 130, 22, '#2dd4bf');
        api.text('Zaighum: ' + (last.p || '—') + '   Manager: ' + (last.a || '—'), 240, 180, 20, '#ffffff');
        c1GlowFace(api.ctx, 90, 272, 20);
        c1GlowMgr(api.ctx, 390, 272, 20);
        api.text(msg, 240, 230, 18, '#e8eef2');
        api.text('[ ROCK ]', 90, 320, 22, '#ffffff');
        api.text('[ PAPER ]', 240, 320, 22, '#ffffff');
        api.text('[ SCISSORS ]', 390, 320, 22, '#ffffff');
        api.text('Rock beats Scissors · Scissors beats Paper · Paper beats Rock', 240, 400, 15, '#cbd5e1');
        if (celebrate) { c1Burst(api.ctx, 90, 272); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (y < 290 || y > 350) return;
        var p = x < 160 ? 0 : (x < 320 ? 1 : 2);
        var a = Math.floor(Math.random() * 3);
        last = { p: names[p], a: names[a] };
        if (p === a) { msg = 'Tie! Both chose ' + names[p] + '.'; api.beep(440, 0.08); }
        else if ((p - a + 3) % 3 === 1) { pw++; celebrate = true; api.score(pw); api.beep(660, 0.1); msg = names[p] + ' beats ' + names[a] + ' — Zaighum wins the round!'; }
        else { aw++; api.beep(220, 0.15, 'sawtooth'); msg = names[a] + ' beats ' + names[p] + ' — Manager wins the round.'; }
        if (pw >= 5) api.over('Zaighum wins!', 'First to 5 — final: Zaighum ' + pw + ' — ' + aw + ' Manager');
        else if (aw >= 5) api.over('Manager wins', 'First to 5 — final: Zaighum ' + pw + ' — ' + aw + ' Manager');
        else draw();
      });
    }
  },
  { id: 'snakes-ladders', name: "Zaighum's Job Hunt: Snakes & Ladders", tag: 'Board & Cards',
    desc: 'Zaighum climbs from Jauhar to the State Bank — ride the ladders, dodge the snakes of rejection and traffic.',
    play: function(api){
      var LAD = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
      var SNK = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
      var pp = 1, ap = 1, turn = 'you', die = 0, celebrate = false;
      var msg = "Tap to roll — gold = promotion to the State Bank, red = rejection letter";
      function cell(s){
        var r = Math.floor((s - 1) / 10), c = (s - 1) % 10;
        if (r % 2 === 1) c = 9 - c;
        return { x: 60 + c * 40, y: 80 + (9 - r) * 40 };
      }
      function draw(){
        c1Bg(api.ctx, 'sunset');
        c1Title(api.ctx, "ZAIGHUM'S JOB HUNT", 240, 20, 22);
        c1Hud(api.ctx, 'Zaighum: ' + pp + '   Manager: ' + ap + (die ? '   Die: ' + die : ''), 240, 44, 15, '#ffffff');
        for (var s = 1; s <= 100; s++) {
          var c = cell(s);
          var r = Math.floor((s - 1) / 10), cc = (s - 1) % 10;
          api.ctx.fillStyle = (r + cc) % 2 === 0 ? '#ffffff' : '#eef1ee';
          api.ctx.fillRect(c.x - 20, c.y - 20, 40, 40);
          api.ctx.strokeStyle = '#d7ded9'; api.ctx.lineWidth = 1;
          api.ctx.strokeRect(c.x - 20, c.y - 20, 40, 40);
          api.text(String(s), c.x - 13, c.y - 9, 10, '#334155');
        }
        Object.keys(LAD).forEach(function(k){
          var A = cell(+k), B = cell(LAD[k]);
          api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4;
          api.ctx.beginPath(); api.ctx.moveTo(A.x, A.y); api.ctx.lineTo(B.x, B.y); api.ctx.stroke();
          api.text('SBP', B.x + 13, B.y - 12, 9, '#b9975b');
        });
        Object.keys(SNK).forEach(function(k){
          var A = cell(+k), B = cell(SNK[k]);
          api.ctx.strokeStyle = '#d64545'; api.ctx.lineWidth = 4;
          api.ctx.beginPath(); api.ctx.moveTo(A.x, A.y); api.ctx.lineTo(B.x, B.y); api.ctx.stroke();
          api.text('REJ', A.x + 13, A.y - 12, 9, '#d64545');
        });
        // square 100 is the State Bank — Zaighum's goal
        var g100 = cell(100);
        api.ctx.fillStyle = 'rgba(185,151,91,0.35)';
        api.ctx.fillRect(g100.x - 20, g100.y - 20, 40, 40);
        api.text('SBP', g100.x, g100.y + 13, 9, '#0f2236');
        var pc = cell(pp), ac = cell(ap);
        c1GlowFace(api.ctx, pc.x - 5, pc.y + 8, 11);
        c1GlowMgr(api.ctx, ac.x + 5, ac.y + 8, 11);
        api.text(msg, 240, 476, 14, '#ffffff');
        if (celebrate) { var bc = cell(pp); c1Burst(api.ctx, bc.x, bc.y); celebrate = false; }
        c1Vig(api.ctx);
      }
      function move(pos, d){
        var np = pos + d, note = '';
        if (np > 100) return { p: pos, note: 'Zaighum needs an exact roll to reach the State Bank!' };
        if (LAD[np]) { note = 'Promotion! Zaighum climbs from ' + np + ' to ' + LAD[np] + '.'; np = LAD[np]; }
        else if (SNK[np]) { note = 'Rejection letter! Zaighum slides from ' + np + ' to ' + SNK[np] + '.'; np = SNK[np]; }
        return { p: np, note: note };
      }
      draw();
      api.click(function(){
        if (turn !== 'you') return;
        die = 1 + Math.floor(Math.random() * 6);
        var res = move(pp, die);
        if (res.note.indexOf('Promotion') === 0) celebrate = true;
        pp = res.p;
        api.score(pp);
        api.beep(520, 0.07);
        if (pp === 100) { draw(); api.over('Zaighum got the job!', 'Zaighum reached square 100 — the State Bank!'); return; }
        msg = 'Zaighum rolled ' + die + '. ' + res.note + ' Manager is rolling…';
        turn = 'ai';
        draw();
        api.timeout(function(){
          die = 1 + Math.floor(Math.random() * 6);
          var r2 = move(ap, die);
          ap = r2.p;
          api.beep(300, 0.07);
          if (ap === 100) { draw(); api.over('Manager wins', 'The manager reached square 100 first. Zaighum was on ' + pp + '.'); return; }
          msg = 'Manager rolled ' + die + '. ' + r2.note + " Zaighum's turn — tap to roll.";
          turn = 'you';
          draw();
        }, 900);
      });
    }
  },
  { id: 'ludo-lite', name: "Zaighum's Ludo Night", tag: 'Board & Cards',
    desc: 'Ludo night in flat C-206 — Zaighum races his token home past the hiring manager.',
    play: function(api){
      var path = [], i;
      for (i = 0; i < 6; i++) path.push({ x: 70 + i * 56, y: 100 });
      for (i = 0; i < 4; i++) path.push({ x: 70 + 5 * 56, y: 100 + (i + 1) * 56 });
      for (i = 0; i < 6; i++) path.push({ x: 70 + (4 - i) * 56, y: 100 + 5 * 56 });
      for (i = 0; i < 4; i++) path.push({ x: 70, y: 100 + 5 * 56 - (i + 1) * 56 });
      var HOME = path.length - 1;
      var pp = 0, ap = 0, turn = 'you', die = 0, msg = "Tap ROLL to move Zaighum's token", celebrate = false;
      function draw(){
        c1Bg(api.ctx, 'night');
        c1Title(api.ctx, "ZAIGHUM'S LUDO NIGHT", 240, 40, 26);
        c1Hud(api.ctx, 'Zaighum: ' + pp + ' / ' + HOME + '   Manager: ' + ap + ' / ' + HOME, 240, 68, 18, '#ffffff');
        path.forEach(function(p, idx){
          api.ctx.fillStyle = idx === 0 ? '#e6f2ef' : (idx === HOME ? '#f5ecd7' : '#ffffff');
          api.ctx.fillRect(p.x - 24, p.y - 24, 48, 48);
          api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 1;
          api.ctx.strokeRect(p.x - 24, p.y - 24, 48, 48);
          if (idx === HOME) api.text('HOME', p.x, p.y + 5, 11, '#b9975b');
        });
        c1GlowFace(api.ctx, path[pp].x - 8, path[pp].y, 14);
        c1GlowMgr(api.ctx, path[ap].x + 8, path[ap].y, 14);
        api.text(msg, 240, 420, 17, '#ffffff');
        if (turn === 'you') api.text('[ ROLL ]' + (die ? '  — you rolled ' + die : ''), 240, 455, 22, '#2dd4bf');
        if (celebrate) { c1Burst(api.ctx, path[pp].x, path[pp].y); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (turn !== 'you' || y < 430) return;
        die = 1 + Math.floor(Math.random() * 6);
        var np = pp + die;
        if (np > HOME) { msg = 'Zaighum rolled ' + die + ' — need an exact roll to reach home.'; api.beep(180, 0.1, 'sawtooth'); draw(); return; }
        pp = np;
        api.score(pp);
        api.beep(660, 0.08);
        if (pp === HOME) { celebrate = true; draw(); api.over('Zaighum wins!', 'Zaighum reached home first.'); return; }
        msg = 'Zaighum rolled ' + die + ' and moved to ' + pp + '. Manager is rolling…';
        turn = 'ai';
        draw();
        api.timeout(function(){
          die = 1 + Math.floor(Math.random() * 6);
          var n2 = ap + die;
          if (n2 > HOME) { msg = 'Manager rolled ' + die + " — too far, stays put. Zaighum's turn."; }
          else { ap = n2; msg = 'Manager rolled ' + die + ' and moved to ' + ap + ". Zaighum's turn."; }
          api.beep(300, 0.07);
          if (ap === HOME) { draw(); api.over('Manager wins', 'The manager reached home first.'); return; }
          turn = 'you';
          draw();
        }, 900);
      });
    }
  },
  { id: 'blackjack-lite', name: "Zaighum's Blackjack: Beat the Bank", tag: 'Board & Cards',
    desc: 'Zaighum plays blackjack against the bank manager — closest to 21 wins the hand. 5 hands.',
    play: function(api){
      var deck = [], ph = [], dh = [], hand = 0, wins = 0, state = 'idle', celebrate = false;
      var msg = "Tap DEAL — Zaighum's first hand";
      function newDeck(){
        deck = [];
        var suits = ['S', 'H', 'D', 'C'];
        for (var s = 0; s < 4; s++) for (var r = 1; r <= 13; r++) deck.push({ r: r, s: suits[s] });
        for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = deck[i]; deck[i] = deck[j]; deck[j] = t; }
      }
      function val(h){
        var v = 0, aces = 0;
        h.forEach(function(c){ if (c.r === 1) { aces++; v += 11; } else v += Math.min(c.r, 10); });
        while (v > 21 && aces > 0) { v -= 10; aces--; }
        return v;
      }
      function lab(c){ return c.r === 1 ? 'A' : (c.r === 11 ? 'J' : (c.r === 12 ? 'Q' : (c.r === 13 ? 'K' : String(c.r)))); }
      function card(x, y, c, hide){
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(x, y, 56, 80);
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2; api.ctx.strokeRect(x, y, 56, 80);
        if (hide) { api.text('?', x + 28, y + 52, 28, '#d64545'); return; }
        api.text(lab(c), x + 28, y + 36, 24, '#0f2236');
        api.text(c.s, x + 28, y + 64, 16, '#334155');
      }
      function draw(){
        c1Bg(api.ctx, 'felt');
        c1Title(api.ctx, 'BLACKJACK: BEAT THE BANK', 240, 40, 26);
        api.text('Hand ' + Math.min(hand + 1, 5) + ' of 5   Hands won: ' + wins + '   Need 3 for the job', 240, 68, 17, '#e8eef2');
        api.text('Manager' + (state === 'player' ? ' (?)' : '  (' + val(dh) + ')'), 240, 108, 18, '#ffffff');
        c1GlowMgr(api.ctx, 120, 108, 16);
        dh.forEach(function(c, i){ card(120 + i * 66, 122, c, state === 'player' && i === 1); });
        api.text('Zaighum  (' + val(ph) + ')', 240, 248, 18, '#ffffff');
        c1GlowFace(api.ctx, 120, 248, 16);
        ph.forEach(function(c, i){ card(120 + i * 66, 262, c, false); });
        api.text(msg, 240, 380, 17, '#e8eef2');
        if (state === 'idle') api.text('[ DEAL ]', 240, 430, 24, '#2dd4bf');
        else if (state === 'player') { api.text('[ HIT ]', 150, 430, 24, '#2dd4bf'); api.text('[ STAND ]', 330, 430, 24, '#ffffff'); }
        else if (state === 'done') api.text(hand >= 5 ? '[ FINISH ]' : '[ NEXT HAND ]', 240, 430, 24, '#2dd4bf');
        if (celebrate) { c1Burst(api.ctx, 240, 300); celebrate = false; }
        c1Vig(api.ctx);
      }
      function finish(){
        state = 'done';
        while (val(dh) < 17) dh.push(deck.pop());
        var pv = val(ph), dv = val(dh);
        if (dv > 21) { wins++; celebrate = true; msg = 'Manager busts! Zaighum wins the hand.'; api.beep(660, 0.12); }
        else if (pv > dv) { wins++; celebrate = true; msg = 'Zaighum wins the hand, ' + pv + ' vs ' + dv + '.'; api.beep(660, 0.12); }
        else if (dv > pv) { msg = 'Manager wins the hand, ' + dv + ' vs ' + pv + '.'; api.beep(220, 0.15, 'sawtooth'); }
        else { msg = 'Push — tied at ' + pv + '.'; api.beep(440, 0.08); }
        api.score(wins);
        draw();
      }
      draw();
      api.click(function(x, y){
        if (y < 400 || y > 460) return;
        if (state === 'idle') {
          if (deck.length < 15) newDeck();
          ph = [deck.pop(), deck.pop()];
          dh = [deck.pop(), deck.pop()];
          hand++;
          state = 'player';
          msg = 'Hit or stand, Zaighum?';
          if (val(ph) === 21) { msg = "Blackjack! Zaighum's lucky day!"; finish(); return; }
          draw();
        } else if (state === 'player') {
          if (x < 240) {
            ph.push(deck.pop());
            api.beep(520, 0.06);
            if (val(ph) > 21) { state = 'done'; msg = 'Bust! Zaighum went over 21.'; api.beep(220, 0.2, 'sawtooth'); }
            draw();
          } else { finish(); }
        } else if (state === 'done') {
          if (hand >= 5) {
            var t = wins >= 3 ? 'Zaighum beat the manager!' : (wins === 2 ? 'A close session' : 'Manager takes the session');
            api.over(t, 'Zaighum won ' + wins + ' of 5 hands.');
          } else { state = 'idle'; msg = 'Tap DEAL for hand ' + (hand + 1) + ' — Zaighum\'s turn'; draw(); }
        }
      });
    }
  },
  { id: 'higher-lower', name: "Zaighum's Higher or Lower", tag: 'Board & Cards',
    desc: 'Zaighum guesses the next card at the bank game night — call it higher or lower and build a streak.',
    play: function(api){
      var cur = 1 + Math.floor(Math.random() * 13), streak = 0, last = 0, celebrate = false;
      var msg = 'Is the next card higher or lower, Zaighum?';
      function lab(r){ return r === 1 ? 'A' : (r === 11 ? 'J' : (r === 12 ? 'Q' : (r === 13 ? 'K' : String(r)))); }
      function draw(){
        c1Bg(api.ctx, 'felt');
        c1Title(api.ctx, "ZAIGHUM: HIGHER OR LOWER", 240, 60, 26);
        c1Hud(api.ctx, "Zaighum's streak: " + streak, 240, 100, 22, '#2dd4bf');
        api.text('Banked: Rs ' + (streak * 1000) + ' of Rs 60,000', 240, 128, 16, '#ffd682');
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(190, 140, 100, 140);
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 3; api.ctx.strokeRect(190, 140, 100, 140);
        api.text(lab(cur), 240, 225, 56, '#0f2236');
        c1GlowFace(api.ctx, 206, 158, 13);
        if (last) api.text('Last card: ' + lab(last), 240, 310, 18, '#e8eef2');
        api.text(msg, 240, 350, 17, '#e8eef2');
        api.text('[ HIGHER ]', 120, 420, 24, '#2dd4bf');
        api.text('[ LOWER ]', 360, 420, 24, '#ffffff');
        if (celebrate) { c1Burst(api.ctx, 240, 210); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (y < 390 || y > 450) return;
        var higher = x < 240;
        var next;
        do { next = 1 + Math.floor(Math.random() * 13); } while (next === cur);
        last = cur;
        if ((higher && next > cur) || (!higher && next < cur)) {
          streak++; celebrate = true; api.score(streak); api.beep(660, 0.08);
          msg = (higher ? 'Higher' : 'Lower') + ' — correct! Next card: ' + lab(next);
          cur = next;
          draw();
        } else {
          api.beep(220, 0.2, 'sawtooth');
          api.over('Wrong guess, Zaighum', 'The next card was ' + lab(next) + ". Zaighum's streak: " + streak);
        }
      });
    }
  },
  { id: 'war-cards', name: "Zaighum's Card War", tag: 'Board & Cards',
    desc: 'Zaighum battles the hiring manager card by card — higher card wins the round. 10 rounds.',
    play: function(api){
      var round = 0, pw = 0, aw = 0, pc = 0, ac = 0, state = 'flip', celebrate = false;
      function lab(r){ return r === 1 ? 'A' : (r === 11 ? 'J' : (r === 12 ? 'Q' : (r === 13 ? 'K' : String(r)))); }
      function draw(msg){
        c1Bg(api.ctx, 'felt');
        c1Title(api.ctx, "ZAIGHUM'S CARD WAR", 240, 60, 30);
        api.text('Round ' + Math.min(round + 1, 10) + ' of 10   Zaighum ' + pw + ' — ' + aw + ' Manager', 240, 100, 18, '#e8eef2');
        api.text('ZAIGHUM', 120, 160, 20, '#ffffff');
        api.text('MANAGER', 360, 160, 20, '#ffffff');
        c1GlowFace(api.ctx, 120, 132, 16);
        c1GlowMgr(api.ctx, 360, 132, 16);
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(70, 180, 100, 140); api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 3; api.ctx.strokeRect(70, 180, 100, 140);
        api.ctx.fillRect(310, 180, 100, 140); api.ctx.strokeRect(310, 180, 100, 140);
        api.text(pc ? lab(pc) : '?', 120, 265, 56, '#0f2236');
        api.text(ac ? lab(ac) : '?', 360, 265, 56, '#0f2236');
        api.text(msg || 'Tap FLIP to play the round', 240, 370, 18, '#e8eef2');
        if (state === 'flip') api.text('[ FLIP ]', 240, 430, 24, '#2dd4bf');
        if (celebrate) { c1Burst(api.ctx, 120, 250); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (state !== 'flip' || y < 400 || y > 460) return;
        state = 'busy';
        pc = 1 + Math.floor(Math.random() * 13);
        ac = 1 + Math.floor(Math.random() * 13);
        var m;
        if (pc > ac) { pw++; celebrate = true; api.score(pw); api.beep(660, 0.1); m = 'Zaighum wins the round!'; }
        else if (ac > pc) { aw++; api.beep(220, 0.15, 'sawtooth'); m = 'Manager wins the round.'; }
        else { api.beep(440, 0.08); m = 'Tie — no point.'; }
        round++;
        draw(m);
        if (round >= 10) {
          api.timeout(function(){
            var t = pw > aw ? 'Zaighum wins the war!' : (aw > pw ? 'Manager wins the war' : 'The war is a draw');
            api.over(t, 'Final: Zaighum ' + pw + ' — ' + aw + ' Manager');
          }, 1200);
        } else {
          api.timeout(function(){ state = 'flip'; draw(); }, 1200);
        }
      });
    }
  },
  { id: 'solitaire-mini', name: "Zaighum's Solitaire: CV Ready", tag: 'Board & Cards',
    desc: 'Zaighum files his certificates in order, King down to Ace — clear the piles and the CV is ready.',
    play: function(api){
      var ranks = [], piles = [[], [], [], []];
      for (var r = 1; r <= 13; r++) ranks.push(r);
      for (var i = ranks.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = ranks[i]; ranks[i] = ranks[j]; ranks[j] = t; }
      ranks.forEach(function(r, i){ piles[i % 4].push({ r: r, gone: false, _x: 0, _y: 0 }); });
      var need = 13, placed = 0, msg = "Tap the King to start Zaighum's file", celebrate = false;
      function lab(r){ return r === 1 ? 'A' : (r === 11 ? 'J' : (r === 12 ? 'Q' : (r === 13 ? 'K' : String(r)))); }
      function draw(){
        c1Bg(api.ctx, 'felt');
        c1Title(api.ctx, "ZAIGHUM'S SOLITAIRE", 240, 40, 26);
        c1Hud(api.ctx, 'Zaighum needs: ' + lab(need) + '   Placed: ' + placed + ' / 13', 240, 70, 18, '#ffffff');
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(190, 95, 100, 56);
        api.ctx.strokeStyle = '#0e6b5e'; api.ctx.lineWidth = 2; api.ctx.strokeRect(190, 95, 100, 56);
        api.text(placed ? lab(need + 1) : '—', 240, 135, 28, '#0e6b5e');
        c1GlowFace(api.ctx, 150, 123, 22);
        api.text('ZAIGHUM', 150, 152, 10, '#2dd4bf');
        api.text(msg, 240, 175, 16, '#e8eef2');
        piles.forEach(function(pile, p){
          var x = 30 + p * 112;
          api.text(['CV', 'DEGREE', 'CERTS', 'OFFER'][p], x + 50, 194, 11, '#e8eef2');
          var vis = pile.filter(function(c){ return !c.gone; });
          vis.forEach(function(c, k){
            var y = 200 + k * 40;
            api.ctx.fillStyle = '#ffffff';
            api.ctx.fillRect(x, y, 100, 36);
            api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 1; api.ctx.strokeRect(x, y, 100, 36);
            api.text(lab(c.r), x + 50, y + 26, 20, '#0f2236');
            c._x = x; c._y = y;
          });
        });
        if (celebrate) { c1Burst(api.ctx, 240, 123); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (y < 200) return;
        for (var p = 0; p < 4; p++) {
          var pile = piles[p];
          for (var k = 0; k < pile.length; k++) {
            var c = pile[k];
            if (c.gone) continue;
            if (x >= c._x && x <= c._x + 100 && y >= c._y && y <= c._y + 36) {
              if (c.r === need) {
                c.gone = true; placed++; celebrate = true; api.score(placed); api.beep(660, 0.08);
                need--;
                if (need === 0) { draw(); api.over('Zaighum\'s file is complete!', 'Zaighum placed all 13 cards, King down to Ace — CV ready!'); return; }
                msg = 'Good, Zaighum! Now find the ' + lab(need) + '.';
              } else {
                msg = 'That card is not the ' + lab(need) + ', Zaighum.';
                api.beep(180, 0.12, 'sawtooth');
              }
              draw();
              return;
            }
          }
        }
      });
    }
  },
  { id: 'checkers-lite', name: "Zaighum's Checkers at Jauhar", tag: 'Board & Cards',
    desc: 'Checkers on the rooftop in Gulistan-e-Jauhar — Zaighum captures every red piece to win.',
    play: function(api){
      var N = 6, b = [], sel = -1, caps = 0, msg = "Tap one of Zaighum's teal pieces", celebrate = false, bx = 240, by = 240;
      function idx(r, c){ return r * N + c; }
      function inB(r, c){ return r >= 0 && r < N && c >= 0 && c < N; }
      for (var i = 0; i < 36; i++) {
        var r0 = Math.floor(i / N), c0 = i % N;
        b[i] = ((r0 + c0) % 2 === 1) ? (r0 < 2 ? 2 : (r0 > 3 ? 1 : 0)) : 0;
      }
      function movesFor(p, who){
        var list = [];
        var dr = who === 1 ? -1 : 1;
        [-1, 1].forEach(function(dc){
          var r = Math.floor(p / N), c = p % N;
          var r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc;
          if (inB(r1, c1) && b[idx(r1, c1)] === 0) list.push({ to: idx(r1, c1), cap: -1 });
          if (inB(r2, c2) && b[idx(r2, c2)] === 0 && inB(r1, c1) && b[idx(r1, c1)] !== 0 && b[idx(r1, c1)] !== who)
            list.push({ to: idx(r2, c2), cap: idx(r1, c1) });
        });
        return list;
      }
      function allMoves(who){
        var out = [];
        for (var i = 0; i < 36; i++) if (b[i] === who) movesFor(i, who).forEach(function(m){ out.push({ from: i, to: m.to, cap: m.cap }); });
        return out;
      }
      function count(who){ var n = 0; for (var i = 0; i < 36; i++) if (b[i] === who) n++; return n; }
      function draw(){
        c1Bg(api.ctx, 'sunset');
        c1Title(api.ctx, "ZAIGHUM'S CHECKERS", 240, 32, 26);
        api.text(msg, 240, 58, 16, '#ffffff');
        for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
          var x = 30 + c * 70, y = 70 + r * 70, ii = idx(r, c);
          api.ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#d7ded9';
          api.ctx.fillRect(x, y, 70, 70);
          if (ii === sel) { api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4; api.ctx.strokeRect(x + 2, y + 2, 66, 66); }
          var v = b[ii];
          if (v === 1) c1GlowFace(api.ctx, x + 35, y + 35, 22);
          else if (v === 2) c1GlowMgr(api.ctx, x + 35, y + 35, 24);
        }
        if (celebrate) { c1Burst(api.ctx, bx, by); celebrate = false; }
        c1Vig(api.ctx);
      }
      function aiMove(){
        var ms = allMoves(2);
        if (!ms.length) { draw(); api.over('Zaighum wins!', 'The manager has no moves left. Captures: ' + caps); return; }
        var capsOnly = ms.filter(function(m){ return m.cap >= 0; });
        var m = (capsOnly.length ? capsOnly : ms)[Math.floor(Math.random() * (capsOnly.length ? capsOnly : ms).length)];
        b[m.to] = 2; b[m.from] = 0;
        if (m.cap >= 0) b[m.cap] = 0;
        api.beep(300, 0.07);
        if (count(1) === 0) { draw(); api.over('Manager wins', "All Zaighum's pieces were captured."); return; }
        if (!allMoves(1).length) { draw(); api.over('Manager wins', 'Zaighum has no moves left.'); return; }
        msg = "Zaighum's turn — tap a teal piece";
        draw();
      }
      draw();
      api.click(function(x, y){
        var c = Math.floor((x - 30) / 70), r = Math.floor((y - 70) / 70);
        if (r < 0 || r >= N || c < 0 || c >= N) return;
        var ii = idx(r, c);
        if (b[ii] === 1) { sel = ii; msg = 'Tap a highlighted square to move, Zaighum'; draw(); return; }
        if (sel < 0) return;
        var mv = null;
        movesFor(sel, 1).forEach(function(m){ if (m.to === ii) mv = m; });
        if (!mv) return;
        b[ii] = 1; b[sel] = 0;
        if (mv.cap >= 0) { b[mv.cap] = 0; caps++; api.score(caps); api.beep(660, 0.1); celebrate = true; bx = 30 + c * 70 + 35; by = 70 + r * 70 + 35; }
        sel = -1;
        if (count(2) === 0) { draw(); api.over('Zaighum wins!', "Zaighum captured all the manager's pieces."); return; }
        if (!allMoves(1).length) { draw(); api.over('Manager wins', 'Zaighum has no moves left.'); return; }
        msg = 'Manager is thinking…';
        draw();
        api.timeout(aiMove, 700);
      });
    }
  },
  { id: 'knight-tour', name: "Zaighum's Knight Tour: Jauhar to Saddar", tag: 'Board & Cards',
    desc: 'Zaighum rides his knight across Karachi — visit every square on the 5x5 board.',
    play: function(api){
      var N = 5, vis = [], kx = 0, ky = 0, step = 1, celebrate = false;
      var msg = "Tap a gold square to move Zaighum's knight";
      for (var i = 0; i < 25; i++) vis[i] = 0;
      vis[0] = 1;
      function legal(){
        var out = [];
        [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]].forEach(function(d){
          var x = kx + d[0], y = ky + d[1];
          if (x >= 0 && x < N && y >= 0 && y < N && !vis[y * N + x]) out.push({ x: x, y: y });
        });
        return out;
      }
      function draw(){
        c1Bg(api.ctx, 'sunset');
        c1Title(api.ctx, "ZAIGHUM'S KNIGHT TOUR", 240, 40, 26);
        api.text('Visited ' + step + ' of 25 — ' + msg, 240, 68, 16, '#ffffff');
        var L = legal();
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
          var px = 40 + x * 80, py = 90 + y * 80;
          api.ctx.fillStyle = (x + y) % 2 === 0 ? '#ffffff' : '#d7ded9';
          api.ctx.fillRect(px, py, 80, 80);
          if (vis[y * N + x]) api.text(String(vis[y * N + x]), px + 40, py + 52, 22, '#334155');
          if (L.some(function(p){ return p.x === x && p.y === y; })) {
            api.ctx.fillStyle = '#b9975b';
            api.ctx.beginPath(); api.ctx.arc(px + 40, py + 40, 10, 0, Math.PI * 2); api.ctx.fill();
          }
          if (x === 0 && y === 0) api.text('JAUHAR', px + 40, py + 70, 10, '#0e6b5e');
          if (x === 4 && y === 0) api.text('SADDAR', px + 40, py + 70, 10, '#334155');
          if (x === 0 && y === 4) api.text('CLIFTON', px + 40, py + 70, 10, '#334155');
          if (x === 4 && y === 4) api.text('GULSHAN', px + 40, py + 70, 10, '#334155');
        }
        c1GlowFace(api.ctx, 40 + kx * 80 + 40, 90 + ky * 80 + 40, 30);
        if (celebrate) { c1Burst(api.ctx, 40 + kx * 80 + 40, 90 + ky * 80 + 40); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        var cx = Math.floor((x - 40) / 80), cy = Math.floor((y - 90) / 80);
        if (cx < 0 || cx >= N || cy < 0 || cy >= N) return;
        var ok = legal().some(function(p){ return p.x === cx && p.y === cy; });
        if (!ok) return;
        kx = cx; ky = cy; step++;
        vis[cy * N + cx] = step;
        api.score(step);
        api.beep(520 + step * 12, 0.07);
        if (step === 25) { celebrate = true; draw(); api.over('Tour complete!', 'Zaighum visited all 25 squares — Jauhar to Saddar!'); return; }
        if (legal().length === 0) { draw(); api.over('No moves left', 'Zaighum visited ' + step + ' of 25 squares.'); return; }
        msg = 'Visited ' + step + ' of 25';
        draw();
      });
    }
  },
  { id: 'dominoes-lite', name: "Zaighum's Dominoes at Clifton", tag: 'Board & Cards',
    desc: 'Dominoes at Clifton Beach — Zaighum matches the open ends and empties his hand first.',
    play: function(api){
      var bag = [], a, b;
      for (a = 0; a <= 6; a++) for (b = a; b <= 6; b++) bag.push({ a: a, b: b });
      for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
      var ph = bag.splice(0, 5), ah = bag.splice(0, 5);
      var ends = null, played = 0, msg = "Tap one of Zaighum's dominoes to play it", celebrate = false;
      function matches(d){
        if (!ends) return true;
        return d.a === ends[0] || d.b === ends[0] || d.a === ends[1] || d.b === ends[1];
      }
      function place(d, who){
        if (!ends) ends = [d.a, d.b];
        else if (d.a === ends[0]) ends[0] = d.b;
        else if (d.b === ends[0]) ends[0] = d.a;
        else if (d.a === ends[1]) ends[1] = d.b;
        else ends[1] = d.a;
        if (who === 'you') { played++; api.score(played); }
      }
      function drawDomino(x, y, d, w, h){
        api.ctx.fillStyle = '#e6f2ef';
        api.ctx.fillRect(x, y, w, h);
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2; api.ctx.strokeRect(x, y, w, h);
        api.ctx.beginPath(); api.ctx.moveTo(x + w / 2, y); api.ctx.lineTo(x + w / 2, y + h); api.ctx.stroke();
        api.text(String(d.a), x + w / 4, y + h / 2 + 7, 20, '#0f2236');
        api.text(String(d.b), x + 3 * w / 4, y + h / 2 + 7, 20, '#0f2236');
      }
      function draw(){
        c1Bg(api.ctx, 'sunset');
        c1Title(api.ctx, "ZAIGHUM'S DOMINOES", 240, 40, 26);
        api.text('Manager dominoes: ' + ah.length + '   Boneyard: ' + bag.length, 240, 68, 17, '#e8eef2');
        c1Hud(api.ctx, ends ? 'Open ends: ' + ends[0] + '  —  ' + ends[1] : 'Board is empty — Zaighum plays any domino', 240, 120, 20, '#2dd4bf');
        c1GlowFace(api.ctx, 60, 120, 18);
        c1GlowMgr(api.ctx, 420, 120, 18);
        api.text(msg, 240, 160, 16, '#e8eef2');
        api.text('0=Jauhar 1=Gulshan 2=Saddar 3=Clifton 4=North Khi 5=Orangi 6=Baldia', 240, 182, 11, '#cbd5e1');
        for (var i2 = 0; i2 < ah.length; i2++) {
          api.ctx.fillStyle = '#d64545';
          api.ctx.fillRect(120 + i2 * 52, 190, 44, 30);
        }
        api.text('Manager hand', 240, 240, 15, '#e8eef2');
        for (var k = 0; k < ph.length; k++) drawDomino(60 + k * 78, 330, ph[k], 68, 40);
        api.text("Zaighum's hand — tap a domino to play it", 240, 400, 15, '#e8eef2');
        if (celebrate) { c1Burst(api.ctx, 240, 350); celebrate = false; }
        c1Vig(api.ctx);
      }
      function aiTurn(){
        var ix = -1, q;
        for (q = 0; q < ah.length; q++) if (matches(ah[q])) { ix = q; break; }
        while (ix === -1 && bag.length) {
          ah.push(bag.pop());
          for (q = 0; q < ah.length; q++) if (matches(ah[q])) { ix = q; break; }
        }
        if (ix >= 0) {
          var d = ah.splice(ix, 1)[0];
          place(d, 'ai');
          api.beep(300, 0.08);
          if (ah.length === 0) { draw(); api.over('Manager wins', 'The manager emptied its hand first. Zaighum played ' + played + ' dominoes.'); return; }
          msg = 'Manager played ' + d.a + '|' + d.b + ". Zaighum's turn.";
        } else {
          msg = "Manager cannot play and passes. Zaighum's turn.";
        }
        if (bag.length === 0 && !ph.some(matches) && !ah.some(matches)) {
          var win = ph.length < ah.length;
          api.over(win ? 'Zaighum wins the block!' : 'Manager wins the block', 'Dominoes left — Zaighum: ' + ph.length + '  Manager: ' + ah.length);
          return;
        }
        draw();
      }
      draw();
      api.click(function(x, y){
        if (y < 330 || y > 370) return;
        var k = Math.floor((x - 60) / 78);
        if (k < 0 || k >= ph.length) return;
        var d = ph[k];
        if (!matches(d)) {
          if (bag.length) { ph.push(bag.pop()); api.beep(440, 0.07); msg = 'No match — Zaighum drew a domino.'; draw(); return; }
          if (!ph.some(matches)) {
            var win = ph.length < ah.length;
            api.over(win ? 'Zaighum wins the block!' : 'Manager wins the block', 'Dominoes left — Zaighum: ' + ph.length + '  Manager: ' + ah.length);
            return;
          }
          msg = 'That domino does not match an open end, Zaighum.';
          api.beep(180, 0.15, 'sawtooth');
          draw();
          return;
        }
        ph.splice(k, 1);
        place(d, 'you');
        celebrate = true;
        api.beep(660, 0.08);
        if (ph.length === 0) { draw(); api.over('Zaighum wins!', 'Zaighum played all his dominoes first.'); return; }
        msg = 'Zaighum played ' + d.a + '|' + d.b + '. Manager is thinking…';
        draw();
        api.timeout(aiTurn, 800);
      });
    }
  },
  { id: 'bingo-numbers', name: "Zaighum's Bingo Night", tag: 'Board & Cards',
    desc: 'Bingo night with the family in flat C-206 — Zaighum marks his card and completes a line.',
    play: function(api){
      var pool = [], card = [], marked = [], drawn = [], draws = 0, lastDraw = 0, lastMarked = -1, celebrate = false, bx = 240, by = 240;
      for (var i = 1; i <= 50; i++) pool.push(i);
      for (var j = pool.length - 1; j > 0; j--) { var t = Math.floor(Math.random() * (j + 1)); var tmp = pool[j]; pool[j] = pool[t]; pool[t] = tmp; }
      for (var k = 0; k < 24; k++) card.push(pool[k]);
      card.splice(12, 0, 0);
      for (var m = 0; m < 25; m++) marked[m] = (m === 12);
      function scoreNow(){ return marked.filter(function(v){ return v; }).length - 1; }
      function hasLine(){
        var lines = [];
        for (var r = 0; r < 5; r++) lines.push([r * 5, r * 5 + 1, r * 5 + 2, r * 5 + 3, r * 5 + 4]);
        for (var c = 0; c < 5; c++) lines.push([c, c + 5, c + 10, c + 15, c + 20]);
        lines.push([0, 6, 12, 18, 24]); lines.push([4, 8, 12, 16, 20]);
        return lines.some(function(L){ return L.every(function(ix){ return marked[ix]; }); });
      }
      function draw(){
        c1Bg(api.ctx, 'night');
        c1Title(api.ctx, "ZAIGHUM'S BINGO", 240, 36, 26);
        api.text('Draws left: ' + (25 - draws) + '   Marked: ' + scoreNow(), 240, 62, 17, '#e8eef2');
        api.text("Numbers = Zaighum's certificates & Karachi areas", 240, 86, 12, '#cbd5e1');
        api.text(lastDraw ? 'Drawn: ' + lastDraw : "Tap DRAW — Zaighum's first number", 240, 100, 22, '#2dd4bf');
        if (lastDraw) {
          if (ZVC1) ZVC1.glowDisc(api.ctx, 430, 100, 44, 'rgba(255,214,130,0.5)');
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(430, 100, 20, 0, Math.PI * 2); api.ctx.fill();
          api.text(String(lastDraw), 430, 102, 20, '#ffffff');
        }
        for (var i2 = 0; i2 < 25; i2++) {
          var x = 60 + (i2 % 5) * 72, y = 125 + Math.floor(i2 / 5) * 60;
          api.ctx.fillStyle = marked[i2] ? '#0e6b5e' : '#ffffff';
          api.ctx.fillRect(x, y, 68, 56);
          api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 1; api.ctx.strokeRect(x, y, 68, 56);
          api.text(i2 === 12 ? 'FREE' : String(card[i2]), x + 34, y + 36, i2 === 12 ? 14 : 22, marked[i2] ? '#ffffff' : '#0f2236');
          if (marked[i2] && i2 === lastMarked) c1GlowFace(api.ctx, x + 34, y + 28, 20);
        }
        api.text('[ DRAW ]', 240, 455, 24, draws >= 25 ? '#cbd5e1' : '#2dd4bf');
        if (celebrate) { c1Burst(api.ctx, bx, by); celebrate = false; }
        c1Vig(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (y > 435) {
          if (draws >= 25) return;
          var n;
          do { n = 1 + Math.floor(Math.random() * 50); } while (drawn.indexOf(n) >= 0);
          drawn.push(n); lastDraw = n; draws++;
          api.beep(520, 0.08);
          draw();
          if (draws >= 25 && !hasLine()) api.over('Out of draws', 'No line completed. Zaighum marked ' + scoreNow() + ' squares.');
          return;
        }
        if (y < 125 || y > 425) return;
        var cx = Math.floor((x - 60) / 72), cy = Math.floor((y - 125) / 60);
        if (cx < 0 || cx >= 5 || cy < 0 || cy >= 5) return;
        var ix = cy * 5 + cx;
        if (ix === 12 || marked[ix] || drawn.indexOf(card[ix]) < 0) return;
        marked[ix] = true;
        lastMarked = ix;
        celebrate = true; bx = 60 + cx * 72 + 34; by = 125 + cy * 60 + 28;
        api.score(scoreNow());
        api.beep(660, 0.1);
        if (hasLine()) { draw(); api.over('BINGO!', 'Zaighum completed a line in ' + draws + ' draws.'); return; }
        if (draws >= 25) { api.over('Out of draws', 'No line completed. Zaighum marked ' + scoreNow() + ' squares.'); return; }
        draw();
      });
    }
  }
);
