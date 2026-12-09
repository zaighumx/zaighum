(function(){
'use strict';
window.ZGAMES = window.ZGAMES || [];
function rnd(n){ return Math.floor(Math.random()*n); }
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t; } return a; }
function circ(ctx,x,y,r,color){ ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
function box(ctx,x,y,w,h,color){ ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
function startOv(api,title,l1,l2){
  var ctx=api.ctx;
  ctx.fillStyle='rgba(8,14,30,0.78)'; ctx.fillRect(0,0,480,480);
  api.text(title,240,140,28,'#ffd682','center');
  if(l1) api.text(l1,240,196,15,'#ffffff','center');
  if(l2) api.text(l2,240,224,15,'#cbd5e1','center');
  api.text('Tap, click or press Space to start',240,300,16,'#ffffff','center');
}
function hud(api,score,extra){
  api.text('Score: '+score,16,24,17,'#ffffff','left');
  if(extra) api.text(extra,464,24,15,'#ffffff','right');
}
function addGame(id,name,desc,fn){ window.ZGAMES.push({id:id,name:name,tag:'Puzzle',desc:desc,play:fn}); }

/* 1. Bazaar Match-3 */
addGame('puz-bazaar-match','Bazaar Match-3','Swap the spices to match three in a row — chain combos for big points.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,timeLeft=45;
  var COLS=['#e74c3c','#f1c40f','#2ecc71','#3498db'];
  var N=6,CELL=62,OX=54,OY=54;
  var grid=[],sel=null;
  function build(){
    grid=[];
    for(var r=0;r<N;r++){ grid.push([]);
      for(var c=0;c<N;c++){ var v;
        do{ v=rnd(4); }while((c>=2&&grid[r][c-1]===v&&grid[r][c-2]===v)||(r>=2&&grid[r-1][c]===v&&grid[r-2][c]===v));
        grid[r].push(v);
      }
    }
  }
  build();
  function findMatches(){
    var m=[],seen={},r,c,i,run;
    function add(r2,c2){ var k=r2+','+c2; if(!seen[k]){ seen[k]=1; m.push([r2,c2]); } }
    for(r=0;r<N;r++){ run=1;
      for(c=1;c<=N;c++){
        if(c<N&&grid[r][c]===grid[r][c-1]) run++;
        else { if(run>=3) for(i=c-run;i<c;i++) add(r,i); run=1; }
      }
    }
    for(c=0;c<N;c++){ run=1;
      for(r=1;r<=N;r++){
        if(r<N&&grid[r][c]===grid[r-1][c]) run++;
        else { if(run>=3) for(i=r-run;i<r;i++) add(i,c); run=1; }
      }
    }
    return m;
  }
  function collapse(){
    for(var c=0;c<N;c++){
      var stack=[];
      for(var r=N-1;r>=0;r--) if(grid[r][c]>=0) stack.push(grid[r][c]);
      for(r=N-1;r>=0;r--) grid[r][c]=stack.length?stack.shift():rnd(4);
    }
  }
  function resolve(){
    var chain=0,gained=0,m=findMatches();
    while(m.length){
      chain++; gained+=m.length*10*chain;
      for(var i=0;i<m.length;i++) grid[m[i][0]][m[i][1]]=-1;
      collapse(); m=findMatches();
    }
    if(gained>0){ score+=gained; api.score(score); api.beep(660,0.08); }
    return gained;
  }
  function cellAt(x,y){
    if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return null;
    var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
    if(r<0||r>=N||c<0||c>=N) return null;
    return {r:r,c:c};
  }
  function end(){ if(ended) return; ended=true; state='over'; api.over('Time up at the bazaar!','You scored '+score+' points matching spices.'); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function draw(){
    api.clear('#241a12');
    hud(api,score,'Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+2,y+2,CELL-4,CELL-4,'#3d2c1e');
      circ(ctx,x+CELL/2,y+CELL/2,20,COLS[grid[r][c]]);
      ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x+CELL/2-6,y+CELL/2-7,6,0,Math.PI*2); ctx.fill();
      if(sel&&sel.r===r&&sel.c===c){ ctx.strokeStyle='#ffd682'; ctx.lineWidth=3; ctx.strokeRect(x+3,y+3,CELL-6,CELL-6); }
    }
    if(state==='start') startOv(api,'BAZAAR MATCH-3','Swap two next-door spices to line up three in a row.','Chains multiply your points — 45 seconds on the clock.');
    if(state==='over') api.text('TIME UP',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      var cell=cellAt(x,y); if(!cell) return;
      if(!sel){ sel=cell; draw(); return; }
      if(sel.r===cell.r&&sel.c===cell.c){ sel=null; draw(); return; }
      if(Math.abs(sel.r-cell.r)+Math.abs(sel.c-cell.c)===1){
        var t=grid[sel.r][sel.c]; grid[sel.r][sel.c]=grid[cell.r][cell.c]; grid[cell.r][cell.c]=t;
        if(!resolve()){ t=grid[sel.r][sel.c]; grid[sel.r][sel.c]=grid[cell.r][cell.c]; grid[cell.r][cell.c]=t; }
      }
      sel=null; draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(); } }
    draw();
  });
});

