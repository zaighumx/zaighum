window.ZGAMES = window.ZGAMES || [];
window.ZGAMES.push(
{
  id: 'karachi-quiz', name: "Zaighum's Karachi Quiz", tag: 'Quiz',
  desc: 'Zaighum takes the Karachi quiz show — 10 questions about his city to prove he is ready for the bank job.',
  play: function(api){
    var ZV = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;
    var HAS_FACE = (typeof window !== 'undefined' && window.drawZaighum);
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
    var TIME_PER_Q = 15000, REVEAL_MS = 1500;
    var state = 'start'; // start | q | reveal | results
    var i = 0, sc = 0, correct = 0, streak = 0, bestStreak = 0, bonus = 0;
    var pick = -1, removed = [], lifeline = true, remaining = TIME_PER_Q;
    var ring = 'white', feedback = '', advId = 0, overCalled = false, lastTickSec = -1;
    var best = 0;
    try { best = parseInt(localStorage.getItem('zg-best-karachi-quiz') || '0', 10) || 0; } catch (e) { best = 0; }

    function qzWrap(str, max){
      var words = str.split(' '), lines = [], line = '';
      for (var w = 0; w < words.length; w++){
        if ((line + ' ' + words[w]).trim().length > max && line){ lines.push(line); line = words[w]; }
        else line = (line + ' ' + words[w]).trim();
      }
      if (line) lines.push(line);
      return lines;
    }
    function qzFace(x, y, r, ringColor){
      // Feedback lives in the glow behind the face now, not a ring around it:
      // gold glow = correct, red glow = wrong, soft gold = neutral.
      var glow = ringColor === '#ffd682' ? 'rgba(255, 214, 130, 0.7)'
        : (ringColor === '#ff5a5a' ? 'rgba(255, 90, 90, 0.7)' : 'rgba(255, 214, 130, 0.5)');
      if (ZV) ZV.glowDisc(api.ctx, x, y, r * 2.2, glow);
      if (HAS_FACE) window.drawZaighum(api.ctx, x, y, r);
      else { api.ctx.fillStyle = '#0e6b5e'; api.ctx.beginPath(); api.ctx.arc(x, y, r, 0, Math.PI * 2); api.ctx.fill(); }
    }
    function qzGrade(n){
      if (n === 10) return 'SBP Material!';
      if (n >= 8) return 'Bank Ready';
      if (n >= 5) return 'Almost There';
      return 'Keep Studying Karachi';
    }
    function qzBg(){
      if (ZV){ ZV.night(api.ctx, api.W, api.H); ZV.skyline(api.ctx, api.W, 478, 11, '#0d1026'); }
      else api.clear('#070b1d');
    }
    function qzTitle(){
      if (ZV) ZV.neonText(api.ctx, "ZAIGHUM'S KARACHI QUIZ", 240, 28, 19, '#ffd682');
      else api.text("ZAIGHUM'S KARACHI QUIZ", 240, 28, 19, '#ffd682');
    }
    function qzDraw(){
      qzBg();
      if (state === 'start'){
        qzTitle();
        qzFace(240, 150, 46, '#ffffff');
        api.text('The Karachi Quiz Show', 240, 222, 20, '#ffffff');
        api.text('10 questions about Zaighum\u2019s city stand between', 240, 252, 15, '#cbd5e1');
        api.text('him and the bank job. 15 seconds each.', 240, 274, 15, '#cbd5e1');
        api.text('+10 per correct answer  •  +5 bonus every 3-in-a-row', 240, 298, 14, '#ffd682');
        api.text('One 50/50 lifeline per game  •  Best score: ' + best, 240, 320, 14, '#cbd5e1');
        api.ctx.fillStyle = '#b9975b'; api.ctx.fillRect(150, 352, 180, 52);
        api.ctx.strokeStyle = '#ffd682'; api.ctx.lineWidth = 2; api.ctx.strokeRect(150, 352, 180, 52);
        api.text('TAP TO START', 240, 379, 20, '#0f2236');
        api.text('Keys 1-4 answer  •  L uses the lifeline', 240, 432, 13, '#8b96b8');
      } else if (state === 'results'){
        qzTitle();
        qzFace(240, 150, 44, correct === 10 ? '#ffd682' : '#ffffff');
        if (ZV) ZV.neonText(api.ctx, qzGrade(correct), 240, 232, 28, '#ffd682');
        else api.text(qzGrade(correct), 240, 232, 28, '#ffd682');
        api.text('Score: ' + sc + ' points  (streak bonus +' + bonus + ')', 240, 272, 18, '#ffffff');
        api.text('Correct: ' + correct + ' / 10', 240, 300, 18, '#ffffff');
        api.text('Best streak: ' + bestStreak, 240, 326, 18, '#ffffff');
        api.text('Zaighum answered ' + correct + ' of 10 Karachi questions right.', 240, 360, 15, '#cbd5e1');
        api.text('Tap anywhere for your result card', 240, 410, 15, '#ffd682');
      } else {
        qzTitle();
        var ringColor = ring === 'gold' ? '#ffd682' : (ring === 'red' ? '#ff5a5a' : '#ffffff');
        qzFace(52, 78, 20, ringColor);
        api.text('ZAIGHUM', 52, 108, 10, '#ffd682');
        api.text('Q ' + (i + 1) + ' / 10   •   Score ' + sc + '   •   Streak ' + streak, 268, 76, 15, '#ffffff');
        if (lifeline && state === 'q'){
          api.ctx.fillStyle = 'rgba(185, 151, 91, 0.25)'; api.ctx.fillRect(396, 14, 72, 26);
          api.ctx.strokeStyle = '#ffd682'; api.ctx.lineWidth = 1; api.ctx.strokeRect(396, 14, 72, 26);
          api.text('50/50', 432, 28, 13, '#ffd682');
        } else if (!lifeline){
          api.text('50/50 used', 432, 28, 11, '#8b96b8');
        }
        var frac = Math.max(0, remaining) / TIME_PER_Q;
        api.ctx.fillStyle = 'rgba(255,255,255,0.15)'; api.ctx.fillRect(40, 110, 400, 10);
        api.ctx.fillStyle = frac > 0.45 ? '#2dd4bf' : (frac > 0.2 ? '#ffd682' : '#ff5a5a');
        api.ctx.fillRect(40, 110, 400 * frac, 10);
        api.ctx.strokeStyle = 'rgba(255,255,255,0.3)'; api.ctx.lineWidth = 1; api.ctx.strokeRect(40, 110, 400, 10);
        var lines = qzWrap(Q[i].q, 40);
        api.ctx.fillStyle = 'rgba(15, 34, 54, 0.88)'; api.ctx.fillRect(30, 134, 420, 62);
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2; api.ctx.strokeRect(30, 134, 420, 62);
        for (var ln = 0; ln < lines.length; ln++) api.text(lines[ln], 240, 158 + ln * 24, 18, '#ffffff');
        for (var k = 0; k < 4; k++){
          var y = 216 + k * 58, isRemoved = removed.indexOf(k) >= 0;
          var fill = 'rgba(255,255,255,0.10)', stroke = 'rgba(255,255,255,0.35)', tc = '#ffffff';
          if (isRemoved){ fill = 'rgba(255,255,255,0.03)'; stroke = 'rgba(255,255,255,0.12)'; tc = 'rgba(255,255,255,0.25)'; }
          else if (state === 'reveal'){
            if (k === Q[i].a){ fill = '#0e6b5e'; stroke = '#2dd4bf'; }
            else if (k === pick){ fill = '#d64545'; stroke = '#ff8a8a'; }
            else { fill = 'rgba(255,255,255,0.05)'; stroke = 'rgba(255,255,255,0.15)'; tc = 'rgba(255,255,255,0.5)'; }
          }
          api.ctx.fillStyle = fill; api.ctx.fillRect(40, y, 400, 50);
          api.ctx.strokeStyle = stroke; api.ctx.lineWidth = 1; api.ctx.strokeRect(40, y, 400, 50);
          api.ctx.fillStyle = tc; api.ctx.beginPath(); api.ctx.arc(66, y + 25, 14, 0, Math.PI * 2); api.ctx.fill();
          api.text('ABCD'[k], 66, y + 26, 15, '#0f2236');
          api.text(Q[i].o[k], 240, y + 26, 17, tc);
        }
        if (state === 'reveal'){
          if (pick === Q[i].a && ZV) ZV.burst(api.ctx, 240, 300, '#ffd682', 18, 5);
          api.text(feedback, 240, 462, 17, pick === Q[i].a ? '#2dd4bf' : '#ff8a8a');
        }
      }
      if (ZV) ZV.vignette(api.ctx, api.W, api.H);
    }
    function qzAdvance(){
      i++; pick = -1; removed = []; ring = 'white'; feedback = ''; remaining = TIME_PER_Q; lastTickSec = -1;
      if (i >= 10){ qzFinish(); return; }
      state = 'q'; qzDraw();
    }
    function qzFinish(){
      state = 'results';
      qzDraw();
      if (correct === 10){
        api.timeout(function(){ api.beep(880, 0.12); }, 0);
        api.timeout(function(){ api.beep(1108, 0.12); }, 160);
        api.timeout(function(){ api.beep(1318, 0.12); }, 320);
        api.timeout(function(){ api.beep(1760, 0.3); }, 480);
      }
      var myId = ++advId;
      api.timeout(function(){
        if (myId !== advId || overCalled) return;
        overCalled = true;
        api.over(qzGrade(correct), 'Zaighum scored ' + sc + ' points — ' + correct + ' of 10 correct, best streak ' + bestStreak);
      }, 3000);
    }
    function qzAnswer(k, timedOut){
      if (state !== 'q') return;
      state = 'reveal'; pick = k;
      var right = !timedOut && k === Q[i].a;
      if (right){
        correct++; streak++; if (streak > bestStreak) bestStreak = streak;
        sc += 10;
        var b = 0;
        if (streak % 3 === 0){ b = 5; sc += 5; bonus += 5; }
        feedback = 'Zaighum says correct! +10' + (b ? '  +5 streak bonus!' : '');
        ring = 'gold';
        api.beep(660, 0.08); api.timeout(function(){ api.beep(880, 0.12); }, 90);
      } else {
        streak = 0; ring = 'red';
        feedback = timedOut ? 'Time up! The answer was: ' + Q[i].o[Q[i].a] : 'Zaighum missed it! Answer: ' + Q[i].o[Q[i].a];
        api.beep(220, 0.25, 'sawtooth');
      }
      api.score(sc);
      qzDraw();
      var myId = ++advId;
      api.timeout(function(){ if (myId === advId && state === 'reveal') qzAdvance(); }, REVEAL_MS);
    }
    function qzUseLifeline(){
      if (state !== 'q' || !lifeline) return;
      lifeline = false;
      var wrong = [];
      for (var k = 0; k < 4; k++) if (k !== Q[i].a) wrong.push(k);
      removed = [wrong[0], wrong[2]];
      api.beep(520, 0.08);
      qzDraw();
    }
    function qzStart(){
      i = 0; sc = 0; correct = 0; streak = 0; bestStreak = 0; bonus = 0;
      pick = -1; removed = []; lifeline = true; remaining = TIME_PER_Q;
      ring = 'white'; feedback = ''; overCalled = false; lastTickSec = -1;
      state = 'q'; api.score(0); qzDraw();
    }
    qzDraw();
    api.interval(function(){
      if (state !== 'q') return;
      remaining -= 100;
      if (remaining <= 5000 && remaining > 0){
        var s = Math.ceil(remaining / 1000);
        if (s !== lastTickSec){ lastTickSec = s; api.beep(1000, 0.05); }
      }
      if (remaining <= 0){ remaining = 0; qzAnswer(-1, true); return; }
      qzDraw();
    }, 100);
    api.click(function(x, y){
      if (state === 'start'){ api.beep(660, 0.08); qzStart(); return; }
      if (state === 'results'){
        if (!overCalled){ overCalled = true; advId++; api.over(qzGrade(correct), 'Zaighum scored ' + sc + ' points — ' + correct + ' of 10 correct, best streak ' + bestStreak); }
        return;
      }
      if (state === 'reveal'){ advId++; qzAdvance(); return; }
      if (lifeline && x >= 396 && x <= 468 && y >= 14 && y <= 40){ qzUseLifeline(); return; }
      if (x < 40 || x > 440 || y < 216 || y >= 448) return;
      var k = Math.floor((y - 216) / 58);
      if (k < 0 || k > 3 || removed.indexOf(k) >= 0) return;
      qzAnswer(k, false);
    });
    api.key(function(e){
      var k = e.key;
      if (state === 'start' && (k === ' ' || k === 'Enter')){ api.beep(660, 0.08); qzStart(); return; }
      if (state !== 'q') return;
      if (k === 'l' || k === 'L'){ qzUseLifeline(); return; }
      var map = { '1': 0, '2': 1, '3': 2, '4': 3, 'a': 0, 'A': 0, 'b': 1, 'B': 1, 'c': 2, 'C': 2, 'd': 3, 'D': 3 };
      if (k in map && removed.indexOf(map[k]) < 0) qzAnswer(map[k], false);
    });
  }
}
);
