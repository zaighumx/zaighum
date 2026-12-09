(function(){
window.ZGAMES = window.ZGAMES || [];
function clamp(v,a,b){ return v<a?a:(v>b?b:v); }
function rnd(a,b){ return a+Math.random()*(b-a); }
function irnd(a,b){ return a+Math.floor(Math.random()*(b-a+1)); }
function circ(ctx,x,y,r,color){ ctx.fillStyle=color; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); }
function box(ctx,x,y,w,h,color){ ctx.fillStyle=color; ctx.fillRect(x,y,w,h); }
function startOv(api,title,l1,l2){
  var ctx=api.ctx;
  ctx.fillStyle='rgba(8,14,30,0.72)'; ctx.fillRect(0,0,480,480);
  api.text(title,240,140,30,'#ffd682','center');
  if(l1){ api.text(l1,240,196,15,'#ffffff','center'); }
  if(l2){ api.text(l2,240,224,15,'#cbd5e1','center'); }
  api.text('Tap, click or press Space to start',240,300,16,'#ffffff','center');
}
function hud(api,score,extra){
  api.text('Score: '+score,16,24,17,'#ffffff','left');
  if(extra){ api.text(extra,464,24,15,'#ffffff','right'); }
}
function addGame(id,name,desc,fn){ window.ZGAMES.push({id:id,name:name,tag:'Arcade',desc:desc,play:fn}); }

/* 1. Rickshaw Rush */
addGame('arc-rickshaw-rush','Rickshaw Rush','Dodge the traffic on Shahrah-e-Faisal and collect fares — the longer you survive, the more you earn.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lane=1,lanes=[110,240,370];
  var px=240,py=400,obs=[],fares=[],spawnT=0,fareT=600,survT=0,speed=0.14,elapsed=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Crash on Shahrah-e-Faisal!','You earned Rs '+score+' in fares. The rickshaw needs a wash — try again!'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#20242a');
    box(ctx,40,0,400,480,'#3a3f47');
    var off=(elapsed*0.25)%80, y;
    ctx.fillStyle='#ffd23f';
    for(y=-80+off;y<480;y+=80){ ctx.fillRect(172,y,6,40); ctx.fillRect(302,y,6,40); }
    var i;
    for(i=0;i<fares.length;i++){ circ(ctx,fares[i].x,fares[i].y,12,'#ffd23f'); circ(ctx,fares[i].x,fares[i].y,6,'#fff3b0'); }
    for(i=0;i<obs.length;i++){
      var o=obs[i], h=o.bus?88:62;
      box(ctx,o.x-23,o.y-h/2,46,h,o.bus?'#c0392b':'#2980b9');
      box(ctx,o.x-19,o.y-h/2+10,38,14,'#aed6f1');
      circ(ctx,o.x-15,o.y+h/2-4,6,'#111111'); circ(ctx,o.x+15,o.y+h/2-4,6,'#111111');
    }
    box(ctx,px-23,py-20,46,42,'#27ae60');
    box(ctx,px-23,py-26,46,10,'#f1c40f');
    box(ctx,px-19,py-14,38,12,'#aed6f1');
    circ(ctx,px-15,py+22,7,'#111111'); circ(ctx,px+15,py+22,7,'#111111');
    circ(ctx,px-18,py+8,3,'#fff176'); circ(ctx,px+18,py+8,3,'#fff176');
    hud(api,score,'Shahrah-e-Faisal');
    if(state==='start'){ startOv(api,'RICKSHAW RUSH','Dodge the cars and buses. Collect the gold fares.','Arrows or tap a lane to steer. One crash ends the run.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ lane=Math.max(0,lane-1); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ lane=Math.min(2,lane+1); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      lane = x<175?0:(x<305?1:2);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      if(dx>20){ lane=Math.min(2,lane+1); } else if(dx<-20){ lane=Math.max(0,lane-1); }
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over){ draw(); return; }
    if(state!=='play'){ draw(); return; }
    elapsed+=dt;
    speed=Math.min(0.30,0.14+elapsed*0.0000012);
    px+=(lanes[lane]-px)*0.25;
    spawnT+=dt; fareT+=dt; survT+=dt;
    if(spawnT>850){ spawnT=0; obs.push({x:lanes[irnd(0,2)],y:-70,bus:Math.random()<0.25}); }
    if(fareT>1100){ fareT=0; fares.push({x:lanes[irnd(0,2)],y:-20}); }
    if(survT>1000){ survT=0; add(1); }
    var i;
    for(i=obs.length-1;i>=0;i--){
      obs[i].y+=speed*dt;
      if(obs[i].y>540){ obs.splice(i,1); continue; }
      if(lanes[lane]===obs[i].x && Math.abs(obs[i].y-py)<52){ end(); return; }
    }
    for(i=fares.length-1;i>=0;i--){
      fares[i].y+=speed*dt;
      if(fares[i].y>500){ fares.splice(i,1); continue; }
      if(lanes[lane]===fares[i].x && Math.abs(fares[i].y-py)<46){ fares.splice(i,1); add(5); api.beep(880,0.07); }
    }
    draw();
  });
});

/* 2. Chai Catch */
addGame('arc-chai-catch','Chai Catch','Catch the falling chai cups in your tray — drop three and the round is over.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,misses=0;
  var trayX=240,targetX=240,cups=[],spawnT=0,elapsed=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Too much chai spilled!','You caught chai worth '+score+' points and dropped '+misses+' cups.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#7b4a1f');
    box(ctx,0,0,480,120,'#f5d7a1');
    api.text('DHABA CHAI',240,40,22,'#7b4a1f','center');
    api.text('fresh doodh patti',240,68,14,'#7b4a1f','center');
    var i;
    for(i=0;i<cups.length;i++){
      var c=cups[i];
      box(ctx,c.x-14,c.y-12,28,24,c.gold?'#ffd23f':'#ffffff');
      box(ctx,c.x-14,c.y-12,28,6,'#b5651d');
      ctx.strokeStyle='#8a5a2b'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(c.x+15,c.y,5,0,Math.PI*2); ctx.stroke();
    }
    box(ctx,trayX-60,438,120,10,'#c0c0c0');
    box(ctx,trayX-60,448,120,6,'#8a8a8a');
    hud(api,score,'Dropped: '+misses+' / 3');
    if(state==='start'){ startOv(api,'CHAI CATCH','Move the tray with arrows or tap to catch the cups.','Gold cups are worth 3. Drop 3 cups and the round ends.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ targetX=clamp(targetX-40,52,428); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ targetX=clamp(targetX+40,52,428); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      targetX=clamp(x,52,428);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      targetX=clamp(targetX+dx,52,428);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    trayX+=(targetX-trayX)*0.3;
    spawnT+=dt;
    var gap=Math.max(520,900-elapsed*0.004);
    if(spawnT>gap){ spawnT=0; cups.push({x:rnd(30,450),y:-20,vy:rnd(0.11,0.17)+Math.min(0.06,elapsed*0.0000008),gold:Math.random()<0.15}); }
    var i;
    for(i=cups.length-1;i>=0;i--){
      var c=cups[i]; c.y+=c.vy*dt;
      if(c.y>420&&c.y<452&&Math.abs(c.x-trayX)<70){
        cups.splice(i,1); add(c.gold?3:1); api.beep(c.gold?990:660,0.07); continue;
      }
      if(c.y>475){ cups.splice(i,1); misses++; api.beep(180,0.15,'sawtooth'); if(misses>=3){ end(); return; } }
    }
    draw();
  });
});

