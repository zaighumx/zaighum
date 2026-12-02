// Zaighum's Teller Rush - rebuilt properly from scratch (flagship game).
// Zaighum runs the bank counter on a 60-second shift: hand every customer
// their exact rupees before their patience runs out. All helpers live inside
// play() so nothing leaks into the shared global scope (no vig() collision).
window.ZGAMES = window.ZGAMES || [];
window.ZGAMES.push(
{
  id: 'teller-rush', name: "Zaighum's Teller Rush", tag: 'Reflex',
  desc: 'Zaighum runs the bank counter on a 60-second shift - hand every customer their exact rupees before their patience runs out.',
  play: function(api){
    var ZVT = (typeof window !== 'undefined' && window.ZV) ? window.ZV : null;
    var NOTES = [500, 100, 50, 20, 10];
    var NAMES = [
      { n: 'Ammi', c: '#db2777' }, { n: 'Bhai', c: '#2563eb' },
      { n: 'Aunty', c: '#7c3aed' }, { n: 'Chacha', c: '#b45309' },
      { n: 'Dost', c: '#059669' }, { n: 'Sana', c: '#0891b2' },
      { n: 'Bilal', c: '#d64545' }, { n: 'Fatima', c: '#be185d' }
    ];
    var SHIFT = 60;
    var timeLeft = SHIFT, elapsed = 0, served = 0, rupees = 0, combo = 0, bestCombo = 0;
    var amount = 0, given = 0, counts = [0, 0, 0, 0, 0];
    var patience = 0, patienceMax = 12, waiting = 0, done = false;
    var customer = null, queue = [], msg = '', msgColor = '#e8eef4';
    var flash = 0, flashColor = '#2dd4bf', burstT = 0, burstX = 240, burstY = 180;

    function tlFace(c, x, y, r){
      if (ZVT) ZVT.glowDisc(c, x, y, r * 2.2, 'rgba(255, 214, 130, 0.5)');
      if (typeof window !== 'undefined' && window.drawZaighum){ window.drawZaighum(c, x, y, r); return; }
      c.fillStyle = '#0e6b5e'; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold ' + Math.round(r) + 'px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Z', x, y + 1);
    }
    function tlFigure(c, x, y, s, cust){
      c.fillStyle = 'rgba(0,0,0,0.3)';
      c.beginPath(); c.ellipse(x, y + 34 * s, 20 * s, 5 * s, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = cust.c;
      c.beginPath(); c.moveTo(x - 17 * s, y + 34 * s);
      c.quadraticCurveTo(x - 19 * s, y + 4 * s, x, y + 2 * s);
      c.quadraticCurveTo(x + 19 * s, y + 4 * s, x + 17 * s, y + 34 * s);
      c.closePath(); c.fill();
      c.fillStyle = '#e8b98a';
      c.beginPath(); c.arc(x, y - 6 * s, 15 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1a1a1a';
      c.beginPath(); c.arc(x, y - 8 * s, 15 * s, Math.PI, 0); c.fill();
      c.fillStyle = '#0f2236';
      c.beginPath(); c.arc(x - 5 * s, y - 6 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(x + 5 * s, y - 6 * s, 1.8 * s, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.font = '700 ' + Math.round(13 * s) + 'px "IBM Plex Sans", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(cust.n, x, y - 30 * s);
    }
    function tlCustomer(){
      var c = NAMES[(Math.random() * NAMES.length) | 0];
      return { n: c.n, c: c.c };
    }
    function tlAmount(){
      if (Math.random() < 0.15) return 500;
      var pool = [100, 50, 20, 10], sum = 0, k = 2 + ((Math.random() * 3) | 0), i;
      for (i = 0; i < k; i++) sum += pool[(Math.random() * pool.length) | 0];
      if (sum > 500 || sum < 10) return tlAmount();
      return sum;
    }
    function tlNext(){
      if (!queue.length) { queue.push(tlCustomer()); queue.push(tlCustomer()); queue.push(tlCustomer()); }
      customer = queue.shift();
      queue.push(tlCustomer());
      amount = tlAmount(); given = 0; counts = [0, 0, 0, 0, 0];
      patienceMax = Math.max(6, 12 - elapsed * 0.1);
      patience = patienceMax;
      msg = customer.n + ' wants Rs ' + amount; msgColor = '#e8eef4';
    }
    function tlGap(){ return Math.max(0.25, 0.7 - elapsed * 0.008); }
    function tlAngry(text){
      combo = 0; customer = null; waiting = tlGap();
      msg = text; msgColor = '#ff8a8a';
      flash = 0.3; flashColor = '#d64545';
      api.beep(300, 0.18, 'sawtooth'); api.beep(150, 0.25, 'sawtooth');
    }
    function tlGive(){
      if (done || !customer) return;
      if (given === amount){
        var tip = 10 * Math.ceil(patience) + combo * 10;
        served++; rupees += amount + tip; combo++;
        if (combo > bestCombo) bestCombo = combo;
        api.score(rupees);
        api.beep(880, 0.09); api.beep(1320, 0.14);
        msg = 'Served! Rs ' + amount + ' + Rs ' + tip + ' tip'; msgColor = '#7dffb0';
        flash = 0.3; flashColor = '#2dd4bf';
        burstT = 14; burstX = 110; burstY = 150;
        customer = null; waiting = tlGap();
      } else {
        tlAngry('Wrong! ' + customer.n + ' wanted Rs ' + amount + ' - stormed off.');
        given = 0; counts = [0, 0, 0, 0, 0];
      }
    }
    function tlNote(i){
      if (done || !customer) return;
      given += NOTES[i]; counts[i]++;
      api.beep(500 + i * 60, 0.05);
    }
    function tlEnd(){
      done = true; api.stop();
      var title = served >= 12 ? 'Employee of the Month!' : (served >= 8 ? 'Solid Shift' : 'Rookie Day');
      var sub = 'Zaighum served ' + served + ' customers and earned Rs ' + rupees + ' in 60 seconds. Best combo x' + bestCombo + '.';
      api.beep(660, 0.12); api.timeout(function(){ api.beep(880, 0.12); }, 130);
      api.timeout(function(){ api.beep(990, 0.12); }, 260);
      api.timeout(function(){ api.beep(1320, 0.22); }, 390);
      api.timeout(function(){ api.over(title, sub); }, 520);
    }

    function draw(){
      if (done) return;
      var c = api.ctx, W = api.W, H = api.H, i, x;
      var g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0d3a34'); g.addColorStop(0.55, '#0f2236'); g.addColorStop(1, '#1e2f52');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = 'rgba(255,255,255,0.04)';
      for (i = 0; i < 6; i++) c.fillRect(20 + i * 78, 84, 3, 160);
      c.fillStyle = '#b9975b'; c.fillRect(0, 82, W, 2);
      if (ZVT) ZVT.glowDisc(c, W / 2, H * 0.95, 240, 'rgba(185,151,91,0.20)');
      if (ZVT) ZVT.neonText(c, "ZAIGHUM'S TELLER RUSH", 240, 26, 22, '#ffd682');
      var frac = timeLeft / SHIFT;
      c.fillStyle = '#0a0e1f'; c.fillRect(12, 44, 456, 16);
      c.fillStyle = frac > 0.5 ? '#2dd4bf' : (frac > 0.18 ? '#ffb347' : '#ff6b6b');
      c.fillRect(12, 44, 456 * frac, 16);
      c.strokeStyle = '#b9975b'; c.lineWidth = 1; c.strokeRect(12, 44, 456, 16);
      api.text('0:' + (timeLeft < 10 ? '0' : '') + Math.ceil(timeLeft), 240, 52, 13, '#ffffff');
      api.text('Served: ' + served, 70, 76, 17, '#e8eef4');
      api.text('Rs earned: ' + rupees, 240, 76, 17, '#ffd682');
      api.text(combo > 1 ? 'Combo x' + combo : 'Combo x0', 410, 76, 17, combo > 1 ? '#7dffb0' : '#8b96b8');
      api.text('NEXT IN QUEUE', 380, 100, 12, '#8b96b8');
      for (i = 0; i < queue.length; i++) tlFigure(c, 318 + i * 62, 128, 0.55, queue[i]);
      if (customer){
        tlFigure(c, 110, 168, 1, customer);
        c.fillStyle = '#f5efe0';
        c.beginPath(); c.moveTo(150, 128); c.lineTo(150, 168); c.lineTo(142, 158); c.lineTo(142, 136); c.closePath(); c.fill();
        c.fillRect(142, 122, 130, 34);
        c.strokeStyle = '#b9975b'; c.lineWidth = 2; c.strokeRect(142, 122, 130, 34);
        api.text('Rs ' + amount, 207, 139, 20, '#0f2236');
        c.fillStyle = '#0a0e1f'; c.fillRect(40, 228, 150, 10);
        var pf = Math.max(0, patience / patienceMax);
        c.fillStyle = pf > 0.5 ? '#2dd4bf' : (pf > 0.25 ? '#ffb347' : '#ff6b6b');
        c.fillRect(40, 228, 150 * pf, 10);
        c.strokeStyle = '#b9975b'; c.lineWidth = 1; c.strokeRect(40, 228, 150, 10);
        api.text('PATIENCE', 40, 220, 11, '#8b96b8', 'left');
      } else {
        api.text('Next customer walking in...', 110, 170, 15, '#cbd5e1');
      }
      tlFace(c, 370, 208, 24);
      api.text('ZAIGHUM - TELLER', 370, 242, 11, '#ffd682');
      var cg = c.createLinearGradient(0, 250, 0, 284);
      cg.addColorStop(0, '#8a6234'); cg.addColorStop(1, '#3a2a12');
      c.fillStyle = cg; c.fillRect(0, 250, W, 34);
      c.fillStyle = '#b9975b'; c.fillRect(0, 250, W, 3);
      api.text('COUNTER 3', 240, 267, 12, '#ffd682');
      api.text('Wants: Rs ' + amount + '   |   Given: Rs ' + given, 240, 300, 18, given === amount && customer ? '#7dffb0' : '#e8eef4');
      api.text(msg, 240, 322, 15, msgColor);
      for (i = 0; i < 5; i++){
        x = 14 + i * 92;
        c.fillStyle = '#f5efe0'; c.fillRect(x, 335, 84, 50);
        c.strokeStyle = '#b9975b'; c.lineWidth = 2; c.strokeRect(x, 335, 84, 50);
        api.text('Rs ' + NOTES[i], x + 42, 354, 16, '#0f2236');
        if (counts[i] > 0){
          c.fillStyle = '#0e6b5e'; c.beginPath(); c.arc(x + 76, 343, 11, 0, Math.PI * 2); c.fill();
          api.text(String(counts[i]), x + 76, 343, 13, '#ffffff');
        }
      }
      c.fillStyle = '#0e6b5e'; c.fillRect(40, 395, 180, 50);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(40, 443, 180, 3);
      api.text('GIVE', 130, 420, 22, '#ffffff');
      c.fillStyle = '#d64545'; c.fillRect(260, 395, 180, 50);
      c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(260, 443, 180, 3);
      api.text('CLEAR', 350, 420, 22, '#ffffff');
      api.text('Tap notes (or keys 1-5), then GIVE (Enter)', 240, 468, 13, '#8b96b8');
      if (burstT > 0){ if (ZVT) ZVT.burst(c, burstX, burstY, '#ffd682', 16, 3); burstT--; }
      if (flash > 0){
        c.fillStyle = flashColor; c.globalAlpha = flash * 0.7;
        c.fillRect(0, 0, W, H); c.globalAlpha = 1;
      }
      if (ZVT) ZVT.vignette(c, W, H);
    }

    queue.push(tlCustomer()); queue.push(tlCustomer()); queue.push(tlCustomer());
    customer = queue.shift(); queue.push(tlCustomer());
    amount = tlAmount(); patienceMax = 12; patience = patienceMax;
    msg = customer.n + ' wants Rs ' + amount; msgColor = '#e8eef4';
    draw();

    api.interval(function(){
      if (done) return;
      timeLeft = Math.max(0, timeLeft - 0.1);
      elapsed = SHIFT - timeLeft;
      if (flash > 0) flash -= 0.1;
      if (timeLeft <= 0){ tlEnd(); return; }
      if (waiting > 0){
        waiting -= 0.1;
        if (waiting <= 0) tlNext();
      } else if (customer){
        patience -= 0.1;
        if (patience <= 0) tlAngry('Too slow! ' + customer.n + ' stormed off.');
      }
      draw();
    }, 100);

    api.click(function(x, y){
      if (done) return;
      if (y >= 335 && y <= 385){
        var i = ((x - 14) / 92) | 0;
        if (i >= 0 && i < 5 && x >= 14 + i * 92 && x <= 14 + i * 92 + 84){ tlNote(i); draw(); }
        return;
      }
      if (y >= 395 && y <= 445){
        if (x >= 40 && x <= 220){ tlGive(); draw(); }
        else if (x >= 260 && x <= 440){ given = 0; counts = [0, 0, 0, 0, 0]; draw(); }
      }
    });
    api.key(function(e){
      if (done) return;
      var k = e.key;
      if (k >= '1' && k <= '5'){ tlNote(k.charCodeAt(0) - 49); draw(); }
      else if (k === 'Enter' || k === 'g' || k === 'G'){ tlGive(); draw(); }
      else if (k === 'Backspace' || k === 'c' || k === 'C'){ given = 0; counts = [0, 0, 0, 0, 0]; draw(); }
    });
  }
});
