window.ZGAMES = window.ZGAMES || [];

// ---- Shared helpers for chunk D (quiz engine, maze engine, shapes) ----

function wrapD(api, text, x, y, maxW, lh, size, color){
  var ctx = api.ctx;
  ctx.fillStyle = color; ctx.font = size + 'px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var words = String(text).split(' '), line = '', yy = y;
  for (var i = 0; i < words.length; i++){
    var t = line ? line + ' ' + words[i] : words[i];
    if (ctx.measureText(t).width > maxW && line){ ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
    else line = t;
  }
  ctx.fillText(line, x, yy);
  return yy;
}

function rrD(ctx, x, y, w, h, r){
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawShapeD(ctx, shape, x, y, r, color){
  ctx.fillStyle = color;
  ctx.beginPath();
  if (shape === 'circle'){ ctx.arc(x, y, r, 0, Math.PI * 2); }
  else if (shape === 'square'){ ctx.rect(x - r, y - r, r * 2, r * 2); }
  else if (shape === 'triangle'){ ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r); ctx.lineTo(x - r, y + r); ctx.closePath(); }
  else if (shape === 'diamond'){ ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
  else {
    for (var i = 0; i < 10; i++){
      var ang = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 === 0 ? r : r * 0.45;
      var px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
}

// Zaighum's face: shared sprite if loaded, teal 'Z' disc fallback.
function faceD(ctx, x, y, r){
  if (typeof window !== 'undefined' && window.drawZaighum){ window.drawZaighum(ctx, x, y, r); return; }
  ctx.fillStyle = '#0e6b5e';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold ' + Math.round(r) + 'px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Z', x, y + 1);
}

// ---- Cinematic helpers (GTA-style visuals via window.ZV) ----
function bgD(ctx, kind){
  if (typeof window === 'undefined' || !window.ZV) return false;
  var Z = window.ZV;
  if (kind === 'sunset') Z.sunset(ctx, 480, 480);
  else if (kind === 'night') Z.night(ctx, 480, 480);
  else if (kind === 'studio'){
    var g = ctx.createLinearGradient(0, 0, 0, 480);
    g.addColorStop(0, '#0b1530'); g.addColorStop(0.55, '#14264d'); g.addColorStop(1, '#0e6b5e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 480, 480);
    Z.glowDisc(ctx, 240, 44, 170, 'rgba(185, 151, 91, 0.30)');
  } else if (kind === 'warm'){
    var g2 = ctx.createLinearGradient(0, 0, 0, 480);
    g2.addColorStop(0, '#2b1055'); g2.addColorStop(0.6, '#57204e'); g2.addColorStop(1, '#ff9a5a');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, 480, 480);
  }
  return true;
}
function vigD(ctx){
  if (typeof window !== 'undefined' && window.ZV) window.ZV.vignette(ctx, 480, 480);
}
function glowFaceD(ctx, x, y, r){
  if (typeof window !== 'undefined' && window.ZV) window.ZV.glowDisc(ctx, x, y, r + 26, 'rgba(255, 214, 130, 0.55)');
  faceD(ctx, x, y, r);
  ctx.beginPath(); ctx.arc(x, y, r + 1, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
}
function titleD(ctx, str, x, y, size, color){
  if (typeof window !== 'undefined' && window.ZV) window.ZV.neonText(ctx, str, x, y, size, color || '#2dd4bf');
  else { ctx.fillStyle = color || '#0f2236'; ctx.font = '700 ' + size + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y); }
}
function burstD(ctx, x, y, color){
  if (typeof window !== 'undefined' && window.ZV) window.ZV.burst(ctx, x, y, color || '#ffb347', 16, 5);
}

// Quiz engine: 10 or 20 questions, 4 options, click an option, right/wrong shown, then api.over.
function quizD(api, title, qs){
  var i = 0, score = 0, picked = -1, lock = false;
  function draw(){
    if (!bgD(api.ctx, 'studio')) api.clear();
    titleD(api.ctx, title, 240, 40, 24, '#2dd4bf');
    api.text('Question ' + (i + 1) + ' of ' + qs.length + "    Zaighum's score: " + score, 240, 72, 17, '#e8eef4');
    glowFaceD(api.ctx, 30, 72, 13);
    wrapD(api, qs[i].q, 240, 118, 420, 26, 20, '#ffffff');
    for (var k = 0; k < 4; k++){
      var y = 200 + k * 62, fill = '#ffffff';
      if (picked >= 0){ if (k === qs[i].a) fill = '#0e6b5e'; else if (k === picked) fill = '#d64545'; }
      api.ctx.fillStyle = fill; rrD(api.ctx, 50, y - 22, 380, 44, 10); api.ctx.fill();
      api.ctx.strokeStyle = '#dde3e0'; api.ctx.stroke();
      var col = (picked >= 0 && (k === qs[i].a || k === picked)) ? '#ffffff' : '#0f2236';
      api.text(qs[i].o[k], 240, y, 18, col);
    }
    if (picked >= 0) api.text(picked === qs[i].a ? 'Correct! Zaighum scores!' : 'Wrong! Zaighum, it was: ' + qs[i].o[qs[i].a], 240, 452, 18, picked === qs[i].a ? '#2dd4bf' : '#ff8a8a');
    vigD(api.ctx);
  }
  draw();
  api.click(function(x, y){
    if (lock || picked >= 0 || i >= qs.length) return;
    var k = Math.round((y - 200) / 62);
    if (k < 0 || k > 3 || Math.abs(y - (200 + k * 62)) > 26) return;
    picked = k; lock = true;
    if (k === qs[i].a){ score += 10; api.score(score); api.beep(660, 0.1); }
    else api.beep(200, 0.25, 'sawtooth');
    draw();
    api.timeout(function(){
      i++; picked = -1; lock = false;
      if (i >= qs.length) api.over("Zaighum's challenge complete!", 'Zaighum scored ' + score + ' out of ' + (qs.length * 10) + '.');
      else draw();
    }, 1100);
  });
}

// Maze engine: step with arrows/WASD or swipe, collect keys, reach EXIT, avoid traps.
function mazeD(api, title, rows, opts){
  var H = rows.length, W = rows[0].length, cell = 480 / Math.max(W, H);
  var ox = (480 - W * cell) / 2, oy = (480 - H * cell) / 2;
  var px = 1, py = 1, got = 0, lives = opts.lives || 1, time = opts.time, over = false;
  var keys = opts.keys.map(function(k){ return { x: k[0], y: k[1], got: false }; });
  for (var yy = 0; yy < H; yy++) for (var xx = 0; xx < W; xx++) if (rows[yy][xx] === 'P'){ px = xx; py = yy; }
  var start = { x: px, y: py };
  function cellAt(x, y){ return (rows[y] && rows[y][x]) ? rows[y][x] : '#'; }
  function draw(){
    if (!bgD(api.ctx, 'sunset')) api.clear();
    if (typeof window !== 'undefined' && window.ZV) window.ZV.skyline(api.ctx, 480, 472, 11);
    titleD(api.ctx, title, 240, 26, 22, '#ffb347');
    var hud = keys.length ? "Zaighum's offer letters: " + got + '/' + keys.length + '    ' : '';
    api.text(hud + 'Time: ' + time + 's    Lives: ' + lives, 240, 52, 16, '#f5f0dc');
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++){
      if (rows[y][x] === '#'){ api.ctx.fillStyle = '#0f2236'; api.ctx.fillRect(ox + x * cell, oy + y * cell, cell, cell); }
      if (rows[y][x] === 'T'){
        api.ctx.fillStyle = '#d64545'; api.ctx.fillRect(ox + x * cell + 3, oy + y * cell + 3, cell - 6, cell - 6);
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 2;
        api.ctx.beginPath();
        api.ctx.moveTo(ox + x * cell + 8, oy + y * cell + 8); api.ctx.lineTo(ox + (x + 1) * cell - 8, oy + (y + 1) * cell - 8);
        api.ctx.moveTo(ox + (x + 1) * cell - 8, oy + y * cell + 8); api.ctx.lineTo(ox + x * cell + 8, oy + (y + 1) * cell - 8);
        api.ctx.stroke(); api.ctx.lineWidth = 1;
      }
      if (rows[y][x] === 'E'){
        api.ctx.fillStyle = got >= keys.length ? '#0e6b5e' : '#b9975b';
        api.ctx.fillRect(ox + x * cell + 3, oy + y * cell + 3, cell - 6, cell - 6);
        api.text('EXIT', ox + x * cell + cell / 2, oy + y * cell + cell / 2, Math.max(8, cell * 0.26), '#ffffff');
      }
    }
    keys.forEach(function(k){
      if (!k.got){
        var kx = ox + k.x * cell + 5, ky = oy + k.y * cell + 7, kw = cell - 10, kh = cell - 14;
        api.ctx.fillStyle = '#ffffff';
        api.ctx.fillRect(kx, ky, kw, kh);
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2;
        api.ctx.strokeRect(kx, ky, kw, kh);
        api.ctx.lineWidth = 1;
        api.ctx.beginPath();
        api.ctx.moveTo(kx, ky); api.ctx.lineTo(kx + kw / 2, ky + kh / 2); api.ctx.lineTo(kx + kw, ky);
        api.ctx.stroke();
      }
    });
    glowFaceD(api.ctx, ox + px * cell + cell / 2, oy + py * cell + cell / 2, cell * 0.42);
    if (cellAt(px, py) === 'E' && got >= keys.length) burstD(api.ctx, ox + px * cell + cell / 2, oy + py * cell + cell / 2, '#ffb347');
    vigD(api.ctx);
  }
  function move(dx, dy){
    if (over) return;
    var nx = px + dx, ny = py + dy;
    if (cellAt(nx, ny) === '#') return;
    px = nx; py = ny;
    keys.forEach(function(k){
      if (!k.got && k.x === px && k.y === py){ k.got = true; got++; api.score(got * 100); api.beep(880, 0.12); }
    });
    if (cellAt(px, py) === 'T'){
      lives--; api.beep(180, 0.3, 'sawtooth');
      if (lives <= 0){ over = true; api.over('Zaighum is trapped!', 'The maze caught Zaighum. Keys found: ' + got + '.'); return; }
      px = start.x; py = start.y;
    }
    if (cellAt(px, py) === 'E'){
      if (got >= keys.length){
        over = true; api.score(opts.win + time * 5);
        api.over('Zaighum escaped!', 'Zaighum finished with ' + time + 's to spare.');
      } else api.beep(300, 0.15);
    }
    draw();
  }
  api.key(function(e){
    if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') move(0, -1);
    else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') move(0, 1);
    else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(-1, 0);
    else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(1, 0);
  });
  api.touch(function(dx, dy){
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 1 : -1, 0);
    else move(0, dy > 0 ? 1 : -1);
  });
  draw();
  api.interval(function(){
    if (over) return;
    time--;
    if (time <= 0){ over = true; api.over("Time's up, Zaighum!", 'Zaighum found ' + got + ' of ' + keys.length + ' keys.'); return; }
    draw();
  }, 1000);
}

window.ZGAMES.push(
  { id: 'capitals-quiz', name: "Zaighum's Capital Cities Challenge", tag: 'Quiz',
    desc: "Zaighum's geography test - name the capital of 10 countries, from Islamabad to Tokyo.",
    play: function(api){
      quizD(api, "ZAIGHUM'S CAPITAL CITIES CHALLENGE", [
        { q: 'What is the capital of Pakistan?', o: ['Islamabad', 'Karachi', 'Lahore', 'Rawalpindi'], a: 0 },
        { q: 'What is the capital of France?', o: ['Madrid', 'Paris', 'Rome', 'London'], a: 1 },
        { q: 'What is the capital of Japan?', o: ['Seoul', 'Beijing', 'Bangkok', 'Tokyo'], a: 3 },
        { q: 'What is the capital of Australia?', o: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], a: 2 },
        { q: 'What is the capital of Canada?', o: ['Toronto', 'Ottawa', 'Vancouver', 'Montreal'], a: 1 },
        { q: 'What is the capital of Brazil?', o: ['Rio de Janeiro', 'Sao Paulo', 'Brasilia', 'Salvador'], a: 2 },
        { q: 'What is the capital of Egypt?', o: ['Alexandria', 'Giza', 'Luxor', 'Cairo'], a: 3 },
        { q: 'What is the capital of Turkey?', o: ['Ankara', 'Istanbul', 'Izmir', 'Antalya'], a: 0 },
        { q: 'What is the capital of China?', o: ['Shanghai', 'Hong Kong', 'Beijing', 'Guangzhou'], a: 2 },
        { q: 'What is the capital of Italy?', o: ['Venice', 'Milan', 'Naples', 'Rome'], a: 3 }
      ]);
    } },
  { id: 'science-quiz', name: "Zaighum's Science Test", tag: 'Quiz',
    desc: 'Zaighum revises his science - ten questions on planets, cells, water and gold.',
    play: function(api){
      quizD(api, "ZAIGHUM'S SCIENCE TEST", [
        { q: 'What is the chemical symbol for water?', o: ['CO2', 'O2', 'H2O', 'NaCl'], a: 2 },
        { q: 'Which planet is known as the Red Planet?', o: ['Venus', 'Mars', 'Jupiter', 'Saturn'], a: 1 },
        { q: 'Which gas do plants absorb from the air?', o: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], a: 2 },
        { q: 'What force pulls objects down to Earth?', o: ['Friction', 'Gravity', 'Magnetism', 'Inertia'], a: 1 },
        { q: 'How many legs does a spider have?', o: ['6', '10', '4', '8'], a: 3 },
        { q: 'At sea level, water boils at what temperature?', o: ['90 C', '80 C', '120 C', '100 C'], a: 3 },
        { q: 'Which part of the cell is called its powerhouse?', o: ['Nucleus', 'Ribosome', 'Mitochondria', 'Golgi body'], a: 2 },
        { q: 'About how fast does light travel?', o: ['150,000 km/s', '300,000 km/s', '500,000 km/s', '100,000 km/s'], a: 1 },
        { q: 'Which organ pumps blood around the body?', o: ['Liver', 'Heart', 'Lung', 'Kidney'], a: 1 },
        { q: 'What is the chemical symbol for gold?', o: ['Ag', 'Gd', 'Go', 'Au'], a: 3 }
      ]);
    } },
  { id: 'history-quiz', name: "Zaighum's History Test", tag: 'Quiz',
    desc: "Zaighum's history revision - from 1947 to the Mughals, ten questions.",
    play: function(api){
      quizD(api, "ZAIGHUM'S HISTORY TEST", [
        { q: 'In which year was Pakistan founded?', o: ['1945', '1947', '1950', '1935'], a: 1 },
        { q: 'Who was the first Mughal emperor of India?', o: ['Akbar', 'Humayun', 'Babur', 'Shah Jahan'], a: 2 },
        { q: 'The Great Wall is located in which country?', o: ['India', 'Japan', 'China', 'Egypt'], a: 2 },
        { q: "Who wrote the lyrics of Pakistan's national anthem?", o: ['Allama Iqbal', 'Hafeez Jullundhri', 'Faiz Ahmed Faiz', 'Josh Malihabadi'], a: 1 },
        { q: 'In which year did World War II end?', o: ['1943', '1947', '1945', '1950'], a: 2 },
        { q: 'Who was the first President of Pakistan?', o: ['Ayub Khan', 'Zulfikar Ali Bhutto', 'Iskander Mirza', 'Muhammad Ali Jinnah'], a: 2 },
        { q: 'Mohenjo-daro, the ancient Indus city, is in which province?', o: ['Punjab', 'Balochistan', 'Khyber Pakhtunkhwa', 'Sindh'], a: 3 },
        { q: 'Who was the first Prime Minister of Pakistan?', o: ['Khawaja Nazimuddin', 'Liaquat Ali Khan', 'Muhammad Ali Bogra', 'Feroz Khan Noon'], a: 1 },
        { q: 'Who built the Taj Mahal?', o: ['Akbar', 'Aurangzeb', 'Babur', 'Shah Jahan'], a: 3 },
        { q: 'In which year was the Lahore Resolution passed?', o: ['1935', '1940', '1942', '1947'], a: 1 }
      ]);
    } },
  { id: 'sports-quiz', name: "Zaighum's Sports Quiz", tag: 'Quiz',
    desc: "Zaighum's sports challenge - cricket, football and the Olympics, ten questions.",
    play: function(api){
      quizD(api, "ZAIGHUM'S SPORTS QUIZ", [
        { q: 'How many players from one team are on the field in cricket?', o: ['9', '10', '12', '11'], a: 3 },
        { q: 'In which country was cricket invented?', o: ['Australia', 'India', 'England', 'Pakistan'], a: 2 },
        { q: 'How many overs does each side get in a T20 match?', o: ['10', '25', '20', '50'], a: 2 },
        { q: 'The Football World Cup is held every how many years?', o: ['2', '3', '5', '4'], a: 3 },
        { q: 'Which Pakistani bowler is called the Sultan of Swing?', o: ['Waqar Younis', 'Imran Khan', 'Wasim Akram', 'Shoaib Akhtar'], a: 2 },
        { q: 'In tennis, what is a score of zero called?', o: ['Duck', 'Nil', 'Ace', 'Love'], a: 3 },
        { q: 'How many rings are on the Olympic flag?', o: ['4', '6', '7', '5'], a: 3 },
        { q: 'Which sport uses a shuttlecock?', o: ['Squash', 'Tennis', 'Badminton', 'Table tennis'], a: 2 },
        { q: 'In which year did Pakistan win the Cricket World Cup?', o: ['1987', '1996', '1992', '1999'], a: 2 },
        { q: 'How many minutes of regular time are in a football match?', o: ['80', '100', '120', '90'], a: 3 }
      ]);
    } },
  { id: 'movie-quiz', name: "Zaighum's Movie Night Quiz", tag: 'Quiz',
    desc: "Zaighum's filmy night - Bollywood and Lollywood classics, ten questions.",
    play: function(api){
      quizD(api, "ZAIGHUM'S MOVIE NIGHT QUIZ", [
        { q: 'Which actor is known as the King of Bollywood?', o: ['Salman Khan', 'Aamir Khan', 'Shah Rukh Khan', 'Akshay Kumar'], a: 2 },
        { q: 'Which film features the song Chaiyya Chaiyya?', o: ['Dil To Pagal Hai', 'Kuch Kuch Hota Hai', 'Dil Se', 'Kabhi Khushi Kabhie Gham'], a: 2 },
        { q: 'Who directed the classic film Mughal-e-Azam?', o: ['Raj Kapoor', 'Mehboob Khan', 'K. Asif', 'Guru Dutt'], a: 2 },
        { q: 'Which actor starred in the 1979 Lollywood hit Maula Jatt?', o: ['Nadeem', 'Sultan Rahi', 'Waheed Murad', 'Mohammad Ali'], a: 1 },
        { q: 'Who was known as the Chocolate Hero of Lollywood?', o: ['Nadeem', 'Waheed Murad', 'Sultan Rahi', 'Mohammad Ali'], a: 1 },
        { q: 'Which film won the Oscar for the song Jai Ho?', o: ['Lagaan', '3 Idiots', 'Dangal', 'Slumdog Millionaire'], a: 3 },
        { q: 'Who played the villain Mogambo in Mr. India?', o: ['Anupam Kher', 'Om Puri', 'Amrish Puri', 'Naseeruddin Shah'], a: 2 },
        { q: 'Which film has the famous dialogue Mere paas maa hai?', o: ['Sholay', 'Zanjeer', 'Deewaar', 'Don'], a: 2 },
        { q: 'Who directed the film 3 Idiots?', o: ['Karan Johar', 'Sanjay Leela Bhansali', 'Rajkumar Hirani', 'Yash Chopra'], a: 2 },
        { q: 'Who starred in The Legend of Maula Jatt (2022)?', o: ['Humayun Saeed', 'Shaan Shahid', 'Fawad Khan', 'Fahad Mustafa'], a: 2 }
      ]);
    } },
  { id: 'riddle-quest', name: "Zaighum's Riddle Quest", tag: 'Quiz',
    desc: 'Zaighum cracks ten riddles - echoes, pianos and cold catches.',
    play: function(api){
      quizD(api, "ZAIGHUM'S RIDDLE QUEST", [
        { q: 'I speak without a mouth and hear without ears. What am I?', o: ['A shadow', 'A dream', 'An echo', 'A mirror'], a: 2 },
        { q: 'What has keys but cannot open a single lock?', o: ['A map', 'A piano', 'A book', 'A clock'], a: 1 },
        { q: 'The more you take, the more you leave behind. What am I?', o: ['Time', 'Money', 'Footsteps', 'Memories'], a: 2 },
        { q: 'What runs but never walks?', o: ['A car', 'A river', 'A clock', 'A horse'], a: 1 },
        { q: 'What has a face and two hands but no arms or legs?', o: ['A clock', 'A doll', 'A robot', 'A statue'], a: 0 },
        { q: 'I am tall when I am young and short when I am old. What am I?', o: ['A candle', 'A tree', 'A shadow', 'A building'], a: 0 },
        { q: 'What can you catch but never throw?', o: ['A ball', 'A cold', 'A fish', 'A bus'], a: 1 },
        { q: 'What gets wetter the more it dries?', o: ['A towel', 'A sponge', 'A mop', 'A raincoat'], a: 0 },
        { q: 'What has many teeth but cannot bite?', o: ['A saw', 'A comb', 'A zipper', 'A shark'], a: 1 },
        { q: 'What belongs to you but others use it more than you?', o: ['Your phone', 'Your name', 'Your car', 'Your money'], a: 1 }
      ]);
    } },
  { id: 'word-search', name: "Zaighum's Banking Word Search", tag: 'Word & Creative',
    desc: 'Zaighum hunts 6 banking words hidden in the letter grid before time runs out.',
    play: function(api){
      var words = ['BANK', 'LOAN', 'RUPEE', 'VAULT', 'BRANCH', 'CHEQUE'];
      var placed = [
        { w: 'BANK', x: 0, y: 0, dx: 1, dy: 0 },
        { w: 'LOAN', x: 1, y: 2, dx: 1, dy: 0 },
        { w: 'RUPEE', x: 0, y: 4, dx: 0, dy: 1 },
        { w: 'VAULT', x: 7, y: 1, dx: 0, dy: 1 },
        { w: 'BRANCH', x: 3, y: 9, dx: 1, dy: 0 },
        { w: 'CHEQUE', x: 4, y: 6, dx: 1, dy: 0 }
      ];
      var N = 10, cell = 40, ox = 40, oy = 44, i, j;
      var grid = [];
      for (i = 0; i < N; i++){
        grid.push([]);
        for (j = 0; j < N; j++) grid[i].push('ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)]);
      }
      placed.forEach(function(p){
        for (var k = 0; k < p.w.length; k++) grid[p.y + k * p.dy][p.x + k * p.dx] = p.w[k];
      });
      var found = {}, sel = null, score = 0, time = 120, done = false;
      function isFoundCell(x, y){
        var hit = false;
        placed.forEach(function(p){
          if (!found[p.w]) return;
          for (var k = 0; k < p.w.length; k++) if (p.x + k * p.dx === x && p.y + k * p.dy === y) hit = true;
        });
        return hit;
      }
      function draw(){
        if (!bgD(api.ctx, 'studio')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S WORD SEARCH  -  Time: " + time + 's', 240, 22, 18, '#2dd4bf');
        glowFaceD(api.ctx, 458, 22, 12);
        for (var y = 0; y < N; y++) for (var x = 0; x < N; x++){
          var f = isFoundCell(x, y);
          api.ctx.fillStyle = f ? '#0e6b5e' : '#ffffff';
          api.ctx.fillRect(ox + x * cell, oy + y * cell, cell - 2, cell - 2);
          if (sel && sel.x === x && sel.y === y){
            api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
            api.ctx.strokeRect(ox + x * cell, oy + y * cell, cell - 2, cell - 2);
            api.ctx.lineWidth = 1;
          }
          api.text(grid[y][x], ox + x * cell + cell / 2, oy + y * cell + cell / 2, 20, f ? '#ffffff' : '#0f2236');
        }
        var list = words.map(function(w){ return (found[w] ? '[x] ' : '[ ] ') + w; }).join('   ');
        api.text(list, 240, 466, 13, '#e8eef4');
        vigD(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (done) return;
        var gx = Math.floor((x - ox) / cell), gy = Math.floor((y - oy) / cell);
        if (gx < 0 || gx >= N || gy < 0 || gy >= N) return;
        if (!sel){ sel = { x: gx, y: gy }; draw(); return; }
        if (sel.x === gx && sel.y === gy){ sel = null; draw(); return; }
        var word = null;
        placed.forEach(function(p){
          if (found[p.w]) return;
          var ex = p.x + (p.w.length - 1) * p.dx, ey = p.y + (p.w.length - 1) * p.dy;
          if (sel.x === p.x && sel.y === p.y && gx === ex && gy === ey) word = p.w;
          if (sel.x === ex && sel.y === ey && gx === p.x && gy === p.y) word = p.w;
        });
        if (word){
          found[word] = true; score += 100; api.score(score); api.beep(880, 0.15);
          if (Object.keys(found).length === words.length){
            done = true; api.over('Zaighum found them all!', 'Zaighum found all 6 banking words! Score: ' + score + '.'); return;
          }
        } else api.beep(200, 0.2, 'sawtooth');
        sel = null; draw();
      });
      api.interval(function(){
        if (done) return;
        time--;
        if (time <= 0){ done = true; api.over("Time's up, Zaighum!", 'Zaighum found ' + Object.keys(found).length + ' of 6 words. Score: ' + score + '.'); return; }
        draw();
      }, 1000);
    } },
  { id: 'crossword-mini', name: "Zaighum's Banking Crossword", tag: 'Word & Creative',
    desc: 'Zaighum fills his little banking crossword - BANK, LOAN, SAVE and BILLS.',
    play: function(api){
      var sol = ['BANK#', 'I####', 'LOAN#', 'L####', 'SAVE#'];
      var N = 5, cell = 64, ox = 80, oy = 70;
      var val = [], sel = null, correct = 0, total = 13, done = false, y, x;
      for (y = 0; y < N; y++){ val.push([]); for (x = 0; x < N; x++) val[y].push(''); }
      function countCorrect(){
        var c = 0;
        for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++)
          if (sol[yy][xx] !== '#' && val[yy][xx] === sol[yy][xx]) c++;
        return c;
      }
      function draw(){
        if (!bgD(api.ctx, 'studio')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S BANKING CROSSWORD", 240, 30, 22, '#2dd4bf');
        glowFaceD(api.ctx, 30, 30, 14);
        api.text('Zaighum: click a square, type a letter. Fill all 13 letters!', 240, 56, 15, '#e8eef4');
        for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++){
          if (sol[yy][xx] === '#'){ api.ctx.fillStyle = '#0f2236'; api.ctx.fillRect(ox + xx * cell, oy + yy * cell, cell - 2, cell - 2); continue; }
          api.ctx.fillStyle = '#ffffff'; api.ctx.fillRect(ox + xx * cell, oy + yy * cell, cell - 2, cell - 2);
          if (sel && sel.x === xx && sel.y === yy){
            api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 3;
            api.ctx.strokeRect(ox + xx * cell, oy + yy * cell, cell - 2, cell - 2);
            api.ctx.lineWidth = 1;
          }
          if (val[yy][xx]) api.text(val[yy][xx], ox + xx * cell + cell / 2, oy + yy * cell + cell / 2 + 1, 30, val[yy][xx] === sol[yy][xx] ? '#0e6b5e' : '#d64545');
        }
        wrapD(api, 'Across: 1 BANK (where you keep money)  2 LOAN (borrowed money)  3 SAVE (put money aside). Down: 1 BILLS (monthly payments).', 240, 408, 440, 18, 13, '#e8eef4');
        api.text('Zaighum: ' + correct + ' / 13 right', 240, 452, 16, '#2dd4bf');
        vigD(api.ctx);
      }
      draw();
      api.click(function(x, y){
        if (done) return;
        var gx = Math.floor((x - ox) / cell), gy = Math.floor((y - oy) / cell);
        if (gx < 0 || gx >= N || gy < 0 || gy >= N || sol[gy][gx] === '#') return;
        sel = { x: gx, y: gy }; draw();
      });
      api.key(function(e){
        if (done || !sel) return;
        if (/^[a-zA-Z]$/.test(e.key)){
          val[sel.y][sel.x] = e.key.toUpperCase();
          correct = countCorrect(); api.score(correct * 10);
          api.beep(val[sel.y][sel.x] === sol[sel.y][sel.x] ? 660 : 200, 0.08);
          if (correct === total){ done = true; api.over('Zaighum solved it!', 'Zaighum got all 13 letters right. Score: ' + (correct * 10) + '.'); return; }
          draw();
        } else if (e.key === 'Backspace' || e.key === 'Delete'){
          val[sel.y][sel.x] = ''; correct = countCorrect(); api.score(correct * 10); draw();
        }
      });
    } },
  { id: 'typing-race', name: "Zaighum's Typing Race", tag: 'Word & Creative',
    desc: 'Zaighum types Karachi sentences as fast as he can in 60 seconds.',
    play: function(api){
      var lines = [
        'Karachi is the city of lights.',
        'Zaighum saves rupees every month.',
        'The State Bank keeps us strong.',
        'Count every rupee twice.',
        'Gulistan wakes up early.'
      ];
      var li = 0, pos = 0, score = 0, time = 60, done = false;
      function draw(){
        if (!bgD(api.ctx, 'studio')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S TYPING RACE", 240, 40, 22, '#2dd4bf');
        glowFaceD(api.ctx, 34, 40, 14);
        api.text('Time: ' + time + "s    Zaighum's score: " + score + '    Line ' + (li + 1) + '/' + lines.length, 240, 72, 17, '#e8eef4');
        var s = lines[li];
        api.ctx.font = '20px sans-serif';
        var w = api.ctx.measureText(s).width, x0 = 240 - w / 2;
        api.ctx.textAlign = 'left'; api.ctx.textBaseline = 'middle';
        api.ctx.fillStyle = '#94a3b8'; api.ctx.fillText(s, x0, 170);
        api.ctx.fillStyle = '#2dd4bf'; api.ctx.fillText(s.slice(0, pos), x0, 170);
        var pre = api.ctx.measureText(s.slice(0, pos)).width;
        api.ctx.fillStyle = '#b9975b';
        api.ctx.fillRect(x0 + pre, 188, api.ctx.measureText(s[pos] || ' ').width, 3);
        api.text('Zaighum, type the sentence above. Correct letters score, wrong keys do not.', 240, 260, 15, '#e8eef4');
        api.text('Zaighum, finish a line for a +10 bonus!', 240, 290, 15, '#e8eef4');
        vigD(api.ctx);
      }
      draw();
      api.key(function(e){
        if (done || e.key.length !== 1) return;
        var s = lines[li];
        if (e.key === s[pos]){
          pos++; score++; api.score(score); api.beep(600, 0.03);
          if (pos >= s.length){
            score += 10; api.score(score); api.beep(880, 0.12);
            li++; pos = 0; if (li >= lines.length) li = 0;
          }
        } else api.beep(180, 0.12);
        draw();
      });
      api.interval(function(){
        if (done) return;
        time--;
        if (time <= 0){ done = true; api.over("Time's up, Zaighum!", 'Zaighum typed ' + score + ' correct characters.'); return; }
        draw();
      }, 1000);
    } },
  { id: 'letter-fall', name: "Zaighum's Letter Fall", tag: 'Word & Creative',
    desc: 'Zaighum catches falling letters in order to spell banking words.',
    play: function(api){
      var words = ['BANK', 'RUPEE', 'VAULT', 'KARACHI', 'BRANCH'];
      var wi = 0, pos = 0, score = 0, lives = 3, done = false;
      var letters = [];
      function need(){ return words[wi][pos]; }
      function spawn(){
        if (done) return;
        var pool = words[wi].slice(pos).split('');
        var ch = Math.random() < 0.6
          ? pool[Math.floor(Math.random() * pool.length)]
          : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
        letters.push({ x: 40 + Math.random() * 400, y: -20, ch: ch, v: 60 + Math.random() * 40 + wi * 10 });
      }
      function draw(){
        if (!bgD(api.ctx, 'night')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S LETTER FALL", 240, 36, 24, '#ffb347');
        api.text('Zaighum, catch the letters of "' + words[wi] + '" in order!', 240, 66, 17, '#e8eef4');
        api.text("Zaighum's word: " + words[wi].split('').map(function(c, i){ return i < pos ? c : '_'; }).join(' '), 240, 96, 20, '#2dd4bf');
        api.text('Lives: ' + lives + "    Zaighum's score: " + score, 240, 122, 16, '#e8eef4');
        letters.forEach(function(L){
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(L.x, L.y, 18, 0, Math.PI * 2); api.ctx.fill();
          api.text(L.ch, L.x, L.y, 20, '#0f2236');
        });
        api.text("Zaighum's next letter: " + need(), 240, 424, 18, '#ff8a8a');
        glowFaceD(api.ctx, 240, 458, 16);
        vigD(api.ctx);
      }
      api.interval(spawn, 800);
      api.loop(function(dt){
        if (done) return;
        letters.forEach(function(L){ L.y += L.v * dt / 1000; });
        letters = letters.filter(function(L){ return L.y < 500; });
        draw();
      });
      api.click(function(x, y){
        if (done) return;
        var bestI = -1, bestD = 34;
        letters.forEach(function(L, idx){
          var d = Math.hypot(L.x - x, L.y - y);
          if (d < bestD){ bestD = d; bestI = idx; }
        });
        if (bestI < 0) return;
        var L = letters[bestI];
        if (L.ch === need()){
          letters.splice(bestI, 1);
          pos++; score += 10; api.score(score); api.beep(700, 0.08);
          if (pos >= words[wi].length){
            score += 50; api.score(score); api.beep(990, 0.2);
            wi++; pos = 0;
            if (wi >= words.length){ done = true; api.over('Zaighum spelled them all!', 'Zaighum spelled all 5 words! Score: ' + score + '.'); return; }
          }
        } else {
          letters.splice(bestI, 1);
          lives--; api.beep(180, 0.25, 'sawtooth');
          if (lives <= 0){ done = true; api.over('Zaighum is out of lives!', 'Zaighum reached word ' + (wi + 1) + ' of 5. Score: ' + score + '.'); return; }
        }
        draw();
      });
      draw();
    } },
  { id: 'shape-match', name: "Zaighum's Shape Match", tag: 'Word & Creative',
    desc: "Zaighum's quick eye test - ten rounds, tap the shape that matches in shape and colour.",
    play: function(api){
      var shapes = ['circle', 'square', 'triangle', 'diamond', 'star'];
      var colors = ['#0e6b5e', '#b9975b', '#d64545', '#0f2236', '#334155'];
      var round = 0, score = 0, t = 5, target = null, opts = [], done = false;
      function next(){
        if (round >= 10){ done = true; api.over("Zaighum's shape test done!", 'Zaighum scored ' + score + ' / 100.'); return; }
        round++; t = 5;
        var s = shapes[Math.floor(Math.random() * 5)], c = colors[Math.floor(Math.random() * 5)];
        target = { s: s, c: c };
        opts = [{ s: s, c: c }];
        while (opts.length < 4){
          var ns = shapes[Math.floor(Math.random() * 5)], nc = colors[Math.floor(Math.random() * 5)];
          if (!opts.some(function(o){ return o.s === ns && o.c === nc; })) opts.push({ s: ns, c: nc });
        }
        opts.sort(function(){ return Math.random() - 0.5; });
        draw();
      }
      function draw(){
        if (!bgD(api.ctx, 'studio')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S SHAPE MATCH", 240, 40, 24, '#2dd4bf');
        api.text('Round ' + round + "/10    Zaighum's score: " + score + '    Time: ' + t + 's', 240, 72, 17, '#e8eef4');
        api.text('Zaighum, tap the matching shape:', 240, 110, 18, '#e8eef4');
        if (target) drawShapeD(api.ctx, target.s, 240, 168, 42, target.c);
        glowFaceD(api.ctx, 84, 168, 26);
        opts.forEach(function(o, k){
          var x = 80 + k * 107;
          api.ctx.strokeStyle = 'rgba(255,255,255,0.35)'; api.ctx.strokeRect(x - 48, 252, 96, 96);
          drawShapeD(api.ctx, o.s, x, 300, 38, o.c);
        });
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done || !target) return;
        if (y < 252 || y > 348) return;
        var k = Math.floor((x - 32) / 107);
        if (k < 0 || k > 3) return;
        if (opts[k].s === target.s && opts[k].c === target.c){ score += 10; api.score(score); api.beep(660, 0.1); }
        else api.beep(200, 0.2, 'sawtooth');
        next();
      });
      api.interval(function(){
        if (done) return;
        t--;
        if (t <= 0) next(); else draw();
      }, 1000);
      next();
    } },
  { id: 'color-mixer', name: "Zaighum's Colour Mixer", tag: 'Word & Creative',
    desc: 'Zaighum mixes red, green and blue to match the target colour in 3 rounds.',
    play: function(api){
      var round = 0, score = 0, done = false, msg = '';
      var target = null, cur = { r: 128, g: 128, b: 128 };
      var bankCols = [
        { r: 14, g: 107, b: 94 },   // State Bank teal
        { r: 185, g: 151, b: 91 },  // gold
        { r: 15, g: 34, b: 54 },    // bank navy
        { r: 27, g: 122, b: 61 },   // rupee green
        { r: 214, g: 69, b: 69 }    // stamp red
      ];
      function jit(v){ return Math.max(0, Math.min(255, v + Math.floor(Math.random() * 51) - 25)); }
      function randTarget(){
        var b = bankCols[Math.floor(Math.random() * bankCols.length)];
        return { r: jit(b.r), g: jit(b.g), b: jit(b.b) };
      }
      function dist(){ return Math.abs(cur.r - target.r) + Math.abs(cur.g - target.g) + Math.abs(cur.b - target.b); }
      function next(){
        if (round >= 3){ done = true; api.over("Zaighum's colours are done!", "Zaighum's final score: " + score + ' / 300.'); return; }
        round++; target = randTarget(); cur = { r: 128, g: 128, b: 128 }; msg = ''; draw();
      }
      function draw(){
        if (!bgD(api.ctx, 'warm')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S COLOUR MIXER", 240, 40, 24, '#ffb347');
        api.text('Round ' + round + "/3    Zaighum's score: " + score, 240, 72, 17, '#e8eef4');
        glowFaceD(api.ctx, 436, 40, 14);
        api.text('Zaighum, match the target colour using the buttons.', 240, 100, 16, '#e8eef4');
        api.ctx.fillStyle = 'rgb(' + target.r + ',' + target.g + ',' + target.b + ')';
        api.ctx.fillRect(90, 130, 130, 110);
        api.ctx.fillStyle = 'rgb(' + cur.r + ',' + cur.g + ',' + cur.b + ')';
        api.ctx.fillRect(260, 130, 130, 110);
        api.text("BANK'S COLOUR", 155, 265, 15, '#ffffff');
        api.text("ZAIGHUM'S", 325, 265, 15, '#ffffff');
        api.text(msg || ('Difference: ' + dist()), 240, 295, 18, msg ? '#ff8a8a' : (dist() < 60 ? '#2dd4bf' : '#e8eef4'));
        var labels = ['R-', 'R+', 'G-', 'G+', 'B-', 'B+'];
        labels.forEach(function(l, k){
          var x = 60 + k * 65;
          api.ctx.fillStyle = '#ffffff'; rrD(api.ctx, x, 330, 55, 50, 10); api.ctx.fill();
          api.ctx.strokeStyle = '#dde3e0'; api.ctx.stroke();
          api.text(l, x + 27, 356, 18, '#0f2236');
        });
        api.text('R ' + cur.r + '    G ' + cur.g + '    B ' + cur.b, 240, 405, 17, '#e8eef4');
        api.ctx.fillStyle = '#0e6b5e'; rrD(api.ctx, 170, 425, 140, 40, 20); api.ctx.fill();
        api.text('CHECK', 240, 446, 18, '#ffffff');
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done) return;
        if (y >= 330 && y <= 380){
          var k = Math.floor((x - 60) / 65);
          if (k < 0 || k > 5) return;
          var ch = ['r', 'r', 'g', 'g', 'b', 'b'][k], d = (k % 2 === 0) ? -16 : 16;
          cur[ch] = Math.max(0, Math.min(255, cur[ch] + d));
          msg = ''; api.beep(500, 0.05); draw(); return;
        }
        if (y >= 425 && y <= 465 && x >= 170 && x <= 310){
          var dd = dist();
          if (dd < 60){
            var pts = Math.max(10, 100 - dd);
            score += pts; api.score(score); api.beep(880, 0.15); next();
          } else {
            msg = 'Too far off, Zaighum! Difference: ' + dd + ' (need under 60)';
            api.beep(200, 0.2, 'sawtooth'); draw();
          }
        }
      });
      next();
    } },
  { id: 'piano-tiles', name: "Zaighum's Piano Tiles", tag: 'Word & Creative',
    desc: 'Zaighum plays his tune - dark tiles scroll down, tap only the dark ones, never miss one.',
    play: function(api){
      var rows = [], score = 0, speed = 90, done = false, started = false, pop = 0;
      var ROW_H = 110;
      function spawn(){
        rows.unshift({ y: rows.length ? rows[0].y - ROW_H : -ROW_H, col: Math.floor(Math.random() * 4) });
      }
      function draw(){
        if (!bgD(api.ctx, 'warm')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S PIANO TILES", 240, 36, 24, '#ffb347');
        api.text("Zaighum's score: " + score + '    Tap the dark tiles only!', 240, 66, 17, '#e8eef4');
        glowFaceD(api.ctx, 36, 40, 15 + pop * 10);
        for (var c = 0; c < 4; c++){
          api.ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          api.ctx.beginPath(); api.ctx.moveTo(60 + c * 90, 90); api.ctx.lineTo(60 + c * 90, 480); api.ctx.stroke();
        }
        rows.forEach(function(r){
          api.ctx.fillStyle = '#0f2236';
          api.ctx.fillRect(60 + r.col * 90 + 2, r.y, 86, ROW_H - 4);
          api.ctx.fillStyle = '#b9975b';
          api.ctx.fillRect(60 + r.col * 90 + 2, r.y, 86, 4);
        });
        if (!started) api.text('Zaighum, tap to start', 240, 250, 22, '#ffffff');
        vigD(api.ctx);
      }
      api.loop(function(dt){
        if (done || !started) return;
        var s = dt / 1000;
        if (pop > 0) pop = Math.max(0, pop - s * 2.5);
        rows.forEach(function(r){ r.y += speed * s; });
        if (rows.length === 0 || rows[0].y >= 0) spawn();
        var last = rows[rows.length - 1];
        if (last && last.y > 480){
          done = true; api.stop();
          api.over('Zaighum missed a tile!', "Zaighum's score: " + score + ' tiles tapped.');
          return;
        }
        draw();
      });
      api.click(function(x, y){
        if (done) return;
        if (!started){ started = true; draw(); return; }
        var col = Math.floor((x - 60) / 90);
        if (col < 0 || col > 3 || y < 90) return;
        for (var i = 0; i < rows.length; i++){
          var r = rows[i];
          if (y >= r.y && y <= r.y + ROW_H){
            if (r.col === col){
              rows.splice(i, 1);
              score++; api.score(score); speed = 90 + score * 2; pop = 1;
              api.beep(440 + col * 80, 0.08);
            } else {
              done = true; api.stop(); api.beep(180, 0.3, 'sawtooth');
              api.over('Wrong tile, Zaighum!', 'Zaighum tapped a light tile. Score: ' + score + '.');
            }
            draw();
            return;
          }
        }
      });
      draw();
    } },
  { id: 'drum-pad', name: "Zaighum's Drum Pad", tag: 'Word & Creative',
    desc: 'Zaighum keeps the beat - watch the pattern, then play it back on the pads.',
    play: function(api){
      var pads = [
        { name: 'KICK', freq: 120, col: '#0f2236' },
        { name: 'SNARE', freq: 220, col: '#d64545' },
        { name: 'HI-HAT', freq: 900, col: '#b9975b' },
        { name: 'CLAP', freq: 440, col: '#0e6b5e' }
      ];
      var pattern = [], pi = 0, phase = 'show', flash = -1, round = 0, score = 0, done = false;
      function draw(){
        if (!bgD(api.ctx, 'warm')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S DRUM PAD", 240, 40, 24, '#ffb347');
        api.text(phase === 'show' ? 'Zaighum, watch the pattern...' : 'Zaighum, your turn! Repeat the pattern.', 240, 72, 18, '#ffffff');
        api.text('Round: ' + round + "    Zaighum's score: " + score, 240, 100, 17, '#e8eef4');
        glowFaceD(api.ctx, 436, 40, flash >= 0 ? 24 : 15);
        pads.forEach(function(p, k){
          var x = 60 + (k % 2) * 190, y = 140 + Math.floor(k / 2) * 150;
          api.ctx.fillStyle = flash === k ? '#b9975b' : p.col;
          rrD(api.ctx, x, y, 170, 130, 14); api.ctx.fill();
          api.text(p.name, x + 85, y + 65, 20, '#ffffff');
        });
        vigD(api.ctx);
      }
      function playStep(i){
        if (i >= pattern.length){ phase = 'input'; pi = 0; draw(); return; }
        flash = pattern[i];
        api.beep(pads[flash].freq, 0.25, 'triangle');
        draw();
        api.timeout(function(){
          flash = -1; draw();
          api.timeout(function(){ playStep(i + 1); }, 250);
        }, 450);
      }
      function nextRound(){
        if (round === 0){
          pattern = [Math.floor(Math.random() * 4), Math.floor(Math.random() * 4), Math.floor(Math.random() * 4)];
          round = 1;
        } else {
          pattern.push(Math.floor(Math.random() * 4));
          round++;
        }
        pi = 0; phase = 'show';
        draw();
        playStep(0);
      }
      api.click(function(x, y){
        if (done || phase !== 'input') return;
        var k = -1;
        pads.forEach(function(p, idx){
          var px = 60 + (idx % 2) * 190, py = 140 + Math.floor(idx / 2) * 150;
          if (x >= px && x <= px + 170 && y >= py && y <= py + 130) k = idx;
        });
        if (k < 0) return;
        api.beep(pads[k].freq, 0.25, 'triangle');
        flash = k; draw();
        api.timeout(function(){ flash = -1; draw(); }, 200);
        if (k === pattern[pi]){
          pi++;
          if (pi >= pattern.length){
            score += pattern.length * 10; api.score(score);
            phase = 'show'; draw();
            api.timeout(nextRound, 900);
          }
        } else {
          done = true; api.beep(180, 0.4, 'sawtooth');
          api.over('Wrong beat, Zaighum!', 'Zaighum reached round ' + round + ' with score ' + score + '.');
        }
      });
      nextRound();
    } },
  { id: 'maze-gulistan', name: "Zaighum's Gulistan Maze", tag: 'Puzzle',
    desc: 'Zaighum winds through the Gulistan maze, grabs 3 keys and reaches the exit in 60 seconds.',
    play: function(api){
      mazeD(api, "ZAIGHUM'S GULISTAN MAZE", [
        '###########',
        '#P.......K#',
        '#.#########',
        '#.........#',
        '#########.#',
        '#.........#',
        '#.#########',
        '#.........#',
        '#########.#',
        '#.K..K...E#',
        '###########'
      ], { keys: [[9, 1], [2, 9], [5, 9]], time: 60, lives: 1, win: 300 });
    } },
  { id: 'labyrinth-exit', name: "Zaighum's Labyrinth Escape", tag: 'Puzzle',
    desc: "Zaighum's bigger maze with red traps - step on one and he is sent back to the start.",
    play: function(api){
      mazeD(api, "ZAIGHUM'S LABYRINTH ESCAPE", [
        '#############',
        '#P..........#',
        '#.###########',
        '#...........#',
        '###########.#',
        '#...........#',
        '#.###########',
        '#...........#',
        '###########.#',
        '#...........#',
        '#.###########',
        '#.T...T....E#',
        '#############'
      ], { keys: [], time: 90, lives: 3, win: 500 });
    } },
  { id: 'escape-vault', name: "Zaighum's Bank Vault Escape", tag: 'Puzzle',
    desc: 'Zaighum cracks 3 code puzzles to open the vault - 3 tries only.',
    play: function(api){
      var stages = [
        { q: "Zaighum's vault code 1 of 3: Days in a week, minus 3?", a: '4' },
        { q: "Zaighum's vault code 2 of 3: Letters in the word KARACHI?", a: '7' },
        { q: "Zaighum's vault code 3 of 3: What is 2 + 3 x 4?", a: '14' }
      ];
      var si = 0, typed = '', tries = 3, score = 0, done = false;
      function draw(){
        if (!bgD(api.ctx, 'night')) api.clear();
        titleD(api.ctx, "ZAIGHUM'S BANK VAULT ESCAPE", 240, 40, 22, '#ffb347');
        api.text("Zaighum's tries left: " + tries, 240, 72, 17, '#ff8a8a');
        api.ctx.fillStyle = '#0f2236'; rrD(api.ctx, 140, 100, 200, 150, 16); api.ctx.fill();
        api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 4;
        api.ctx.beginPath(); api.ctx.arc(240, 175, 45, 0, Math.PI * 2); api.ctx.stroke();
        api.ctx.lineWidth = 1;
        glowFaceD(api.ctx, 240, 175, 20);
        wrapD(api, stages[si].q, 240, 285, 420, 24, 19, '#ffffff');
        api.text(typed.split('').join(' ') || '_', 240, 330, 30, '#2dd4bf');
        for (var d = 0; d < 10; d++){
          var x = 60 + (d % 5) * 76, y = 360 + Math.floor(d / 5) * 56;
          api.ctx.fillStyle = '#ffffff'; rrD(api.ctx, x, y, 64, 46, 10); api.ctx.fill();
          api.ctx.strokeStyle = '#dde3e0'; api.ctx.stroke();
          api.text(String(d), x + 32, y + 24, 20, '#0f2236');
        }
        vigD(api.ctx);
      }
      function press(d){
        if (done) return;
        typed += d;
        if (typed.length === stages[si].a.length){
          if (typed === stages[si].a){
            score += 100; api.score(score); api.beep(880, 0.15);
            si++; typed = '';
            if (si >= stages.length){
              done = true; score += tries * 100; api.score(score);
              api.over('Zaighum opened the vault!', 'Zaighum escaped with score ' + score + '.'); return;
            }
          } else {
            tries--; typed = ''; api.beep(180, 0.3, 'sawtooth');
            if (tries <= 0){ done = true; api.over('The vault locked on Zaighum!', 'Zaighum is out of tries. The code was 4-7-14.'); return; }
          }
        }
        draw();
      }
      api.click(function(x, y){
        for (var d = 0; d < 10; d++){
          var bx = 60 + (d % 5) * 76, by = 360 + Math.floor(d / 5) * 56;
          if (x >= bx && x <= bx + 64 && y >= by && y <= by + 46){ press(String(d)); return; }
        }
      });
      api.key(function(e){ if (/^[0-9]$/.test(e.key)) press(e.key); });
      draw();
    } },
  { id: 'tower-defense', name: 'Zaighum Guards the Bank', tag: 'Arcade',
    desc: 'Zaighum builds towers to stop robbers reaching the bank - survive 5 waves.',
    play: function(api){
      var spots = [[60, 110], [180, 110], [300, 110], [420, 110], [60, 350], [180, 350], [300, 350], [420, 350]];
      var towers = [], robbers = [];
      var coins = 100, lives = 3, wave = 0, kills = 0, score = 0, done = false;
      var spawning = 0, spawnT = 0, between = 0;
      var PATH_Y = 230, BANK_X = 440;
      function startWave(){ wave++; spawning = 4 + wave * 2; spawnT = 0; }
      function draw(){
        if (!bgD(api.ctx, 'sunset')) api.clear();
        if (typeof window !== 'undefined' && window.ZV){ window.ZV.skyline(api.ctx, 480, 470, 13); window.ZV.road(api.ctx, 480, 480, PATH_Y - 25); }
        titleD(api.ctx, 'ZAIGHUM GUARDS THE BANK', 240, 36, 22, '#ffb347');
        api.text('Coins: ' + coins + '    Lives: ' + lives + '    Wave: ' + wave + "    Zaighum's kills: " + kills, 240, 64, 16, '#f5f0dc');
        api.ctx.fillStyle = '#e6f2ef'; api.ctx.fillRect(0, PATH_Y - 25, 480, 50);
        api.ctx.fillStyle = '#0f2236'; api.ctx.fillRect(BANK_X, PATH_Y - 60, 40, 85);
        api.ctx.fillStyle = '#b9975b'; api.ctx.fillRect(BANK_X - 4, PATH_Y - 72, 48, 12);
        api.text('BANK', BANK_X + 20, PATH_Y - 80, 11, '#ffffff');
        spots.forEach(function(s){
          var has = towers.some(function(t){ return t.x === s[0] && t.y === s[1]; });
          api.ctx.fillStyle = has ? '#0e6b5e' : '#ffffff';
          api.ctx.fillRect(s[0] - 22, s[1] - 22, 44, 44);
          api.ctx.strokeStyle = '#dde3e0'; api.ctx.strokeRect(s[0] - 22, s[1] - 22, 44, 44);
          if (has) glowFaceD(api.ctx, s[0], s[1], 15);
          else api.text('+', s[0], s[1], 22, '#334155');
        });
        robbers.forEach(function(r){
          api.ctx.fillStyle = '#d64545';
          api.ctx.beginPath(); api.ctx.arc(r.x, PATH_Y, 14, 0, Math.PI * 2); api.ctx.fill();
          api.text('S', r.x, PATH_Y, 14, '#ffffff');
          api.ctx.fillStyle = '#0f2236'; api.ctx.fillRect(r.x - 14, PATH_Y - 26, 28, 5);
          api.ctx.fillStyle = '#0e6b5e'; api.ctx.fillRect(r.x - 14, PATH_Y - 26, 28 * r.hp / r.max, 5);
        });
        api.text('Zaighum: click an empty square to build a tower (50 coins).', 240, 452, 15, '#e8eef4');
        if (wave === 0) api.text('Zaighum, tap anywhere to start wave 1!', 240, 420, 18, '#2dd4bf');
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done) return;
        if (wave === 0){ startWave(); draw(); return; }
        spots.forEach(function(s){
          if (Math.abs(x - s[0]) <= 22 && Math.abs(y - s[1]) <= 22){
            var has = towers.some(function(t){ return t.x === s[0] && t.y === s[1]; });
            if (!has && coins >= 50){ coins -= 50; towers.push({ x: s[0], y: s[1], cd: 0 }); api.beep(660, 0.08); draw(); }
          }
        });
      });
      api.loop(function(dt){
        if (done) return;
        var s = dt / 1000;
        if (spawning > 0){
          spawnT += s;
          if (spawnT >= 1.1){
            spawnT = 0; spawning--;
            robbers.push({ x: -15, hp: 3 + wave, max: 3 + wave, speed: 45 + wave * 6 });
          }
        } else if (robbers.length === 0 && wave > 0){
          between += s;
          if (between > 2){
            between = 0; coins += 50;
            if (wave >= 5){
              done = true; api.stop();
              api.over('Zaighum saved the bank!', 'Zaighum stopped all 5 waves. Score: ' + score + '.'); return;
            }
            startWave();
          }
        }
        towers.forEach(function(t){
          t.cd -= s;
          if (t.cd > 0) return;
          var target = null, best = 1e9;
          robbers.forEach(function(r){
            var d = Math.hypot(r.x - t.x, PATH_Y - t.y);
            if (d < 150 && d < best){ best = d; target = r; }
          });
          if (target){ target.hp -= 1; t.cd = 0.5; api.beep(500, 0.04); }
        });
        robbers.forEach(function(r){ r.x += r.speed * s; });
        var kept = [];
        robbers.forEach(function(r){
          if (r.hp <= 0){ kills++; score += 10; coins += 25; api.score(score); }
          else if (r.x >= BANK_X){ lives--; api.beep(180, 0.3, 'sawtooth'); }
          else kept.push(r);
        });
        robbers = kept;
        if (lives <= 0){
          done = true; api.stop();
          api.over("The bank was robbed on Zaighum's watch!", 'Zaighum stopped ' + kills + ' robbers. Score: ' + score + '.'); return;
        }
        draw();
      });
      draw();
    } },
  { id: 'city-builder', name: 'Zaighum Builds Mini Karachi', tag: 'Puzzle',
    desc: 'Zaighum builds houses and flats on empty plots - grow Mini Karachi to 1000 people.',
    play: function(api){
      var N = 6, cell = 58, ox = 66, oy = 84;
      var grid = [], coins = 1000, pop = 0, done = false, y, x;
      for (y = 0; y < N; y++){ grid.push([]); for (x = 0; x < N; x++) grid[y].push(0); }
      function draw(){
        if (!bgD(api.ctx, 'sunset')) api.clear();
        if (typeof window !== 'undefined' && window.ZV) window.ZV.skyline(api.ctx, 480, 470, 13);
        titleD(api.ctx, 'ZAIGHUM BUILDS MINI KARACHI', 240, 36, 22, '#ffb347');
        glowFaceD(api.ctx, 36, 40, 14);
        api.text("Zaighum's coins: " + coins + '    Population: ' + pop + ' / 1000', 240, 66, 17, '#f5f0dc');
        for (var yy = 0; yy < N; yy++) for (var xx = 0; xx < N; xx++){
          var px = ox + xx * cell, py = oy + yy * cell;
          api.ctx.fillStyle = '#ffffff'; api.ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
          api.ctx.strokeStyle = '#dde3e0'; api.ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
          if (grid[yy][xx] === 1){
            api.ctx.fillStyle = '#0e6b5e'; api.ctx.fillRect(px + 12, py + 22, cell - 24, cell - 34);
            api.ctx.fillStyle = '#d64545';
            api.ctx.beginPath();
            api.ctx.moveTo(px + 8, py + 24); api.ctx.lineTo(px + cell / 2, py + 8); api.ctx.lineTo(px + cell - 8, py + 24);
            api.ctx.closePath(); api.ctx.fill();
          } else if (grid[yy][xx] === 2){
            api.ctx.fillStyle = '#b9975b'; api.ctx.fillRect(px + 14, py + 8, cell - 28, cell - 20);
            api.ctx.fillStyle = '#ffffff';
            for (var f = 0; f < 3; f++) api.ctx.fillRect(px + 20, py + 14 + f * 14, 10, 8);
            faceD(api.ctx, px + cell / 2, py + 18, 7);
          }
        }
        wrapD(api, 'Zaighum: click empty land for a house (100 coins, +100 people). Click a house to upgrade it to a flat (150 coins, +100 people). Houses earn 5 coins/s, flats 10/s.', 240, 448, 440, 16, 12, '#e8eef4');
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done) return;
        var gx = Math.floor((x - ox) / cell), gy = Math.floor((y - oy) / cell);
        if (gx < 0 || gx >= N || gy < 0 || gy >= N) return;
        if (grid[gy][gx] === 0 && coins >= 100){ grid[gy][gx] = 1; coins -= 100; pop += 100; api.score(pop); api.beep(660, 0.08); }
        else if (grid[gy][gx] === 1 && coins >= 150){ grid[gy][gx] = 2; coins -= 150; pop += 100; api.score(pop); api.beep(880, 0.1); }
        else { api.beep(200, 0.15, 'sawtooth'); draw(); return; }
        if (pop >= 1000){ done = true; api.over("Zaighum's Mini Karachi is complete!", 'Zaighum grew the population to 1000. The city is alive!'); return; }
        draw();
      });
      api.interval(function(){
        if (done) return;
        var inc = 0;
        grid.forEach(function(row){
          row.forEach(function(c){ if (c === 1) inc += 5; if (c === 2) inc += 10; });
        });
        coins += inc; draw();
      }, 1000);
      draw();
    } },
  { id: 'mango-farm', name: "Zaighum's Mango Farm", tag: 'Reflex',
    desc: 'Zaighum taps mangoes to harvest - buy auto-pickers and orchards to reach 500.',
    play: function(api){
      var mangoes = 0, pickers = 0, orchards = 0, done = false;
      function pickerCost(){ return Math.round(25 * Math.pow(1.5, pickers)); }
      function orchardCost(){ return Math.round(100 * Math.pow(1.5, orchards)); }
      function draw(){
        if (!bgD(api.ctx, 'sunset')) api.clear();
        if (typeof window !== 'undefined' && window.ZV){ window.ZV.skyline(api.ctx, 480, 470, 17); window.ZV.palm(api.ctx, 46, 468, 1, '#0d1526'); window.ZV.palm(api.ctx, 434, 468, 1, '#0d1526'); }
        titleD(api.ctx, "ZAIGHUM'S MANGO FARM", 240, 40, 24, '#ffb347');
        api.text("Zaighum's mangoes: " + mangoes + ' / 500', 240, 72, 20, '#ffd682');
        api.text("Zaighum's pickers: " + pickers + ' (+1/s each)    Orchards: ' + orchards + ' (+5/s each)', 240, 100, 15, '#f5f0dc');
        api.ctx.fillStyle = '#b9975b';
        api.ctx.beginPath(); api.ctx.arc(240, 220, 95, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillStyle = '#0e6b5e';
        api.ctx.beginPath(); api.ctx.ellipse(275, 130, 26, 12, -0.5, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.strokeStyle = '#0f2236'; api.ctx.lineWidth = 5;
        api.ctx.beginPath(); api.ctx.moveTo(240, 128); api.ctx.lineTo(240, 105); api.ctx.stroke();
        api.ctx.lineWidth = 1;
        glowFaceD(api.ctx, 108, 318, 20);
        api.text('TAP THE MANGO, ZAIGHUM!', 240, 225, 22, '#ffffff');
        api.ctx.fillStyle = mangoes >= pickerCost() ? '#0e6b5e' : '#94a3b8';
        rrD(api.ctx, 60, 350, 170, 56, 12); api.ctx.fill();
        api.text('Auto-picker (' + pickerCost() + ')', 145, 379, 15, '#ffffff');
        api.ctx.fillStyle = mangoes >= orchardCost() ? '#b9975b' : '#94a3b8';
        rrD(api.ctx, 250, 350, 170, 56, 12); api.ctx.fill();
        api.text('Orchard (' + orchardCost() + ')', 335, 379, 15, '#ffffff');
        api.text('Zaighum, tap the mango to harvest. 500 mangoes for Ammi!', 240, 440, 15, '#e8eef4');
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done) return;
        var d = Math.hypot(x - 240, y - 220);
        if (d <= 95){ mangoes += 1; api.score(mangoes); api.beep(700, 0.06); }
        else if (y >= 350 && y <= 406 && x >= 60 && x <= 230){
          if (mangoes >= pickerCost()){ mangoes -= pickerCost(); pickers++; api.beep(880, 0.1); }
          else api.beep(200, 0.15, 'sawtooth');
        }
        else if (y >= 350 && y <= 406 && x >= 250 && x <= 420){
          if (mangoes >= orchardCost()){ mangoes -= orchardCost(); orchards++; api.beep(880, 0.1); }
          else api.beep(200, 0.15, 'sawtooth');
        }
        else return;
        if (mangoes >= 500){ done = true; api.over("Zaighum's mango harvest is complete!", 'Zaighum grew 500 mangoes for Karachi!'); return; }
        draw();
      });
      api.interval(function(){
        if (done) return;
        var inc = pickers * 1 + orchards * 5;
        if (inc > 0){
          mangoes += inc; api.score(mangoes);
          if (mangoes >= 500){ done = true; api.over("Zaighum's mango harvest is complete!", "Zaighum's farm grew 500 mangoes!"); return; }
          draw();
        }
      }, 1000);
      draw();
    } },
  { id: 'grand-trivia', name: "Zaighum's Grand Trivia", tag: 'Quiz',
    desc: "Zaighum's final challenge - 20 mixed questions from every corner.",
    play: function(api){
      quizD(api, "ZAIGHUM'S GRAND TRIVIA", [
        { q: 'What is the capital of Sindh?', o: ['Hyderabad', 'Sukkur', 'Karachi', 'Larkana'], a: 2 },
        { q: 'How many days are in a leap year?', o: ['365', '364', '366', '367'], a: 2 },
        { q: 'Which is the largest ocean on Earth?', o: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], a: 2 },
        { q: 'Who painted the Mona Lisa?', o: ['Van Gogh', 'Picasso', 'Leonardo da Vinci', 'Rembrandt'], a: 2 },
        { q: 'What is the currency of Japan?', o: ['Won', 'Yuan', 'Yen', 'Ringgit'], a: 2 },
        { q: 'How many sides does a hexagon have?', o: ['5', '7', '8', '6'], a: 3 },
        { q: 'Which vitamin do we get from sunlight?', o: ['Vitamin C', 'Vitamin A', 'Vitamin D', 'Vitamin B'], a: 2 },
        { q: 'What is the fastest land animal?', o: ['Lion', 'Horse', 'Cheetah', 'Gazelle'], a: 2 },
        { q: 'What is 15 x 4?', o: ['45', '55', '65', '60'], a: 3 },
        { q: 'Which gas do we breathe in to live?', o: ['Carbon dioxide', 'Nitrogen', 'Oxygen', 'Helium'], a: 2 },
        { q: 'Who was the first person to walk on the moon?', o: ['Buzz Aldrin', 'Yuri Gagarin', 'Neil Armstrong', 'Michael Collins'], a: 2 },
        { q: 'How many colours are in a rainbow?', o: ['5', '6', '8', '7'], a: 3 },
        { q: 'Which country is home to the kangaroo?', o: ['New Zealand', 'South Africa', 'Australia', 'Brazil'], a: 2 },
        { q: 'What is the main language of Brazil?', o: ['Spanish', 'French', 'Portuguese', 'Italian'], a: 2 },
        { q: 'Which metal is liquid at room temperature?', o: ['Iron', 'Copper', 'Mercury', 'Aluminium'], a: 2 },
        { q: 'How many minutes are in 2.5 hours?', o: ['120', '180', '140', '150'], a: 3 },
        { q: 'Which instrument has 88 keys?', o: ['Guitar', 'Violin', 'Piano', 'Harmonium'], a: 2 },
        { q: 'The river Indus flows into which sea?', o: ['Bay of Bengal', 'Red Sea', 'Arabian Sea', 'Caspian Sea'], a: 2 },
        { q: 'What is the square root of 144?', o: ['14', '16', '11', '12'], a: 3 },
        { q: 'Which organ in the body helps us think?', o: ['Heart', 'Liver', 'Brain', 'Lung'], a: 2 }
      ]);
    } },
  { id: 'flappy-gold', name: 'Flappy Zaighum: Gold Rush', tag: 'Arcade',
    desc: 'Zaighum flaps past Karachi towers collecting rupees - each rupee is worth 5.',
    play: function(api){
      var birdY = 240, vy = 0, pipes = [], coinList = [], score = 0, done = false, started = false, burstAt = null;
      var spawnT = 0, GRAV = 1300, FLAP = -380, SPEED = 135, GAP = 150, PW = 70;
      function spawnPipe(){
        var gapY = 120 + Math.random() * 200;
        pipes.push({ x: 480, gapY: gapY, passed: false });
        coinList.push({ x: 480 + 35, y: gapY, taken: false });
      }
      function crash(){
        if (done) return;
        done = true; api.stop(); api.beep(180, 0.35, 'sawtooth');
        api.over('Flappy Zaighum crashed!', "Zaighum's score: " + score + '. Rupees are worth 5!');
      }
      function flap(){ if (!started) started = true; vy = FLAP; api.beep(600, 0.06); }
      api.click(function(){ if (!done) flap(); });
      api.key(function(e){
        if ((e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') && !done) flap();
      });
      function draw(){
        if (!bgD(api.ctx, 'night')) api.clear();
        if (typeof window !== 'undefined' && window.ZV){ window.ZV.skyline(api.ctx, 480, 440, 21); window.ZV.road(api.ctx, 480, 480, 440); }
        if (burstAt){ burstD(api.ctx, burstAt.x, burstAt.y, '#ffb347'); burstAt = null; }
        pipes.forEach(function(p){
          api.ctx.fillStyle = '#16263f';
          api.ctx.fillRect(p.x, 0, PW, p.gapY - GAP / 2);
          api.ctx.fillRect(p.x, p.gapY + GAP / 2, PW, 440 - (p.gapY + GAP / 2));
          api.ctx.fillStyle = '#b9975b';
          for (var wy = 12; wy < p.gapY - GAP / 2 - 8; wy += 24)
            for (var wx = p.x + 10; wx < p.x + PW - 10; wx += 20)
              api.ctx.fillRect(wx, wy, 7, 9);
          for (var wy2 = p.gapY + GAP / 2 + 12; wy2 < 432; wy2 += 24)
            for (var wx2 = p.x + 10; wx2 < p.x + PW - 10; wx2 += 20)
              api.ctx.fillRect(wx2, wy2, 7, 9);
        });
        coinList.forEach(function(c){
          if (c.taken) return;
          api.ctx.fillStyle = '#b9975b';
          api.ctx.beginPath(); api.ctx.arc(c.x, c.y, 13, 0, Math.PI * 2); api.ctx.fill();
          api.text('Rs', c.x, c.y, 9, '#ffffff');
        });
        api.ctx.fillStyle = '#ffffff';
        api.ctx.beginPath(); api.ctx.ellipse(82, birdY + 8, 12, 6, -0.4, 0, Math.PI * 2); api.ctx.fill();
        glowFaceD(api.ctx, 100, birdY, 18);
        api.text("Zaighum's score: " + score, 240, 30, 22, '#ffffff');
        if (!started) api.text('Zaighum, tap or press Space to flap!', 240, 200, 22, '#ffffff');
        vigD(api.ctx);
      }
      api.loop(function(dt){
        if (done) return;
        var s = dt / 1000;
        if (started){
          vy += GRAV * s; birdY += vy * s;
          spawnT += s;
          if (spawnT > 1.5){ spawnT = 0; spawnPipe(); }
          pipes.forEach(function(p){ p.x -= SPEED * s; });
          coinList.forEach(function(c){ c.x -= SPEED * s; });
          pipes = pipes.filter(function(p){ return p.x > -PW - 10; });
          coinList = coinList.filter(function(c){ return c.x > -20; });
          pipes.forEach(function(p){
            if (!p.passed && p.x + PW < 100){ p.passed = true; score += 1; api.score(score); }
            var inX = 100 + 17 > p.x && 100 - 17 < p.x + PW;
            if (inX && (birdY - 17 < p.gapY - GAP / 2 || birdY + 17 > p.gapY + GAP / 2)) crash();
          });
          coinList.forEach(function(c){
            if (!c.taken && Math.hypot(100 - c.x, birdY - c.y) < 30){
              c.taken = true; score += 5; api.score(score); api.beep(880, 0.12);
              burstAt = { x: c.x, y: c.y };
            }
          });
          if (birdY > 423 || birdY < 0) crash();
        }
        draw();
      });
      draw();
    } },
  { id: 'snake-duo', name: 'Zaighum vs AI: Snake Duo', tag: 'Arcade',
    desc: 'Zaighum steers the teal snake, an AI snake steers itself - first to 8 dots wins.',
    play: function(api){
      var N = 15, cell = 32, TARGET = 8;
      var p = { body: [{ x: 3, y: 7 }, { x: 2, y: 7 }, { x: 1, y: 7 }], dir: { x: 1, y: 0 }, q: [] };
      var ai = { body: [{ x: 11, y: 3 }, { x: 12, y: 3 }, { x: 13, y: 3 }], dir: { x: -1, y: 0 } };
      var food = null, pScore = 0, aiScore = 0, done = false, burstAt = null;
      function freeCell(){
        var c;
        do { c = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
        while (p.body.some(function(s){ return s.x === c.x && s.y === c.y; }) ||
               ai.body.some(function(s){ return s.x === c.x && s.y === c.y; }));
        return c;
      }
      food = freeCell();
      function draw(){
        if (!bgD(api.ctx, 'night')) api.clear();
        if (burstAt){ burstD(api.ctx, burstAt.x, burstAt.y, '#2dd4bf'); burstAt = null; }
        api.ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        for (var i = 1; i < N; i++){
          api.ctx.beginPath(); api.ctx.moveTo(i * cell, 0); api.ctx.lineTo(i * cell, 480); api.ctx.stroke();
          api.ctx.beginPath(); api.ctx.moveTo(0, i * cell); api.ctx.lineTo(480, i * cell); api.ctx.stroke();
        }
        (function(){
          var fx = food.x * cell + 6, fy = food.y * cell + 8;
          api.ctx.fillStyle = '#ffffff'; api.ctx.fillRect(fx, fy, 20, 15);
          api.ctx.strokeStyle = '#b9975b'; api.ctx.lineWidth = 2; api.ctx.strokeRect(fx, fy, 20, 15); api.ctx.lineWidth = 1;
          api.ctx.beginPath(); api.ctx.moveTo(fx, fy); api.ctx.lineTo(fx + 10, fy + 8); api.ctx.lineTo(fx + 20, fy); api.ctx.stroke();
        })();
        p.body.forEach(function(s, idx){
          if (idx === 0){ glowFaceD(api.ctx, s.x * cell + 16, s.y * cell + 16, 14); return; }
          api.ctx.fillStyle = '#0e6b5e';
          api.ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
        });
        ai.body.forEach(function(s, idx){
          api.ctx.fillStyle = idx === 0 ? '#8a6d2f' : '#b9975b';
          api.ctx.fillRect(s.x * cell + 2, s.y * cell + 2, cell - 4, cell - 4);
        });
        api.ctx.fillStyle = 'rgba(255,255,255,0.9)';
        rrD(api.ctx, 8, 8, 120, 30, 8); api.ctx.fill();
        rrD(api.ctx, 352, 8, 120, 30, 8); api.ctx.fill();
        api.text('ZAIGHUM: ' + pScore, 68, 24, 16, '#0e6b5e');
        api.text('AI: ' + aiScore, 412, 24, 16, '#b9975b');
        vigD(api.ctx);
      }
      function aiDir(){
        var head = ai.body[0];
        var dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
        var safe = dirs.filter(function(d){
          if (d.x === -ai.dir.x && d.y === -ai.dir.y) return false;
          var nx = head.x + d.x, ny = head.y + d.y;
          if (nx < 0 || nx >= N || ny < 0 || ny >= N) return false;
          if (ai.body.some(function(s){ return s.x === nx && s.y === ny; })) return false;
          if (p.body.some(function(s){ return s.x === nx && s.y === ny; })) return false;
          return true;
        });
        if (!safe.length) return ai.dir;
        safe.sort(function(a, b){
          var da = Math.abs(head.x + a.x - food.x) + Math.abs(head.y + a.y - food.y);
          var db = Math.abs(head.x + b.x - food.x) + Math.abs(head.y + b.y - food.y);
          return da - db;
        });
        return safe[0];
      }
      function moveOne(sn, isPlayer){
        var head = { x: sn.body[0].x + sn.dir.x, y: sn.body[0].y + sn.dir.y };
        var other = isPlayer ? ai : p;
        var hit = head.x < 0 || head.x >= N || head.y < 0 || head.y >= N ||
          sn.body.some(function(s){ return s.x === head.x && s.y === head.y; }) ||
          other.body.some(function(s){ return s.x === head.x && s.y === head.y; });
        if (hit){
          done = true;
          if (isPlayer) api.over("Zaighum's snake crashed!", 'Zaighum ate ' + pScore + ' dots, the AI ate ' + aiScore + '.');
          else api.over('The AI snake crashed!', 'Zaighum wins! He ate ' + pScore + ' dots.');
          return false;
        }
        sn.body.unshift(head);
        if (head.x === food.x && head.y === food.y){
          if (isPlayer){ pScore++; api.score(pScore * 10); burstAt = { x: head.x * cell + 16, y: head.y * cell + 16 }; } else aiScore++;
          api.beep(isPlayer ? 660 : 440, 0.08);
          food = freeCell();
          if (pScore >= TARGET){ done = true; api.over('Zaighum wins the duo!', 'First to ' + TARGET + ' dots. Zaighum: ' + pScore + ', AI: ' + aiScore + '.'); return false; }
          if (aiScore >= TARGET){ done = true; api.over('AI wins the duo!', 'The AI reached ' + TARGET + ' dots first. Zaighum: ' + pScore + '.'); return false; }
        } else sn.body.pop();
        return true;
      }
      function step(){
        if (done) return;
        if (p.q.length) p.dir = p.q.shift();
        ai.dir = aiDir();
        if (!moveOne(p, true)){ draw(); return; }
        if (!moveOne(ai, false)){ draw(); return; }
        draw();
      }
      function steer(x, y){
        if (done) return;
        var last = p.q.length ? p.q[p.q.length - 1] : p.dir;
        if (last.x === -x && last.y === -y) return;
        if (last.x === x && last.y === y) return;
        if (p.q.length < 2) p.q.push({ x: x, y: y });
      }
      api.key(function(e){
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') steer(0, -1);
        else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') steer(0, 1);
        else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') steer(-1, 0);
        else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') steer(1, 0);
      });
      api.touch(function(dx, dy){
        if (Math.abs(dx) > Math.abs(dy)) steer(dx > 0 ? 1 : -1, 0);
        else steer(0, dy > 0 ? 1 : -1);
      });
      api.interval(step, 140);
      draw();
    } },
  { id: 'runner-night', name: "Zaighum's Night Run", tag: 'Arcade',
    desc: 'Zaighum runs through the dark Karachi night with only a torch - jump the rocks.',
    play: function(api){
      var GROUND = 400;
      var py = GROUND, vy = 0, onGround = true, obs = [];
      var score = 0, speed = 180, done = false, started = false, spawnT = 0, dist = 0;
      function jump(){ if (onGround){ vy = -520; onGround = false; api.beep(500, 0.08); } }
      api.key(function(e){
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w'){
          if (!started) started = true;
          jump();
        }
      });
      api.click(function(){ if (!started) started = true; jump(); });
      function draw(){
        if (!bgD(api.ctx, 'night')) api.clear('#0a141f');
        if (typeof window !== 'undefined' && window.ZV) window.ZV.skyline(api.ctx, 480, GROUND, 17, '#0d1526');
        api.ctx.fillStyle = '#f5f0dc';
        api.ctx.beginPath(); api.ctx.arc(400, 60, 24, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillStyle = '#162638'; api.ctx.fillRect(0, GROUND, 480, 80);
        obs.forEach(function(o){
          api.ctx.fillStyle = '#d64545';
          api.ctx.beginPath();
          api.ctx.moveTo(o.x, GROUND); api.ctx.lineTo(o.x + o.w / 2, GROUND - o.h); api.ctx.lineTo(o.x + o.w, GROUND);
          api.ctx.closePath(); api.ctx.fill();
        });
        glowFaceD(api.ctx, 90, py - 16, 17);
        var g = api.ctx.createRadialGradient(90, py - 16, 40, 90, py - 16, 300);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.8)');
        api.ctx.fillStyle = g; api.ctx.fillRect(0, 0, 480, 480);
        titleD(api.ctx, "ZAIGHUM'S NIGHT RUN", 240, 30, 22, '#2dd4bf');
        api.text("Zaighum: " + score + ' m', 240, 58, 16, '#e8eef4');
        if (!started) api.text('Zaighum, tap or press Space to run and jump!', 240, 200, 20, '#e8eef4');
        vigD(api.ctx);
      }
      api.loop(function(dt){
        if (done) return;
        var s = dt / 1000;
        if (started){
          dist += speed * s; score = Math.floor(dist / 20); api.score(score);
          speed = 180 + score * 2;
          vy += 1400 * s; py += vy * s;
          if (py >= GROUND){ py = GROUND; vy = 0; onGround = true; }
          spawnT += s;
          if (spawnT > 1.4){ spawnT = 0; obs.push({ x: 500, w: 24 + Math.random() * 20, h: 30 + Math.random() * 30 }); }
          obs.forEach(function(o){ o.x -= speed * s; });
          obs = obs.filter(function(o){ return o.x + o.w > -20; });
          for (var i = 0; i < obs.length; i++){
            var o = obs[i];
            if (106 > o.x && 74 < o.x + o.w && py > GROUND - o.h){
              done = true; api.stop();
              api.over('Zaighum tripped in the dark!', 'Zaighum ran ' + score + ' metres through the night.');
              return;
            }
          }
        }
        draw();
      });
      draw();
    } },
  { id: 'penalty-shootout', name: "Zaighum's Penalty Shootout", tag: 'Arcade',
    desc: 'Zaighum takes five penalties against a guessing keeper - score 3 to win the derby.',
    play: function(api){
      var shots = 0, goals = 0, done = false, phase = 'aim', keeper = -1, shot = -1, msg = '';
      var results = [];
      function draw(){
        if (!bgD(api.ctx, 'sunset')) api.clear();
        if (typeof window !== 'undefined' && window.ZV) window.ZV.skyline(api.ctx, 480, 432, 5);
        api.ctx.fillStyle = '#0e6b5e'; api.ctx.fillRect(0, 292, 480, 188);
        titleD(api.ctx, "ZAIGHUM'S PENALTY SHOOTOUT", 240, 36, 20, '#ffb347');
        api.text("Zaighum's goals: " + goals + '    Shots: ' + shots + ' / 5', 240, 66, 17, '#f5f0dc');
        api.ctx.strokeStyle = '#ffffff'; api.ctx.lineWidth = 4;
        api.ctx.strokeRect(90, 110, 300, 180);
        api.ctx.lineWidth = 1;
        api.ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        for (var i = 1; i < 3; i++){
          api.ctx.beginPath(); api.ctx.moveTo(90 + i * 100, 110); api.ctx.lineTo(90 + i * 100, 290); api.ctx.stroke();
          api.ctx.beginPath(); api.ctx.moveTo(90, 110 + i * 60); api.ctx.lineTo(390, 110 + i * 60); api.ctx.stroke();
        }
        var kx = 240, ky = 200;
        if (keeper >= 0){ kx = 140 + (keeper % 3) * 100; ky = 140 + Math.floor(keeper / 3) * 60; }
        api.ctx.fillStyle = '#d64545';
        api.ctx.beginPath(); api.ctx.arc(kx, ky, 22, 0, Math.PI * 2); api.ctx.fill();
        api.ctx.fillRect(kx - 12, ky + 20, 24, 40);
        api.text('M', kx, ky + 40, 16, '#ffffff');
        if (shot >= 0){
          api.ctx.fillStyle = '#0f2236';
          api.ctx.beginPath(); api.ctx.arc(140 + (shot % 3) * 100, 140 + Math.floor(shot / 3) * 60, 10, 0, Math.PI * 2); api.ctx.fill();
        } else {
          api.ctx.fillStyle = '#0f2236';
          api.ctx.beginPath(); api.ctx.arc(240, 380, 14, 0, Math.PI * 2); api.ctx.fill();
        }
        glowFaceD(api.ctx, 90, 402, 18);
        api.text(msg || 'Zaighum, click a spot in the goal to shoot!', 240, 340, 18, msg ? '#2dd4bf' : '#f5f0dc');
        for (var d = 0; d < 5; d++){
          api.ctx.fillStyle = d < results.length ? (results[d] ? '#0e6b5e' : '#d64545') : '#dde3e0';
          api.ctx.beginPath(); api.ctx.arc(200 + d * 20, 420, 7, 0, Math.PI * 2); api.ctx.fill();
        }
        if (phase === 'show' && shot >= 0 && results[results.length - 1]) burstD(api.ctx, 140 + (shot % 3) * 100, 140 + Math.floor(shot / 3) * 60, '#ffb347');
        vigD(api.ctx);
      }
      api.click(function(x, y){
        if (done || phase !== 'aim') return;
        if (x < 90 || x > 390 || y < 110 || y > 290) return;
        var col = Math.floor((x - 90) / 100), row = Math.floor((y - 110) / 60);
        shot = row * 3 + col;
        keeper = Math.random() < 0.45 ? shot : Math.floor(Math.random() * 9);
        phase = 'show';
        shots++;
        if (shot === keeper){
          results.push(false);
          msg = "Saved! The keeper guessed Zaighum's shot.";
          api.beep(200, 0.3, 'sawtooth');
        } else {
          results.push(true);
          goals++; api.score(goals);
          msg = 'GOAL! Karachi roars for Zaighum!';
          api.beep(880, 0.2);
        }
        draw();
        api.timeout(function(){
          if (shots >= 5){
            done = true;
            api.over(goals >= 3 ? 'Zaighum wins the derby!' : 'Derby lost for Zaighum', 'Zaighum scored ' + goals + ' of 5 penalties.');
            return;
          }
          phase = 'aim'; keeper = -1; shot = -1; msg = '';
          draw();
        }, 1400);
      });
      draw();
    } }
);