/* 3. Kite Fighter */
addGame('arc-kite-fighter','Kite Fighter','Steer your kite through the sky, cut rival strings and stay airborne.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var px=240,py=300,tx=240,ty=300,rivals=[],stars=[],spawnT=0,starT=0,elapsed=0,invuln=0,airT=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Your kite came down!','You cut strings for '+score+' points. Basant may be over, but the sky remembers.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function kite(x,y,color){
    ctx.fillStyle=color;
    ctx.beginPath(); ctx.moveTo(x,y-22); ctx.lineTo(x+18,y); ctx.lineTo(x,y+22); ctx.lineTo(x-18,y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle='#ffffff'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(x,y-22); ctx.lineTo(x,y+22); ctx.moveTo(x-18,y); ctx.lineTo(x+18,y); ctx.stroke();
    ctx.strokeStyle='#e8e8e8'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(x,y+22); ctx.lineTo(x-6,y+44); ctx.lineTo(x+4,y+62); ctx.stroke();
  }
  function draw(){
    api.clear('#87ceeb');
    circ(ctx,420,70,34,'#fff176');
    var i;
    for(i=0;i<stars.length;i++){ circ(ctx,stars[i].x,stars[i].y,9,'#ffd23f'); api.text('*',stars[i].x,stars[i].y,16,'#b8860b','center'); }
    for(i=0;i<rivals.length;i++){ kite(rivals[i].x,rivals[i].y,rivals[i].color); }
    if(!(invuln>0&&Math.floor(elapsed/120)%2===0)){ kite(px,py,'#e74c3c'); }
    hud(api,score,'Lives: '+lives);
    if(state==='start'){ startOv(api,'KITE FIGHTER','Fly through a rival kite string to cut it (+2).','Stars are +1 and staying airborne earns +1 every 2 seconds. A rival that flies past you costs a life.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ tx=clamp(tx-36,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ tx=clamp(tx+36,30,450); }
      else if(k==='ArrowUp'||k==='w'||k==='W'){ ty=clamp(ty-36,60,440); }
      else if(k==='ArrowDown'||k==='s'||k==='S'){ ty=clamp(ty+36,60,440); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(x,30,450); ty=clamp(y,60,440);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(tx+dx,30,450); ty=clamp(ty+dy,60,440);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(invuln>0){ invuln-=dt; }
    airT+=dt;
    if(airT>2000){ airT=0; add(1); }
    px+=(tx-px)*0.18; py+=(ty-py)*0.18;
    spawnT+=dt; starT+=dt;
    if(spawnT>1400){ spawnT=0; rivals.push({x:rnd(40,440),y:-30,vx:rnd(-0.05,0.05),vy:rnd(0.08,0.14),color:['#8e44ad','#16a085','#d35400'][irnd(0,2)]}); }
    if(starT>1200){ starT=0; stars.push({x:rnd(40,440),y:rnd(80,380)}); }
    var i;
    for(i=rivals.length-1;i>=0;i--){
      var r=rivals[i]; r.x+=r.vx*dt; r.y+=r.vy*dt;
      if(r.y>540){
        rivals.splice(i,1); lives--; api.beep(170,0.2,'sawtooth');
        if(lives<=0){ end(); return; }
        continue;
      }
      var dx=px-r.x, dy=py-r.y;
      if(dy>15&&dy<75&&Math.abs(dx)<16){
        rivals.splice(i,1); add(2); api.beep(990,0.08); continue;
      }
      if(invuln<=0&&dx*dx+dy*dy<26*26){
        rivals.splice(i,1); lives--; invuln=1500; api.beep(160,0.25,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    for(i=stars.length-1;i>=0;i--){
      var s=stars[i]; s.y+=0.03*dt;
      if(Math.abs(s.x-px)<36&&Math.abs(s.y-py)<36){ stars.splice(i,1); add(1); api.beep(760,0.06); }
      else if(s.y>500){ stars.splice(i,1); }
    }
    draw();
  });
});

/* 4. Cricket Catch */
addGame('arc-cricket-catch','Cricket Catch','Catch the balls flying at you and dodge the bouncers.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3,misses=0;
  var gx=240,gtx=240,balls=[],spawnT=0,elapsed=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Bowled over!','You caught '+score+' balls. The crowd still cheers for you.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#2e7d32');
    box(ctx,0,380,480,100,'#8d6e63');
    api.text('NATIONAL STADIUM, KARACHI',240,40,18,'#ffffff','center');
    var i;
    for(i=0;i<balls.length;i++){
      var b=balls[i];
      circ(ctx,b.x,b.y,13,b.red?'#d32f2f':'#ffffff');
      ctx.strokeStyle=b.red?'#ffffff':'#d32f2f'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(b.x,b.y,7,0,Math.PI*2); ctx.stroke();
    }
    circ(ctx,gx,425,26,'#6d4c41');
    box(ctx,gx-30,448,60,10,'#6d4c41');
    api.text('GLOVE',gx,425,11,'#ffffff','center');
    hud(api,score,'Lives: '+lives+'  Missed: '+misses+'/8');
    if(state==='start'){ startOv(api,'CRICKET CATCH','Catch the white balls (+1). Dodge the red bouncers!','A bouncer that hits you costs a life; 8 missed catches also end the game.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ gtx=clamp(gtx-44,40,440); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ gtx=clamp(gtx+44,40,440); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      gtx=clamp(x,40,440);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      gtx=clamp(gtx+dx,40,440);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    gx+=(gtx-gx)*0.35;
    spawnT+=dt;
    var gap=Math.max(600,1050-elapsed*0.005);
    if(spawnT>gap){ spawnT=0; balls.push({x:rnd(40,440),y:-20,vy:rnd(0.14,0.20)+Math.min(0.05,elapsed*0.0000006),vx:rnd(-0.05,0.05),red:Math.random()<0.3}); }
    var i;
    for(i=balls.length-1;i>=0;i--){
      var b=balls[i]; b.y+=b.vy*dt; b.x+=b.vx*dt;
      if(b.y>400&&b.y<455&&Math.abs(b.x-gx)<62){
        balls.splice(i,1);
        if(b.red){ lives--; api.beep(150,0.25,'sawtooth'); if(lives<=0){ end(); return; } }
        else { add(1); api.beep(700,0.07); }
        continue;
      }
      if(b.y>475){
        balls.splice(i,1);
        if(!b.red){ misses++; api.beep(180,0.2,'sawtooth'); if(misses>=8){ end(); return; } }
      }
    }
    draw();
  });
});

/* 5. Clifton Breakout */
addGame('arc-breakout','Clifton Breakout','Classic brick-breaker on the beach — clear every brick to win.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var px=240,ptx=240,bx=240,by=300,bvx=0.16,bvy=-0.22,bricks=[],totalBricks=0;
  function buildBricks(){
    bricks=[]; var colors=['#e74c3c','#f39c12','#f1c40f','#2ecc71','#3498db'];
    for(var r=0;r<5;r++) for(var c=0;c<8;c++){
      bricks.push({x:24+c*54,y:70+r*26,w:50,h:20,color:colors[r],alive:true});
    }
    totalBricks=bricks.length;
  }
  buildBricks();
  function endWin(){ if(over)return; over=true; state='over'; api.over('Beach cleared!','Every brick is gone — Clifton is yours. Final score: '+score+'.'); }
  function endLose(){ if(over)return; over=true; state='over'; api.over('The ball went for a swim!','You cleared '+score+' bricks. The sea keeps the ball this time.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function resetBall(){ bx=240; by=300; bvx=(Math.random()<0.5?-1:1)*0.16; bvy=-0.22; }
  function draw(){
    api.clear('#1a6f8f');
    box(ctx,0,440,480,40,'#f4d58d');
    var i;
    for(i=0;i<bricks.length;i++){ var b=bricks[i]; if(b.alive){ box(ctx,b.x,b.y,b.w,b.h,b.color); } }
    box(ctx,px-45,428,90,12,'#ffffff');
    circ(ctx,bx,by,8,'#ffffff');
    hud(api,score,'Lives: '+lives+'  Bricks: '+totalBricks);
    if(state==='start'){ startOv(api,'CLIFTON BREAKOUT','Bounce the ball and clear every brick.','Arrows or tap to move the paddle. Lose 3 balls and it is over.'); }
    if(state==='over'){ api.text('GAME OVER',240,240,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ ptx=clamp(ptx-36,45,435); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ ptx=clamp(ptx+36,45,435); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      ptx=clamp(x,45,435);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      ptx=clamp(ptx+dx,45,435);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    px+=(ptx-px)*0.4;
    bx+=bvx*dt; by+=bvy*dt;
    if(bx<10){ bx=10; bvx=Math.abs(bvx); }
    if(bx>470){ bx=470; bvx=-Math.abs(bvx); }
    if(by<34){ by=34; bvy=Math.abs(bvy); }
    var i,b;
    for(i=0;i<bricks.length;i++){
      b=bricks[i];
      if(!b.alive)continue;
      if(bx>b.x-8&&bx<b.x+b.w+8&&by>b.y-8&&by<b.y+b.h+8){
        b.alive=false; totalBricks--; add(1); api.beep(740,0.06);
        bvy=-bvy; by+=bvy>0?10:-10;
        if(totalBricks<=0){ endWin(); return; }
        break;
      }
    }
    if(bvy>0&&by>420&&by<436&&Math.abs(bx-px)<50){
      bvy=-Math.abs(bvy); by=420;
      bvx+=(bx-px)*0.006; bvx=clamp(bvx,-0.3,0.3);
      api.beep(500,0.05);
    }
    if(by>470){
      lives--;
      if(lives<=0){ endLose(); return; }
      resetBall();
    }
    draw();
  });
});

/* 6. Star Bazaar Shooter */
addGame('arc-star-shooter','Star Bazaar Shooter','Blast the falling stars and dodge their return fire.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var sx=240,stx=240,bullets=[],enemies=[],ebullets=[],spawnT=0,fireT=0,elapsed=0,invuln=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Your stall was shot down!','You blasted '+score+' stars over the bazaar.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function hurt(){
    if(invuln>0)return;
    lives--; invuln=1200; api.beep(150,0.25,'sawtooth');
    if(lives<=0){ end(); }
  }
  function draw(){
    api.clear('#12082b');
    var i;
    for(i=0;i<enemies.length;i++){ var e=enemies[i]; circ(ctx,e.x,e.y,16,'#ffd23f'); circ(ctx,e.x,e.y,7,'#ff9f1c'); }
    for(i=0;i<bullets.length;i++){ box(ctx,bullets[i].x-2,bullets[i].y-8,4,14,'#7df9ff'); }
    for(i=0;i<ebullets.length;i++){ circ(ctx,ebullets[i].x,ebullets[i].y,5,'#ff5b5b'); }
    if(!(invuln>0&&Math.floor(elapsed/120)%2===0)){
      box(ctx,sx-20,410,40,22,'#2dd4bf'); box(ctx,sx-8,396,16,16,'#2dd4bf');
      circ(ctx,sx-12,434,5,'#111111'); circ(ctx,sx+12,434,5,'#111111');
    }
    hud(api,score,'Lives: '+lives);
    if(state==='start'){ startOv(api,'STAR BAZAAR SHOOTER','Your stall fires on its own — just steer and dodge.','Blast stars (+1). Dodge their red return fire. 3 lives.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ stx=clamp(stx-40,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ stx=clamp(stx+40,30,450); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(x,30,450);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(stx+dx,30,450);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(invuln>0){ invuln-=dt; }
    sx+=(stx-sx)*0.35;
    spawnT+=dt; fireT+=dt;
    if(spawnT>650){ spawnT=0; enemies.push({x:rnd(30,450),y:-20,vy:rnd(0.10,0.16),shoot:rnd(900,2200),hp:2}); }
    if(fireT>260){ fireT=0; bullets.push({x:sx,y:392}); api.beep(920,0.04); }
    var i,j;
    for(i=bullets.length-1;i>=0;i--){
      bullets[i].y-=0.55*dt;
      if(bullets[i].y<0){ bullets.splice(i,1); continue; }
      for(j=enemies.length-1;j>=0;j--){
        var e=enemies[j];
        if(Math.abs(bullets[i].x-e.x)<20&&Math.abs(bullets[i].y-e.y)<20){
          bullets.splice(i,1); e.hp--;
          if(e.hp<=0){ enemies.splice(j,1); add(1); }
          api.beep(760,0.06); break;
        }
      }
    }
    for(i=enemies.length-1;i>=0;i--){
      var en=enemies[i]; en.y+=en.vy*dt; en.shoot-=dt;
      if(en.shoot<=0){ en.shoot=rnd(1400,2600); ebullets.push({x:en.x,y:en.y+16,vy:0.26,vx:clamp((sx-en.x)*0.0004,-0.08,0.08)}); }
      if(en.y>480){ enemies.splice(i,1); continue; }
      if(invuln<=0&&Math.abs(en.x-sx)<28&&Math.abs(en.y-415)<28){ enemies.splice(i,1); hurt(); if(over)return; }
    }
    for(i=ebullets.length-1;i>=0;i--){
      var eb=ebullets[i]; eb.y+=eb.vy*dt; eb.x+=(eb.vx||0)*dt;
      if(eb.y>480){ ebullets.splice(i,1); continue; }
      if(invuln<=0&&Math.abs(eb.x-sx)<20&&Math.abs(eb.y-415)<22){ ebullets.splice(i,1); hurt(); if(over)return; }
    }
    draw();
  });
});

/* 7. Mango Slice */
addGame('arc-mango-slice','Mango Slice','Slice the flying mangoes — never touch a chilli.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3,misses=0,timeLeft=30000;
  var fruits=[],spawnT=0,elapsed=0,slices=[];
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#fdf6d8');
    box(ctx,0,440,480,40,'#8a5a2b');
    var i;
    for(i=0;i<fruits.length;i++){
      var f=fruits[i];
      if(f.kind==='chilli'){
        ctx.save(); ctx.translate(f.x,f.y); ctx.rotate(f.rot);
        ctx.fillStyle='#d32f2f'; ctx.beginPath(); ctx.ellipse(0,0,22,8,0,0,Math.PI*2); ctx.fill();
        ctx.restore();
      } else {
        circ(ctx,f.x,f.y,16,f.gold?'#ffd23f':'#ff8c1a');
        box(ctx,f.x+8,f.y-20,4,10,'#2e7d32');
      }
    }
    for(i=0;i<slices.length;i++){
      var s=slices[i];
      ctx.globalAlpha=Math.max(0,1-s.t/300);
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(s.x-24,s.y-14); ctx.lineTo(s.x+24,s.y+14); ctx.stroke();
      ctx.globalAlpha=1;
    }
    hud(api,score,'Lives: '+lives+'  Time: '+Math.max(0,Math.ceil(timeLeft/1000))+'s');
    api.text('Sindhri season — 30 seconds!',240,30,18,'#b5651d','center');
    if(state==='start'){ startOv(api,'MANGO SLICE','Tap the flying mangoes to slice them (+1, gold +3).','30 seconds on the clock. Never tap a red chilli — 3 chillies end the game early.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  function sliceAt(x,y){
    if(state!=='play'||over)return;
    var i;
    for(i=fruits.length-1;i>=0;i--){
      var f=fruits[i];
      var dx=x-f.x, dy=y-f.y;
      if(dx*dx+dy*dy<40*40){
        slices.push({x:x,y:y,t:0});
        if(f.kind==='chilli'){
          fruits.splice(i,1); lives--; api.beep(150,0.25,'sawtooth');
          if(lives<=0){ end('Too hot to handle!','You sliced '+score+' mangoes, but the chillies got you.'); }
        } else {
          fruits.splice(i,1); add(f.gold?3:1); api.beep(820,0.06);
        }
        return;
      }
    }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      sliceAt(x,y);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{ if(state==='start'){ start(); } }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    timeLeft-=dt;
    if(timeLeft<=0){ end('Time is up!','You sliced '+score+' mangoes in 30 seconds. The chutney is ready.'); return; }
    spawnT+=dt;
    var gap=Math.max(500,820-elapsed*0.003);
    if(spawnT>gap){
      spawnT=0;
      var roll=Math.random();
      fruits.push({x:rnd(50,430),y:490,vx:rnd(-0.10,0.10),vy:-rnd(0.45,0.62),rot:rnd(0,3),kind:roll<0.22?'chilli':(roll<0.32?'gold':'mango'),gold:roll>=0.22&&roll<0.32});
    }
    var i;
    for(i=fruits.length-1;i>=0;i--){
      var f=fruits[i];
      f.vy+=0.0008*dt; f.x+=f.vx*dt; f.y+=f.vy*dt;
      if(f.y>510){
        var wasMango=f.kind!=='chilli';
        fruits.splice(i,1);
        if(wasMango){ misses++; }
      }
    }
    for(i=slices.length-1;i>=0;i--){ slices[i].t+=dt; if(slices[i].t>300){ slices.splice(i,1); } }
    draw();
  });
});

/* 8. Metro Runner */
addGame('arc-metro-runner','Metro Runner','Run the tracks, jump the gaps and dodge the barriers.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0;
  var ry=400,vy=0,ground=true,obs=[],coins=[],spawnT=0,coinT=0,distT=0,elapsed=0,flash=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Tripped on the tracks!','You ran for '+score+' points. The next metro leaves in five minutes.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function jump(){ if(state==='play'&&ground){ ground=false; vy=-0.95; api.beep(600,0.08); } }
  function draw(){
    api.clear('#bfe3f0');
    box(ctx,0,0,480,180,'#87ceeb');
    circ(ctx,420,60,28,'#fff176');
    box(ctx,0,400,480,80,'#6b6b6b');
    box(ctx,0,400,480,8,'#444444');
    ctx.fillStyle='#ffd23f';
    var i;
    for(i=0;i<8;i++){ ctx.fillRect(20+i*60,440,30,6); }
    for(i=0;i<coins.length;i++){ circ(ctx,coins[i].x,coins[i].y,10,'#ffd23f'); circ(ctx,coins[i].x,coins[i].y,5,'#fff3b0'); }
    for(i=0;i<obs.length;i++){
      var o=obs[i];
      box(ctx,o.x,o.y-46,36,46,'#d32f2f');
      box(ctx,o.x,o.y-46,36,10,'#ffffff');
      box(ctx,o.x+14,o.y-46,8,46,'#ffffff');
    }
    circ(ctx,120,ry-34,12,'#f1c27d');
    box(ctx,112,ry-24,16,26,'#0e6b5e');
    box(ctx,110,ry-2,7,8,'#333333'); box(ctx,121,ry-2,7,8,'#333333');
    if(flash>0){ api.text('JUMP!',120,ry-60,16,'#ffffff','center'); }
    hud(api,score,'Karachi Metro');
    if(state==='start'){ startOv(api,'METRO RUNNER','Space, tap or swipe up to jump the red barriers.','Grab coins (+2). One crash ends the run.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'||k==='ArrowUp'||k==='w'||k==='W'){ if(state==='start'){ start(); } else { jump(); } return; }
      if(state==='start'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(state==='start'){ start(); return; }
      jump();
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(dy<-10){ jump(); }
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(flash>0){ flash-=dt; }
    spawnT+=dt; coinT+=dt; distT+=dt;
    var speed=0.26+Math.min(0.14,elapsed*0.000001);
    if(spawnT>1250){ spawnT=0; obs.push({x:500,y:400}); }
    if(coinT>1500){ coinT=0; coins.push({x:500,y:rnd(300,360)}); }
    if(distT>600){ distT=0; add(1); }
    if(!ground){ vy+=0.0028*dt; ry+=vy*dt; if(ry>=400){ ry=400; vy=0; ground=true; } }
    var i;
    for(i=obs.length-1;i>=0;i--){
      obs[i].x-=speed*dt;
      if(obs[i].x<-50){ obs.splice(i,1); continue; }
      if(obs[i].x>84&&obs[i].x<156&&ry>354){ end(); return; }
    }
    for(i=coins.length-1;i>=0;i--){
      coins[i].x-=speed*dt;
      if(coins[i].x<-20){ coins.splice(i,1); continue; }
      if(Math.abs(coins[i].x-120)<26&&Math.abs(coins[i].y-ry+20)<34){ coins.splice(i,1); add(2); api.beep(880,0.06); }
    }
    draw();
  });
});

/* 9. Lassi Bubbles */
addGame('arc-bubble-pop','Lassi Bubbles','Pop the rising bubbles before they reach the top.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=12,timeLeft=30000;
  var bubbles=[],spawnT=0,elapsed=0;
  function end(){ if(over)return; over=true; state='over'; api.over('The lassi fizzed over!','You popped '+score+' bubbles in 30 seconds.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#ffe9a8');
    box(ctx,0,0,480,480,'rgba(255,255,255,0.25)');
    var i;
    for(i=0;i<bubbles.length;i++){
      var b=bubbles[i];
      ctx.fillStyle=b.gold?'rgba(255,210,63,0.75)':'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.arc(b.x,b.y,b.r,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#ffffff'; ctx.lineWidth=2; ctx.stroke();
      circ(ctx,b.x-b.r*0.3,b.y-b.r*0.3,Math.max(2,b.r*0.22),'#ffffff');
    }
    hud(api,score,'Lives: '+lives+'  Time: '+Math.max(0,Math.ceil(timeLeft/1000))+'s');
    api.text('Sweet lassi, hold the fizz',240,30,16,'#8a5a2b','center');
    if(state==='start'){ startOv(api,'LASSI BUBBLES','Tap the bubbles to pop them (+1, gold +3).','30 seconds on the clock. A bubble that reaches the top costs a life — 12 lives.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play'||over)return;
      var i;
      for(i=bubbles.length-1;i>=0;i--){
        var b=bubbles[i], dx=x-b.x, dy=y-b.y;
        if(dx*dx+dy*dy<(b.r+8)*(b.r+8)){
          bubbles.splice(i,1); add(b.gold?3:1); api.beep(b.gold?990:700,0.06); return;
        }
      }
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{ if(state==='start'){ start(); } }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    timeLeft-=dt;
    if(timeLeft<=0){ end(); return; }
    spawnT+=dt;
    var gap=Math.max(500,1100-elapsed*0.01);
    if(spawnT>gap){ spawnT=0; bubbles.push({x:rnd(30,450),y:500,r:rnd(14,26),vy:-rnd(0.04,0.065),gold:Math.random()<0.15}); }
    var i;
    for(i=bubbles.length-1;i>=0;i--){
      var b=bubbles[i]; b.y+=b.vy*dt;
      if(b.y<16){
        bubbles.splice(i,1); lives--; api.beep(170,0.2,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    draw();
  });
});

/* 10. Rescue 1122 */
addGame('arc-rescue-heli','Rescue 1122','Fly the rescue helicopter and pick up stranded people.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var hx=240,hy=110,tx=240,ty=110,rotor=0,elapsed=0,invuln=0,timeLeft=75000;
  var buildings=[{x:0,w:110,h:130},{x:120,w:120,h:190},{x:250,w:110,h:110},{x:370,w:110,h:160}];
  var person=null,personT=0;
  function placePerson(){
    var b=buildings[irnd(0,3)];
    person={x:b.x+b.w/2,y:480-b.h-14};
  }
  placePerson();
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function crash(){
    if(invuln>0)return;
    lives--; invuln=1500; api.beep(140,0.3,'sawtooth');
    hx=240; hy=100; tx=240; ty=100;
    if(lives<=0){ end('The helicopter is down!','You rescued people worth '+score+' points. Rescue 1122 will be back.'); }
  }
  function draw(){
    api.clear('#87ceeb');
    circ(ctx,430,60,26,'#fff176');
    var i,b;
    for(i=0;i<buildings.length;i++){
      b=buildings[i];
      box(ctx,b.x,480-b.h,b.w,b.h,'#5d6d7e');
      ctx.fillStyle='#f7dc6f';
      for(var wy=480-b.h+12;wy<470;wy+=26){
        for(var wx=b.x+12;wx<b.x+b.w-12;wx+=24){ ctx.fillRect(wx,wy,12,14); }
      }
    }
    if(person){
      circ(ctx,person.x,person.y-12,8,'#f1c27d');
      box(ctx,person.x-7,person.y-5,14,18,'#e74c3c');
      api.text('HELP!',person.x,person.y-34,13,'#d32f2f','center');
    }
    if(!(invuln>0&&Math.floor(elapsed/120)%2===0)){
      box(ctx,hx-26,hy-10,52,20,'#d32f2f');
      circ(ctx,hx+16,hy,9,'#aed6f1');
      box(ctx,hx-8,hy+10,16,8,'#7b241c');
      ctx.strokeStyle='#333333'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.moveTo(hx-30+rotor*0,hy-14); ctx.lineTo(hx+30,hy-14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx,hy-14); ctx.lineTo(hx,hy-26); ctx.stroke();
    }
    hud(api,score,'Lives: '+lives+'  Time: '+Math.max(0,Math.ceil(timeLeft/1000))+'s');
    if(state==='start'){ startOv(api,'RESCUE 1122','Fly near a stranded person to winch them up (+2).','Do not hit the buildings. 3 crashes end the shift; the shift is 75 seconds.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ tx=clamp(tx-36,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ tx=clamp(tx+36,30,450); }
      else if(k==='ArrowUp'||k==='w'||k==='W'){ ty=clamp(ty-36,50,440); }
      else if(k==='ArrowDown'||k==='s'||k==='S'){ ty=clamp(ty+36,50,440); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(x,30,450); ty=clamp(y,50,440);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(tx+dx,30,450); ty=clamp(ty+dy,50,440);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; rotor=(rotor+dt*0.02)%2; if(invuln>0){ invuln-=dt; }
    timeLeft-=dt;
    if(timeLeft<=0){ end('Shift over!','You rescued people worth '+score+' points in 75 seconds.'); return; }
    hx+=(tx-hx)*0.15; hy+=(ty-hy)*0.15;
    var i,b;
    if(invuln<=0){
      for(i=0;i<buildings.length;i++){
        b=buildings[i];
        if(hx+22>b.x&&hx-22<b.x+b.w&&hy+12>480-b.h){
          crash(); if(over)return; break;
        }
      }
    }
    if(person){
      var dx=hx-person.x, dy=hy-person.y;
      if(dx*dx+dy*dy<90*90){
        person=null; add(2); api.beep(880,0.1); personT=800;
      }
    } else {
      personT-=dt;
      if(personT<=0){ placePerson(); }
    }
    draw();
  });
});

/* 11. Chai Pong */
addGame('arc-chai-pong','Chai Pong','First to 7 wins — pong with a chai twist.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,aiScore=0;
  var py=240,pty=240,ay=240,bx=240,by=240,bvx=0.26,bvy=0.14,serveT=0,aiErr=0,aiErrT=0;
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function resetBall(dir){
    bx=240; by=240; bvx=0.26*dir; bvy=rnd(-0.16,0.16); serveT=400;
  }
  function draw(){
    api.clear('#0f3d2e');
    ctx.fillStyle='#ffffff';
    var y;
    for(y=10;y<480;y+=28){ ctx.fillRect(238,y,4,16); }
    box(ctx,18,py-42,14,84,'#ffffff');
    box(ctx,448,ay-42,14,84,'#f1c40f');
    circ(ctx,25,py-50,8,'#b5651d');
    circ(ctx,455,ay-50,8,'#b5651d');
    circ(ctx,bx,by,9,'#ffd23f');
    api.text(score+'  :  '+aiScore,240,40,26,'#ffffff','center');
    api.text('YOU',70,40,14,'#ffffff','center');
    api.text('AI',410,40,14,'#f1c40f','center');
    if(state==='start'){ startOv(api,'CHAI PONG','First to 7 wins. Move your paddle with arrows or tap.','The ball gets faster every rally. Do not let the chai spill!'); }
    if(state==='over'){ api.text('GAME OVER',240,240,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowUp'||k==='w'||k==='W'){ pty=clamp(pty-36,50,430); }
      else if(k==='ArrowDown'||k==='s'||k==='S'){ pty=clamp(pty+36,50,430); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      pty=clamp(y,50,430);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      pty=clamp(pty+dy,50,430);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    py+=(pty-py)*0.4;
    aiErrT-=dt;
    if(aiErrT<=0){ aiErrT=700; aiErr=rnd(-80,80); }
    var aiSpeed=0.11, aiTarget=clamp(by+aiErr,50,430);
    if(ay<aiTarget-8){ ay=Math.min(430,ay+aiSpeed*dt); }
    else if(ay>aiTarget+8){ ay=Math.max(50,ay-aiSpeed*dt); }
    if(serveT>0){ serveT-=dt; draw(); return; }
    bx+=bvx*dt; by+=bvy*dt;
    if(by<12){ by=12; bvy=Math.abs(bvy); }
    if(by>468){ by=468; bvy=-Math.abs(bvy); }
    if(bvx<0&&bx<40&&Math.abs(by-py)<50){ bvx=Math.abs(bvx)*1.04; bx=40; bvy+=(by-py)*0.004; api.beep(600,0.05); }
    if(bvx>0&&bx>440&&Math.abs(by-ay)<50){ bvx=-Math.abs(bvx)*1.04; bx=440; bvy+=(by-ay)*0.004; api.beep(600,0.05); }
    if(bx<-10){
      aiScore++; api.beep(180,0.2,'sawtooth');
      if(aiScore>=7){ end('The AI takes the chai!','Final score — You '+score+', AI '+aiScore+'. Rematch?'); return; }
      resetBall(1);
    }
    if(bx>490){
      add(1); api.beep(880,0.08);
      if(score>=7){ end('You win the chai!','First to 7 — You '+score+', AI '+aiScore+'. The dhaba cheers!'); return; }
      resetBall(-1);
    }
    draw();
  });
});

/* 12. Rickshaw in Space */
addGame('arc-asteroids','Rickshaw in Space','Blast the asteroids before they smash your rickshaw.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var sx=240,sy=380,stx=240,sty=380,bullets=[],rocks=[],spawnT=0,fireT=0,elapsed=0,invuln=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Your rickshaw was smashed!','You blasted '+score+' asteroids out of orbit.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#050510');
    var i;
    for(i=0;i<rocks.length;i++){ var r=rocks[i]; circ(ctx,r.x,r.y,r.r,'#8a8d93'); circ(ctx,r.x-r.r*0.3,r.y-r.r*0.2,r.r*0.25,'#6e7176'); }
    for(i=0;i<bullets.length;i++){ box(ctx,bullets[i].x-2,bullets[i].y-8,4,14,'#7df9ff'); }
    if(!(invuln>0&&Math.floor(elapsed/120)%2===0)){
      box(ctx,sx-22,sy-8,44,20,'#27ae60');
      box(ctx,sx-22,sy-16,44,10,'#f1c40f');
      circ(ctx,sx-14,sy+14,6,'#111111'); circ(ctx,sx+14,sy+14,6,'#111111');
    }
    hud(api,score,'Lives: '+lives);
    api.text('SPACE — no traffic jams here',240,30,15,'#cbd5e1','center');
    if(state==='start'){ startOv(api,'RICKSHAW IN SPACE','Your rickshaw fires on its own — steer with arrows or tap.','Big rocks split in two. 3 hits and the trip is over.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ stx=clamp(stx-40,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ stx=clamp(stx+40,30,450); }
      else if(k==='ArrowUp'||k==='w'||k==='W'){ sty=clamp(sty-40,120,440); }
      else if(k==='ArrowDown'||k==='s'||k==='S'){ sty=clamp(sty+40,120,440); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(x,30,450); sty=clamp(y,120,440);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(stx+dx,30,450); sty=clamp(sty+dy,120,440);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(invuln>0){ invuln-=dt; }
    sx+=(stx-sx)*0.3; sy+=(sty-sy)*0.3;
    spawnT+=dt; fireT+=dt;
    if(spawnT>650){ spawnT=0; rocks.push({x:rnd(30,450),y:-30,r:26,vy:rnd(0.08,0.14),vx:rnd(-0.04,0.04)}); }
    if(fireT>230){ fireT=0; bullets.push({x:sx,y:sy-20}); api.beep(920,0.04); }
    var i,j;
    for(i=bullets.length-1;i>=0;i--){
      bullets[i].y-=0.6*dt;
      if(bullets[i].y<0){ bullets.splice(i,1); continue; }
      for(j=rocks.length-1;j>=0;j--){
        var r=rocks[j];
        var dx=bullets[i].x-r.x, dy=bullets[i].y-r.y;
        if(dx*dx+dy*dy<(r.r+6)*(r.r+6)){
          bullets.splice(i,1);
          if(r.r>18){
            rocks.push({x:r.x-12,y:r.y,r:14,vy:r.vy+0.02,vx:-0.06});
            rocks.push({x:r.x+12,y:r.y,r:14,vy:r.vy+0.02,vx:0.06});
          }
          rocks.splice(j,1); add(1); api.beep(760,0.06);
          break;
        }
      }
    }
    for(i=rocks.length-1;i>=0;i--){
      var rk=rocks[i]; rk.y+=rk.vy*dt; rk.x+=rk.vx*dt;
      rk.x+=(sx-rk.x)*0.0009*dt;
      if(rk.x<10){ rk.x=10; rk.vx=Math.abs(rk.vx); }
      if(rk.x>470){ rk.x=470; rk.vx=-Math.abs(rk.vx); }
      if(rk.y>500){ rocks.splice(i,1); continue; }
      var ddx=sx-rk.x, ddy=sy-rk.y;
      if(invuln<=0&&ddx*ddx+ddy*ddy<(rk.r+20)*(rk.r+20)){
        rocks.splice(i,1); lives--; invuln=1300; api.beep(150,0.25,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    draw();
  });
});

/* 13. Monsoon Invaders */
addGame('arc-monsoon-invaders','Monsoon Invaders','Shoot down the rain-cloud invaders before they reach the city.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3,wave=1;
  var sx=240,stx=240,bullets=[],rain=[],clouds=[],fireT=0,elapsed=0,invuln=0,cdir=1;
  function buildWave(){
    clouds=[]; var i,j;
    for(i=0;i<3;i++) for(j=0;j<5;j++){
      clouds.push({x:80+j*80,y:70+i*48,drop:rnd(1200,3000)});
    }
  }
  buildWave();
  function end(){ if(over)return; over=true; state='over'; api.over('The monsoon flooded the city!','You shot down clouds worth '+score+' points across '+wave+' wave(s).'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#1c2b4a');
    box(ctx,0,440,480,40,'#2e4a2e');
    var i;
    for(i=0;i<clouds.length;i++){
      var c=clouds[i];
      circ(ctx,c.x,c.y,18,'#5b6b7a'); circ(ctx,c.x-16,c.y+6,13,'#5b6b7a'); circ(ctx,c.x+16,c.y+6,13,'#5b6b7a');
      circ(ctx,c.x-6,c.y+2,3,'#1c2b4a'); circ(ctx,c.x+7,c.y+2,3,'#1c2b4a');
    }
    for(i=0;i<bullets.length;i++){ box(ctx,bullets[i].x-2,bullets[i].y-8,4,14,'#ffd23f'); }
    for(i=0;i<rain.length;i++){ box(ctx,rain[i].x-1,rain[i].y,3,12,'#7ec8f7'); }
    box(ctx,sx-20,412,40,20,'#2dd4bf'); box(ctx,sx-8,398,16,16,'#2dd4bf');
    hud(api,score,'Lives: '+lives+'  Wave: '+wave);
    if(state==='start'){ startOv(api,'MONSOON INVADERS','Your umbrella cannon fires on its own — just steer.','Shoot clouds (+1). Dodge the rain. Clear a wave for +5.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ stx=clamp(stx-40,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ stx=clamp(stx+40,30,450); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(x,30,450);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(stx+dx,30,450);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(invuln>0){ invuln-=dt; }
    sx+=(stx-sx)*0.35;
    fireT+=dt;
    if(fireT>250){ fireT=0; bullets.push({x:sx,y:394}); api.beep(920,0.04); }
    var i,j,hitEdge=false;
    for(i=0;i<clouds.length;i++){
      var c=clouds[i];
      c.x+=cdir*(0.05+wave*0.012)*dt; c.drop-=dt;
      if(c.x<40||c.x>440){ hitEdge=true; }
      if(c.drop<=0){ c.drop=rnd(1500,3000); rain.push({x:c.x,y:c.y+14,vy:0.26}); }
    }
    if(hitEdge){ cdir*=-1; for(i=0;i<clouds.length;i++){ clouds[i].y+=18; } }
    for(i=bullets.length-1;i>=0;i--){
      bullets[i].y-=0.55*dt;
      if(bullets[i].y<0){ bullets.splice(i,1); continue; }
      for(j=clouds.length-1;j>=0;j--){
        var cl=clouds[j];
        if(Math.abs(bullets[i].x-cl.x)<26&&Math.abs(bullets[i].y-cl.y)<20){
          clouds.splice(j,1); bullets.splice(i,1); add(1); api.beep(760,0.06); break;
        }
      }
    }
    for(i=rain.length-1;i>=0;i--){
      var rn=rain[i]; rn.y+=rn.vy*dt;
      if(rn.y>480){ rain.splice(i,1); continue; }
      if(invuln<=0&&Math.abs(rn.x-sx)<18&&Math.abs(rn.y-412)<22){
        rain.splice(i,1); lives--; invuln=1200; api.beep(150,0.25,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    for(i=clouds.length-1;i>=0;i--){
      if(clouds[i].y>400){
        clouds.splice(i,1); lives--; api.beep(170,0.25,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    if(clouds.length===0){
      wave++; add(5); api.beep(990,0.12); buildWave();
    }
    draw();
  });
});

/* 14. Garden Centipede */
addGame('arc-centipede','Garden Centipede','Shoot the centipede before it reaches your flowers.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0;
  var sx=240,stx=240,bullets=[],fireT=0,elapsed=0,wave=1;
  var segs=[],mush=[],dir=1;
  function build(){
    segs=[]; var i;
    var startY=Math.min(200,70+(wave-1)*40);
    for(i=0;i<10;i++){ segs.push({x:240-i*22,y:startY}); }
    mush=[];
    for(i=0;i<8;i++){ mush.push({x:irnd(2,20)*22,y:irnd(6,16)*22}); }
  }
  build();
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#2e7d32');
    box(ctx,0,440,480,40,'#8d6e63');
    var i;
    for(i=0;i<mush.length;i++){ circ(ctx,mush[i].x,mush[i].y,11,'#d7ccc8'); circ(ctx,mush[i].x,mush[i].y,5,'#ef5350'); }
    for(i=0;i<segs.length;i++){ circ(ctx,segs[i].x,segs[i].y,11,i===0?'#d32f2f':'#ff7043'); }
    for(i=0;i<bullets.length;i++){ box(ctx,bullets[i].x-2,bullets[i].y-8,4,14,'#ffd23f'); }
    box(ctx,sx-18,412,36,18,'#8e44ad'); box(ctx,sx-6,400,12,14,'#8e44ad');
    hud(api,score,'Wave: '+wave+'  Garden defence');
    if(state==='start'){ startOv(api,'GARDEN CENTIPEDE','Your sprayer fires on its own — steer with arrows or tap.','Hit a segment (+1) and it turns into a mushroom. Do not let it reach the flowers.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ stx=clamp(stx-40,30,450); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ stx=clamp(stx+40,30,450); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(x,30,450);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      stx=clamp(stx+dx,30,450);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    sx+=(stx-sx)*0.35;
    fireT+=dt;
    if(fireT>280){ fireT=0; bullets.push({x:sx,y:396}); api.beep(920,0.04); }
    var i,j;
    if(segs.length>0){
      var head=segs[0];
      var cSpeed=0.20+(10-segs.length)*0.02;
      var step=cSpeed*dt*dir;
      var nx=head.x+step;
      if(nx<24||nx>456){ dir*=-1; for(i=0;i<segs.length;i++){ segs[i].y+=30; } }
      else {
        var prevX=head.x, prevY=head.y;
        head.x=nx;
        for(i=1;i<segs.length;i++){
          var ox=segs[i].x, oy=segs[i].y;
          segs[i].x=prevX; segs[i].y=prevY;
          prevX=ox; prevY=oy;
        }
      }
      for(i=0;i<segs.length;i++){
        if(segs[i].y>400){ end('The centipede ate the flowers!','You blasted '+score+' segments before the garden fell.'); return; }
        if(Math.abs(segs[i].x-sx)<24&&Math.abs(segs[i].y-412)<24){ end('The centipede reached you!','You blasted '+score+' segments. The flowers will grow back.'); return; }
      }
    }
    for(i=bullets.length-1;i>=0;i--){
      bullets[i].y-=0.55*dt;
      if(bullets[i].y<0){ bullets.splice(i,1); continue; }
      var consumed=false;
      for(j=segs.length-1;j>=0;j--){
        var sg=segs[j];
        if(Math.abs(bullets[i].x-sg.x)<16&&Math.abs(bullets[i].y-sg.y)<16){
          mush.push({x:sg.x,y:sg.y});
          segs.splice(j,1); bullets.splice(i,1); add(1); api.beep(760,0.06);
          consumed=true; break;
        }
      }
      if(consumed)continue;
      for(j=mush.length-1;j>=0;j--){
        var m=mush[j];
        if(Math.abs(bullets[i].x-m.x)<14&&Math.abs(bullets[i].y-m.y)<14){
          mush.splice(j,1); bullets.splice(i,1); break;
        }
      }
    }
    if(segs.length===0){
      add(5); api.beep(990,0.12); wave++; build();
    }
    draw();
  });
});

/* 15. Rooftop Jump */
addGame('arc-rooftop-jump','Rooftop Jump','Bounce ever higher across the Karachi rooftops.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,height=0;
  var px=240,py=400,vy=0,tx=240,plats=[],elapsed=0;
  function makePlat(y){
    return {x:rnd(30,400),y:y,w:rnd(70,100),mv:Math.random()<0.4,dx:(Math.random()<0.5?-1:1)*0.05};
  }
  function build(){
    plats=[{x:180,y:440,w:120,mv:false,dx:0}];
    var y=380;
    while(y>0){ plats.push(makePlat(y)); y-=rnd(65,90); }
  }
  build();
  function end(){ if(over)return; over=true; state='over'; api.over('Down to the street!','You climbed '+score+' metres across the rooftops.'); }
  function add(n){ score=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; vy=-0.80; api.beep(520,0.08); } }
  function draw(){
    api.clear('#f7b733');
    box(ctx,0,0,480,200,'#87ceeb');
    var i;
    for(i=0;i<plats.length;i++){
      var p=plats[i];
      box(ctx,p.x,p.y,p.w,16,'#8d6e63');
      box(ctx,p.x+6,p.y-22,20,22,'#a1887f');
      box(ctx,p.x+p.w-30,p.y-14,18,14,'#a1887f');
    }
    circ(ctx,px,py-14,12,'#f1c27d');
    box(ctx,px-10,py-4,20,16,'#0e6b5e');
    hud(api,score,'Height');
    if(state==='start'){ startOv(api,'ROOFTOP JUMP','You bounce on your own — steer left and right.','Land on the rooftops to climb higher. A roof crumbles after 3 bounces — keep moving or fall.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ tx=clamp(tx-44,20,460); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ tx=clamp(tx+44,20,460); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(x,20,460);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      tx=clamp(tx+dx,20,460);
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    px+=(tx-px)*0.3;
    if(px<12){ px=12; } if(px>468){ px=468; }
    var oldY=py;
    vy+=0.0016*dt; py+=vy*dt;
    var i,p;
    if(vy>0){
      for(i=0;i<plats.length;i++){
        p=plats[i];
        if(oldY+4<=p.y&&py+4>=p.y&&px>p.x-8&&px<p.x+p.w+8){
          py=p.y-4; vy=-0.80; api.beep(620,0.05);
          p.uses=(p.uses||0)+1;
          if(p.uses>=3){ plats.splice(i,1); }
          break;
        }
      }
    }
    if(py<180){
      var shift=180-py; py=180; height+=shift;
      add(Math.floor(height/10));
      for(i=0;i<plats.length;i++){ plats[i].y+=shift; }
    }
    for(i=0;i<plats.length;i++){
      p=plats[i];
      if(p.mv){ p.x+=p.dx*dt; if(p.x<10){ p.x=10; p.dx=Math.abs(p.dx); } if(p.x+p.w>470){ p.x=470-p.w; p.dx=-Math.abs(p.dx); } }
    }
    for(i=plats.length-1;i>=0;i--){
      if(plats[i].y>500){ plats.splice(i,1); }
    }
    while(plats.length<7){
      var topY=500;
      for(i=0;i<plats.length;i++){ if(plats[i].y<topY){ topY=plats[i].y; } }
      plats.push(makePlat(topY-rnd(65,90)));
    }
    if(py>500){ end(); return; }
    draw();
  });
});

/* 16. Faisal Racer */
addGame('arc-faisal-racer','Faisal Racer','Top-down street racing — overtake cars and dodge the buses.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3;
  var lane=1,lanes=[110,240,370],px=240,traffic=[],spawnT=0,elapsed=0,invuln=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Pile-up on Faisal!','You overtook '+score+' cars before the traffic won.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#20242a');
    box(ctx,40,0,400,480,'#3a3f47');
    var off=(elapsed*0.35)%80, y;
    ctx.fillStyle='#ffd23f';
    for(y=-80+off;y<480;y+=80){ ctx.fillRect(172,y,6,40); ctx.fillRect(302,y,6,40); }
    var i;
    for(i=0;i<traffic.length;i++){
      var t=traffic[i], h=t.bus?88:62;
      box(ctx,t.x-23,t.y-h/2,46,h,t.bus?'#c0392b':'#7f8c8d');
      box(ctx,t.x-19,t.y-h/2+10,38,14,'#aed6f1');
      circ(ctx,t.x-15,t.y+h/2-4,6,'#111111'); circ(ctx,t.x+15,t.y+h/2-4,6,'#111111');
    }
    if(!(invuln>0&&Math.floor(elapsed/120)%2===0)){
      box(ctx,px-23,380,46,44,'#e74c3c');
      box(ctx,px-19,392,38,12,'#aed6f1');
      circ(ctx,px-15,424,7,'#111111'); circ(ctx,px+15,424,7,'#111111');
      circ(ctx,px-18,382,3,'#fff176'); circ(ctx,px+18,382,3,'#fff176');
    }
    hud(api,score,'Lives: '+lives+'  Overtakes');
    if(state==='start'){ startOv(api,'FAISAL RACER','Arrows or tap a lane to steer. Pass a car for +1.','Buses are long — give them room. 3 crashes end the race.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ lane=Math.max(0,lane-1); }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ lane=Math.min(2,lane+1); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x))return;
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      lane=x<175?0:(x<305?1:2);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      if(state!=='play')return;
      if(dx>20){ lane=Math.min(2,lane+1); } else if(dx<-20){ lane=Math.max(0,lane-1); }
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(invuln>0){ invuln-=dt; }
    px+=(lanes[lane]-px)*0.3;
    spawnT+=dt;
    if(spawnT>800){ spawnT=0; traffic.push({x:lanes[irnd(0,2)],y:-70,bus:Math.random()<0.25,sp:rnd(0.20,0.30)}); }
    var i;
    for(i=traffic.length-1;i>=0;i--){
      var t=traffic[i]; t.y+=t.sp*dt;
      if(t.y>540){ traffic.splice(i,1); add(1); api.beep(700,0.05); continue; }
      if(invuln<=0&&lanes[lane]===t.x&&Math.abs(t.y-400)<56){
        traffic.splice(i,1); lives--; invuln=1200; api.beep(150,0.25,'sawtooth');
        if(lives<=0){ end(); return; }
      }
    }
    draw();
  });
});

/* 17. Eid Balloons */
addGame('arc-balloon-pop','Eid Balloons','Pop balloons for points — never pop a black one.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0,lives=3,misses=0,timeLeft=30000;
  var balloons=[],spawnT=0,elapsed=0;
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#b3e5fc');
    box(ctx,0,430,480,50,'#66bb6a');
    var i;
    for(i=0;i<balloons.length;i++){
      var b=balloons[i];
      ctx.fillStyle=b.black?'#222222':(b.gold?'#ffd23f':b.color);
      ctx.beginPath(); ctx.ellipse(b.x,b.y,18,23,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='#888888'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(b.x,b.y+23); ctx.lineTo(b.x+4,b.y+44); ctx.stroke();
    }
    hud(api,score,'Lives: '+lives+'  Time: '+Math.max(0,Math.ceil(timeLeft/1000))+'s');
    api.text('Eid Mubarak!',240,30,20,'#d32f2f','center');
    if(state==='start'){ startOv(api,'EID BALLOONS','Tap balloons to pop them (+1, gold +3).','30 seconds on the clock. Never pop a black balloon — 3 black pops end the party.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play'||over)return;
      var i;
      for(i=balloons.length-1;i>=0;i--){
        var b=balloons[i], dx=(x-b.x)/20, dy=(y-b.y)/25;
        if(dx*dx+dy*dy<1.4){
          balloons.splice(i,1);
          if(b.black){
            lives--; api.beep(140,0.3,'sawtooth');
            if(lives<=0){ end('You popped a black balloon!','You popped '+score+' balloons before the black one burst the party.'); }
          } else {
            add(b.gold?3:1); api.beep(820,0.06);
          }
          return;
        }
      }
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{ if(state==='start'){ start(); } }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    timeLeft-=dt;
    if(timeLeft<=0){ end('Time is up!','You popped '+score+' balloons in 30 seconds. Eid Mubarak!'); return; }
    spawnT+=dt;
    var gap=Math.max(420,680-elapsed*0.003);
    if(spawnT>gap){
      spawnT=0;
      var roll=Math.random();
      balloons.push({x:rnd(40,440),y:500,vy:-rnd(0.06,0.10),black:roll<0.18,gold:roll>=0.18&&roll<0.30,color:['#e74c3c','#9b59b6','#3498db','#2ecc71'][irnd(0,3)]});
    }
    var i;
    for(i=balloons.length-1;i>=0;i--){
      var b=balloons[i]; b.y+=b.vy*dt;
      if(b.y<-30){
        var wasNormal=!b.black;
        balloons.splice(i,1);
        if(wasNormal){ misses++; }
      }
    }
    draw();
  });
});

/* 18. Whack-a-Rat */
addGame('arc-whack-rat','Whack-a-Rat','Whack the rats popping out of the dhaba floor before they vanish.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0;
  var rats=[],spawnT=0,elapsed=0,timeLeft=20000;
  var holes=[];
  var r,c;
  for(r=0;r<3;r++) for(c=0;c<3;c++){ holes.push({x:110+c*130,y:150+r*110}); }
  function end(){ if(over)return; over=true; state='over'; api.over("Time's up at the dhaba!",'You whacked '+score+' points worth of rats in 20 seconds.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function draw(){
    api.clear('#8d6e63');
    box(ctx,0,0,480,90,'#6d4c41');
    api.text('DHABA FLOOR',240,40,20,'#ffffff','center');
    var i;
    for(i=0;i<holes.length;i++){
      circ(ctx,holes[i].x,holes[i].y,34,'#3e2723');
      circ(ctx,holes[i].x,holes[i].y,26,'#1a1a1a');
    }
    for(i=0;i<rats.length;i++){
      var rt=rats[i];
      circ(ctx,rt.x,rt.y-10,22,rt.gold?'#ffd23f':'#9e9e9e');
      circ(ctx,rt.x-8,rt.y-18,4,'#222222'); circ(ctx,rt.x+8,rt.y-18,4,'#222222');
      circ(ctx,rt.x-18,rt.y-28,7,'#9e9e9e'); circ(ctx,rt.x+18,rt.y-28,7,'#9e9e9e');
      circ(ctx,rt.x,rt.y+8,4,'#ff8a80');
    }
    box(ctx,40,440,400,12,'#5d4037');
    box(ctx,40,440,400*Math.max(0,timeLeft/20000),12,'#ffd23f');
    hud(api,score,'Time: '+Math.max(0,Math.ceil(timeLeft/1000))+'s');
    if(state==='start'){ startOv(api,'WHACK-A-RAT','Tap a rat to whack it (+1, gold rat +3).','You have 20 seconds — whack as many as you can!'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#ff6b6b','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      if(state!=='play'||over)return;
      var i;
      for(i=rats.length-1;i>=0;i--){
        var rt=rats[i], dx=x-rt.x, dy=y-rt.y;
        if(dx*dx+dy*dy<44*44){
          rats.splice(i,1); add(rt.gold?3:1); api.beep(760,0.07); return;
        }
      }
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{ if(state==='start'){ start(); } }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    timeLeft-=dt;
    if(timeLeft<=0){ end(); return; }
    spawnT+=dt;
    if(spawnT>600&&rats.length<2){
      spawnT=0;
      var freeHoles=holes.filter(function(h){
        for(var k=0;k<rats.length;k++){ if(rats[k].x===h.x&&rats[k].y===h.y){ return false; } }
        return true;
      });
      if(freeHoles.length>0){
        var h=freeHoles[irnd(0,freeHoles.length-1)];
        rats.push({x:h.x,y:h.y,t:0,gold:Math.random()<0.15});
      }
    }
    var i;
    for(i=rats.length-1;i>=0;i--){ rats[i].t+=dt; if(rats[i].t>1000){ rats.splice(i,1); } }
    draw();
  });
});

/* 19. Clifton Jetpack */
addGame('arc-jetpack','Clifton Jetpack','Fly the jetpack past kites and billboards without crashing.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0;
  var py=240,vy=0,obs=[],spawnT=0,distT=0,elapsed=0,thrustT=0;
  function end(){ if(over)return; over=true; state='over'; api.over('Crash landing at Clifton!','You flew for '+score+' points past the kites and billboards.'); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function thrust(){ if(state==='play'&&!over){ vy=-0.62; thrustT=180; api.beep(700,0.05); } }
  function draw(){
    api.clear('#87ceeb');
    circ(ctx,420,60,26,'#fff176');
    box(ctx,0,440,480,40,'#f4d58d');
    var i;
    for(i=0;i<obs.length;i++){
      var o=obs[i];
      if(o.kind==='kite'){
        ctx.fillStyle='#e74c3c';
        ctx.beginPath(); ctx.moveTo(o.x,o.y-20); ctx.lineTo(o.x+16,o.y); ctx.lineTo(o.x,o.y+20); ctx.lineTo(o.x-16,o.y); ctx.closePath(); ctx.fill();
      } else {
        box(ctx,o.x-4,o.y,40,90,'#7c3aed');
        api.text('SALE',o.x+16,o.y+45,13,'#ffffff','center');
      }
    }
    box(ctx,104,py-6,16,24,'#616161');
    circ(ctx,120,py-16,11,'#f1c27d');
    box(ctx,110,py-6,20,18,'#0e6b5e');
    if(thrustT>0){
      ctx.fillStyle='#ff9800';
      ctx.beginPath(); ctx.moveTo(112,py+14); ctx.lineTo(128,py+14); ctx.lineTo(120,py+30); ctx.closePath(); ctx.fill();
    }
    hud(api,score,'Clifton Beach');
    if(state==='start'){ startOv(api,'CLIFTON JETPACK','Space or tap to fire the jetpack. Let go to fall.','Fly through the gaps between kites and billboards. One crash ends it.'); }
    if(state==='over'){ api.text('GAME OVER',240,220,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'||k==='ArrowUp'||k==='w'||k==='W'){ if(state==='start'){ start(); } else { thrust(); } return; }
      if(state==='start'){ start(); }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(state==='start'){ start(); return; }
      thrust();
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{
      if(state==='start'){ start(); return; }
      thrust();
    }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt; if(thrustT>0){ thrustT-=dt; }
    spawnT+=dt; distT+=dt;
    if(spawnT>1400){ spawnT=0; obs.push({x:500,y:rnd(80,360),kind:Math.random()<0.5?'kite':'board'}); }
    if(distT>500){ distT=0; add(1); }
    vy+=0.0016*dt; py+=vy*dt;
    if(py<14||py>436){ end(); return; }
    var i;
    for(i=obs.length-1;i>=0;i--){
      var o=obs[i]; o.x-=0.24*dt;
      if(o.x<-60){ obs.splice(i,1); continue; }
      if(o.kind==='kite'){
        if(Math.abs(o.x-120)<28&&Math.abs(o.y-py)<30){ end(); return; }
      } else {
        if(o.x>96&&o.x<144&&py+12>o.y&&py-12<o.y+90){ end(); return; }
      }
    }
    draw();
  });
});

/* 20. Golgappa Cannon */
addGame('arc-golgappa-cannon','Golgappa Cannon','Aim the cannon and knock the golgappas off the stand.',function(api){
  var ctx=api.ctx;
  var state='start',over=false,score=0;
  var balls=12,ballsInFlight=[],angle=-Math.PI/2,goals=[],elapsed=0;
  var r,c;
  for(r=0;r<3;r++) for(c=0;c<6;c++){ goals.push({x:70+c*68,y:120+r*70,alive:true}); }
  function end(t,s){ if(over)return; over=true; state='over'; api.over(t,s); }
  function add(n){ score+=n; api.score(score); }
  function start(){ if(state==='start'){ state='play'; api.beep(520,0.08); } }
  function remaining(){ var n=0,i; for(i=0;i<goals.length;i++){ if(goals[i].alive){ n++; } } return n; }
  function fire(tx,ty){
    if(state!=='play'||over||balls<=0)return;
    var dx=tx-240, dy=ty-430;
    if(dx===0&&dy===0){ dx=0; dy=-1; }
    var len=Math.sqrt(dx*dx+dy*dy);
    angle=Math.atan2(dy,dx);
    balls--;
    ballsInFlight.push({x:240,y:420,vx:dx/len*0.9,vy:dy/len*0.9});
    api.beep(300,0.1,'sawtooth');
    checkEnd();
  }
  function checkEnd(){
    if(over)return;
    if(remaining()===0){ end('Every golgappa is down!','You knocked all 18 golgappas off with '+balls+' balls to spare. Score: '+score+'.'); return; }
    if(balls<=0&&ballsInFlight.length===0){ end('Out of cannonballs!','You knocked down '+score+' of 18 golgappas. The stand still stands.'); }
  }
  function draw(){
    api.clear('#f5e6c8');
    box(ctx,0,0,480,60,'#8d6e63');
    api.text('GOLGAPPA STAND',240,30,18,'#ffffff','center');
    var i;
    for(i=0;i<3;i++){ box(ctx,40,132+i*70,400,8,'#a1887f'); }
    for(i=0;i<goals.length;i++){
      var g=goals[i];
      if(!g.alive)continue;
      circ(ctx,g.x,g.y,17,'#d98e32');
      circ(ctx,g.x,g.y,6,'#8d5a1d');
    }
    for(i=0;i<ballsInFlight.length;i++){ circ(ctx,ballsInFlight[i].x,ballsInFlight[i].y,7,'#333333'); }
    ctx.strokeStyle='#333333'; ctx.lineWidth=10;
    ctx.beginPath(); ctx.moveTo(240,430); ctx.lineTo(240+Math.cos(angle)*44,430+Math.sin(angle)*44); ctx.stroke();
    circ(ctx,240,430,22,'#444444');
    circ(ctx,240,430,10,'#222222');
    hud(api,score,'Balls: '+balls+'  Left: '+remaining());
    if(state==='start'){ startOv(api,'GOLGAPPA CANNON','Tap where you want to shoot — the cannon fires there.','Knock all 18 golgappas off the stand. You have 12 balls.'); }
    if(state==='over'){ api.text('GAME OVER',240,240,30,'#d32f2f','center'); }
  }
  api.key(function(e){
    try{
      var k=e&&e.key; if(!k)return;
      if(k===' '||k==='Enter'){ if(state==='start'){ start(); } else { fire(240+Math.cos(angle)*200,430+Math.sin(angle)*200); } return; }
      if(state==='start'){ start(); }
      if(state!=='play')return;
      if(k==='ArrowLeft'||k==='a'||k==='A'){ angle-=0.12; }
      else if(k==='ArrowRight'||k==='d'||k==='D'){ angle+=0.12; }
      else if(k==='ArrowUp'||k==='w'||k==='W'){ angle=-Math.PI/2; }
    }catch(err){}
  });
  api.click(function(x,y){
    try{
      if(typeof x!=='number'||isNaN(x)||typeof y!=='number'||isNaN(y))return;
      if(state==='start'){ start(); return; }
      fire(x,y);
    }catch(err){}
  });
  api.touch(function(dx,dy){
    try{ if(state==='start'){ start(); } }catch(err){}
  });
  draw();
  api.loop(function(dt){
    if(over||state!=='play'){ draw(); return; }
    elapsed+=dt;
    var i,j;
    for(i=ballsInFlight.length-1;i>=0;i--){
      var b=ballsInFlight[i];
      b.vy+=0.0004*dt; b.x+=b.vx*dt; b.y+=b.vy*dt;
      var hit=false;
      for(j=0;j<goals.length;j++){
        var g=goals[j];
        if(!g.alive)continue;
        var dx=b.x-g.x, dy=b.y-g.y;
        if(dx*dx+dy*dy<24*24){
          g.alive=false; add(1); api.beep(760,0.07); hit=true; break;
        }
      }
      if(hit){ ballsInFlight.splice(i,1); checkEnd(); if(over)return; continue; }
      if(b.x<-10||b.x>490||b.y<-10||b.y>490){ ballsInFlight.splice(i,1); checkEnd(); if(over)return; }
    }
    draw();
  });
});

})();
