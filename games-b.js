window.ZGAMES = window.ZGAMES || [];
// --- Cinematic visuals (visuals only; mechanics untouched) ---
function zv(){ return (typeof window !== 'undefined') ? window.ZV : null; }
function bgNight(api){ var Z = zv(); if(Z) Z.night(api.ctx, api.W, api.H); else api.clear('#070b1d'); }
function bgSunset(api){ var Z = zv(); if(Z) Z.sunset(api.ctx, api.W, api.H); else api.clear('#1b1040'); }
function bgBank(api){
  var c = api.ctx, W = api.W, H = api.H, Z = zv();
  var g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0d3a34'); g.addColorStop(0.55, '#0f2236'); g.addColorStop(1, '#1e2f52');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if(Z) Z.glowDisc(c, W / 2, H * 0.95, 240, 'rgba(185,151,91,0.22)');
}
function bgFlat(api){
  var c = api.ctx, W = api.W, H = api.H;
  var g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2a1a3d'); g.addColorStop(0.6, '#4a2c4a'); g.addColorStop(1, '#6e4034');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}
function bgBeach(api){
  bgSunset(api);
  var Z = zv();
  if(Z){ Z.skyline(api.ctx, api.W, 400, 43, '#160a2e'); Z.road(api.ctx, api.W, api.H, 400); }
}
function neon(api, str, x, y, size, color, align){ var Z = zv(); if(Z) Z.neonText(api.ctx, str, x, y, size, color || '#ffd682', align); else api.text(str, x, y, size, '#ffffff', align); }
function faceGlow(api, x, y, r){
  var c = api.ctx, Z = zv();
  if(Z) Z.glowDisc(c, x, y, r * 2.4, 'rgba(255,214,130,0.55)');
  c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, r + 3, 0, Math.PI * 2); c.stroke(); c.restore();
}
function vig(api){ var Z = zv(); if(Z) Z.vignette(api.ctx, api.W, api.H); }
function burstAt(api, x, y, color){ var Z = zv(); if(Z) Z.burst(api.ctx, x, y, color || '#ffd682', 18, 3); }
window.ZGAMES.push(
{
  id: 'sliding-3', name: 'Zaighum\'s Certificate Shuffle', tag: 'Puzzle',
  desc: 'Zaighum\'s certificates got shuffled - slide the tiles into order 1 to 8.',
  play: function(api){
    var CERTS = ['BI','CY','AI','BF','DF','YL','IBM','IOT'];
    var tiles = [1,2,3,4,5,6,7,8,0], moves = 0, gap = 8;
    function solved(){
      for(var i = 0; i < 8; i++) if(tiles[i] !== i + 1) return false;
      return true;
    }
    function shuffle(){
      for(var i = 0; i < 80; i++){
        var opts = [], gx = gap % 3, gy = (gap / 3) | 0;
        if(gx > 0) opts.push(gap - 1);
        if(gx < 2) opts.push(gap + 1);
        if(gy > 0) opts.push(gap - 3);
        if(gy < 2) opts.push(gap + 3);
        var t = opts[(Math.random() * opts.length) | 0];
        tiles[gap] = tiles[t]; tiles[t] = 0; gap = t;
      }
      if(solved()) shuffle();
    }
    function draw(){
      bgBank(api);
      neon(api, 'ZAIGHUM\'S CERTIFICATE SHUFFLE', 240, 60, 20, '#ffd682');
      if(typeof window !== 'undefined' && window.drawZaighum){ faceGlow(api, 440, 62, 20); window.drawZaighum(api.ctx, 440, 62, 20); }
      api.text('Zaighum\'s moves: ' + moves, 240, 95, 18, '#cbd5e1');
      for(var i = 0; i < 9; i++){
        if(tiles[i] === 0) continue;
        var x = 120 + (i % 3) * 80, y = 140 + ((i / 3) | 0) * 80;
        var tg = api.ctx.createLinearGradient(x, y, x + 74, y + 74);
        tg.addColorStop(0, '#12897a'); tg.addColorStop(1, '#0a5a50');
        api.ctx.fillStyle = tg;
        api.ctx.fillRect(x + 3, y + 3, 74, 74);
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(x + 3, y + 3, 74, 74);
        api.text(CERTS[tiles[i] - 1], x + 40, y + 52, 20, '#ffffff');
      }
      api.text('BI Business Intelligence, CY Cybersecurity, AI Google AI', 240, 395, 14, '#cbd5e1');
      api.text('BF Banking & Finance, DF DeFi, YL Yale, IBM, IOT', 240, 418, 14, '#cbd5e1');
      vig(api);
    }
    shuffle(); draw(); api.score(0);
    api.click(function(x, y){
      var col = ((x - 120) / 80) | 0, row = ((y - 140) / 80) | 0;
      if(col < 0 || col > 2 || row < 0 || row > 2) return;
      var idx = row * 3 + col, gx = gap % 3, gy = (gap / 3) | 0;
      if(Math.abs(col - gx) + Math.abs(row - gy) !== 1) return;
      tiles[gap] = tiles[idx]; tiles[idx] = 0; gap = idx; moves++;
      api.score(moves); api.beep(500, 0.05);
      if(solved()){ api.beep(880, 0.2); burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Certificates sorted!', 'Zaighum sorted them in ' + moves + ' moves.'); return; }
      draw();
    });
  }
},
{
  id: 'scramble-banking', name: 'Zaighum\'s Banking Scramble', tag: 'Puzzle',
  desc: 'Zaighum unscrambles 10 banking words before his SBP interview.',
  play: function(api){
    var words = ['DEPOSIT','LOAN','SAVINGS','INTEREST','CHEQUE','CREDIT','DEBIT','ACCOUNT','BRANCH','TELLER'];
    var round = 0, correct = 0, input = '', scrambled = '', msg = '', done = false, results = [];
    function scramble(w){
      var a = w.split('');
      for(var i = a.length - 1; i > 0; i--){
        var j = (Math.random() * (i + 1)) | 0, t = a[i]; a[i] = a[j]; a[j] = t;
      }
      var s = a.join('');
      return s === w ? scramble(w) : s;
    }
    function next(){
      if(round >= words.length){
        done = true;
        burstAt(api, 240, 200, '#ffd682'); burstAt(api, 120, 120, '#2dd4bf'); burstAt(api, 360, 120, '#ffb347');
        api.over('Interview prep done!', 'Zaighum unscrambled ' + correct + ' of 10 banking words.');
        return;
      }
      scrambled = scramble(words[round]);
      input = ''; msg = 'Zaighum - round ' + (round + 1) + ' of 10';
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S BANKING SCRAMBLE', 240, 60, 22, '#ffd682');
      api.text(msg, 240, 100, 18, '#2dd4bf');
      neon(api, scrambled.split('').join(' '), 240, 180, 34, '#ffd682');
      api.text(input || '_ _ _ _ _', 240, 250, 28, '#ffffff');
      api.text('Type the word for Zaighum, press Enter to check', 240, 320, 15, '#cbd5e1');
      api.text('Correct: ' + correct, 240, 360, 18, '#ffd682');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 22]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      for(var ri = 0; ri < results.length; ri++){
        api.ctx.fillStyle = results[ri] ? '#0e6b5e' : '#d64545';
        api.ctx.fillRect(120 + ri * 26, 395, 20, 20);
      }
      vig(api);
    }
    next(); draw();
    api.key(function(e){
      if(done) return;
      if(e.key === 'Enter'){
        if(input.toUpperCase() === words[round]){ correct++; results.push(1); api.score(correct); api.beep(660, 0.1); }
        else { results.push(0); api.beep(220, 0.2, 'sawtooth'); }
        round++; next(); draw();
      } else if(e.key === 'Backspace'){ input = input.slice(0, -1); draw(); }
      else if(/^[a-zA-Z]$/.test(e.key) && input.length < 10){ input += e.key.toUpperCase(); draw(); }
    });
  }
},
{
  id: 'hangman-karachi', name: 'Zaighum\'s Karachi Hangman', tag: 'Puzzle',
  desc: 'Zaighum guesses his own city\'s places before 6 wrong letters.',
  play: function(api){
    var words = ['KARACHI','JAUHAR','CLIFTON','SADDAR','MALIR','KORANGI','GULSHAN','DEFENCE','ORANGI','BALDIA'];
    var word = words[(Math.random() * words.length) | 0];
    var guessed = {}, wrong = 0, done = false;
    var letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    function revealed(){
      var s = '';
      for(var i = 0; i < word.length; i++) s += guessed[word[i]] ? word[i] : '_';
      return s;
    }
    function draw(){
      bgSunset(api);
      if(zv()){ zv().skyline(api.ctx, api.W, 430, 17, '#160a2e'); zv().palm(api.ctx, 28, 448, 0.8); }
      neon(api, 'ZAIGHUM\'S KARACHI HANGMAN', 240, 55, 22, '#ffd682');
      api.text('Zaighum\'s wrong guesses: ' + wrong + ' / 6', 240, 90, 18, '#ff6b6b');
      api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 4;
      api.ctx.beginPath();
      api.ctx.moveTo(90, 330); api.ctx.lineTo(190, 330);
      api.ctx.moveTo(140, 330); api.ctx.lineTo(140, 150);
      api.ctx.lineTo(230, 150); api.ctx.lineTo(230, 180);
      api.ctx.stroke();
      if(wrong > 0){
        if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [230, 205, 25]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
        if(typeof window === 'undefined' || !window.drawZaighum){ api.ctx.beginPath(); api.ctx.arc(230, 205, 25, 0, Math.PI * 2); api.ctx.stroke(); }
      }
      if(wrong > 1){ api.ctx.beginPath(); api.ctx.moveTo(230, 230); api.ctx.lineTo(230, 290); api.ctx.stroke(); }
      if(wrong > 2){ api.ctx.beginPath(); api.ctx.moveTo(230, 245); api.ctx.lineTo(200, 270); api.ctx.stroke(); }
      if(wrong > 3){ api.ctx.beginPath(); api.ctx.moveTo(230, 245); api.ctx.lineTo(260, 270); api.ctx.stroke(); }
      if(wrong > 4){ api.ctx.beginPath(); api.ctx.moveTo(230, 290); api.ctx.lineTo(205, 320); api.ctx.stroke(); }
      if(wrong > 5){ api.ctx.beginPath(); api.ctx.moveTo(230, 290); api.ctx.lineTo(255, 320); api.ctx.stroke(); }
      api.text(revealed().split('').join(' '), 300, 200, 30, '#ffffff');
      api.text('A Karachi place Zaighum knows - guess letters', 300, 240, 15, '#cbd5e1');
      api.text('Rejection letters:', 300, 268, 13, '#ff6b6b');
      for(var e = 0; e < wrong; e++){
        api.ctx.fillStyle = '#d64545';
        api.ctx.fillRect(255 + e * 26, 278, 20, 14);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 1;
        api.ctx.beginPath(); api.ctx.moveTo(255 + e * 26, 278); api.ctx.lineTo(265 + e * 26, 285); api.ctx.lineTo(275 + e * 26, 278); api.ctx.stroke();
      }
      for(var i = 0; i < 26; i++){
        var x = 60 + (i % 13) * 32, y = 368 + ((i / 13) | 0) * 36, L = letters[i];
        api.ctx.fillStyle = guessed[L] ? (word.indexOf(L) >= 0 ? '#0e6b5e' : '#d64545') : '#eef1ee';
        api.ctx.fillRect(x, y, 28, 30);
        api.text(L, x + 14, y + 22, 17, guessed[L] ? '#ffffff' : '#0f2236');
      }
      vig(api);
    }
    function guess(L){
      if(done || guessed[L]) return;
      guessed[L] = true;
      if(word.indexOf(L) >= 0){
        api.beep(660, 0.08);
        var shown = 0;
        for(var i = 0; i < word.length; i++) if(guessed[word[i]]) shown++;
        api.score(shown);
        if(revealed().indexOf('_') < 0){ done = true; burstAt(api, 240, 200, '#ffd682'); burstAt(api, 120, 120, '#2dd4bf'); burstAt(api, 360, 120, '#ffb347'); api.over('Zaighum guessed it!', 'The word was ' + word + ' - that is Zaighum\'s city!'); return; }
      } else {
        wrong++; api.beep(200, 0.2, 'sawtooth');
        if(wrong >= 6){ done = true; api.over('Zaighum missed it', 'The word was ' + word + ' - Zaighum will get it next time.'); return; }
      }
      draw();
    }
    draw();
    api.click(function(x, y){
      if(y < 365) return;
      var col = ((x - 60) / 32) | 0, row = ((y - 368) / 36) | 0;
      if(col < 0 || col > 12 || row < 0 || row > 1) return;
      guess(letters[row * 13 + col]);
    });
    api.key(function(e){
      var L = e.key.toUpperCase();
      if(/^[A-Z]$/.test(L)) guess(L);
    });
  }
},
{
  id: 'anagram-race', name: 'Zaighum\'s Anagram Race', tag: 'Puzzle',
  desc: 'Zaighum makes words from BANKING letters in 60 seconds before his interview.',
  play: function(api){
    var valid = {BANK:1,KING:1,KIN:1,BAG:1,INK:1,BAN:1,NAB:1,GAB:1,BIN:1,GIN:1,BAKING:1,ANK:1,GAN:1,GAIN:1,NAG:1,BIG:1,NIB:1,KAB:1,BANG:1};
    var used = {}, input = '', score = 0, time = 60, done = false, msg = 'Zaighum: type a word, Enter to submit';
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S ANAGRAM RACE', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's', 240, 92, 20, time <= 10 ? '#ff6b6b' : '#2dd4bf');
      neon(api, 'B  A  N  K  I  N  G', 240, 160, 32, '#ffd682');
      api.text(input || '_', 240, 230, 28, '#ffffff');
      api.text(msg, 240, 280, 17, '#cbd5e1');
      api.text('Zaighum\'s salary pot: Rs ' + (score * 1000) + '  (' + Object.keys(used).length + ' words)', 240, 330, 18, '#ffd682');
      api.text('Zaighum can use only these 7 letters', 240, 380, 15, '#cbd5e1');
      api.text('Found: ' + Object.keys(used).slice(-6).join(', '), 240, 415, 15, '#2dd4bf');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 22]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      vig(api);
    }
    draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){
        done = true; api.stop();
        burstAt(api, 240, 200, '#ffd682'); burstAt(api, 120, 120, '#2dd4bf'); burstAt(api, 360, 120, '#ffb347');
        api.over('Interview time!', 'Zaighum made ' + Object.keys(used).length + ' words for ' + score + ' points.');
        return;
      }
      draw();
    }, 1000);
    api.key(function(e){
      if(done) return;
      if(e.key === 'Enter'){
        var w = input.toUpperCase();
        if(valid[w] && !used[w]){ used[w] = 1; score += w.length; api.score(score); msg = w + ' - nice, Zaighum! +' + w.length; api.beep(660, 0.08); }
        else if(used[w]){ msg = w + ' - Zaighum already used that'; api.beep(300, 0.1); }
        else { msg = w + ' - not a word for Zaighum'; api.beep(200, 0.15, 'sawtooth'); }
        input = ''; draw();
      } else if(e.key === 'Backspace'){ input = input.slice(0, -1); draw(); }
      else if(/^[a-zA-Z]$/.test(e.key) && input.length < 7){ input += e.key.toUpperCase(); draw(); }
    });
  }
},
{
  id: 'math-add', name: 'Zaighum\'s Counter Maths', tag: 'Puzzle',
  desc: 'Zaighum adds up cash at the bank counter - 30 seconds.',
  play: function(api){
    var a = 0, b = 0, input = '', score = 0, time = 30, done = false;
    var till = 0;
    function newQ(){
      a = 5 + ((Math.random() * 45) | 0);
      b = 5 + ((Math.random() * 45) | 0);
      input = '';
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S COUNTER MATHS', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's', 240, 92, 20, time <= 5 ? '#ff6b6b' : '#2dd4bf');
      neon(api, 'Rs ' + a + ' + Rs ' + b + ' = ?', 240, 180, 40, '#ffffff');
      api.text(input || '?', 240, 250, 32, '#ffffff');
      api.text('Zaighum: type the answer, Enter to check', 240, 310, 16, '#cbd5e1');
      api.text('Correct: ' + score + '   Till: Rs ' + till, 240, 350, 18, '#ffd682');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 22]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      vig(api);
    }
    newQ(); draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Counter closed!', 'Zaighum solved ' + score + ' sums in 30 seconds.'); return; }
      draw();
    }, 1000);
    api.key(function(e){
      if(done) return;
      if(e.key === 'Enter'){
        if(parseInt(input, 10) === a + b){ score++; till += a + b; api.score(score); api.beep(660, 0.08); }
        else api.beep(200, 0.15, 'sawtooth');
        newQ(); draw();
      } else if(e.key === 'Backspace'){ input = input.slice(0, -1); draw(); }
      else if(/^[0-9]$/.test(e.key) && input.length < 3){ input += e.key; draw(); }
    });
  }
},
{
  id: 'math-mult', name: 'Zaighum\'s Rupee Maths', tag: 'Puzzle',
  desc: 'Zaighum multiplies rupees at the counter - 30 seconds.',
  play: function(api){
    var a = 0, b = 0, input = '', score = 0, time = 30, done = false;
    var till = 0;
    function newQ(){
      a = 2 + ((Math.random() * 11) | 0);
      b = 2 + ((Math.random() * 11) | 0);
      input = '';
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S RUPEE MATHS', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's', 240, 92, 20, time <= 5 ? '#ff6b6b' : '#2dd4bf');
      neon(api, 'Rs ' + a + ' x Rs ' + b + ' = ?', 240, 180, 40, '#ffffff');
      api.text(input || '?', 240, 250, 32, '#ffffff');
      api.text('Zaighum: type the answer, Enter to check', 240, 310, 16, '#cbd5e1');
      api.text('Correct: ' + score + '   Till: Rs ' + till, 240, 350, 18, '#ffd682');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 22]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      vig(api);
    }
    newQ(); draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Counter closed!', 'Zaighum solved ' + score + ' multiplications in 30 seconds.'); return; }
      draw();
    }, 1000);
    api.key(function(e){
      if(done) return;
      if(e.key === 'Enter'){
        if(parseInt(input, 10) === a * b){ score++; till += a * b; api.score(score); api.beep(660, 0.08); }
        else api.beep(200, 0.15, 'sawtooth');
        newQ(); draw();
      } else if(e.key === 'Backspace'){ input = input.slice(0, -1); draw(); }
      else if(/^[0-9]$/.test(e.key) && input.length < 3){ input += e.key; draw(); }
    });
  }
},
{
  id: 'cashier-change', name: 'Zaighum\'s Cash Counter', tag: 'Puzzle',
  desc: 'Zaighum is on the counter - give 10 customers the right change.',
  play: function(api){
    var round = 0, correct = 0, price = 0, cash = 0, change = 0, opts = [], done = false, msg = '';
    function newRound(){
      if(round >= 10){
        done = true;
        burstAt(api, 240, 200, '#ffd682'); burstAt(api, 120, 120, '#2dd4bf'); burstAt(api, 360, 120, '#ffb347');
        api.over('Zaighum\'s shift is over!', 'Zaighum gave the right change ' + correct + ' of 10 times.');
        return;
      }
      price = (2 + ((Math.random() * 46) | 0)) * 10;
      cash = Math.ceil(price / 500) * 500;
      if(cash === price) cash += 500;
      change = cash - price;
      var set = {};
      set[change] = 1;
      while(Object.keys(set).length < 4){
        var d = change + (10 * (1 + ((Math.random() * 5) | 0))) * (Math.random() < 0.5 ? -1 : 1);
        if(d > 0) set[d] = 1;
      }
      opts = Object.keys(set).map(function(v){ return parseInt(v, 10); });
      for(var i = opts.length - 1; i > 0; i--){
        var j = (Math.random() * (i + 1)) | 0, t = opts[i]; opts[i] = opts[j]; opts[j] = t;
      }
      var cust = ['Ammi', 'Bhai', 'Aunty', 'Chacha', 'Dost', 'Neighbour'][(Math.random() * 6) | 0];
      msg = cust + ' (' + (round + 1) + ' of 10) at Zaighum\'s counter';
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S CASH COUNTER', 240, 55, 22, '#ffd682');
      api.text(msg, 240, 92, 18, '#2dd4bf');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [440, 60, 20]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      api.text('Price: Rs ' + price, 240, 150, 24, '#ffffff');
      api.text('Customer pays: Rs ' + cash, 240, 190, 24, '#ffffff');
      api.text('How much change?', 240, 235, 20, '#cbd5e1');
      for(var i = 0; i < 4; i++){
        var x = 70 + (i % 2) * 180, y = 280 + ((i / 2) | 0) * 70;
        api.ctx.fillStyle = '#eef1ee';
        api.ctx.fillRect(x, y, 160, 55);
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(x, y, 160, 55);
        api.text('Rs ' + opts[i], x + 80, y + 37, 22, '#0f2236');
      }
      api.text('Correct: ' + correct, 240, 440, 18, '#ffd682');
      vig(api);
    }
    newRound(); draw();
    api.click(function(x, y){
      if(done) return;
      for(var i = 0; i < 4; i++){
        var ox = 70 + (i % 2) * 180, oy = 280 + ((i / 2) | 0) * 70;
        if(x >= ox && x <= ox + 160 && y >= oy && y <= oy + 55){
          var good = (opts[i] === change);
          if(good){ correct++; api.score(correct); api.beep(660, 0.1); }
          else api.beep(200, 0.2, 'sawtooth');
          round++; newRound(); draw();
          if(good) burstAt(api, 240, 200, '#ffd682');
          return;
        }
      }
    });
  }
},
{
  id: 'connect-four', name: 'Zaighum vs the Bank AI', tag: 'Puzzle',
  desc: 'Zaighum drops the discs - get four in a row before the bank AI does.',
  play: function(api){
    var board = [], COLS = 7, ROWS = 6, turn = 1, done = false;
    for(var i = 0; i < 42; i++) board.push(0);
    function drop(col, who){
      for(var r = ROWS - 1; r >= 0; r--){
        if(board[r * COLS + col] === 0){ board[r * COLS + col] = who; return r; }
      }
      return -1;
    }
    function wins(who){
      var dirs = [[1,0],[0,1],[1,1],[1,-1]];
      for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++){
        if(board[r * COLS + c] !== who) continue;
        for(var d = 0; d < 4; d++){
          var ok = true;
          for(var k = 1; k < 4; k++){
            var rr = r + dirs[d][1] * k, cc = c + dirs[d][0] * k;
            if(rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS || board[rr * COLS + cc] !== who){ ok = false; break; }
          }
          if(ok) return true;
        }
      }
      return false;
    }
    function full(){ return board.indexOf(0) < 0; }
    function aiMove(){
      if(done) return;
      var col = -1;
      for(var c = 0; c < COLS && col < 0; c++){
        var r = drop(c, 2);
        if(r >= 0){ if(wins(2)){ col = c; } board[r * COLS + c] = 0; }
      }
      if(col < 0){
        for(var c2 = 0; c2 < COLS && col < 0; c2++){
          var r2 = drop(c2, 1);
          if(r2 >= 0){ if(wins(1)){ col = c2; } board[r2 * COLS + c2] = 0; }
        }
      }
      if(col < 0){
        var free = [];
        for(var c3 = 0; c3 < COLS; c3++) if(board[c3] === 0) free.push(c3);
        col = free[(Math.random() * free.length) | 0];
      }
      drop(col, 2); api.beep(440, 0.06); draw();
      if(wins(2)){ done = true; api.over('Bank AI wins', 'The bank AI connected four first - Zaighum will beat it next time.'); return; }
      if(full()){ done = true; api.score(5); api.over('Draw at the bank!', 'The board is full - Zaighum and the AI share the points.'); return; }
      turn = 1;
    }
    function draw(){
      bgNight(api);
      if(zv()) zv().skyline(api.ctx, api.W, 440, 19, '#0a1226');
      neon(api, 'ZAIGHUM vs THE BANK AI', 240, 50, 24, '#ffd682');
      api.text(turn === 1 ? 'Zaighum\'s turn - click a column' : 'Bank AI is thinking...', 240, 85, 17, '#cbd5e1');
      api.ctx.fillStyle = '#0f2236';
      api.ctx.fillRect(65, 115, 350, 300);
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
      api.ctx.strokeRect(65, 115, 350, 300);
      for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++){
        var x = 90 + c * 50, y = 140 + r * 50, v = board[r * COLS + c];
        if(v === 1){
          if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [x, y, 20]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
          if(typeof window === 'undefined' || !window.drawZaighum){ api.ctx.fillStyle = '#b9975b'; api.ctx.beginPath(); api.ctx.arc(x, y, 20, 0, Math.PI * 2); api.ctx.fill(); }
        } else if(v === 2){
          api.ctx.fillStyle = '#d64545';
          api.ctx.beginPath(); api.ctx.arc(x, y, 20, 0, Math.PI * 2); api.ctx.fill();
          api.text('S', x, y + 7, 20, '#ffffff');
        } else {
          api.ctx.fillStyle = '#eef1ee';
          api.ctx.beginPath(); api.ctx.arc(x, y, 20, 0, Math.PI * 2); api.ctx.fill();
        }
      }
      api.text('Zaighum\'s face vs the red SALES discs - four in a row wins', 240, 445, 15, '#cbd5e1');
      vig(api);
    }
    draw();
    api.click(function(x, y){
      if(done || turn !== 1 || y < 115 || y > 415) return;
      var col = ((x - 65) / 50) | 0;
      if(col < 0 || col > 6) return;
      if(drop(col, 1) < 0) return;
      api.beep(660, 0.06); draw();
      if(wins(1)){ done = true; api.score(10); burstAt(api, 240, 265, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Zaighum wins!', 'Zaighum connected four - 10 points.'); return; }
      if(full()){ done = true; api.score(5); api.over('Draw at the bank!', 'The board is full - Zaighum and the AI share the points.'); return; }
      turn = 2;
      api.timeout(aiMove, 450);
    });
  }
},
{
  id: 'tic-tac-toe', name: 'Zaighum\'s Tic-Tac-Toe', tag: 'Puzzle',
  desc: 'Zaighum plays noughts and crosses against the bank AI.',
  play: function(api){
    var board = [0,0,0,0,0,0,0,0,0], done = false;
    var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    function wins(who){
      for(var i = 0; i < 8; i++){
        var L = LINES[i];
        if(board[L[0]] === who && board[L[1]] === who && board[L[2]] === who) return true;
      }
      return false;
    }
    function full(){ return board.indexOf(0) < 0; }
    function aiMove(){
      if(done) return;
      var move = -1;
      for(var i = 0; i < 9 && move < 0; i++){
        if(board[i] === 0){ board[i] = 2; if(wins(2)) move = i; board[i] = 0; }
      }
      if(move < 0){
        for(var j = 0; j < 9 && move < 0; j++){
          if(board[j] === 0){ board[j] = 1; if(wins(1)) move = j; board[j] = 0; }
        }
      }
      if(move < 0 && board[4] === 0) move = 4;
      if(move < 0){
        var free = [];
        for(var k = 0; k < 9; k++) if(board[k] === 0) free.push(k);
        move = free[(Math.random() * free.length) | 0];
      }
      board[move] = 2; api.beep(440, 0.06); draw();
      if(wins(2)){ done = true; api.over('Bank AI wins', 'Better luck next time, Zaighum.'); return; }
      if(full()){ done = true; api.score(5); api.over('Draw!', 'Nobody wins this one - not even Zaighum.'); }
    }
    function draw(){
      bgSunset(api);
      if(zv()) zv().skyline(api.ctx, api.W, 420, 23, '#160a2e');
      neon(api, 'ZAIGHUM\'S TIC-TAC-TOE', 240, 55, 24, '#ffd682');
      api.text('Zaighum is his face, the sales AI is S', 240, 92, 18, '#cbd5e1');
      api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 4;
      for(var i = 1; i < 3; i++){
        api.ctx.beginPath(); api.ctx.moveTo(120 + i * 80, 130); api.ctx.lineTo(120 + i * 80, 370); api.ctx.stroke();
        api.ctx.beginPath(); api.ctx.moveTo(120, 130 + i * 80); api.ctx.lineTo(360, 130 + i * 80); api.ctx.stroke();
      }
      for(var c = 0; c < 9; c++){
        if(board[c] === 0) continue;
        var x = 160 + (c % 3) * 80, y = 170 + ((c / 3) | 0) * 80;
        if(board[c] === 1){
          if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [x, y + 10, 30]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
          if(typeof window === 'undefined' || !window.drawZaighum) api.text('X', x, y + 10, 44, '#0e6b5e');
        } else api.text('S', x, y + 10, 44, '#ff6b6b');
      }
      vig(api);
    }
    draw();
    api.click(function(x, y){
      if(done) return;
      var col = ((x - 120) / 80) | 0, row = ((y - 130) / 80) | 0;
      if(col < 0 || col > 2 || row < 0 || row > 2) return;
      var idx = row * 3 + col;
      if(board[idx] !== 0) return;
      board[idx] = 1; api.beep(660, 0.06); draw();
      if(wins(1)){ done = true; api.score(10); burstAt(api, 240, 250, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Zaighum wins!', 'Three in a row for Zaighum - 10 points.'); return; }
      if(full()){ done = true; api.score(5); api.over('Draw!', 'Nobody wins this one - not even Zaighum.'); return; }
      api.timeout(aiMove, 450);
    });
  }
},
{
  id: 'dots-boxes', name: 'Zaighum\'s Dots & Boxes', tag: 'Puzzle',
  desc: 'Zaighum claims more boxes than the bank AI.',
  play: function(api){
    var N = 4, OX = 60, OY = 110, S = 90;
    var h = {}, v = {}, boxes = {}, mine = 0, theirs = 0, done = false, turn = 1;
    function boxDone(r, c){
      return h[r + ',' + c] && h[(r + 1) + ',' + c] && v[r + ',' + c] && v[r + ',' + (c + 1)];
    }
    function claimCheck(who){
      var got = 0;
      for(var r = 0; r < 3; r++) for(var c = 0; c < 3; c++){
        if(!boxes[r + ',' + c] && boxDone(r, c)){
          boxes[r + ',' + c] = who; got++;
          if(who === 1) mine++; else theirs++;
        }
      }
      return got;
    }
    function allEdges(){
      var n = 0;
      for(var r = 0; r < 4; r++) for(var c = 0; c < 3; c++) if(h[r + ',' + c]) n++;
      for(var r2 = 0; r2 < 3; r2++) for(var c2 = 0; c2 < 4; c2++) if(v[r2 + ',' + c2]) n++;
      return n >= 24;
    }
    function draw(){
      bgNight(api);
      if(zv()) zv().skyline(api.ctx, api.W, 445, 29, '#0a1226');
      neon(api, 'ZAIGHUM\'S DOTS & BOXES', 240, 50, 24, '#ffd682');
      api.text('Zaighum: ' + mine + ' boxes   Bank AI: ' + theirs + ' boxes', 240, 85, 18, '#cbd5e1');
      for(var r = 0; r < 3; r++) for(var c = 0; c < 3; c++){
        if(boxes[r + ',' + c]){
          api.ctx.fillStyle = boxes[r + ',' + c] === 1 ? '#e6f2ef' : '#fbe9e9';
          api.ctx.fillRect(OX + c * S + 4, OY + r * S + 4, S - 8, S - 8);
          if(boxes[r + ',' + c] === 1){
            if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [OX + c * S + S / 2, OY + r * S + S / 2, 24]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
            if(typeof window === 'undefined' || !window.drawZaighum) api.text('Z', OX + c * S + S / 2, OY + r * S + S / 2 + 12, 24, '#0e6b5e');
          } else api.text('S', OX + c * S + S / 2, OY + r * S + S / 2 + 12, 24, '#d64545');
        }
      }
      api.ctx.lineWidth = 5;
      api.ctx.shadowColor = '#2dd4bf'; api.ctx.shadowBlur = 8;
      for(var hr = 0; hr < 4; hr++) for(var hc = 0; hc < 3; hc++){
        if(h[hr + ',' + hc]){
          api.ctx.strokeStyle = '#2dd4bf';
          api.ctx.beginPath(); api.ctx.moveTo(OX + hc * S, OY + hr * S); api.ctx.lineTo(OX + (hc + 1) * S, OY + hr * S); api.ctx.stroke();
        }
      }
      for(var vr = 0; vr < 3; vr++) for(var vc = 0; vc < 4; vc++){
        if(v[vr + ',' + vc]){
          api.ctx.strokeStyle = '#2dd4bf';
          api.ctx.beginPath(); api.ctx.moveTo(OX + vc * S, OY + vr * S); api.ctx.lineTo(OX + vc * S, OY + (vr + 1) * S); api.ctx.stroke();
        }
      }
      api.ctx.shadowBlur = 0;
      api.ctx.fillStyle = '#ffffff';
      for(var dr = 0; dr < 4; dr++) for(var dc = 0; dc < 4; dc++){
        api.ctx.beginPath(); api.ctx.arc(OX + dc * S, OY + dr * S, 6, 0, Math.PI * 2); api.ctx.fill();
      }
      api.text('Zaighum, click an edge - claim boxes, beat the sales AI', 240, 430, 16, '#cbd5e1');
      vig(api);
    }
    function finish(){
      done = true; api.score(mine);
      if(mine > theirs){ burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Zaighum wins!', 'Zaighum claimed ' + mine + ' boxes to the bank AI\'s ' + theirs + '.'); }
      else if(mine < theirs) api.over('Bank AI wins', 'The bank AI claimed ' + theirs + ' boxes to Zaighum\'s ' + mine + '.');
      else api.over('Draw!', 'Zaighum and the bank AI both claimed ' + mine + ' boxes.');
    }
    function aiMove(){
      if(done) return;
      var opts = [];
      for(var r = 0; r < 4; r++) for(var c = 0; c < 3; c++) if(!h[r + ',' + c]) opts.push('h' + r + ',' + c);
      for(var r2 = 0; r2 < 3; r2++) for(var c2 = 0; c2 < 4; c2++) if(!v[r2 + ',' + c2]) opts.push('v' + r2 + ',' + c2);
      if(!opts.length) return;
      var pick = opts[(Math.random() * opts.length) | 0];
      if(pick[0] === 'h') h[pick.slice(1)] = 1; else v[pick.slice(1)] = 1;
      api.beep(440, 0.05);
      var got = claimCheck(2);
      draw();
      if(allEdges()){ finish(); return; }
      if(got > 0){ api.timeout(aiMove, 400); return; }
      turn = 1;
    }
    draw();
    api.click(function(x, y){
      if(done || turn !== 1) return;
      var best = null, bestD = 26;
      for(var r = 0; r < 4; r++) for(var c = 0; c < 3; c++){
        if(h[r + ',' + c]) continue;
        var mx = OX + c * S + S / 2, my = OY + r * S;
        var d = Math.abs(x - mx) + Math.abs(y - my);
        if(d < bestD){ bestD = d; best = 'h' + r + ',' + c; }
      }
      for(var r2 = 0; r2 < 3; r2++) for(var c2 = 0; c2 < 4; c2++){
        if(v[r2 + ',' + c2]) continue;
        var mx2 = OX + c2 * S, my2 = OY + r2 * S + S / 2;
        var d2 = Math.abs(x - mx2) + Math.abs(y - my2);
        if(d2 < bestD){ bestD = d2; best = 'v' + r2 + ',' + c2; }
      }
      if(!best) return;
      if(best[0] === 'h') h[best.slice(1)] = 1; else v[best.slice(1)] = 1;
      api.beep(660, 0.05);
      var got = claimCheck(1);
      draw();
      if(allEdges()){ finish(); return; }
      if(got > 0) return;
      turn = 2;
      api.timeout(aiMove, 400);
    });
  }
},
{
  id: 'lights-out', name: 'Zaighum\'s Loadshedding', tag: 'Puzzle',
  desc: 'Loadshedding hit Gulistan-e-Jauhar! Zaighum switches all the lights off.',
  play: function(api){
    var grid = [], moves = 0, done = false;
    for(var i = 0; i < 25; i++) grid.push(false);
    function toggle(r, c){
      if(r < 0 || r > 4 || c < 0 || c > 4) return;
      grid[r * 5 + c] = !grid[r * 5 + c];
    }
    for(var k = 0; k < 12; k++) toggle((Math.random() * 5) | 0, (Math.random() * 5) | 0);
    function allOff(){
      for(var i = 0; i < 25; i++) if(grid[i]) return false;
      return true;
    }
    function draw(){
      bgNight(api);
      if(zv()) zv().skyline(api.ctx, api.W, 445, 31, '#0a1226');
      neon(api, 'ZAIGHUM\'S LOADSHEDDING', 240, 55, 24, '#ffd682');
      api.text('Zaighum\'s moves: ' + moves, 240, 92, 18, '#cbd5e1');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [440, 60, 18]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      for(var r = 0; r < 5; r++) for(var c = 0; c < 5; c++){
        var x = 65 + c * 70, y = 120 + r * 70;
        api.ctx.fillStyle = grid[r * 5 + c] ? '#b9975b' : '#16233a';
        api.ctx.fillRect(x, y, 64, 64);
        if(!grid[r * 5 + c]){ api.ctx.strokeStyle = '#2a3a55'; api.ctx.lineWidth = 2; api.ctx.strokeRect(x, y, 64, 64); }
        if(grid[r * 5 + c]){
          if(zv()) zv().glowDisc(api.ctx, x + 32, y + 32, 44, 'rgba(255,214,130,0.4)');
          api.ctx.fillStyle = '#ffffff';
          api.ctx.beginPath(); api.ctx.arc(x + 32, y + 32, 12, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 3;
          for(var k = 0; k < 4; k++){
            var ang = k * Math.PI / 2 + Math.PI / 4;
            api.ctx.beginPath();
            api.ctx.moveTo(x + 32 + Math.cos(ang) * 17, y + 32 + Math.sin(ang) * 17);
            api.ctx.lineTo(x + 32 + Math.cos(ang) * 23, y + 32 + Math.sin(ang) * 23);
            api.ctx.stroke();
          }
        }
      }
      api.text('Zaighum, click a light - it flips itself and its neighbours', 240, 440, 15, '#cbd5e1');
      vig(api);
    }
    draw();
    api.click(function(x, y){
      if(done) return;
      var col = ((x - 65) / 70) | 0, row = ((y - 120) / 70) | 0;
      if(col < 0 || col > 4 || row < 0 || row > 4) return;
      toggle(row, col); toggle(row - 1, col); toggle(row + 1, col); toggle(row, col - 1); toggle(row, col + 1);
      moves++; api.score(moves); api.beep(500, 0.05); draw();
      if(allOff()){ done = true; api.beep(880, 0.2); burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Loadshedding beaten!', 'Zaighum switched them all off in ' + moves + ' moves.'); }
    });
  }
},
{
  id: 'sokoban-mini', name: 'Zaighum\'s Flat Move', tag: 'Puzzle',
  desc: 'Zaighum pushes crates around the flat in Haroon Royal City - 3 levels.',
  play: function(api){
    var levels = [
      ['#####','#   #','#@$.#','#####'],
      ['######','#    #','# @  #','# $  #','# .  #','######'],
      ['#######','#     #','# @$$ #','#  .. #','#     #','#######']
    ];
    var lvl = 0, moves = 0, done = false, base = [], crates = [], px = 0, py = 0, justLeveled = false;
    function load(n){
      var rows = levels[n];
      base = []; crates = [];
      for(var r = 0; r < rows.length; r++){
        base.push([]);
        for(var c = 0; c < rows[r].length; c++){
          var ch = rows[r][c];
          base[r].push(ch === '#' ? 1 : (ch === '.' ? 2 : 0));
          if(ch === '@'){ px = c; py = r; }
          if(ch === '$') crates.push({x: c, y: r});
        }
      }
    }
    function crateAt(x, y){
      for(var i = 0; i < crates.length; i++) if(crates[i].x === x && crates[i].y === y) return i;
      return -1;
    }
    function solved(){
      for(var i = 0; i < crates.length; i++){
        if(base[crates[i].y][crates[i].x] !== 2) return false;
      }
      return true;
    }
    function draw(){
      bgFlat(api);
      neon(api, 'ZAIGHUM\'S FLAT MOVE - LEVEL ' + (lvl + 1) + ' OF 3', 240, 55, 20, '#ffd682');
      api.text('Zaighum\'s moves: ' + moves, 240, 92, 18, '#cbd5e1');
      var rows = base.length, cols = base[0].length, S = 56;
      var OX = 240 - (cols * S) / 2, OY = 130;
      for(var r = 0; r < rows; r++) for(var c = 0; c < cols; c++){
        var x = OX + c * S, y = OY + r * S;
        if(base[r][c] === 1){ api.ctx.fillStyle = '#0f2236'; api.ctx.fillRect(x, y, S, S); }
        else {
          api.ctx.fillStyle = '#eef1ee'; api.ctx.fillRect(x + 1, y + 1, S - 2, S - 2);
          if(base[r][c] === 2){
            api.ctx.fillStyle = '#b9975b';
            api.ctx.beginPath(); api.ctx.arc(x + S / 2, y + S / 2, 10, 0, Math.PI * 2); api.ctx.fill();
          }
        }
      }
      for(var i = 0; i < crates.length; i++){
        var cx = OX + crates[i].x * S, cy = OY + crates[i].y * S;
        api.ctx.fillStyle = base[crates[i].y][crates[i].x] === 2 ? '#0e6b5e' : '#b9975b';
        api.ctx.fillRect(cx + 6, cy + 6, S - 12, S - 12);
        api.ctx.fillStyle = '#0f2236';
        api.ctx.beginPath();
        api.ctx.moveTo(cx + 8, cy + 14); api.ctx.lineTo(cx + S / 2, cy + 2); api.ctx.lineTo(cx + S - 8, cy + 14);
        api.ctx.closePath(); api.ctx.fill();
      }
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [OX + px * S + S / 2, OY + py * S + S / 2, 16]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      if(typeof window === 'undefined' || !window.drawZaighum){ api.ctx.fillStyle = '#0e6b5e'; api.ctx.beginPath(); api.ctx.arc(OX + px * S + S / 2, OY + py * S + S / 2, 16, 0, Math.PI * 2); api.ctx.fill(); }
      api.text('Zaighum: arrows or WASD to move - push crates onto gold dots', 240, 450, 15, '#cbd5e1');
      vig(api);
    }
    function move(dx, dy){
      if(done) return;
      var nx = px + dx, ny = py + dy;
      if(base[ny][nx] === 1) return;
      var ci = crateAt(nx, ny);
      if(ci >= 0){
        var bx = nx + dx, by = ny + dy;
        if(base[by][bx] === 1 || crateAt(bx, by) >= 0) return;
        crates[ci].x = bx; crates[ci].y = by;
      }
      px = nx; py = ny; moves++; api.score(moves); api.beep(500, 0.05);
      if(solved()){
        api.beep(880, 0.2);
        if(lvl >= 2){ done = true; burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347'); api.over('Flat packed!', 'Zaighum packed the whole flat in ' + moves + ' moves.'); return; }
        lvl++; load(lvl); justLeveled = true;
      }
      draw();
      if(justLeveled){ justLeveled = false; burstAt(api, 240, 240, '#ffd682'); }
    }
    load(0); draw();
    api.key(function(e){
      if(e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move(0, -1);
      else if(e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move(0, 1);
      else if(e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1, 0);
      else if(e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1, 0);
    });
    api.touch(function(dx, dy){
      if(Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0);
      else move(0, dy > 0 ? 1 : -1);
    });
  }
},
{
  id: 'tetris-mini', name: 'Zaighum\'s Certificate Stack', tag: 'Puzzle',
  desc: 'Zaighum stacks his certificates and CVs - clear the lines.',
  play: function(api){
    var COLS = 10, ROWS = 20, S = 20, OX = 140, OY = 40;
    var board = [], score = 0, lines = 0, done = false;
    for(var i = 0; i < ROWS * COLS; i++) board.push(0);
    var SHAPES = [
      [[0,0],[1,0],[2,0],[3,0]], [[0,0],[1,0],[0,1],[1,1]],
      [[0,0],[1,0],[2,0],[1,1]], [[1,0],[2,0],[0,1],[1,1]],
      [[0,0],[1,0],[1,1],[2,1]], [[0,0],[0,1],[1,1],[2,1]],
      [[2,0],[0,1],[1,1],[2,1]]
    ];
    var cur = null, cx = 0, cy = 0;
    function collides(shape, x, y){
      for(var i = 0; i < shape.length; i++){
        var px = x + shape[i][0], py = y + shape[i][1];
        if(px < 0 || px >= COLS || py >= ROWS) return true;
        if(py >= 0 && board[py * COLS + px]) return true;
      }
      return false;
    }
    var CERTNAMES = ['Business Intelligence','Cybersecurity','Google AI','Banking & Finance','DeFi','Financial Markets','Key Technologies'];
    var curName = '';
    function spawn(){
      var n = (Math.random() * 7) | 0;
      curName = CERTNAMES[n];
      cur = SHAPES[n].map(function(p){ return [p[0], p[1]]; });
      cx = 3; cy = 0;
      if(collides(cur, cx, cy)){
        done = true; api.stop();
        api.over('Stack full!', 'Zaighum cleared ' + lines + ' lines for ' + score + ' points.');
      }
    }
    function lock(){
      var cleared = false;
      for(var i = 0; i < cur.length; i++){
        var px = cx + cur[i][0], py = cy + cur[i][1];
        if(py >= 0) board[py * COLS + px] = 1;
      }
      for(var r = ROWS - 1; r >= 0; r--){
        var fullLine = true;
        for(var c = 0; c < COLS; c++) if(!board[r * COLS + c]) fullLine = false;
        if(fullLine){
          board.splice(r * COLS, COLS);
          for(var k = 0; k < COLS; k++) board.unshift(0);
          lines++; score += 10; api.score(score); api.beep(880, 0.1); cleared = true;
          r++;
        }
      }
      spawn(); draw();
      if(cleared) burstAt(api, 240, 240, '#ffd682');
    }
    function draw(){
      bgNight(api);
      if(zv()) zv().stars(api.ctx, api.W, api.H, 40, 13);
      neon(api, 'ZAIGHUM\'S CERTIFICATE STACK', 240, 30, 20, '#ffd682');
      api.text('Score: ' + score + '  Lines: ' + lines, 240, 60, 16, '#cbd5e1');
      api.ctx.fillStyle = 'rgba(10,20,38,0.85)'; api.ctx.fillRect(OX, OY, COLS * S, ROWS * S);
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2; api.ctx.strokeRect(OX, OY, COLS * S, ROWS * S);
      if(typeof window !== 'undefined' && window.drawZaighum){ faceGlow(api, 70, 350, 24); window.drawZaighum(api.ctx, 70, 350, 24); }
      api.text('ZAIGHUM\'S', 70, 110, 13, '#cbd5e1', 'center');
      api.text('CERTS', 70, 128, 13, '#cbd5e1', 'center');
      var SHORT = ['BI','CY','AI','BF','DF','YL','IBM'];
      for(var li = 0; li < 7; li++) api.text(SHORT[li], 70, 160 + li * 24, 14, '#2dd4bf', 'center');
      for(var r = 0; r < ROWS; r++) for(var c = 0; c < COLS; c++){
        if(board[r * COLS + c]){
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.fillRect(OX + c * S + 1, OY + r * S + 1, S - 2, S - 2);
        }
      }
      if(cur){
        api.ctx.fillStyle = '#b9975b';
        for(var i = 0; i < cur.length; i++){
          api.ctx.fillRect(OX + (cx + cur[i][0]) * S + 1, OY + (cy + cur[i][1]) * S + 1, S - 2, S - 2);
          api.ctx.strokeStyle = 'rgba(255,255,255,0.5)'; api.ctx.lineWidth = 1;
          api.ctx.strokeRect(OX + (cx + cur[i][0]) * S + 1, OY + (cy + cur[i][1]) * S + 1, S - 2, S - 2);
        }
      }
      api.text('Falling now: ' + curName + ' - arrows move, Up rotates', 240, 465, 14, '#cbd5e1');
      vig(api);
    }
    function rotate(){
      var rot = cur.map(function(p){ return [p[1], -p[0]]; });
      var minX = 99, minY = 99;
      for(var i = 0; i < rot.length; i++){ minX = Math.min(minX, rot[i][0]); minY = Math.min(minY, rot[i][1]); }
      rot = rot.map(function(p){ return [p[0] - minX, p[1] - minY]; });
      if(!collides(rot, cx, cy)) cur = rot;
    }
    spawn(); draw();
    api.interval(function(){
      if(done) return;
      if(!collides(cur, cx, cy + 1)) cy++;
      else lock();
      draw();
    }, 500);
    api.key(function(e){
      if(done) return;
      if(e.key === 'ArrowLeft' && !collides(cur, cx - 1, cy)){ cx--; draw(); }
      else if(e.key === 'ArrowRight' && !collides(cur, cx + 1, cy)){ cx++; draw(); }
      else if(e.key === 'ArrowDown'){
        if(!collides(cur, cx, cy + 1)){ cy++; draw(); }
      }
      else if(e.key === 'ArrowUp'){ rotate(); draw(); }
    });
    api.touch(function(dx, dy){
      if(done) return;
      if(Math.abs(dx) > Math.abs(dy)){ if(dx > 0 && !collides(cur, cx + 1, cy)) cx++; if(dx < 0 && !collides(cur, cx - 1, cy)) cx--; }
      else if(dy > 0){ if(!collides(cur, cx, cy + 1)) cy++; }
      else rotate();
      draw();
    });
  }
},
{
  id: 'pipe-connect', name: 'Zaighum\'s Water Pipes', tag: 'Puzzle',
  desc: 'Zaighum fixes the water pipes in his Jauhar flat - connect IN to OUT.',
  play: function(api){
    var N = 4, S = 90, OX = 60, OY = 110, rots = 0, done = false;
    // dirs: [N,E,S,W]
    var STRAIGHT = [1,0,1,0], ELBOW = [1,1,0,0];
    var fixed = { '0,0': [0,1,1,0], '3,3': [1,0,0,1] };
    var path = { '1,0': [0,1,1,0], '1,1': [1,0,1,0], '1,2': [1,1,0,0], '2,2': [0,1,0,1], '3,2': [0,0,1,1] };
    var grid = [];
    for(var r = 0; r < N; r++){
      grid.push([]);
      for(var c = 0; c < N; c++){
        var key = c + ',' + r, base;
        if(fixed[key]) base = fixed[key].slice();
        else if(path[key]) base = path[key].slice();
        else base = Math.random() < 0.5 ? STRAIGHT.slice() : ELBOW.slice();
        var rot = (fixed[key] || path[key]) ? 0 : ((Math.random() * 4) | 0);
        for(var k = 0; k < rot; k++) base.push(base.shift());
        // scramble path cells too (except fixed start/end)
        if(path[key]){
          var pr = ((Math.random() * 4) | 0);
          for(var m = 0; m < pr; m++) base.push(base.shift());
        }
        grid[r].push(base);
      }
    }
    function connected(){
      var seen = {}, q = [[0, 0, 3]]; // x, y, entry side (0=N,1=E,2=S,3=W)
      seen['0,0'] = 1;
      while(q.length){
        var cur = q.shift(), x = cur[0], y = cur[1], entry = cur[2];
        if(x === 3 && y === 3) return true;
        var dirs = grid[y][x];
        for(var d = 0; d < 4; d++){
          if(d === entry || !dirs[d]) continue;
          var nx = x + (d === 1 ? 1 : d === 3 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 0 ? -1 : 0);
          if(nx < 0 || nx >= N || ny < 0 || ny >= N) continue;
          var opp = (d + 2) % 4;
          if(!grid[ny][nx][opp]) continue;
          if(seen[nx + ',' + ny]) continue;
          seen[nx + ',' + ny] = 1;
          q.push([nx, ny, opp]);
        }
      }
      return false;
    }
    function draw(){
      bgFlat(api);
      neon(api, 'ZAIGHUM\'S WATER PIPES', 240, 55, 24, '#ffd682');
      api.text('Rotations: ' + rots + ' - connect IN to OUT for Zaighum', 240, 92, 17, '#cbd5e1');
      for(var r = 0; r < N; r++) for(var c = 0; c < N; c++){
        var x = OX + c * S, y = OY + r * S;
        var isEnd = (c === 0 && r === 0) || (c === 3 && r === 3);
        api.ctx.fillStyle = isEnd ? '#e6f2ef' : '#eef1ee';
        api.ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
        var cx = x + S / 2, cy = y + S / 2, dirs = grid[r][c];
        api.ctx.strokeStyle = isEnd ? '#b9975b' : '#0e6b5e';
        api.ctx.lineWidth = 8;
        for(var d = 0; d < 4; d++){
          if(!dirs[d]) continue;
          api.ctx.beginPath();
          api.ctx.moveTo(cx, cy);
          api.ctx.lineTo(cx + (d === 1 ? S / 2 : d === 3 ? -S / 2 : 0), cy + (d === 2 ? S / 2 : d === 0 ? -S / 2 : 0));
          api.ctx.stroke();
        }
        if(c === 0 && r === 0){
          if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [cx, cy, 26]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
          if(typeof window === 'undefined' || !window.drawZaighum) api.text('IN', cx, cy + 6, 16, '#0f2236');
        }
        if(c === 3 && r === 3){
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.beginPath(); api.ctx.arc(cx, cy + 6, 12, 0, Math.PI * 2); api.ctx.fill();
          api.ctx.beginPath(); api.ctx.moveTo(cx - 10, cy - 2); api.ctx.lineTo(cx, cy - 20); api.ctx.lineTo(cx + 10, cy - 2); api.ctx.closePath(); api.ctx.fill();
        }
      }
      api.text('Zaighum, click a pipe to rotate it', 240, 490 - 40, 15, '#cbd5e1');
      vig(api);
    }
    draw();
    api.click(function(x, y){
      if(done) return;
      var col = ((x - OX) / S) | 0, row = ((y - OY) / S) | 0;
      if(col < 0 || col > 3 || row < 0 || row > 3) return;
      if((col === 0 && row === 0) || (col === 3 && row === 3)) return;
      var cell = grid[row][col];
      cell.push(cell.shift());
      rots++; api.score(rots); api.beep(500, 0.05); draw();
      if(connected()){
        done = true; api.beep(880, 0.2);
        burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347');
        api.over('Water flowing!', 'Water flows through Zaighum\'s flat after ' + rots + ' rotations.');
      }
    });
  }
},
{
  id: 'reaction-time', name: 'Zaighum\'s Interview Reflex', tag: 'Reflex',
  desc: 'The bank calls - Zaighum answers fast! Best of 5.',
  play: function(api){
    var state = 'idle', tries = 0, times = [], startAt = 0, best = 9999, done = false;
    function draw(){
      bgNight(api);
      if(zv()) zv().stars(api.ctx, api.W, api.H, 40, 15);
      neon(api, 'ZAIGHUM\'S INTERVIEW REFLEX', 240, 55, 22, '#ffd682');
      api.text('Zaighum\'s try ' + (tries + 1) + ' of 5', 240, 92, 18, '#cbd5e1');
      var col = state === 'go' ? '#14b8a6' : (state === 'wait' ? '#d64545' : '#eef1ee');
      api.ctx.fillStyle = col;
      api.ctx.fillRect(60, 130, 360, 240);
      if(state === 'go' && zv()) zv().glowDisc(api.ctx, 240, 250, 170, 'rgba(45,212,191,0.35)');
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
      api.ctx.strokeRect(60, 130, 360, 240);
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [240, 225, 70]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      var label = state === 'go' ? 'ANSWER NOW!' : (state === 'wait' ? 'Wait for the bank call...' : 'Click to start');
      api.text(label, 240, 330, 24, state === 'idle' ? '#0f2236' : '#ffffff');
      if(times.length){
        api.text('Times: ' + times.join('ms, ') + 'ms', 240, 410, 17, '#cbd5e1');
        api.text('Best: ' + best + 'ms', 240, 440, 18, '#ffd682');
      }
      vig(api);
    }
    draw();
    api.click(function(){
      if(done) return;
      if(state === 'idle'){
        state = 'wait'; draw();
        api.timeout(function(){
          if(state !== 'wait') return;
          state = 'go'; startAt = Date.now(); draw();
        }, 1000 + Math.random() * 2500);
      } else if(state === 'wait'){
        state = 'idle'; draw();
        api.text('Too soon! Zaighum answered before the call', 240, 410, 16, '#ff6b6b');
      } else if(state === 'go'){
        var ms = Date.now() - startAt;
        times.push(ms);
        if(ms < best){ best = ms; api.score(Math.max(0, 600 - best)); }
        api.beep(660, 0.08);
        tries++;
        if(tries >= 5){
          done = true;
          burstAt(api, 240, 240, '#ffd682'); burstAt(api, 120, 140, '#2dd4bf'); burstAt(api, 360, 140, '#ffb347');
          var avg = 0;
          for(var i = 0; i < times.length; i++) avg += times[i];
          avg = Math.round(avg / times.length);
          api.over('Zaighum\'s reflexes tested!', 'Average: ' + avg + 'ms, best: ' + best + 'ms - the bank would be impressed.');
          return;
        }
        state = 'idle'; draw();
      }
    });
  }
},
{
  id: 'aim-trainer', name: 'Zaighum\'s Target Practice', tag: 'Reflex',
  desc: 'Zaighum hits the targets - 30 seconds.',
  play: function(api){
    var tx = 240, ty = 240, score = 0, time = 30, done = false;
    function newTarget(){
      tx = 70 + Math.random() * 340;
      ty = 120 + Math.random() * 300;
    }
    function draw(){
      if(done) return;
      bgNight(api);
      if(zv()) zv().skyline(api.ctx, api.W, 445, 37, '#0a1226');
      neon(api, 'ZAIGHUM\'S TARGET PRACTICE', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's   Hits: ' + score, 240, 92, 20, time <= 5 ? '#ff6b6b' : '#2dd4bf');
      if(zv()) zv().glowDisc(api.ctx, tx, ty, 60, 'rgba(255,214,130,0.35)');
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4;
      api.ctx.beginPath(); api.ctx.arc(tx, ty, 31, 0, Math.PI * 2); api.ctx.stroke();
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [tx, ty, 26]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      if(typeof window === 'undefined' || !window.drawZaighum){
        api.ctx.fillStyle = '#d64545';
        api.ctx.beginPath(); api.ctx.arc(tx, ty, 26, 0, Math.PI * 2); api.ctx.fill();
      }
      api.text('Tap Zaighum!', 240, 440, 15, '#cbd5e1');
      vig(api);
    }
    newTarget(); draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Time up!', 'Zaighum hit ' + score + ' targets in 30 seconds.'); return; }
      draw();
    }, 1000);
    api.click(function(x, y){
      if(done) return;
      var d = Math.sqrt((x - tx) * (x - tx) + (y - ty) * (y - ty));
      if(d <= 26){ var hx = tx, hy = ty; score++; api.score(score); api.beep(660, 0.06); newTarget(); draw(); burstAt(api, hx, hy, '#ffd682'); }
    });
  }
},
{
  id: 'rupee-clicker', name: 'Zaighum\'s Rupee Rush', tag: 'Reflex',
  desc: 'Zaighum grabs the rupees before they hop away - 20 seconds.',
  play: function(api){
    var cx = 240, cy = 240, score = 0, time = 20, done = false;
    function hop(){
      cx = 70 + Math.random() * 340;
      cy = 120 + Math.random() * 300;
    }
    function draw(){
      if(done) return;
      bgBeach(api);
      neon(api, 'ZAIGHUM\'S RUPEE RUSH', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's   Coins: ' + score, 240, 92, 20, time <= 5 ? '#ff6b6b' : '#2dd4bf');
      if(zv()) zv().glowDisc(api.ctx, cx, cy, 62, 'rgba(255,214,130,0.35)');
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4;
      api.ctx.beginPath(); api.ctx.arc(cx, cy, 33, 0, Math.PI * 2); api.ctx.stroke();
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [cx, cy, 28]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      if(typeof window === 'undefined' || !window.drawZaighum){
        api.ctx.fillStyle = '#b9975b';
        api.ctx.beginPath(); api.ctx.arc(cx, cy, 30, 0, Math.PI * 2); api.ctx.fill();
        api.text('Rs', cx, cy + 9, 22, '#0f2236');
      }
      api.text('Zaighum hops every second - click him, grab the rupee!', 240, 440, 15, '#cbd5e1');
      vig(api);
    }
    draw();
    api.interval(function(){
      if(done) return;
      hop(); draw();
    }, 1000);
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Time up!', 'Zaighum grabbed the rupee ' + score + ' times in 20 seconds.'); }
    }, 1000);
    api.click(function(x, y){
      if(done) return;
      var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy));
      if(d <= 30){ var hx = cx, hy = cy; score++; api.score(score); api.beep(880, 0.06); hop(); draw(); burstAt(api, hx, hy, '#ffd682'); }
    });
  }
},
{
  id: 'teller-rush', name: 'Zaighum\'s Teller Rush', tag: 'Reflex',
  desc: 'Zaighum is the teller - serve customers the exact amount in 45 seconds.',
  play: function(api){
    var NOTES = [500, 100, 50, 20, 10];
    var amount = 0, given = 0, served = 0, time = 45, done = false, msg = '';
    function newCustomer(){
      amount = (1 + ((Math.random() * 99) | 0)) * 10;
      given = 0; msg = 'Customer wants Rs ' + amount;
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S TELLER RUSH', 240, 55, 24, '#ffd682');
      api.text('Time: ' + time + 's   Served: ' + served, 240, 92, 20, time <= 10 ? '#ff6b6b' : '#2dd4bf');
      api.ctx.fillStyle = '#94a3b8';
      api.ctx.beginPath(); api.ctx.arc(70, 145, 18, 0, Math.PI * 2); api.ctx.fill();
      api.ctx.beginPath(); api.ctx.arc(70, 178, 22, Math.PI, 0); api.ctx.fill();
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [410, 145, 18]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      api.text(msg, 240, 150, 20, '#ffffff');
      api.text('Given so far: Rs ' + given, 240, 195, 20, given === amount ? '#2dd4bf' : '#cbd5e1');
      for(var i = 0; i < 5; i++){
        var x = 40 + i * 82, y = 250;
        api.ctx.fillStyle = '#eef1ee';
        api.ctx.fillRect(x, y, 72, 60);
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(x, y, 72, 60);
        api.text('Rs ' + NOTES[i], x + 36, y + 38, 17, '#0f2236');
      }
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(60, 340, 150, 55);
      api.text('GIVE', 135, 376, 22, '#ffffff');
      api.ctx.fillStyle = '#d64545';
      api.ctx.fillRect(270, 340, 150, 55);
      api.text('CLEAR', 345, 376, 22, '#ffffff');
      api.text('Zaighum: tap notes to add them, then GIVE', 240, 430, 15, '#cbd5e1');
      vig(api);
    }
    newCustomer(); draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Zaighum\'s shift is over!', 'Zaighum served ' + served + ' customers in 45 seconds.'); return; }
      draw();
    }, 1000);
    api.click(function(x, y){
      if(done) return;
      if(y >= 250 && y <= 310){
        var i = ((x - 40) / 82) | 0;
        if(i >= 0 && i < 5){ given += NOTES[i]; api.beep(500, 0.05); draw(); }
        return;
      }
      if(y >= 340 && y <= 395){
        if(x >= 60 && x <= 210){
          var good = (given === amount);
          if(good){
            served++; api.score(served); api.beep(880, 0.1);
            newCustomer();
          } else {
            api.beep(200, 0.2, 'sawtooth');
            msg = 'Wrong! Customer wanted Rs ' + amount;
            given = 0;
          }
          draw();
          if(good) burstAt(api, 240, 200, '#ffd682');
        } else if(x >= 270 && x <= 420){
          given = 0; draw();
        }
      }
    });
  }
},
{
  id: 'typing-banking', name: 'Zaighum\'s Banking Typing', tag: 'Reflex',
  desc: 'Zaighum types banking terms for the SBP test - 60 seconds.',
  play: function(api){
    var words = ['DEPOSIT','WITHDRAWAL','INTEREST','ACCOUNT','BALANCE','CHEQUE','LOAN','SAVINGS','TELLER','BRANCH','CREDIT','DEBIT','MORTGAGE','OVERDRAFT','STATEMENT'];
    var word = '', pos = 0, score = 0, time = 60, done = false, typed = 0;
    function newWord(){
      word = words[(Math.random() * words.length) | 0];
      pos = 0;
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S BANKING TYPING', 240, 55, 22, '#ffd682');
      api.text('Time: ' + time + 's   Score: ' + score, 240, 92, 20, time <= 10 ? '#ff6b6b' : '#2dd4bf');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 22]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      api.ctx.fillStyle = '#ffffff';
      api.ctx.fillRect(120, 155, 240, 70);
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3; api.ctx.strokeRect(120, 155, 240, 70);
      var shown = '';
      for(var i = 0; i < word.length; i++) shown += (i < pos ? word[i] : '_') + ' ';
      api.text(shown, 240, 190, 30, '#0f2236');
      api.text('Zaighum: type the letters in order', 240, 260, 17, '#cbd5e1');
      api.text('Words typed: ' + typed, 240, 310, 18, '#ffd682');
      api.text('Each correct letter counts for Zaighum - finish the word for a bonus', 240, 360, 15, '#cbd5e1');
      api.text('Zaighum\'s certificates:', 240, 395, 15, '#cbd5e1');
      for(var b = 0; b < 9; b++){
        api.ctx.fillStyle = b < typed ? '#b9975b' : '#eef1ee';
        api.ctx.fillRect(96 + b * 32, 408, 26, 26);
      }
      vig(api);
    }
    newWord(); draw();
    api.interval(function(){
      if(done) return;
      time--;
      if(time <= 0){ done = true; api.stop(); api.over('Time up!', 'Zaighum typed ' + typed + ' banking terms for ' + score + ' points.'); return; }
      draw();
    }, 1000);
    api.key(function(e){
      if(done) return;
      var L = e.key.toUpperCase();
      if(/^[A-Z]$/.test(L)){
        var wd = false;
        if(L === word[pos]){
          pos++; score++; api.score(score); api.beep(660, 0.04);
          if(pos >= word.length){ typed++; score += 2; api.score(score); api.beep(880, 0.1); newWord(); wd = true; }
        } else api.beep(200, 0.08, 'sawtooth');
        draw();
        if(wd) burstAt(api, 240, 190, '#ffd682');
      }
    });
  }
},
{
  id: 'simon-colors', name: 'Zaighum\'s Memory Colours', tag: 'Reflex',
  desc: 'Zaighum repeats the bank\'s colour code sequence.',
  play: function(api){
    var COLORS = ['#d64545','#b9975b','#0e6b5e','#0f2236'];
    var NAMES = ['SBP','JOB','CERT','CV'];
    var seq = [], idx = 0, accepting = false, score = 0, done = false, flash = -1;
    function padRect(i){
      var x = 90 + (i % 2) * 160, y = 120 + ((i / 2) | 0) * 160;
      return {x: x, y: y, w: 150, h: 150};
    }
    function draw(msg){
      bgNight(api);
      neon(api, 'ZAIGHUM\'S MEMORY COLOURS', 240, 55, 22, '#ffd682');
      api.text(msg || (accepting ? 'Zaighum\'s turn - repeat the sequence' : 'Watch the sequence...'), 240, 92, 18, '#cbd5e1');
      for(var i = 0; i < 4; i++){
        var r = padRect(i);
        if(flash === i && zv()) zv().glowDisc(api.ctx, r.x + r.w / 2, r.y + r.h / 2, 120, COLORS[i]);
        api.ctx.globalAlpha = (flash === i) ? 1 : 0.55;
        api.ctx.fillStyle = COLORS[i];
        api.ctx.fillRect(r.x, r.y, r.w, r.h);
        api.ctx.globalAlpha = 1;
        api.text(NAMES[i], r.x + r.w / 2, r.y + r.h / 2 + 7, 20, '#ffffff');
      }
      api.ctx.fillStyle = '#ffffff';
      api.ctx.beginPath(); api.ctx.arc(240, 270, 26, 0, Math.PI * 2); api.ctx.fill();
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [240, 270, 23]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      api.text('Round: ' + seq.length + '   Score: ' + score, 240, 465, 17, '#ffd682');
      vig(api);
    }
    function playSeq(i){
      if(done) return;
      if(i >= seq.length){ accepting = true; idx = 0; draw(); return; }
      flash = seq[i]; api.beep(400 + seq[i] * 120, 0.15); draw();
      api.timeout(function(){
        flash = -1; draw();
        api.timeout(function(){ playSeq(i + 1); }, 150);
      }, 400);
    }
    function nextRound(){
      seq.push((Math.random() * 4) | 0);
      accepting = false;
      draw('Watch the sequence...');
      api.timeout(function(){ playSeq(0); }, 600);
    }
    draw('Tap the board - Zaighum is watching');
    api.click(function(x, y){
      if(done) return;
      if(seq.length === 0){ nextRound(); return; }
      if(!accepting) return;
      for(var i = 0; i < 4; i++){
        var r = padRect(i);
        if(x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h){
          flash = i; api.beep(400 + i * 120, 0.15); draw();
          api.timeout(function(){ flash = -1; draw(); }, 200);
          if(i === seq[idx]){
            idx++;
            if(idx >= seq.length){
              score++; api.score(score);
              accepting = false;
              burstAt(api, 240, 270, '#ffd682');
              api.timeout(nextRound, 700);
            }
          } else {
            done = true;
            api.over('Wrong colour, Zaighum!', 'Zaighum repeated ' + score + ' sequences.');
          }
          return;
        }
      }
    });
  }
},
{
  id: 'sequence-numbers', name: 'Zaighum\'s Account Numbers', tag: 'Reflex',
  desc: 'Zaighum memorises account numbers - type them back.',
  play: function(api){
    var seq = [], input = '', len = 3, score = 0, done = false, showing = true;
    function newSeq(){
      seq = [];
      for(var i = 0; i < len; i++) seq.push((Math.random() * 10) | 0);
      input = ''; showing = true;
      draw();
      api.timeout(function(){
        if(done) return;
        showing = false; draw();
      }, 1400 + len * 400);
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S ACCOUNT NUMBERS', 240, 55, 22, '#ffd682');
      api.text('Length: ' + len + '   Score: ' + score, 240, 92, 18, '#ffd682');
      api.ctx.fillStyle = showing ? '#0e6b5e' : '#eef1ee';
      api.ctx.fillRect(70, 150, 340, 100);
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
      api.ctx.strokeRect(70, 150, 340, 100);
      api.text('ZAIGHUM ABBAS SHAH - SBP ACCOUNT', 240, 172, 14, showing ? '#ffd682' : '#334155');
      if(showing){
        api.text(seq.join('  '), 240, 210, 44, '#ffffff');
        api.text('Zaighum, memorise these account numbers...', 240, 290, 17, '#cbd5e1');
      } else {
        api.text(input.split('').join('  ') || '?', 240, 210, 40, '#334155');
        api.text('Zaighum: type the numbers, Enter to check', 240, 290, 17, '#cbd5e1');
      }
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 20]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      vig(api);
    }
    newSeq();
    api.key(function(e){
      if(done || showing) return;
      if(e.key === 'Enter'){
        if(input === seq.join('')){
          score++; api.score(score); api.beep(880, 0.12);
          len++; newSeq(); burstAt(api, 240, 200, '#ffd682');
        } else {
          done = true;
          api.over('Wrong number, Zaighum', 'The numbers were ' + seq.join(' ') + '. Zaighum remembered ' + score + '.');
        }
      } else if(e.key === 'Backspace'){ input = input.slice(0, -1); draw(); }
      else if(/^[0-9]$/.test(e.key) && input.length < len){ input += e.key; draw(); }
    });
  }
},
{
  id: 'odd-one-out', name: 'Zaighum\'s Odd One Out', tag: 'Reflex',
  desc: 'Zaighum spots the odd tile in the crowd - beat the clock.',
  play: function(api){
    var size = 3, odd = 0, delta = 45, lives = 3, score = 0, timeLeft = 6, timeMax = 6, done = false;
    function newRound(){
      size = Math.min(6, 3 + ((score / 3) | 0));
      delta = Math.max(10, 45 - score * 3);
      timeMax = Math.max(2.5, 6 - score * 0.3);
      timeLeft = timeMax;
      odd = (Math.random() * size * size) | 0;
    }
    function draw(){
      if(done) return;
      bgSunset(api);
      if(zv()) zv().skyline(api.ctx, api.W, 445, 41, '#160a2e');
      neon(api, 'ZAIGHUM\'S ODD ONE OUT', 240, 55, 22, '#ffd682');
      api.text('Lives: ' + lives + '   Score: ' + score, 240, 92, 18, lives <= 1 ? '#ff6b6b' : '#cbd5e1');
      var S = Math.min(70, 330 / size), OX = 240 - (size * S) / 2, OY = 120;
      for(var i = 0; i < size * size; i++){
        var x = OX + (i % size) * S, y = OY + ((i / size) | 0) * S;
        if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [x + S / 2, y + S / 2, (S - 6) / 2]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
        else {
          api.ctx.fillStyle = i === odd ? 'rgb(' + (14 + delta) + ',' + (107 + delta) + ',' + (94 + delta) + ')' : '#0e6b5e';
          api.ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
        }
        if(i === odd){
          api.ctx.globalAlpha = Math.max(0.08, delta / 100);
          api.ctx.fillStyle = '#b9975b';
          api.ctx.fillRect(x + 2, y + 2, S - 4, S - 4);
          api.ctx.globalAlpha = 1;
        }
      }
      api.ctx.fillStyle = 'rgba(238,241,238,0.35)';
      api.ctx.fillRect(60, 445, 360, 12);
      api.ctx.fillStyle = timeLeft < 1.5 ? '#ff6b6b' : '#2dd4bf';
      api.ctx.fillRect(60, 445, 360 * Math.max(0, timeLeft / timeMax), 12);
      vig(api);
    }
    newRound(); draw();
    api.interval(function(){
      if(done) return;
      timeLeft -= 0.1;
      if(timeLeft <= 0){
        lives--; api.beep(200, 0.2, 'sawtooth');
        if(lives <= 0){ done = true; api.stop(); api.over('Out of lives', 'Zaighum found ' + score + ' odd tiles.'); return; }
        newRound();
      }
      draw();
    }, 100);
    api.click(function(x, y){
      if(done) return;
      var S = Math.min(70, 330 / size), OX = 240 - (size * S) / 2, OY = 120;
      var col = ((x - OX) / S) | 0, row = ((y - OY) / S) | 0;
      if(col < 0 || col >= size || row < 0 || row >= size) return;
      var idx = row * size + col;
      if(idx === odd){
        score++; api.score(score); api.beep(660, 0.08);
        newRound();
      } else {
        lives--; api.beep(200, 0.2, 'sawtooth');
        if(lives <= 0){ done = true; api.stop(); api.over('Out of lives', 'Zaighum found ' + score + ' odd tiles.'); return; }
        newRound();
      }
      draw();
    });
  }
},
{
  id: 'spot-diff', name: 'Zaighum\'s Spot the Difference', tag: 'Reflex',
  desc: 'Zaighum compares two CVs - find 3 differences, 5 rounds.',
  play: function(api){
    var PALETTE = ['#0e6b5e','#b9975b','#d64545','#0f2236','#334155'];
    var left = [], right = [], diffs = [], found = {}, round = 1, score = 0, done = false;
    function newRound(){
      left = []; right = []; diffs = []; found = {};
      for(var i = 0; i < 16; i++){
        var c = PALETTE[(Math.random() * PALETTE.length) | 0];
        left.push(c); right.push(c);
      }
      while(diffs.length < 3){
        var d = (Math.random() * 16) | 0;
        if(diffs.indexOf(d) >= 0) continue;
        diffs.push(d);
        var nc = PALETTE[(Math.random() * PALETTE.length) | 0];
        if(nc === right[d]) nc = PALETTE[(PALETTE.indexOf(nc) + 1) % PALETTE.length];
        right[d] = nc;
      }
    }
    function drawGrid(ox, vals){
      api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
      api.ctx.strokeRect(ox - 4, 126, 192, 192);
      for(var i = 0; i < 16; i++){
        var x = ox + (i % 4) * 46, y = 130 + ((i / 4) | 0) * 46;
        api.ctx.fillStyle = vals[i];
        api.ctx.fillRect(x, y, 42, 42);
        if(found[i]){
          api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 4;
          api.ctx.strokeRect(x + 2, y + 2, 38, 38);
        }
      }
    }
    function draw(){
      if(done) return;
      bgBank(api);
      neon(api, 'ZAIGHUM\'S SPOT THE DIFFERENCE', 240, 55, 22, '#ffd682');
      api.text('Round ' + round + ' of 5 - find 3 differences', 240, 92, 18, '#cbd5e1');
      api.text('ZAIGHUM\'S CV - ORIGINAL', 122, 112, 14, '#cbd5e1');
      api.text('ZAIGHUM\'S CV - EDITED', 358, 112, 14, '#cbd5e1');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [44, 62, 16]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      drawGrid(30, left);
      drawGrid(266, right);
      api.text('Found: ' + Object.keys(found).length + ' / 3', 240, 360, 20, '#2dd4bf');
      api.text('Score: ' + score, 240, 395, 18, '#ffd682');
      api.text('Zaighum: click a tile that differs - on either CV', 240, 430, 15, '#cbd5e1');
      vig(api);
    }
    newRound(); draw();
    api.click(function(x, y){
      if(done) return;
      var ox = null;
      if(x >= 30 && x <= 30 + 4 * 46 && y >= 130 && y <= 130 + 4 * 46) ox = 30;
      else if(x >= 266 && x <= 266 + 4 * 46 && y >= 130 && y <= 130 + 4 * 46) ox = 266;
      if(ox === null) return;
      var col = ((x - ox) / 46) | 0, row = ((y - 130) / 46) | 0;
      if(col > 3 || row > 3) return;
      var idx = row * 4 + col;
      if(diffs.indexOf(idx) >= 0 && !found[idx]){
        found[idx] = 1; score++; api.score(score); api.beep(660, 0.08);
        if(Object.keys(found).length >= 3){
          if(round >= 5){
            done = true;
            burstAt(api, ox + col * 46 + 21, 130 + row * 46 + 21, '#ffd682');
            api.over('All CVs checked!', 'Zaighum found ' + score + ' of 15 differences.');
            return;
          }
          round++; newRound();
        }
        draw();
        burstAt(api, ox + col * 46 + 21, 130 + row * 46 + 21, '#ffd682');
      } else if(diffs.indexOf(idx) < 0){
        api.beep(200, 0.15, 'sawtooth');
      }
    });
  }
},
{
  id: 'reflex-catch', name: 'Zaighum\'s Offer Catch', tag: 'Reflex',
  desc: 'Zaighum catches falling job offer letters over Clifton Beach - 10 rounds.',
  play: function(api){
    var round = 0, caught = 0, done = false, falling = false, sx = 0, sy = 0, speed = 0;
    // the falling offer letter is drawn in draw() as a gold envelope
    function draw(){
      if(done) return;
      bgBeach(api);
      neon(api, 'ZAIGHUM\'S OFFER CATCH', 240, 55, 22, '#ffd682');
      api.text('Round ' + Math.min(round + 1, 10) + ' of 10   Caught: ' + caught, 240, 92, 18, '#cbd5e1');
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [52, 62, 18]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 3;
      api.ctx.beginPath(); api.ctx.moveTo(40, 440); api.ctx.lineTo(440, 440); api.ctx.stroke();
      if(falling){
        if(zv()) zv().glowDisc(api.ctx, sx, sy, 55, 'rgba(255,214,130,0.4)');
        api.ctx.fillStyle = '#b9975b';
        api.ctx.fillRect(sx - 22, sy - 15, 44, 30);
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 2;
        api.ctx.beginPath();
        api.ctx.moveTo(sx - 22, sy - 15); api.ctx.lineTo(sx, sy + 2); api.ctx.lineTo(sx + 22, sy - 15);
        api.ctx.stroke();
        api.text('JOB', sx, sy + 11, 12, '#0f2236');
      } else if(round < 10){
        api.text('Zaighum, get ready...', 240, 250, 24, '#ffffff');
      }
      vig(api);
    }
    function nextRound(){
      if(round >= 10){
        done = true; api.stop();
        api.over('Offer catching over!', 'Zaighum caught ' + caught + ' of 10 offer letters.');
        return;
      }
      falling = false; draw();
      api.timeout(function(){
        if(done) return;
        sx = 80 + Math.random() * 320;
        sy = 120;
        speed = 180 + round * 25 + Math.random() * 60;
        falling = true;
        api.loop(function(dt){
          if(!falling || done) return;
          sy += speed * dt / 1000;
          if(sy >= 435){
            falling = false; api.stop(); round++; draw();
            api.timeout(nextRound, 700);
            return;
          }
          draw();
        });
      }, 600 + Math.random() * 1600);
    }
    draw();
    api.click(function(x, y){
      if(done || !falling) return;
      if(Math.abs(x - sx) < 30 && Math.abs(y - sy) < 30){
        caught++; api.score(caught); api.beep(880, 0.1);
        falling = false; api.stop(); round++; draw();
        burstAt(api, sx, sy, '#ffd682');
        api.timeout(nextRound, 600);
      }
    });
    nextRound();
  }
},
{
  id: 'perfect-timing', name: 'Zaighum\'s Perfect Timing', tag: 'Reflex',
  desc: 'Zaighum stops the sweeping bar in the green zone - 10 rounds.',
  play: function(api){
    var round = 1, hits = 0, done = false, pos = 0, dir = 1, zoneW = 120, zoneX = 0, sweeping = true;
    function newRound(){
      zoneW = Math.max(40, 120 - (round - 1) * 9);
      zoneX = 120 + Math.random() * (240 - zoneW);
      pos = 60; dir = 1; sweeping = true;
    }
    function draw(){
      if(done) return;
      bgBeach(api);
      neon(api, 'ZAIGHUM\'S PERFECT TIMING', 240, 55, 22, '#ffd682');
      api.text('Round ' + round + ' of 10   Hits: ' + hits, 240, 92, 18, '#cbd5e1');
      api.ctx.fillStyle = '#eef1ee';
      api.ctx.fillRect(60, 200, 360, 40);
      api.ctx.fillStyle = '#0e6b5e';
      api.ctx.fillRect(zoneX, 200, zoneW, 40);
      if(typeof window !== 'undefined' && window.drawZaighum){ var _fg = [pos, 220, 16]; faceGlow(api, _fg[0], _fg[1], _fg[2]); window.drawZaighum(api.ctx, _fg[0], _fg[1], _fg[2]); }
      if(typeof window === 'undefined' || !window.drawZaighum){
        api.ctx.fillStyle = '#d64545';
        api.ctx.fillRect(pos - 4, 190, 8, 60);
      }
      api.text('JAUHAR', 60, 180, 13, '#ffffff', 'left');
      api.text('SBP', 420, 180, 13, '#ffffff', 'right');
      api.text(sweeping ? 'Zaighum, click or press Space to stop!' : 'Round over', 240, 290, 18, '#cbd5e1');
      api.text('Zaighum rides to the interview - stop inside the green zone', 240, 330, 15, '#cbd5e1');
      vig(api);
    }
    function stop(){
      if(done || !sweeping) return;
      sweeping = false;
      var hit = (pos >= zoneX && pos <= zoneX + zoneW);
      if(hit){
        hits++; api.score(hits); api.beep(880, 0.12);
      } else api.beep(200, 0.2, 'sawtooth');
      draw();
      if(hit) burstAt(api, pos, 220, '#ffd682');
      api.timeout(function(){
        if(round >= 10){
          done = true; api.stop();
          api.over('Zaighum\'s timing test over!', 'Zaighum hit the zone ' + hits + ' of 10 times.');
          return;
        }
        round++; newRound();
      }, 900);
    }
    newRound(); draw();
    api.loop(function(dt){
      if(done || !sweeping) return;
      pos += dir * dt * 0.45;
      if(pos >= 420){ pos = 420; dir = -1; }
      if(pos <= 60){ pos = 60; dir = 1; }
      draw();
    });
    api.click(stop);
    api.key(function(e){
      if(e.key === ' ') stop();
    });
  }
}
);