/* 2. Sliding Tiles */
addGame('puz-sliding-tiles','Sliding Tiles','Slide the tiles into order before your moves run out.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,moves=40;
  var N=3,CELL=110,OX=75,OY=70;
  var tiles=[1,2,3,4,5,6,7,8,0];
  function blankIdx(){ return tiles.indexOf(0); }
  function shuffleTiles(){
    tiles=[1,2,3,4,5,6,7,8,0];
    for(var i=0;i<40;i++){
      var b=blankIdx(),br=Math.floor(b/3),bc=b%3,opts=[];
      if(br>0) opts.push(b-3); if(br<2) opts.push(b+3);
      if(bc>0) opts.push(b-1); if(bc<2) opts.push(b+1);
      var t=opts[rnd(opts.length)];
      tiles[b]=tiles[t]; tiles[t]=0;
    }
  }
  shuffleTiles();
  function solved(){ for(var i=0;i<8;i++) if(tiles[i]!==i+1) return false; return tiles[8]===0; }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Tiles in perfect order!','Solved with '+moves+' moves to spare — score '+score+'.');
    else api.over('Out of moves!','The tiles are still jumbled — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function slideIdx(idx){
    if(state!=='play'||ended) return;
    var b=blankIdx(),br=Math.floor(b/3),bc=b%3,r=Math.floor(idx/3),c=idx%3;
    if(Math.abs(br-r)+Math.abs(bc-c)!==1) return;
    tiles[b]=tiles[idx]; tiles[idx]=0;
    moves--; score+=5; api.score(score); api.beep(600,0.05);
    if(solved()){ score+=moves*5; api.score(score); end(true); }
    else if(moves<=0) end(false);
  }
  function draw(){
    api.clear('#16233d');
    hud(api,score,'Moves left: '+moves);
    for(var i=0;i<9;i++){
      var r=Math.floor(i/3),c=i%3,x=OX+c*CELL,y=OY+r*CELL;
      if(tiles[i]===0){ box(ctx,x+3,y+3,CELL-6,CELL-6,'#0c1424'); continue; }
      box(ctx,x+3,y+3,CELL-6,CELL-6,'#f1c40f');
      box(ctx,x+3,y+3,CELL-6,10,'#f7dc6f');
      api.text(String(tiles[i]),x+CELL/2,y+CELL/2+14,44,'#16233d','center');
    }
    api.text('Put 1-8 in order, blank bottom-right.',240,452,14,'#cbd5e1','center');
    if(state==='start') startOv(api,'SLIDING TILES','Tap a tile next to the empty space to slide it in.','40 moves — every slide is 5 points.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=3||c<0||c>=3) return;
      slideIdx(r*3+c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      var b=blankIdx(),br=Math.floor(b/3),bc=b%3;
      if(k==='ArrowUp'&&br<2) slideIdx(b+3);
      else if(k==='ArrowDown'&&br>0) slideIdx(b-3);
      else if(k==='ArrowLeft'&&bc<2) slideIdx(b+1);
      else if(k==='ArrowRight'&&bc>0) slideIdx(b-1);
      draw();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 3. Warehouse Wali (Sokoban) */
addGame('puz-sokoban','Warehouse Wali','Push every crate onto its marked spot — plan before you push.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,movesLeft=30;
  var LVL=['#######','#.....#','#.@$.*#','#.....#','#.....#','#.....#','#######'];
  var N=7,CELL=56,OX=44,OY=60;
  var walls=[],targets=[],crates=[],player={r:2,c:2};
  (function parse(){
    for(var r=0;r<7;r++) for(var c=0;c<7;c++){
      var ch=LVL[r].charAt(c);
      if(ch==='#') walls.push(r+','+c);
      else if(ch==='*') targets.push({r:r,c:c});
      else if(ch==='$') crates.push({r:r,c:c});
      else if(ch==='@') player={r:r,c:c};
    }
  })();
  function isWall(r,c){ return walls.indexOf(r+','+c)>=0; }
  function crateAt(r,c){ for(var i=0;i<crates.length;i++) if(crates[i].r===r&&crates[i].c===c) return i; return -1; }
  function onTarget(cr){ for(var i=0;i<targets.length;i++) if(targets[i].r===cr.r&&targets[i].c===cr.c) return true; return false; }
  function recount(){
    var n=0; for(var i=0;i<crates.length;i++) if(onTarget(crates[i])) n++;
    score=n*10; api.score(score); return n;
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Warehouse sorted!','Every crate is on its spot — score '+score+'.');
    else api.over('Out of moves!','The crates are still out of place — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function tryMove(dr,dc){
    if(state!=='play'||ended) return;
    var nr=player.r+dr,nc=player.c+dc;
    if(nr<0||nr>=7||nc<0||nc>=7||isWall(nr,nc)) return;
    var ci=crateAt(nr,nc);
    if(ci>=0){
      var br=nr+dr,bc=nc+dc;
      if(br<0||br>=7||bc<0||bc>=7||isWall(br,bc)||crateAt(br,bc)>=0) return;
      crates[ci]={r:br,c:bc};
    }
    player={r:nr,c:nc};
    movesLeft--; api.beep(440,0.05);
    if(recount()===targets.length){ end(true); return; }
    if(movesLeft<=0) end(false);
  }
  function draw(){
    api.clear('#1d2b1f');
    hud(api,score,'Moves left: '+movesLeft);
    for(var r=0;r<7;r++) for(var c=0;c<7;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      if(isWall(r,c)){ box(ctx,x+1,y+1,CELL-2,CELL-2,'#4a3b28'); box(ctx,x+6,y+6,CELL-12,8,'#6b543a'); }
      else box(ctx,x+1,y+1,CELL-2,CELL-2,'#2c3e2f');
    }
    for(var i=0;i<targets.length;i++){
      var t=targets[i];
      circ(ctx,OX+t.c*CELL+CELL/2,OY+t.r*CELL+CELL/2,16,'#f1c40f');
      circ(ctx,OX+t.c*CELL+CELL/2,OY+t.r*CELL+CELL/2,8,'#1d2b1f');
    }
    for(i=0;i<crates.length;i++){
      var cr=crates[i],cx=OX+cr.c*CELL,cy=OY+cr.r*CELL;
      box(ctx,cx+6,cy+6,CELL-12,CELL-12,onTarget(cr)?'#2ecc71':'#b5651d');
      ctx.strokeStyle='#5e3a0e'; ctx.lineWidth=2; ctx.strokeRect(cx+6,cy+6,CELL-12,CELL-12);
      ctx.beginPath(); ctx.moveTo(cx+6,cy+6); ctx.lineTo(cx+CELL-6,cy+CELL-6); ctx.moveTo(cx+CELL-6,cy+6); ctx.lineTo(cx+6,cy+CELL-6); ctx.stroke();
    }
    circ(ctx,OX+player.c*CELL+CELL/2,OY+player.r*CELL+CELL/2,18,'#3498db');
    circ(ctx,OX+player.c*CELL+CELL/2-6,OY+player.r*CELL+CELL/2-4,3,'#ffffff');
    circ(ctx,OX+player.c*CELL+CELL/2+6,OY+player.r*CELL+CELL/2-4,3,'#ffffff');
    api.text('Push the crate right, onto the gold ring. Crates cannot be pulled!',240,468,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'WAREHOUSE WALI','Arrows or swipe to walk. Walk into a crate to push it.','Get the crate onto the gold ring — 30 moves.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=7||c<0||c>=7) return;
      var dr=r-player.r,dc=c-player.c;
      if(Math.abs(dr)+Math.abs(dc)===1) tryMove(dr,dc);
      draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k==='ArrowUp'||k==='w'||k==='W') tryMove(-1,0);
      else if(k==='ArrowDown'||k==='s'||k==='S') tryMove(1,0);
      else if(k==='ArrowLeft'||k==='a'||k==='A') tryMove(0,-1);
      else if(k==='ArrowRight'||k==='d'||k==='D') tryMove(0,1);
      draw();
    }catch(e2){}
  });
  api.touch(function(dx,dy){
    try{
      if(ended||state!=='play') return;
      if(Math.abs(dx)>Math.abs(dy)) tryMove(0,dx>0?1:-1); else tryMove(dy>0?1:-1,0);
      draw();
    }catch(e){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 4. Water Lines (Pipes) */
addGame('puz-pipes','Water Lines','Rotate the pipes to connect the water supply to the house.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,rots=60,timeLeft=90;
  var N=5,CELL=64,OX=80,OY=80;
  var DIRS=[{dr:-1,dc:0,bit:1,opp:4},{dr:0,dc:1,bit:2,opp:8},{dr:1,dc:0,bit:4,opp:1},{dr:0,dc:-1,bit:8,opp:2}];
  function rotMask(m,k){ var out=m; for(var i=0;i<k;i++){ var n=0; if(out&1)n|=2; if(out&2)n|=4; if(out&4)n|=8; if(out&8)n|=1; out=n; } return out; }
  var grid=[];
  (function build(){
    var r,c;
    for(r=0;r<N;r++){ grid.push([]); for(c=0;c<N;c++){ var bases=[10,6,14]; grid[r].push({type:'pipe',base:bases[rnd(3)],rot:rnd(4)}); } }
    grid[0][0]={type:'src',base:0,rot:0};
    grid[4][4]={type:'house',base:0,rot:0};
    grid[0][1]={type:'pipe',base:10,rot:1+rnd(2)*2}; // 1 or 3 (vertical, wrong)
    grid[0][2]={type:'pipe',base:10,rot:1+rnd(2)*2};
    grid[0][3]={type:'pipe',base:10,rot:1+rnd(2)*2};
    grid[0][4]={type:'pipe',base:6,rot:[0,2,3][rnd(3)]}; // not 1
    grid[1][4]={type:'pipe',base:10,rot:rnd(2)*2}; // 0 or 2 (horizontal, wrong)
    grid[2][4]={type:'pipe',base:10,rot:rnd(2)*2};
    grid[3][4]={type:'pipe',base:10,rot:rnd(2)*2};
  })();
  function openings(cell){
    if(cell.type==='src') return 2;
    if(cell.type==='house') return 1;
    return rotMask(cell.base,cell.rot);
  }
  function connected(){
    var seen={},q=[[0,0]],con={},won=false;
    seen['0,0']=1;
    while(q.length){
      var cur=q.shift(),r=cur[0],c=cur[1],op=openings(grid[r][c]);
      if(grid[r][c].type==='house') won=true;
      for(var i=0;i<4;i++){
        if(!(op&DIRS[i].bit)) continue;
        var nr=r+DIRS[i].dr,nc=c+DIRS[i].dc;
        if(nr<0||nr>=N||nc<0||nc>=N) continue;
        if(!(openings(grid[nr][nc])&DIRS[i].opp)) continue;
        var k=nr+','+nc;
        if(!seen[k]){ seen[k]=1; con[k]=1; q.push([nr,nc]); }
      }
    }
    return {count:Object.keys(con).length,house:won,set:con};
  }
  function refresh(){
    var res=connected();
    var s=res.count*5;
    if(s!==score){ score=s; api.score(score); }
    if(res.house){ score+=50; api.score(score); end(true); }
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Water flowing!','The house has water — score '+score+'.');
    else api.over('The water never arrived.','The house stayed dry — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function rotateAt(r,c){
    if(state!=='play'||ended) return;
    var cell=grid[r][c];
    if(cell.type!=='pipe') return;
    cell.rot=(cell.rot+1)%4; rots--; api.beep(500,0.04);
    refresh();
    if(!ended&&rots<=0) end(false);
  }
  function draw(){
    api.clear('#0f2a3d');
    hud(api,score,'Turns: '+rots+'  Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    var res=connected();
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL,cell=grid[r][c];
      box(ctx,x+2,y+2,CELL-4,CELL-4,'#16405c');
      var cx=x+CELL/2,cy=y+CELL/2;
      if(cell.type==='src'){ circ(ctx,cx,cy,20,'#38bdf8'); api.text('TAP',cx,cy+5,12,'#0f2a3d','center'); continue; }
      if(cell.type==='house'){ box(ctx,cx-20,cy-16,40,32,'#f59e0b'); api.text('HOME',cx,cy+5,10,'#0f2a3d','center'); continue; }
      var op=openings(cell),on=!!res.set[r+','+c];
      ctx.strokeStyle=on?'#38bdf8':'#7d8ea3'; ctx.lineWidth=9; ctx.lineCap='round';
      ctx.beginPath();
      for(var i=0;i<4;i++) if(op&DIRS[i].bit){ ctx.moveTo(cx,cy); ctx.lineTo(cx+DIRS[i].dc*(CELL/2-2),cy+DIRS[i].dr*(CELL/2-2)); }
      ctx.stroke();
      circ(ctx,cx,cy,7,on?'#38bdf8':'#7d8ea3');
    }
    api.text('Tap a pipe to rotate it. Blue pipes carry water.',240,452,14,'#cbd5e1','center');
    if(state==='start') startOv(api,'WATER LINES','Rotate the pipes so water flows from the tap to the house.','Each connected pipe is 5 points — 60 turns, 90 seconds.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      rotateAt(r,c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 5. Karachi Minesweeper */
addGame('puz-minesweeper','Karachi Minesweeper','Clear the grid without hitting a mine — flags help you keep track.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,timeLeft=90;
  var N=8,CELL=50,OX=40,OY=40,MINES=10;
  var mines=[],rev=[],flg=[],placed=false,flagMode=false,showAll=false;
  (function init(){ for(var r=0;r<N;r++){ mines.push([]); rev.push([]); flg.push([]); for(var c=0;c<N;c++){ mines[r].push(false); rev[r].push(false); flg[r].push(false); } } })();
  function neighbours(r,c){
    var out=[];
    for(var dr=-1;dr<=1;dr++) for(var dc=-1;dc<=1;dc++){
      if(!dr&&!dc) continue;
      var nr=r+dr,nc=c+dc;
      if(nr>=0&&nr<N&&nc>=0&&nc<N) out.push([nr,nc]);
    }
    return out;
  }
  function placeMines(sr,sc){
    var safe={}; safe[sr+','+sc]=1;
    var nb=neighbours(sr,sc); for(var i=0;i<nb.length;i++) safe[nb[i][0]+','+nb[i][1]]=1;
    var n=0,guard=0;
    while(n<MINES&&guard++<500){
      var r=rnd(N),c=rnd(N);
      if(safe[r+','+c]||mines[r][c]) continue;
      mines[r][c]=true; n++;
    }
    placed=true;
  }
  function adjMines(r,c){ var n=0,nb=neighbours(r,c); for(var i=0;i<nb.length;i++) if(mines[nb[i][0]][nb[i][1]]) n++; return n; }
  function revealedCount(){ var n=0; for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(rev[r][c]) n++; return n; }
  function end(win){
    if(ended) return; ended=true; state='over'; showAll=true;
    if(win) api.over('Streets cleared!','All safe squares cleared — score '+score+'.');
    else api.over('Boom! You hit a mine.','You cleared '+revealedCount()+' safe squares — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function reveal(r,c){
    if(rev[r][c]||flg[r][c]) return;
    if(!placed) placeMines(r,c);
    if(mines[r][c]){ rev[r][c]=true; end(false); return; }
    var stack=[[r,c]];
    while(stack.length){
      var cur=stack.pop(),cr=cur[0],cc=cur[1];
      if(rev[cr][cc]||flg[cr][cc]) continue;
      rev[cr][cc]=true; score+=5; api.score(score);
      if(adjMines(cr,cc)===0){
        var nb=neighbours(cr,cc);
        for(var i=0;i<nb.length;i++) if(!rev[nb[i][0]][nb[i][1]]&&!mines[nb[i][0]][nb[i][1]]) stack.push(nb[i]);
      }
    }
    api.beep(600,0.05);
    if(revealedCount()===N*N-MINES) end(true);
  }
  var NUMCOL=['#2563eb','#16a34a','#dc2626','#7c3aed','#b45309','#0891b2','#db2777','#111827'];
  function draw(){
    api.clear('#1c2733');
    hud(api,score,'Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    box(ctx,352,4,116,28,flagMode?'#dc2626':'#334155');
    api.text('FLAG: '+(flagMode?'ON':'OFF'),410,24,13,'#ffffff','center');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      if(rev[r][c]){
        box(ctx,x+1,y+1,CELL-2,CELL-2,'#dbe4ee');
        if(mines[r][c]&&showAll){ circ(ctx,x+CELL/2,y+CELL/2,12,'#111827'); circ(ctx,x+CELL/2,y+CELL/2,5,'#dc2626'); }
        else if(!mines[r][c]){
          var n=adjMines(r,c);
          if(n>0) api.text(String(n),x+CELL/2,y+CELL/2+8,22,NUMCOL[n-1],'center');
        }
      } else {
        box(ctx,x+1,y+1,CELL-2,CELL-2,'#5b7a99');
        box(ctx,x+1,y+1,CELL-2,6,'#7fa3c4');
        if(flg[r][c]){
          ctx.fillStyle='#dc2626'; ctx.beginPath();
          ctx.moveTo(x+25,y+10); ctx.lineTo(x+25,y+40); ctx.lineTo(x+38,y+16); ctx.closePath(); ctx.fill();
          ctx.fillStyle='#111827'; ctx.fillRect(x+23,y+40,4,4);
        }
      }
    }
    api.text('Tap to clear a square. F toggles flag mode.',240,468,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'KARACHI MINESWEEPER','Clear every safe square without touching a mine.','Numbers count the mines next door — 10 mines, 90 seconds.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      if(x>=352&&x<=468&&y>=4&&y<=32){ flagMode=!flagMode; draw(); return; }
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      if(flagMode){ if(!rev[r][c]) flg[r][c]=!flg[r][c]; }
      else reveal(r,c);
      draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(k==='f'||k==='F'){ flagMode=!flagMode; draw(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 6. Pixel Karachi (Nonogram) */
addGame('puz-nonogram','Pixel Karachi','Fill the grid from the number clues to reveal the hidden picture.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,errors=0,timeLeft=90;
  var SOL=[[0,1,1,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]];
  var N=5,CELL=56,OX=130,OY=110;
  var grid=[];
  (function init(){ for(var r=0;r<N;r++){ grid.push([]); for(var c=0;c<N;c++) grid[r].push(0); } })();
  function runs(line){
    var out=[],n=0;
    for(var i=0;i<line.length;i++){ if(line[i]) n++; else if(n){ out.push(n); n=0; } }
    if(n) out.push(n);
    return out.length?out:[0];
  }
  function rowClue(r){ var line=[]; for(var c=0;c<N;c++) line.push(SOL[r][c]); return runs(line).join(' '); }
  function colClue(c){ var line=[]; for(var r=0;r<N;r++) line.push(SOL[r][c]); return runs(line).join(' '); }
  function recount(){
    var good=0,bad=0;
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      if(grid[r][c]===1&&SOL[r][c]===1) good++;
      if(grid[r][c]===1&&SOL[r][c]===0) bad++;
    }
    score=good*10; api.score(score); errors=bad;
    return {good:good,bad:bad};
  }
  function checkEnd(){
    var res=recount();
    if(res.bad>=5){ end(false); return; }
    var total=0; for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(SOL[r][c]===1) total++;
    if(res.good===total&&res.bad===0){ score+=50; api.score(score); end(true); }
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Picture revealed — a heart!','You filled every pixel — score '+score+'.');
    else api.over('Too many wrong pixels.','Five wrong fills — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function cycle(r,c){
    if(state!=='play'||ended) return;
    grid[r][c]=(grid[r][c]+1)%3; api.beep(500,0.04);
    checkEnd();
  }
  function draw(){
    api.clear('#20242e');
    hud(api,score,'Wrong: '+errors+'/5  Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    for(var r=0;r<N;r++) api.text(rowClue(r),OX-10,OY+r*CELL+CELL/2+6,15,'#ffd682','right');
    for(var c=0;c<N;c++) api.text(colClue(c),OX+c*CELL+CELL/2,OY-12,15,'#ffd682','center');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+1,y+1,CELL-2,CELL-2,'#f4f1ea');
      if(grid[r][c]===1) box(ctx,x+4,y+4,CELL-8,CELL-8,'#111827');
      else if(grid[r][c]===2){
        ctx.strokeStyle='#94a3b8'; ctx.lineWidth=3;
        ctx.beginPath(); ctx.moveTo(x+12,y+12); ctx.lineTo(x+CELL-12,y+CELL-12);
        ctx.moveTo(x+CELL-12,y+12); ctx.lineTo(x+12,y+CELL-12); ctx.stroke();
      }
    }
    api.text('Tap a square: fill, then X, then empty. Clues count filled runs.',240,452,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'PIXEL KARACHI','Fill squares from the number clues to reveal the picture.','Each correct pixel is 10 points — 5 wrong fills end it.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      cycle(r,c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 7. Sudoku Lite */
addGame('puz-sudoku','Sudoku Lite','Fill the 4x4 grid so every row, column and box is complete.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,errors=0,timeLeft=90;
  var SOL=[[1,2,3,4],[3,4,1,2],[2,1,4,3],[4,3,2,1]];
  var GIV=[[1,0,3,0],[0,4,0,2],[2,0,4,0],[0,3,0,1]];
  var N=4,CELL=84,OX=72,OY=64;
  var grid=[],sel=null;
  (function init(){ for(var r=0;r<N;r++){ grid.push([]); for(var c=0;c<N;c++) grid[r].push(GIV[r][c]); } })();
  function filledCount(){ var n=0; for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(grid[r][c]) n++; return n; }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Sudoku complete!','Every row, column and box is perfect — score '+score+'.');
    else api.over('Too many mistakes.','Five wrong numbers — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function place(v){
    if(state!=='play'||ended||!sel) return;
    var r=sel.r,c=sel.c;
    if(GIV[r][c]) return;
    if(v===0){ grid[r][c]=0; return; }
    if(v===SOL[r][c]){
      grid[r][c]=v; score+=10; api.score(score); api.beep(660,0.06);
      if(filledCount()===16){ score+=20; api.score(score); end(true); }
    } else {
      errors++; api.beep(180,0.15);
      if(errors>=5) end(false);
    }
  }
  function draw(){
    api.clear('#1e2a4a');
    hud(api,score,'Mistakes: '+errors+'/5  Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+2,y+2,CELL-4,CELL-4,(r<2)!==(c<2)?'#2c3f6e':'#24345c');
      if(sel&&sel.r===r&&sel.c===c){ ctx.strokeStyle='#ffd682'; ctx.lineWidth=3; ctx.strokeRect(x+4,y+4,CELL-8,CELL-8); }
      if(grid[r][c]) api.text(String(grid[r][c]),x+CELL/2,y+CELL/2+14,36,GIV[r][c]?'#ffffff':'#7dd3fc','center');
    }
    ctx.strokeStyle='#ffd682'; ctx.lineWidth=3;
    ctx.strokeRect(OX, OY, CELL*2, CELL*2); ctx.strokeRect(OX+CELL*2, OY, CELL*2, CELL*2);
    ctx.strokeRect(OX, OY+CELL*2, CELL*2, CELL*2); ctx.strokeRect(OX+CELL*2, OY+CELL*2, CELL*2, CELL*2);
    for(var d=1;d<=4;d++){
      var bx=108+(d-1)*68;
      box(ctx,bx,424,60,40,sel?'#f1c40f':'#334155');
      api.text(String(d),bx+30,453,22,'#1e2a4a','center');
    }
    api.text('Tap a square, then a number below or keys 1-4.',240,474,12,'#cbd5e1','center');
    if(state==='start') startOv(api,'SUDOKU LITE','Use 1-4 once in every row, column and 2x2 box.','Each correct number is 10 points — 5 mistakes end it.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      if(y>=424&&y<=464){
        var d=Math.floor((x-108)/68)+1;
        if(d>=1&&d<=4) place(d);
        draw(); return;
      }
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      sel={r:r,c:c}; draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k>='1'&&k<='4') place(parseInt(k,10));
      else if(k==='Backspace'||k==='0') place(0);
      else if(k==='ArrowUp'&&sel) sel={r:Math.max(0,sel.r-1),c:sel.c};
      else if(k==='ArrowDown'&&sel) sel={r:Math.min(3,sel.r+1),c:sel.c};
      else if(k==='ArrowLeft'&&sel) sel={r:sel.r,c:Math.max(0,sel.c-1)};
      else if(k==='ArrowRight'&&sel) sel={r:sel.r,c:Math.min(3,sel.c+1)};
      draw();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 8. Tower of Hanoi */
addGame('puz-hanoi','Tower of Hanoi','Move the tower to the far peg in as few moves as you can.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,moves=0;
  var PEGX=[120,240,360],BASEY=400;
  var pegs=[[4,3,2,1],[],[]],selPeg=-1;
  var DCOL=['#e74c3c','#f39c12','#2ecc71','#3498db'];
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Tower moved!','Done in '+moves+' moves (best is 15) — score '+score+'.');
    else api.over('Out of moves!','The tower is still standing on the wrong peg — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function pegFromX(x){
    var best=-1,bd=1e9;
    for(var i=0;i<3;i++){ var d=Math.abs(x-PEGX[i]); if(d<bd){ bd=d; best=i; } }
    return bd<=70?best:-1;
  }
  function tapPeg(p){
    if(state!=='play'||ended||p<0) return;
    if(selPeg<0){
      if(pegs[p].length) { selPeg=p; api.beep(500,0.04); }
      return;
    }
    if(p===selPeg){ selPeg=-1; return; }
    var disc=pegs[selPeg][pegs[selPeg].length-1];
    var dest=pegs[p];
    if(!dest.length||dest[dest.length-1]>disc){
      pegs[selPeg].pop(); dest.push(disc);
      moves++; score+=5; api.score(score); api.beep(620,0.05);
      selPeg=-1;
      if(pegs[2].length===4){ score+=50; api.score(score); end(true); }
      else if(moves>=40) end(false);
    } else { selPeg=-1; api.beep(180,0.1); }
  }
  function draw(){
    api.clear('#241f3a');
    hud(api,score,'Moves: '+moves+'/40');
    box(ctx,60,BASEY,360,14,'#6b543a');
    for(var p=0;p<3;p++){
      box(ctx,PEGX[p]-6,150,12,BASEY-150,'#8d6e3f');
      api.text('PEG '+(p+1),PEGX[p],440,14,'#cbd5e1','center');
      if(selPeg===p){ ctx.strokeStyle='#ffd682'; ctx.lineWidth=3; ctx.strokeRect(PEGX[p]-70,140,140,270); }
      for(var i=0;i<pegs[p].length;i++){
        var d=pegs[p][i],w=d*28;
        box(ctx,PEGX[p]-w/2,BASEY-(i+1)*28,w,24,DCOL[d-1]);
        api.text(String(d),PEGX[p],BASEY-(i+1)*28+19,15,'#ffffff','center');
      }
    }
    api.text('Tap a peg to lift its top disc, then tap where it goes.',240,468,13,'#cbd5e1','center');
    api.text('A bigger disc can never sit on a smaller one.',240,140,14,'#ffd682','center');
    if(state==='start') startOv(api,'TOWER OF HANOI','Move all 4 discs to the far-right peg.','5 points a move, 40-move limit — the perfect run is 15.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||isNaN(x)) return;
      tapPeg(pegFromX(x)); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k==='1') tapPeg(0); else if(k==='2') tapPeg(1); else if(k==='3') tapPeg(2);
      draw();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 9. Lights Out */
addGame('puz-lights-out','Lights Out','Turn every light off — each tap flips its neighbours too.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,movesLeft=30;
  var N=5,CELL=70,OX=65,OY=65;
  var grid=[];
  (function init(){
    for(var r=0;r<N;r++){ grid.push([]); for(var c=0;c<N;c++) grid[r].push(false); }
    for(var i=0;i<8;i++) toggleAt(rnd(N),rnd(N));
  })();
  function toggleAt(r,c){
    var cells=[[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]];
    for(var i=0;i<cells.length;i++){
      var rr=cells[i][0],cc=cells[i][1];
      if(rr>=0&&rr<N&&cc>=0&&cc<N) grid[rr][cc]=!grid[rr][cc];
    }
  }
  function offCount(){ var n=0; for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(!grid[r][c]) n++; return n; }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('All lights out!','Darkness wins — score '+score+'.');
    else api.over('Out of taps!','Some lights are still on — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function tap(r,c){
    if(state!=='play'||ended) return;
    toggleAt(r,c); movesLeft--;
    score=offCount()*2; api.score(score); api.beep(560,0.05);
    if(offCount()===25){ score+=30; api.score(score); end(true); }
    else if(movesLeft<=0) end(false);
  }
  function draw(){
    api.clear('#101826');
    hud(api,score,'Taps left: '+movesLeft);
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+3,y+3,CELL-6,CELL-6,'#1f2937');
      if(grid[r][c]){
        circ(ctx,x+CELL/2,y+CELL/2,24,'#facc15');
        circ(ctx,x+CELL/2,y+CELL/2,12,'#fef08a');
      } else {
        circ(ctx,x+CELL/2,y+CELL/2,10,'#374151');
      }
    }
    api.text('Tap a light — it and its neighbours flip.',240,452,14,'#cbd5e1','center');
    if(state==='start') startOv(api,'LIGHTS OUT','Turn every light off. Each tap flips its neighbours too.','30 taps — every dark light is 2 points.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      tap(r,c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 10. 2048 Lite */
addGame('puz-2048','2048 Lite','Slide and merge the tiles to reach 2048 before the board fills.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0;
  var N=4,CELL=96,OX=48,OY=64;
  var grid=[];
  var TCOL={2:'#eee4da',4:'#ede0c8',8:'#f2b179',16:'#f59563',32:'#f67c5f',64:'#f65e3b',128:'#edcf72',256:'#edcc61',512:'#edc850',1024:'#edc53f',2048:'#edc22e'};
  (function init(){ for(var r=0;r<N;r++){ grid.push([]); for(var c=0;c<N;c++) grid[r].push(0); } })();
  function spawn(){
    var empt=[];
    for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(!grid[r][c]) empt.push([r,c]);
    if(!empt.length) return;
    var cell=empt[rnd(empt.length)];
    grid[cell[0]][cell[1]]=Math.random()<0.9?2:4;
  }
  spawn(); spawn();
  function mergeLine(vals){
    var out=[],gained=0,i=0;
    while(i<vals.length){
      if(i+1<vals.length&&vals[i]===vals[i+1]){ out.push(vals[i]*2); gained+=vals[i]*2; i+=2; }
      else { out.push(vals[i]); i++; }
    }
    while(out.length<N) out.push(0);
    return {line:out,gained:gained};
  }
  function canMove(){
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      if(!grid[r][c]) return true;
      if(c<3&&grid[r][c]===grid[r][c+1]) return true;
      if(r<3&&grid[r][c]===grid[r+1][c]) return true;
    }
    return false;
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('128 reached!','You made the big tile — score '+score+'.');
    else api.over('Board full!','No moves left — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function slide(dir){
    if(state!=='play'||ended) return;
    var before=JSON.stringify(grid),gained=0;
    for(var i=0;i<N;i++){
      var vals=[],res;
      if(dir===0){ for(var c=0;c<N;c++) if(grid[i][c]) vals.push(grid[i][c]); res=mergeLine(vals); for(c=0;c<N;c++) grid[i][c]=res.line[c]; gained+=res.gained; }
      else if(dir===1){ for(c=N-1;c>=0;c--) if(grid[i][c]) vals.push(grid[i][c]); res=mergeLine(vals); for(c=0;c<N;c++) grid[i][N-1-c]=res.line[c]; gained+=res.gained; }
      else if(dir===2){ for(var r=0;r<N;r++) if(grid[r][i]) vals.push(grid[r][i]); res=mergeLine(vals); for(r=0;r<N;r++) grid[r][i]=res.line[r]; gained+=res.gained; }
      else { for(r=N-1;r>=0;r--) if(grid[r][i]) vals.push(grid[r][i]); res=mergeLine(vals); for(r=0;r<N;r++) grid[N-1-r][i]=res.line[r]; gained+=res.gained; }
    }
    if(JSON.stringify(grid)===before) return;
    if(gained>0){ score+=gained; api.score(score); api.beep(660,0.06); }
    spawn();
    var max=0;
    for(var r2=0;r2<N;r2++) for(var c2=0;c2<N;c2++) max=Math.max(max,grid[r2][c2]);
    if(max>=128){ end(true); return; }
    if(!canMove()) end(false);
  }
  function draw(){
    api.clear('#2b2118');
    hud(api,score,'Goal: 128');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL,v=grid[r][c];
      box(ctx,x+3,y+3,CELL-6,CELL-6,v?TCOL[v]||'#3c9678':'#4a3b2c');
      if(v) api.text(String(v),x+CELL/2,y+CELL/2+12,v>=128?30:34,v>=8?'#ffffff':'#776e65','center');
    }
    api.text('Arrows or swipe to slide. Equal tiles merge.',240,468,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'2048 LITE','Slide the tiles — equal numbers merge into one.','Reach 128 to win. Merged value is your score.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  function dirFromKey(k){
    if(k==='ArrowLeft'||k==='a'||k==='A') return 0;
    if(k==='ArrowRight'||k==='d'||k==='D') return 1;
    if(k==='ArrowUp'||k==='w'||k==='W') return 2;
    if(k==='ArrowDown'||k==='s'||k==='S') return 3;
    return -1;
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play') return;
      var d=dirFromKey(k);
      if(d>=0){ slide(d); draw(); }
    }catch(e2){}
  });
  api.touch(function(dx,dy){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      var d=-1;
      if(Math.abs(dx)>Math.abs(dy)) d=dx>0?1:0; else d=dy>0?3:2;
      slide(d); draw();
    }catch(e){}
  });
  api.click(function(){
    try{ if(ended) return; if(state==='start') start(); }catch(e){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 11. Rickshaw Parking (Unblock) */
addGame('puz-unblock','Rickshaw Parking','Slide the parked cars out of the way to free the rickshaw.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,movesLeft=50;
  var N=6,CELL=62,OX=54,OY=54;
  var cars=[
    {id:'R',h:true,r:2,c:0,len:2,col:'#e67e22',label:'R'},
    {id:'A',h:false,r:0,c:3,len:2,col:'#3498db',label:'A'},
    {id:'B',h:false,r:2,c:3,len:2,col:'#9b59b6',label:'B'},
    {id:'C',h:true,r:4,c:1,len:2,col:'#2ecc71',label:'C'},
    {id:'D',h:false,r:0,c:5,len:2,col:'#e74c3c',label:'D'},
    {id:'E',h:true,r:5,c:3,len:3,col:'#1abc9c',label:'E'}
  ];
  var sel='R';
  function carAt(r,c){
    for(var i=0;i<cars.length;i++){
      var car=cars[i];
      for(var k=0;k<car.len;k++){
        var rr=car.h?car.r:car.r+k,cc=car.h?car.c+k:car.c;
        if(rr===r&&cc===c) return car;
      }
    }
    return null;
  }
  function carById(id){ for(var i=0;i<cars.length;i++) if(cars[i].id===id) return cars[i]; return null; }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Rickshaw is free!','It drove out of the parking — score '+score+'.');
    else api.over('Out of moves!','The rickshaw is still stuck — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function moveCar(car,dr,dc){
    if(state!=='play'||ended||!car) return;
    if(car.h&&dr!==0) return;
    if(!car.h&&dc!==0) return;
    if(car.id==='R'&&dc===1&&car.c===4){ score+=50; api.score(score); end(true); return; }
    var nr=car.r+dr,nc=car.c+dc;
    for(var k=0;k<car.len;k++){
      var rr=car.h?nr:nr+k,cc=car.h?nc+k:nc;
      if(rr<0||rr>=N||cc<0||cc>=N) return;
      var other=carAt(rr,cc);
      if(other&&other!==car) return;
    }
    car.r=nr; car.c=nc;
    movesLeft--; score+=5; api.score(score); api.beep(500,0.04);
    if(movesLeft<=0) end(false);
  }
  function draw(){
    api.clear('#232a35');
    hud(api,score,'Moves left: '+movesLeft);
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+1,y+1,CELL-2,CELL-2,'#39424f');
    }
    box(ctx,OX+5*CELL,OY+2*CELL,20,CELL,'#f1c40f');
    api.text('EXIT',OX+5*CELL+10,OY+2*CELL+CELL/2+5,11,'#232a35','center');
    for(var i=0;i<cars.length;i++){
      var car=cars[i];
      var x=OX+car.c*CELL,y=OY+car.r*CELL;
      var w=car.h?car.len*CELL-4:CELL-4,h=car.h?CELL-4:car.len*CELL-4;
      box(ctx,x+2,y+2,w,h,car.col);
      if(sel===car.id){ ctx.strokeStyle='#ffd682'; ctx.lineWidth=3; ctx.strokeRect(x+3,y+3,w-2,h-2); }
      var cx=x+w/2,cy=y+h/2;
      api.text(car.label,cx,cy+7,18,'#ffffff','center');
      if(car.id==='R'){ circ(ctx,x+14,y+h-8,7,'#111827'); circ(ctx,x+w-14,y+h-8,7,'#111827'); }
    }
    api.text('Tap a car to pick it, then arrows or swipe to slide it.',240,452,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'RICKSHAW PARKING','Slide car B down, then drive the rickshaw out right.','Cars only slide along their own direction — 50 moves.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      var car=carAt(r,c);
      if(car){ sel=car.id; draw(); return; }
      var s=carById(sel);
      if(!s) return;
      if(s.h&&r===s.r){ if(c===s.c+s.len) moveCar(s,0,1); else if(c===s.c-1) moveCar(s,0,-1); }
      else if(!s.h&&c===s.c){ if(r===s.r+s.len) moveCar(s,1,0); else if(r===s.r-1) moveCar(s,-1,0); }
      draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      var s=carById(sel); if(!s) return;
      if(k==='ArrowUp'||k==='w'||k==='W') moveCar(s,-1,0);
      else if(k==='ArrowDown'||k==='s'||k==='S') moveCar(s,1,0);
      else if(k==='ArrowLeft'||k==='a'||k==='A') moveCar(s,0,-1);
      else if(k==='ArrowRight'||k==='d'||k==='D') moveCar(s,0,1);
      draw();
    }catch(e2){}
  });
  api.touch(function(dx,dy){
    try{
      if(ended||state!=='play') return;
      var s=carById(sel); if(!s) return;
      if(Math.abs(dx)>Math.abs(dy)) moveCar(s,0,dx>0?1:-1); else moveCar(s,dy>0?1:-1,0);
      draw();
    }catch(e){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 12. Colour the Rickshaw (Flood) */
addGame('puz-flood','Colour the Rickshaw','Flood-fill the whole board in as few colour changes as you can.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,moves=0;
  var N=8,CELL=42,OX=72,OY=64;
  var COLS=['#e74c3c','#f1c40f','#2ecc71','#3498db','#9b59b6'];
  var grid=[],region={},regionColor=0;
  (function init(){
    for(var r=0;r<N;r++){ grid.push([]); for(var c=0;c<N;c++) grid[r].push(rnd(5)); }
    regionColor=grid[0][0];
    region={'0,0':1};
    expand();
  })();
  function expand(){
    var q=[[0,0]],seen={'0,0':1};
    while(q.length){
      var cur=q.shift(),r=cur[0],c=cur[1];
      region[r+','+c]=1;
      var nb=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]];
      for(var i=0;i<4;i++){
        var nr=nb[i][0],nc=nb[i][1];
        if(nr<0||nr>=N||nc<0||nc>=N) continue;
        if(grid[nr][nc]!==regionColor||seen[nr+','+nc]) continue;
        seen[nr+','+nc]=1; q.push([nr,nc]);
      }
    }
  }
  function regionSize(){ return Object.keys(region).length; }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('One colour, whole board!','Flooded in '+moves+' changes — score '+score+'.');
    else api.over('Out of colour changes!','The board is still patchy — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function pick(ci){
    if(state!=='play'||ended) return;
    if(ci===regionColor) return;
    regionColor=ci;
    for(var k in region){ var p=k.split(','); grid[parseInt(p[0],10)][parseInt(p[1],10)]=ci; }
    expand();
    moves++; score=regionSize(); api.score(score); api.beep(560,0.05);
    if(regionSize()===N*N){ score+=(20-moves)*10+50; api.score(score); end(true); }
    else if(moves>=20) end(false);
  }
  function draw(){
    api.clear('#1f2a1e');
    hud(api,score,'Changes: '+moves+'/20');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+1,y+1,CELL-2,CELL-2,COLS[grid[r][c]]);
      if(region[r+','+c]){ ctx.strokeStyle='rgba(255,255,255,0.85)'; ctx.lineWidth=2; ctx.strokeRect(x+2,y+2,CELL-4,CELL-4); }
    }
    for(var i=0;i<5;i++){
      var bx=60+i*72;
      box(ctx,bx,424,64,40,COLS[i]);
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=2; ctx.strokeRect(bx,424,64,40);
    }
    api.text('Tap a colour below to flood from the top-left corner.',240,474,12,'#cbd5e1','center');
    if(state==='start') startOv(api,'COLOUR THE RICKSHAW','Flood the whole board one colour in 20 changes.','The white-outlined patch is yours — it grows as you flood.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      if(y>=424&&y<=464){
        var i=Math.floor((x-60)/72);
        if(i>=0&&i<5) pick(i);
        draw();
      }
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k>='1'&&k<='5') pick(parseInt(k,10)-1);
      draw();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 13. Karachi Pairs (Memory) */
addGame('puz-memory','Karachi Pairs','Flip the cards and match all the pairs with as few flips as possible.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,flips=0,pairs=0,timeLeft=90;
  var N=4,CELL=96,OX=48,OY=64;
  var SYM=['\u2605','\u2665','\u2666','\u2663','\u2660','\u25CF','\u25B2','\u25A0'];
  var SCOL=['#e74c3c','#db2777','#f59e0b','#16a34a','#2563eb','#7c3aed','#0891b2','#b45309'];
  var deck=[],face=[],matched=[],lockT=0;
  (function init(){
    var d=[];
    for(var i=0;i<8;i++){ d.push(i); d.push(i); }
    shuffle(d); deck=d;
    for(var j=0;j<16;j++){ face.push(false); matched.push(false); }
  })();
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('All pairs found!','Every card matched in '+flips+' flips — score '+score+'.');
    else api.over('Time up!','You found '+pairs+' of 8 pairs — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function flip(idx){
    if(state!=='play'||ended) return;
    if(lockT>0){
      // third tap: put the mismatched pair back, then flip the new card
      lockT=0;
      for(var k=0;k<16;k++) if(!matched[k]) face[k]=false;
    }
    if(face[idx]||matched[idx]) return;
    face[idx]=true; flips++; api.beep(600,0.05);
    var up=[];
    for(var i=0;i<16;i++) if(face[i]&&!matched[i]) up.push(i);
    if(up.length===2){
      if(deck[up[0]]===deck[up[1]]){
        matched[up[0]]=true; matched[up[1]]=true; face[up[0]]=false; face[up[1]]=false;
        pairs++; score+=20; api.score(score); api.beep(880,0.09);
        if(pairs===8){ score+=50; api.score(score); end(true); }
      } else lockT=700;
    }
  }
  function draw(){
    api.clear('#14213d');
    hud(api,score,'Pairs: '+pairs+'/8  Flips: '+flips);
    for(var i=0;i<16;i++){
      var r=Math.floor(i/4),c=i%4,x=OX+c*CELL,y=OY+r*CELL;
      if(matched[i]){
        box(ctx,x+3,y+3,CELL-6,CELL-6,'#14532d');
        api.text(SYM[deck[i]],x+CELL/2,y+CELL/2+14,36,SCOL[deck[i]],'center');
      } else if(face[i]){
        box(ctx,x+3,y+3,CELL-6,CELL-6,'#f4f1ea');
        api.text(SYM[deck[i]],x+CELL/2,y+CELL/2+14,36,SCOL[deck[i]],'center');
      } else {
        box(ctx,x+3,y+3,CELL-6,CELL-6,'#0e7490');
        box(ctx,x+3,y+3,CELL-6,10,'#22d3ee');
        api.text('?',x+CELL/2,y+CELL/2+14,30,'#ffffff','center');
      }
    }
    api.text('Time: '+Math.max(0,Math.ceil(timeLeft))+'s — match all 8 pairs.',240,468,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'KARACHI PAIRS','Flip two cards — if they match, they stay up.','Each pair is 20 points — 90 seconds on the clock.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=4||c<0||c>=4) return;
      flip(r*4+c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start') start();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(lockT>0){
      lockT-=dt;
      if(lockT<=0){ lockT=0; for(var i=0;i<16;i++) if(!matched[i]) face[i]=false; }
    }
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 14. Lyari Maze */
addGame('puz-maze','Lyari Maze','Find your way out of the maze before the timer runs out.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,timeLeft=20;
  var N=6,CELL=64,OX=48,OY=64;
  var walls=[],player={r:0,c:0};
  (function gen(){
    for(var r=0;r<N;r++){ walls.push([]); for(var c=0;c<N;c++) walls[r].push({n:1,e:1,s:1,w:1}); }
    var vis=[],stack=[[0,0]];
    vis.push('0,0');
    var DIRS=[{dr:-1,dc:0,a:'n',b:'s'},{dr:0,dc:1,a:'e',b:'w'},{dr:1,dc:0,a:'s',b:'n'},{dr:0,dc:-1,a:'w',b:'e'}];
    while(stack.length){
      var cur=stack[stack.length-1],r=cur[0],c=cur[1],opts=[];
      for(var i=0;i<4;i++){
        var nr=r+DIRS[i].dr,nc=c+DIRS[i].dc;
        if(nr<0||nr>=N||nc<0||nc>=N) continue;
        if(vis.indexOf(nr+','+nc)>=0) continue;
        opts.push(i);
      }
      if(!opts.length){ stack.pop(); continue; }
      var d=DIRS[opts[rnd(opts.length)]];
      walls[r][c][d.a]=0;
      walls[r+d.dr][c+d.dc][d.b]=0;
      vis.push((r+d.dr)+','+(c+d.dc));
      stack.push([r+d.dr,c+d.dc]);
    }
  })();
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Out of the maze!','You escaped Lyari Maze — score '+score+'.');
    else api.over('Time ran out!','Still lost in the maze — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function tryMove(dr,dc){
    if(state!=='play'||ended) return;
    var r=player.r,c=player.c;
    if(dr===-1&&walls[r][c].n) return;
    if(dr===1&&walls[r][c].s) return;
    if(dc===-1&&walls[r][c].w) return;
    if(dc===1&&walls[r][c].e) return;
    player={r:r+dr,c:c+dc};
    score+=2; api.score(score); api.beep(500,0.04);
    if(player.r===N-1&&player.c===N-1){
      score+=Math.ceil(timeLeft)*5; api.score(score); end(true);
    }
  }
  function draw(){
    api.clear('#1a2f23');
    hud(api,score,'Time: '+Math.max(0,Math.ceil(timeLeft))+'s');
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x,y,CELL,CELL,(r+c)%2?'#223d2d':'#1e3527');
    }
    box(ctx,OX+(N-1)*CELL+8,OY+(N-1)*CELL+8,CELL-16,CELL-16,'#f1c40f');
    api.text('OUT',OX+(N-1)*CELL+CELL/2,OY+(N-1)*CELL+CELL/2+5,12,'#1a2f23','center');
    ctx.strokeStyle='#e8e4d8'; ctx.lineWidth=4; ctx.lineCap='round';
    ctx.beginPath();
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      var x=OX+c*CELL,y=OY+r*CELL,w=walls[r][c];
      if(w.n){ ctx.moveTo(x,y); ctx.lineTo(x+CELL,y); }
      if(w.s){ ctx.moveTo(x,y+CELL); ctx.lineTo(x+CELL,y+CELL); }
      if(w.w){ ctx.moveTo(x,y); ctx.lineTo(x,y+CELL); }
      if(w.e){ ctx.moveTo(x+CELL,y); ctx.lineTo(x+CELL,y+CELL); }
    }
    ctx.stroke();
    circ(ctx,OX+player.c*CELL+CELL/2,OY+player.r*CELL+CELL/2,16,'#2dd4bf');
    circ(ctx,OX+player.c*CELL+CELL/2-5,OY+player.r*CELL+CELL/2-4,2,'#0f172a');
    circ(ctx,OX+player.c*CELL+CELL/2+5,OY+player.r*CELL+CELL/2-4,2,'#0f172a');
    api.text('Arrows or swipe to walk. Reach the gold OUT square.',240,468,13,'#cbd5e1','center');
    if(state==='start') startOv(api,'LYARI MAZE','Find the way from the top-left to the gold OUT square.','20 seconds — every step is 2 points, time left is a bonus.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(r<0||r>=N||c<0||c>=N) return;
      var dr=r-player.r,dc=c-player.c;
      if(Math.abs(dr)+Math.abs(dc)===1) tryMove(dr,dc);
      draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k==='ArrowUp'||k==='w'||k==='W') tryMove(-1,0);
      else if(k==='ArrowDown'||k==='s'||k==='S') tryMove(1,0);
      else if(k==='ArrowLeft'||k==='a'||k==='A') tryMove(0,-1);
      else if(k==='ArrowRight'||k==='d'||k==='D') tryMove(0,1);
      draw();
    }catch(e2){}
  });
  api.touch(function(dx,dy){
    try{
      if(ended||state!=='play') return;
      if(Math.abs(dx)>Math.abs(dy)) tryMove(0,dx>0?1:-1); else tryMove(dy>0?1:-1,0);
      draw();
    }catch(e){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'){ timeLeft-=dt/1000; if(timeLeft<=0){ timeLeft=0; end(false); } }
    draw();
  });
});

/* 15. Lassi Sort */
addGame('puz-ball-sort','Lassi Sort','Sort the coloured lassi balls so every cup holds one colour.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,moves=0;
  var COLS=['#e74c3c','#f1c40f','#2ecc71','#3498db'];
  var CNAMES=['Red','Yellow','Green','Blue'];
  var cups=[],sel=-1;
  function build(){
    cups=[ [0,0,0,0],[1,1,1,1],[2,2,2,2],[3,3,3,3],[] ];
    for(var i=0;i<16;i++){
      var a=rnd(5),b=rnd(5);
      if(a===b||!cups[a].length||cups[b].length>=4) continue;
      var top=cups[a][cups[a].length-1];
      if(cups[b].length&&(cups[b][cups[b].length-1]!==top)) continue;
      cups[b].push(cups[a].pop());
    }
  }
  build();
  function completed(){
    var n=0;
    for(var i=0;i<5;i++){
      if(cups[i].length===4){
        var ok=true;
        for(var j=1;j<4;j++) if(cups[i][j]!==cups[i][0]) ok=false;
        if(ok) n++;
      }
    }
    return n;
  }
  function recount(){
    var s=completed()*25;
    for(var i=0;i<5;i++) for(var j=1;j<cups[i].length;j++) if(cups[i][j]===cups[i][j-1]) s+=5;
    score=s; api.score(score);
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Lassi sorted!','Every cup holds one flavour — score '+score+'.');
    else api.over('Out of moves!','The lassi is still mixed up — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function pour(from,to){
    if(state!=='play'||ended) return;
    if(from===to||from<0||to<0) return;
    if(!cups[from].length||cups[to].length>=4) return;
    var top=cups[from][cups[from].length-1];
    if(cups[to].length&&cups[to][cups[to].length-1]!==top) return;
    cups[to].push(cups[from].pop());
    moves++; api.beep(560,0.05);
    recount();
    if(completed()===4){ score+=50; api.score(score); end(true); }
    else if(moves>=80) end(false);
  }
  function tapCup(i){
    if(state!=='play'||ended||i<0||i>4) return;
    if(sel<0){ if(cups[i].length) sel=i; return; }
    if(sel===i){ sel=-1; return; }
    pour(sel,i); sel=-1;
  }
  function draw(){
    api.clear('#3a2a1a');
    hud(api,score,'Moves: '+moves+'/80');
    for(var i=0;i<5;i++){
      var cx=80+i*76,topY=224;
      ctx.strokeStyle='#e8e4d8'; ctx.lineWidth=3;
      ctx.strokeRect(cx-32,topY,64,176);
      for(var j=0;j<cups[i].length;j++){
        var by=400-22-j*44;
        var lift=(sel===i&&j===cups[i].length-1)?-14:0;
        circ(ctx,cx,by+lift,20,COLS[cups[i][j]]);
        circ(ctx,cx-6,by+lift-6,6,'rgba(255,255,255,0.4)');
      }
      if(sel===i){ ctx.strokeStyle='#ffd682'; ctx.lineWidth=3; ctx.strokeRect(cx-38,topY-10,76,192); }
      api.text('CUP '+(i+1),cx,428,12,'#cbd5e1','center');
    }
    api.text('Tap a cup, then tap where its top ball should go.',240,452,13,'#cbd5e1','center');
    api.text('A ball only sits on the same colour or an empty cup. R reshuffles.',240,470,12,'#cbd5e1','center');
    if(state==='start') startOv(api,'LASSI SORT','Sort the balls so each cup holds a single colour.','A finished cup is 25 points — 80 moves.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||isNaN(x)) return;
      var i=Math.floor((x-42)/76);
      if(i>=0&&i<5){ tapCup(i); draw(); }
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k>='1'&&k<='5'){ tapCup(parseInt(k,10)-1); draw(); }
      else if(k==='r'||k==='R'){ build(); sel=-1; moves=0; score=0; api.score(0); draw(); }
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 16. Block Drop */
addGame('puz-block-drop','Block Drop','Stack the falling blocks and clear full lines before the stack tops out.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,lines=0;
  var COLS=10,ROWS=16,CELL=26,OX=110,OY=44;
  var SHAPES=[
    {m:[[1,1,1,1]],c:'#38bdf8'},
    {m:[[1,1],[1,1]],c:'#f1c40f'},
    {m:[[0,1,0],[1,1,1]],c:'#9b59b6'},
    {m:[[0,1,1],[1,1,0]],c:'#2ecc71'},
    {m:[[1,1,0],[0,1,1]],c:'#e74c3c'},
    {m:[[1,0,0],[1,1,1]],c:'#e67e22'},
    {m:[[0,0,1],[1,1,1]],c:'#3498db'}
  ];
  var board=[],cur=null,acc=0;
  (function init(){ for(var r=0;r<ROWS;r++){ board.push([]); for(var c=0;c<COLS;c++) board[r].push(0); } })();
  function fallMs(){ return Math.max(350,900-lines*40); }
  function collides(m,x,y){
    for(var r=0;r<m.length;r++) for(var c=0;c<m[r].length;c++){
      if(!m[r][c]) continue;
      var bx=x+c,by=y+r;
      if(bx<0||bx>=COLS||by>=ROWS) return true;
      if(by>=0&&board[by][bx]) return true;
    }
    return false;
  }
  function spawn(){
    var s=SHAPES[rnd(SHAPES.length)];
    cur={m:s.m.map(function(row){ return row.slice(); }),x:3,y:0,c:s.c};
    if(collides(cur.m,cur.x,cur.y)){ cur=null; end(); }
  }
  function lock(){
    for(var r=0;r<cur.m.length;r++) for(var c=0;c<cur.m[r].length;c++){
      if(cur.m[r][c]&&cur.y+r>=0) board[cur.y+r][cur.x+c]=cur.c;
    }
    score+=10; api.score(score);
    var cleared=0;
    for(var rr=ROWS-1;rr>=0;rr--){
      var full=true;
      for(var cc=0;cc<COLS;cc++) if(!board[rr][cc]) full=false;
      if(full){ board.splice(rr,1); var row=[]; for(var k=0;k<COLS;k++) row.push(0); board.unshift(row); cleared++; rr++; }
    }
    if(cleared>0){ lines+=cleared; score+=cleared*100; api.score(score); api.beep(880,0.1); }
    acc=0; spawn();
  }
  function stepDown(){
    if(!cur) return;
    if(collides(cur.m,cur.x,cur.y+1)) lock();
    else cur.y++;
  }
  function rotate(){
    if(!cur) return;
    var m=cur.m,nr=m[0].length,nc=m.length,out=[];
    for(var r=0;r<nr;r++){ out.push([]); for(var c=0;c<nc;c++) out[r].push(m[nc-1-c][r]); }
    if(!collides(out,cur.x,cur.y)) cur.m=out;
    else if(!collides(out,cur.x-1,cur.y)){ cur.x--; cur.m=out; }
    else if(!collides(out,cur.x+1,cur.y)){ cur.x++; cur.m=out; }
  }
  function end(){
    if(ended) return; ended=true; state='over';
    api.over('Stack topped out!','You cleared '+lines+' line'+(lines===1?'':'s')+' — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); if(!cur) spawn(); } }
  function draw(){
    api.clear('#141a26');
    api.text('Score: '+score,10,24,17,'#ffffff','left');
    api.text('Lines: '+lines,470,24,15,'#ffffff','right');
    api.text('Next: fall faster as lines clear',240,470,12,'#cbd5e1','center');
    box(ctx,OX-2,OY-2,COLS*CELL+4,ROWS*CELL+4,'#0b0f18');
    for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){
      if(board[r][c]) box(ctx,OX+c*CELL+1,OY+r*CELL+1,CELL-2,CELL-2,board[r][c]);
    }
    if(cur) for(var rr=0;rr<cur.m.length;rr++) for(var cc=0;cc<cur.m[rr].length;cc++){
      if(cur.m[rr][cc]) box(ctx,OX+(cur.x+cc)*CELL+1,OY+(cur.y+rr)*CELL+1,CELL-2,CELL-2,cur.c);
    }
    ctx.strokeStyle='#334155'; ctx.lineWidth=1;
    ctx.strokeRect(OX,OY,COLS*CELL,ROWS*CELL);
    if(state==='start') startOv(api,'BLOCK DROP','Arrows move, Up rotates, Down drops, Space slams down.','Each block is 10 points, a full line is 100.');
    if(state==='over') api.text('TOPPED OUT',240,220,26,'#ff6b6b','center');
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '){ if(state==='start'){ start(); } else if(state==='play'&&cur){ while(!collides(cur.m,cur.x,cur.y+1)) cur.y++; lock(); } draw(); return; }
      if(k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(state!=='play'||!cur) return;
      if(k==='ArrowLeft'&&!collides(cur.m,cur.x-1,cur.y)) cur.x--;
      else if(k==='ArrowRight'&&!collides(cur.m,cur.x+1,cur.y)) cur.x++;
      else if(k==='ArrowUp'||k==='w'||k==='W') rotate();
      else if(k==='ArrowDown'||k==='s'||k==='S') stepDown();
      draw();
    }catch(e2){}
  });
  api.touch(function(dx,dy){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play'||!cur) return;
      if(Math.abs(dx)>Math.abs(dy)){ if(dx>0&&!collides(cur.m,cur.x+1,cur.y)) cur.x++; else if(dx<0&&!collides(cur.m,cur.x-1,cur.y)) cur.x--; }
      else if(dy>0) stepDown();
      else rotate();
      draw();
    }catch(e){}
  });
  api.click(function(x){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play'||!cur) return;
      if(typeof x!=='number'||isNaN(x)) return;
      if(x<160&&!collides(cur.m,cur.x-1,cur.y)) cur.x--;
      else if(x>320&&!collides(cur.m,cur.x+1,cur.y)) cur.x++;
      else rotate();
      draw();
    }catch(e){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(state==='play'&&cur){
      acc+=dt;
      var guard=0;
      while(acc>=fallMs()&&state==='play'&&cur&&guard++<4){ acc-=fallMs(); stepDown(); }
    }
    draw();
  });
});

/* 17. Peg Solitaire */
addGame('puz-peg-solitaire','Peg Solitaire','Jump the pegs until only one is left standing.',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,jumps=0;
  var N=7,CELL=56,OX=44,OY=60;
  var pegs=[],sel=null,cur={r:3,c:3};
  (function init(){
    for(var r=0;r<N;r++){ pegs.push([]); for(var c=0;c<N;c++){
      var valid=!((r<2||r>4)&&(c<2||c>4));
      pegs[r].push(valid&&!(r===3&&c===3));
    } }
  })();
  function valid(r,c){ return r>=0&&r<N&&c>=0&&c<N&&!((r<2||r>4)&&(c<2||c>4)); }
  function pegCount(){ var n=0; for(var r=0;r<N;r++) for(var c=0;c<N;c++) if(pegs[r][c]) n++; return n; }
  function hasMoves(){
    var dirs=[[-2,0],[2,0],[0,-2],[0,2]];
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      if(!pegs[r][c]) continue;
      for(var i=0;i<4;i++){
        var nr=r+dirs[i][0],nc=c+dirs[i][1],mr=r+dirs[i][0]/2,mc=c+dirs[i][1]/2;
        if(valid(nr,nc)&&!pegs[nr][nc]&&pegs[mr][mc]) return true;
      }
    }
    return false;
  }
  function end(win){
    if(ended) return; ended=true; state='over';
    if(win) api.over('Only one peg left!','A perfect finish — score '+score+'.');
    else api.over('No more jumps!',''+pegCount()+' pegs left standing — score '+score+'.');
  }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.07); } }
  function tryJump(r,c){
    if(state!=='play'||ended) return;
    if(!valid(r,c)) return;
    if(pegs[r][c]){ sel={r:r,c:c}; cur={r:r,c:c}; return; }
    if(!sel) return;
    var dr=r-sel.r,dc=c-sel.c;
    if((Math.abs(dr)===2&&dc===0)||(Math.abs(dc)===2&&dr===0)){
      var mr=sel.r+dr/2,mc=sel.c+dc/2;
      if(pegs[mr][mc]){
        pegs[sel.r][sel.c]=false; pegs[mr][mc]=false; pegs[r][c]=true;
        jumps++; score+=10; api.score(score); api.beep(620,0.05);
        sel=null; cur={r:r,c:c};
        if(pegCount()===1){ score+=100; api.score(score); end(true); }
        else if(!hasMoves()) end(false);
      }
    }
  }
  function draw(){
    api.clear('#2a1e3f');
    hud(api,score,'Pegs: '+pegCount()+'  Jumps: '+jumps);
    for(var r=0;r<N;r++) for(var c=0;c<N;c++){
      if(!valid(r,c)) continue;
      var x=OX+c*CELL,y=OY+r*CELL;
      box(ctx,x+2,y+2,CELL-4,CELL-4,'#3d2f5c');
      if(pegs[r][c]){
        circ(ctx,x+CELL/2,y+CELL/2,20,'#f1c40f');
        circ(ctx,x+CELL/2-6,y+CELL/2-7,6,'#f7dc6f');
        if(sel&&sel.r===r&&sel.c===c){ ctx.strokeStyle='#ffffff'; ctx.lineWidth=3; ctx.beginPath(); ctx.arc(x+CELL/2,y+CELL/2,25,0,Math.PI*2); ctx.stroke(); }
      } else {
        circ(ctx,x+CELL/2,y+CELL/2,8,'#241a38');
      }
      if(cur.r===r&&cur.c===c){ ctx.strokeStyle='#7dd3fc'; ctx.lineWidth=2; ctx.strokeRect(x+6,y+6,CELL-12,CELL-12); }
    }
    api.text('Tap a peg, then tap an empty hole two steps away to jump over one.',240,468,12,'#cbd5e1','center');
    if(state==='start') startOv(api,'PEG SOLITAIRE','Jump pegs over their neighbours into empty holes.','Each jump is 10 points — finish with one peg for a bonus.');
    if(state==='over') api.text('DONE',240,220,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      var c=Math.floor((x-OX)/CELL),r=Math.floor((y-OY)/CELL);
      if(!valid(r,c)) return;
      tryJump(r,c); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){
        if(state==='start'){ start(); return; }
        if(state==='play'){ tryJump(cur.r,cur.c); draw(); }
        return;
      }
      if(state==='start'){ start(); return; }
      if(state!=='play') return;
      if(k==='ArrowUp'||k==='w'||k==='W') cur={r:Math.max(0,cur.r-1),c:cur.c};
      else if(k==='ArrowDown'||k==='s'||k==='S') cur={r:Math.min(6,cur.r+1),c:cur.c};
      else if(k==='ArrowLeft'||k==='a'||k==='A') cur={r:cur.r,c:Math.max(0,cur.c-1)};
      else if(k==='ArrowRight'||k==='d'||k==='D') cur={r:cur.r,c:Math.min(6,cur.c+1)};
      draw();
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){ if(!ended) draw(); });
});

/* 18. Dhaba Drums (Simon) */
addGame('puz-simon','Dhaba Drums','Watch the drums, then repeat the beat — how long a rhythm can you hold?',function(api){
  var ctx=api.ctx;
  var state='start',ended=false,score=0,round=0;
  var PADS=[
    {x:130,y:150,c:'#e74c3c',lit:'#ff8a80',label:'Dhol',key:'1'},
    {x:350,y:150,c:'#f1c40f',lit:'#ffe082',label:'Tabla',key:'2'},
    {x:130,y:330,c:'#2ecc71',lit:'#81e6a0',label:'Daf',key:'3'},
    {x:350,y:330,c:'#3498db',lit:'#90caf9',label:'Naal',key:'4'}
  ];
  var seq=[],phase='start',showT=0,litPad=-1,inputIdx=0,flashT=0;
  function end(win){
    if(ended) return; ended=true; state='over'; phase='over';
    if(win) api.over('Master of the dhabas!','You held an 8-beat rhythm — score '+score+'.');
    else api.over('Wrong beat!','You held a '+seq.length+'-beat rhythm — score '+score+'.');
  }
  function startRound(){
    round++; seq.push(rnd(4));
    phase='show'; showT=0; litPad=-1; inputIdx=0;
    api.beep(440,0.08);
  }
  function start(){ if(state==='start'){ state='play'; startRound(); } }
  function padAt(x,y){
    for(var i=0;i<4;i++){
      var dx=x-PADS[i].x,dy=y-PADS[i].y;
      if(dx*dx+dy*dy<=72*72) return i;
    }
    return -1;
  }
  function press(i){
    if(state!=='play'||ended||phase!=='input'||i<0) return;
    litPad=i; flashT=200; api.beep(300+i*120,0.12);
    if(i===seq[inputIdx]){
      inputIdx++;
      if(inputIdx>=seq.length){
        score+=10*seq.length; api.score(score);
        if(seq.length>=8){ end(true); return; }
        startRound();
      }
    } else end(false);
  }
  function draw(){
    api.clear('#2b1a12');
    hud(api,score,'Round: '+round+'  Beat: '+(phase==='input'?(inputIdx+1)+'/'+seq.length:seq.length));
    for(var i=0;i<4;i++){
      var p=PADS[i],lit=litPad===i;
      circ(ctx,p.x,p.y,lit?74:66,lit?p.lit:p.c);
      ctx.strokeStyle='rgba(255,255,255,0.6)'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(p.x,p.y,lit?74:66,0,Math.PI*2); ctx.stroke();
      circ(ctx,p.x,p.y,lit?52:46,'#3a2418');
      api.text(p.label,p.x,p.y+6,17,lit?'#ffffff':'#e8e4d8','center');
      api.text(p.key,p.x,p.y-58,13,'#cbd5e1','center');
    }
    var status=phase==='show'?'Watch the drums...':phase==='input'?'Your turn — repeat the beat!':phase==='start'?'':'';
    api.text(status,240,452,15,'#ffd682','center');
    if(state==='start') startOv(api,'DHABA DRUMS','Watch the drums light up, then tap them in the same order.','Each full beat is 10 points per drum — one wrong tap ends it.');
    if(state==='over') api.text('DONE',240,240,30,'#ff6b6b','center');
  }
  api.click(function(x,y){
    try{
      if(ended) return;
      if(state==='start'){ start(); return; }
      if(typeof x!=='number'||typeof y!=='number'||isNaN(x)||isNaN(y)) return;
      press(padAt(x,y)); draw();
    }catch(e){}
  });
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k) return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); return; }
      if(k>='1'&&k<='4'){ press(parseInt(k,10)-1); draw(); }
    }catch(e2){}
  });
  draw();
  api.loop(function(dt){
    if(ended) return;
    if(flashT>0){ flashT-=dt; if(flashT<=0&&phase==='input') litPad=-1; }
    if(state==='play'&&phase==='show'){
      showT+=dt;
      var step=Math.floor(showT/550);
      if(step>=seq.length){ phase='input'; litPad=-1; inputIdx=0; }
      else litPad=(showT%550)<350?seq[step]:-1;
    }
    draw();
  });
});

})();
