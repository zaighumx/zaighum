// Board & Card games for zaighum.co Play page — 14 games vs a simple computer.
// All state lives inside play(); all computer turns are driven by loop dt.
(function(){
'use strict';
var SUITS=['\u2660','\u2665','\u2666','\u2663'];
var RANKS=['','A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=(Math.random()*(i+1))|0;var t=a[i];a[i]=a[j];a[j]=t;}return a;}
function rnd(n){return (Math.random()*n)|0;}
function inR(x,y,rx,ry,rw,rh){return x>=rx&&x<rx+rw&&y>=ry&&y<ry+rh;}
function mkDeck(){var d=[];for(var s=0;s<4;s++)for(var r=1;r<=13;r++)d.push({r:r,s:s});return shuffle(d);}
function cardVal(c){return c.r===1?14:c.r;}
function btn(api,x,y,w,h,label,fill,fg){var c=api.ctx;c.fillStyle=fill;c.fillRect(x,y,w,h);c.strokeStyle='rgba(0,0,0,0.4)';c.lineWidth=2;c.strokeRect(x+1,y+1,w-2,h-2);c.fillStyle=fg||'#ffffff';c.font='bold 18px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x+w/2,y+h/2+1);}
function startScr(api,title,lines){api.clear('#0f2a3d');var c=api.ctx;c.fillStyle='#ffd166';c.font='bold 28px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(title,240,80);c.fillStyle='#ffffff';c.font='16px sans-serif';for(var i=0;i<lines.length;i++)c.fillText(lines[i],240,140+i*30);c.fillStyle='#ffd166';c.font='bold 19px sans-serif';c.fillText('Tap, click or press Space to start',240,400);}
function header(api,title,score){api.clear('#0f2a3d');var c=api.ctx;c.fillStyle='#ffd166';c.font='bold 20px sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(title,14,24);c.fillStyle='#ffffff';c.textAlign='right';c.fillText('Score: '+score,466,24);}
function msgLine(api,msg,y){var c=api.ctx;c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(msg,240,y||452);}
function cardDraw(api,x,y,w,h,card,down){var c=api.ctx;c.fillStyle=down?'#274b8f':'#ffffff';c.fillRect(x,y,w,h);c.strokeStyle='#333333';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,w-1,h-1);if(down){c.fillStyle='#ffd166';c.font='bold 16px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Z',x+w/2,y+h/2);return;}var red=(card.s===1||card.s===2);c.fillStyle=red?'#c0392b':'#222222';c.font='bold '+Math.max(12,((w*0.42)|0))+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(RANKS[card.r],x+w/2,y+h/2-((h*0.18)|0));c.font=((w*0.4)|0)+'px sans-serif';c.fillText(SUITS[card.s],x+w/2,y+h/2+((h*0.2)|0));}
function overScr(api,title,msg){var c=api.ctx;c.fillStyle='rgba(0,0,0,0.5)';c.fillRect(0,0,480,480);c.fillStyle='#ffd166';c.font='bold 30px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(title,240,215);c.fillStyle='#ffffff';c.font='18px sans-serif';c.fillText(msg,240,255);c.font='15px sans-serif';c.fillText('Tap Play Again on the hub card to retry.',240,290);}
function reg(id,name,desc,play){window.ZGAMES=window.ZGAMES||[];window.ZGAMES.push({id:id,name:name,tag:'Board & Cards',desc:desc,play:play});}

// ---------- 1. Tic-Tac-Toe ----------
function playTTT(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='You are X. Three in a row wins!';
 var board=[0,0,0,0,0,0,0,0,0],aiT=0,aiWait=false;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function lineWin(b){var L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];for(var i=0;i<L.length;i++){var a=L[i][0],c=L[i][1],d=L[i][2];if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];}return 0;}
 function full(b){for(var i=0;i<9;i++)if(!b[i])return false;return true;}
 function finishMove(){var w=lineWin(board);if(w===2){msg='Computer wins!';end('Computer wins','Three in a row for O. Try again!');}else if(full(board)){msg='It is a draw.';end('Draw!','Nobody got three in a row.');}else msg='Your turn — you are X';}
 function aiMove(){var i;
  for(i=0;i<9;i++){if(!board[i]){board[i]=2;if(lineWin(board)===2){finishMove();return;}board[i]=0;}}
  for(i=0;i<9;i++){if(!board[i]){board[i]=1;if(lineWin(board)===1){board[i]=2;finishMove();return;}board[i]=0;}}
  var empt=[];for(i=0;i<9;i++)if(!board[i])empt.push(i);
  if(empt.length)board[empt[rnd(empt.length)]]=2;
  finishMove();}
 function place(i){if(state!=='play'||aiWait||board[i])return;board[i]=1;score+=1;api.score(score);var w=lineWin(board);if(w===1){score+=10;api.score(score);msg='You win!';end('You win!','Three in a row — brilliant!');return;}if(full(board)){msg='It is a draw.';end('Draw!','Nobody got three in a row.');return;}msg='Computer is thinking...';aiWait=true;aiT=0;}
 function draw(){header(api,'Tic-Tac-Toe',score);
  if(state==='start'){startScr(api,'Tic-Tac-Toe',['Beat the computer at noughts and crosses.','You are X and go first. Tap a square','or press 1-9 to place your X.','Three in a row wins!']);return;}
  var c=ctx,x0=60,y0=60,cs=120,i,k;
  c.strokeStyle='#ffffff';c.lineWidth=3;
  for(i=1;i<3;i++){c.beginPath();c.moveTo(x0+i*cs,y0);c.lineTo(x0+i*cs,y0+3*cs);c.stroke();c.beginPath();c.moveTo(x0,y0+i*cs);c.lineTo(x0+3*cs,y0+i*cs);c.stroke();}
  for(k=0;k<9;k++){var cx=x0+(k%3)*cs+cs/2,cy=y0+((k/3)|0)*cs+cs/2;
   if(board[k]===1){c.strokeStyle='#ff6b6b';c.lineWidth=8;c.beginPath();c.moveTo(cx-32,cy-32);c.lineTo(cx+32,cy+32);c.moveTo(cx+32,cy-32);c.lineTo(cx-32,cy+32);c.stroke();}
   else if(board[k]===2){c.strokeStyle='#4ecdc4';c.lineWidth=8;c.beginPath();c.arc(cx,cy,34,0,Math.PI*2);c.stroke();}}
  msgLine(api,msg,445);
  if(state==='over')overScr(api,state==='over'?(msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'Draw!')):'',msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=600){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;var cx=((x-60)/120)|0,cy=((y-60)/120)|0;if(cx<0||cx>2||cy<0||cy>2)return;place(cy*3+cx);}catch(e){}});
 api.key(function(e){try{if(ended)return;var k=e&&e.key;if(state==='start'){state='play';draw();return;}if(state!=='play')return;if(k>='1'&&k<='9')place(+k-1);}catch(e){}});
 draw();
}
reg('brd-tictactoe','Tic-Tac-Toe','Beat the computer at noughts and crosses — three in a row wins.',playTTT);

// ---------- 2. Connect Four ----------
function playC4(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='You are red. Drop discs, get four in a row!';
 var R=6,C=7,board=[],r,aiT=0,aiWait=false;
 for(r=0;r<R;r++)board.push([0,0,0,0,0,0,0]);
 var X0=40,CW=400/7,Y0=80,RH=55;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function dropRow(col){for(var rr=R-1;rr>=0;rr--)if(!board[rr][col])return rr;return -1;}
 function winAt(b,side){for(var rr=0;rr<R;rr++)for(var cc=0;cc<C;cc++){if(b[rr][cc]!==side)continue;var dirs=[[0,1],[1,0],[1,1],[1,-1]];for(var d=0;d<4;d++){var ok=true;for(var k=1;k<4;k++){var nr=rr+dirs[d][0]*k,nc=cc+dirs[d][1]*k;if(nr<0||nr>=R||nc<0||nc>=C||b[nr][nc]!==side){ok=false;break;}}if(ok)return true;}}return false;}
 function full(){for(var cc=0;cc<C;cc++)if(dropRow(cc)>=0)return false;return true;}
 function afterMove(side){if(winAt(board,side)){if(side===1){score+=10;api.score(score);msg='You win!';end('You win!','Four in a row — superb!');}else{msg='Computer wins!';end('Computer wins','The computer got four in a row.');}return true;}if(full()){msg='Board full — draw.';end('Draw!','The board is full.');return true;}return false;}
 function aiMove(){var col=-1,cc,rr;
  for(cc=0;cc<C;cc++){rr=dropRow(cc);if(rr<0)continue;board[rr][cc]=2;if(winAt(board,2)){col=cc;board[rr][cc]=0;break;}board[rr][cc]=0;}
  if(col<0)for(cc=0;cc<C;cc++){rr=dropRow(cc);if(rr<0)continue;board[rr][cc]=1;if(winAt(board,1)){col=cc;board[rr][cc]=0;break;}board[rr][cc]=0;}
  if(col<0){var opts=[];for(cc=0;cc<C;cc++)if(dropRow(cc)>=0)opts.push(cc);if(!opts.length)return;col=opts[rnd(opts.length)];}
  board[dropRow(col)][col]=2;if(!afterMove(2))msg='Your turn — tap a column or press 1-7';}
 function playCol(col){if(state!=='play'||aiWait||col<0||col>=C)return;var rr=dropRow(col);if(rr<0)return;board[rr][col]=1;score+=1;api.score(score);if(afterMove(1))return;msg='Computer is thinking...';aiWait=true;aiT=0;}
 function draw(){header(api,'Connect Four',score);
  if(state==='start'){startScr(api,'Connect Four',['Drop your red discs and get four in a row','before the computer does.','Tap a column or press 1-7 to drop.','Four across, down or diagonal wins!']);return;}
  var c=ctx,rr,cc;
  c.fillStyle='#1d4e89';c.fillRect(X0-6,Y0-6,412,342);
  for(rr=0;rr<R;rr++)for(cc=0;cc<C;cc++){var cx=X0+cc*CW+CW/2,cy=Y0+rr*RH+RH/2;
   c.fillStyle=board[rr][cc]===1?'#ff5252':(board[rr][cc]===2?'#ffd166':'#0f2a3d');
   c.beginPath();c.arc(cx,cy,22,0,Math.PI*2);c.fill();
   c.strokeStyle='rgba(255,255,255,0.25)';c.lineWidth=2;c.stroke();}
  msgLine(api,msg,445);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'Draw!'),msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=650){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;if(y<Y0-20||y>Y0+R*RH+10)return;var col=((x-X0)/CW)|0;playCol(col);}catch(e){}});
 api.key(function(e){try{if(ended)return;var k=e&&e.key;if(state==='start'){state='play';draw();return;}if(state!=='play')return;if(k>='1'&&k<='7')playCol(+k-1);}catch(e){}});
 draw();
}
reg('brd-connect4','Connect Four','Drop your discs and get four in a row before the computer does.',playC4);

// ---------- 3. Checkers Lite (6x6) ----------
function playCheckers(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='You are red. Tap one of your pieces, then a highlighted square.';
 var board=[],r,c,aiT=0,aiWait=false,sel=null,must=null;
 for(r=0;r<6;r++){var row=[];for(c=0;c<6;c++){var v=0;if((r+c)%2===1){if(r<2)v=2;else if(r>3)v=1;}row.push(v);}board.push(row);}
 var X0=60,Y0=70,CS=60;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function countPieces(side){var n=0;for(var i=0;i<6;i++)for(var j=0;j<6;j++){var p=board[i][j];if(side===1&&(p===1||p===3))n++;if(side===2&&(p===2||p===4))n++;}return n;}
 function movesFor(b,side){var res=[];
  for(var r2=0;r2<6;r2++)for(var c2=0;c2<6;c2++){var p=b[r2][c2];if(!p)continue;
   var mine=(side===1&&(p===1||p===3))||(side===2&&(p===2||p===4));if(!mine)continue;
   var dirs=[],king=(p===3||p===4);
   if(king||side===1)dirs.push([-1,-1],[-1,1]);
   if(king||side===2)dirs.push([1,-1],[1,1]);
   for(var d=0;d<dirs.length;d++){var dr=dirs[d][0],dc=dirs[d][1];
    var r1=r2+dr,c1=c2+dc;
    if(r1>=0&&r1<6&&c1>=0&&c1<6&&!b[r1][c1])res.push({fr:r2,fc:c2,tr:r1,tc:c1,cap:null});
    var r3=r2+2*dr,c3=c2+2*dc;
    if(r3>=0&&r3<6&&c3>=0&&c3<6&&!b[r3][c3]&&b[r1][c1]){var ep=b[r1][c1];var enemy=(side===1&&(ep===2||ep===4))||(side===2&&(ep===1||ep===3));if(enemy)res.push({fr:r2,fc:c2,tr:r3,tc:c3,cap:{r:r1,c:c1}});}}}
  return res;}
 function applyMove(m,side){var p=board[m.fr][m.fc];board[m.fr][m.fc]=0;if(m.cap)board[m.cap.r][m.cap.c]=0;board[m.tr][m.tc]=p;if(side===1&&m.tr===0&&p===1)board[m.tr][m.tc]=3;if(side===2&&m.tr===5&&p===2)board[m.tr][m.tc]=4;}
 function jumpsFrom(r2,c2,side){var all=movesFor(board,side),out=[];for(var i=0;i<all.length;i++)if(all[i].fr===r2&&all[i].fc===c2&&all[i].cap)out.push(all[i]);return out;}
 function checkEnd(){if(countPieces(2)===0){score+=10;api.score(score);msg='You win!';end('You win!','You captured every computer piece!');return true;}if(countPieces(1)===0){msg='Computer wins!';end('Computer wins','All your pieces were captured.');return true;}return false;}
 function aiMove(){var mv=movesFor(board,2);
  if(!mv.length){score+=10;api.score(score);msg='You win!';end('You win!','The computer has no moves left!');return;}
  var caps=[];for(var i=0;i<mv.length;i++)if(mv[i].cap)caps.push(mv[i]);
  var pool=caps.length?caps:mv;var m=pool[rnd(pool.length)];applyMove(m,2);
  while(m.cap){var more=jumpsFrom(m.tr,m.tc,2);if(!more.length)break;m=more[rnd(more.length)];applyMove(m,2);}
  if(checkEnd())return;
  if(!movesFor(board,1).length){msg='Computer wins!';end('Computer wins','You have no moves left.');return;}
  msg='Your turn — tap a piece, then a square.';}
 function tryDest(rr,cc){if(!sel)return;var all=movesFor(board,1),m=null;
  for(var i=0;i<all.length;i++)if(all[i].fr===sel.r&&all[i].fc===sel.c&&all[i].tr===rr&&all[i].tc===cc)m=all[i];
  if(!m)return;
  if(must&&(sel.r!==must.r||sel.c!==must.c))return;
  applyMove(m,1);score+=1;if(m.cap)score+=5;api.score(score);
  if(m.cap){var more=jumpsFrom(m.tr,m.tc,1);if(more.length){sel={r:m.tr,c:m.tc};must={r:m.tr,c:m.tc};msg='Jump again with the same piece!';draw();return;}}
  sel=null;must=null;if(checkEnd())return;
  if(!movesFor(board,2).length){score+=10;api.score(score);msg='You win!';end('You win!','The computer has no moves left!');return;}
  msg='Computer is thinking...';aiWait=true;aiT=0;}
 function draw(){header(api,'Checkers Lite',score);
  if(state==='start'){startScr(api,'Checkers Lite',['6x6 checkers against the computer.','Tap one of your red pieces, then tap','a square to move. Jump over the','computer to capture. Reach the far','side to crown a king!']);return;}
  var c=ctx,rr,cc;
  for(rr=0;rr<6;rr++)for(cc=0;cc<6;cc++){c.fillStyle=(rr+cc)%2?'#8b5a2b':'#f0d9b5';c.fillRect(X0+cc*CS,Y0+rr*CS,CS,CS);}
  if(sel){c.strokeStyle='#ffd166';c.lineWidth=4;c.strokeRect(X0+sel.c*CS+2,Y0+sel.r*CS+2,CS-4,CS-4);
   var all=movesFor(board,1);for(var i=0;i<all.length;i++)if(all[i].fr===sel.r&&all[i].fc===sel.c){c.fillStyle='rgba(255,209,102,0.5)';c.beginPath();c.arc(X0+all[i].tc*CS+30,Y0+all[i].tr*CS+30,10,0,Math.PI*2);c.fill();}}
  for(rr=0;rr<6;rr++)for(cc=0;cc<6;cc++){var p=board[rr][cc];if(!p)continue;var cx=X0+cc*CS+30,cy=Y0+rr*CS+30;
   c.fillStyle=(p===1||p===3)?'#d63031':'#2d3436';c.beginPath();c.arc(cx,cy,24,0,Math.PI*2);c.fill();
   c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();
   if(p===3||p===4){c.fillStyle='#ffd166';c.font='bold 20px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('K',cx,cy+1);}}
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('You: '+countPieces(1)+' pieces   Computer: '+countPieces(2)+' pieces',14,462);
  msgLine(api,msg,445);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':'Computer wins',msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=700){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play'||aiWait)return;
  var cc=((x-X0)/CS)|0,rr=((y-Y0)/CS)|0;if(cc<0||cc>5||rr<0||rr>5)return;
  var p=board[rr][cc];
  if((p===1||p===3)&&(!must||(must.r===rr&&must.c===cc))){var all=movesFor(board,1),has=false;for(var i=0;i<all.length;i++)if(all[i].fr===rr&&all[i].fc===cc)has=true;if(has){sel={r:rr,c:cc};draw();return;}}
  tryDest(rr,cc);}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-checkers','Checkers Lite','6x6 checkers against the computer — jump to capture, reach the far side to crown a king.',playCheckers);

// ---------- 4. Reversi ----------
function playReversi(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='You are black. Tap a highlighted square to flip discs.';
 var board=[],r,c,aiT=0,aiWait=false;
 for(r=0;r<8;r++){var row=[];for(c=0;c<8;c++)row.push(0);board.push(row);}
 board[3][3]=2;board[3][4]=1;board[4][3]=1;board[4][4]=2;
 var X0=60,Y0=60,CS=45;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function flips(b,r2,c2,side){var other=side===1?2:1,res=[];var dirs=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
  for(var d=0;d<8;d++){var dr=dirs[d][0],dc=dirs[d][1],rr=r2+dr,cc=c2+dc,line=[];
   while(rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr][cc]===other){line.push([rr,cc]);rr+=dr;cc+=dc;}
   if(line.length&&rr>=0&&rr<8&&cc>=0&&cc<8&&b[rr][cc]===side)for(var i=0;i<line.length;i++)res.push(line[i]);}
  return res;}
 function legal(b,side){var m=[];for(var r2=0;r2<8;r2++)for(var c2=0;c2<8;c2++)if(!b[r2][c2]&&flips(b,r2,c2,side).length)m.push([r2,c2]);return m;}
 function countDiscs(side){var n=0;for(var i=0;i<8;i++)for(var j=0;j<8;j++)if(board[i][j]===side)n++;return n;}
 function finishGame(){var p=countDiscs(1),q=countDiscs(2);
  if(p>q){score+=10;api.score(score);msg='You win!';end('You win!','You own the board '+p+'-'+q+'!');}
  else if(q>p){msg='Computer wins!';end('Computer wins','The computer owns the board '+q+'-'+p+'.');}
  else{msg='It is a draw.';end('Draw!','Dead level at '+p+' discs each.');}}
 function aiMove(){var mv=legal(board,2);
  if(!mv.length){var pm=legal(board,1);if(!pm.length){finishGame();return;}msg='Computer has no move — your turn again.';return;}
  var best=null,bn=-1;for(var i=0;i<mv.length;i++){var f=flips(board,mv[i][0],mv[i][1],2).length;if(f>bn){bn=f;best=mv[i];}}
  var fl=flips(board,best[0],best[1],2);board[best[0]][best[1]]=2;for(var j=0;j<fl.length;j++)board[fl[j][0]][fl[j][1]]=2;
  var pm2=legal(board,1);if(!pm2.length){var cm=legal(board,2);if(!cm.length){finishGame();return;}msg='You have no move — computer goes again.';aiWait=true;aiT=0;return;}
  msg='Your turn — tap a highlighted square.';}
 function place(rr,cc){if(state!=='play'||aiWait)return;var fl=flips(board,rr,cc,1);if(!fl.length)return;
  board[rr][cc]=1;for(var i=0;i<fl.length;i++)board[fl[i][0]][fl[i][1]]=1;
  score=countDiscs(1);api.score(score);
  var cm=legal(board,2);if(!cm.length){var pm=legal(board,1);if(!pm.length){finishGame();return;}msg='Computer has no move — go again!';return;}
  msg='Computer is thinking...';aiWait=true;aiT=0;}
 function draw(){header(api,'Reversi',score);
  if(state==='start'){startScr(api,'Reversi',['Flip the discs and own the board.','Tap a highlighted square to place','your black disc and flip the white','discs caught between. Most discs','at the end wins!']);return;}
  var c=ctx,rr,cc;
  c.fillStyle='#0e6b3a';c.fillRect(X0,Y0,360,360);
  c.strokeStyle='rgba(255,255,255,0.35)';c.lineWidth=1;
  for(var i=0;i<=8;i++){c.beginPath();c.moveTo(X0+i*CS,Y0);c.lineTo(X0+i*CS,Y0+360);c.stroke();c.beginPath();c.moveTo(X0,Y0+i*CS);c.lineTo(X0+360,Y0+i*CS);c.stroke();}
  var lm=legal(board,1);
  for(i=0;i<lm.length;i++){c.fillStyle='rgba(255,209,102,0.55)';c.beginPath();c.arc(X0+lm[i][1]*CS+CS/2,Y0+lm[i][0]*CS+CS/2,7,0,Math.PI*2);c.fill();}
  for(rr=0;rr<8;rr++)for(cc=0;cc<8;cc++){var p=board[rr][cc];if(!p)continue;var cx=X0+cc*CS+CS/2,cy=Y0+rr*CS+CS/2;
   c.fillStyle=p===1?'#1a1a1a':'#f5f5f5';c.beginPath();c.arc(cx,cy,19,0,Math.PI*2);c.fill();
   c.strokeStyle='rgba(0,0,0,0.4)';c.lineWidth=1;c.stroke();}
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('You (black): '+countDiscs(1)+'   Computer (white): '+countDiscs(2),14,445);
  msgLine(api,msg,465);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'Draw!'),msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=700){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  var cc=((x-X0)/CS)|0,rr=((y-Y0)/CS)|0;if(cc<0||cc>7||rr<0||rr>7)return;place(rr,cc);}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-reversi','Reversi','Flip the discs and own the board — most discs at the end wins.',playReversi);

// ---------- 5. Snakes & Ladders ----------
var SNAKES={16:6,47:26,49:11,56:53,62:19,64:60,87:24,93:73,95:75,98:78};
var LADDERS={2:38,7:14,8:31,15:26,21:42,28:84,36:44,51:67,71:91,80:100};
function playSnakes(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap or press Space to roll the dice!';
 var pPos=1,cPos=1,turn='P',aiT=0,aiWait=false,dice=0;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function sqCenter(p){var br=((p-1)/10)|0,idx=(p-1)%10;var vc=br%2===0?idx:9-idx,vr=9-br;return {x:40+vc*38+19,y:56+vr*38+19};}
 function roll(side){var d=1+rnd(6);dice=d;var pos=side==='P'?pPos:cPos;var np=pos+d;
  if(np>100){msg=(side==='P'?'You':'Computer')+' rolled '+d+' — need exact 100!';return false;}
  pos=np;var extra='';
  if(SNAKES[pos]){pos=SNAKES[pos];extra=' — snake! Slid down to '+pos;}
  else if(LADDERS[pos]){pos=LADDERS[pos];extra=' — ladder! Climbed to '+pos;}
  if(side==='P'){pPos=pos;score=pPos;api.score(score);}else cPos=pos;
  msg=(side==='P'?'You':'Computer')+' rolled '+d+' → square '+pos+extra;
  if(pos===100){if(side==='P'){score+=20;api.score(score);msg='You win!';end('You win!','You reached square 100 first!');}else{msg='Computer wins!';end('Computer wins','The computer reached square 100 first.');}return true;}
  return false;}
 function draw(){header(api,'Snakes & Ladders',score);
  if(state==='start'){startScr(api,'Snakes & Ladders',['Race to square 100 against the computer.','Tap or press Space to roll the dice.','Ladders lift you up, snakes drop you down.','Exact roll needed to land on 100!']);return;}
  var c=ctx,vr,vc;
  for(vr=0;vr<10;vr++)for(vc=0;vc<10;vc++){var br=9-vr;var num=br*10+(br%2===0?vc+1:10-vc);
   c.fillStyle=(vr+vc)%2?'#e8dcc3':'#f7f0dd';c.fillRect(40+vc*38,56+vr*38,38,38);
   c.fillStyle='#555555';c.font='10px sans-serif';c.textAlign='left';c.textBaseline='top';c.fillText(''+num,40+vc*38+3,56+vr*38+3);}
  var k;
  for(k in SNAKES){var a=sqCenter(+k),b=sqCenter(SNAKES[k]);c.strokeStyle='#d63031';c.lineWidth=3;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();c.fillStyle='#d63031';c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('S',a.x,a.y-10);}
  for(k in LADDERS){var a2=sqCenter(+k),b2=sqCenter(LADDERS[k]);c.strokeStyle='#27ae60';c.lineWidth=3;c.beginPath();c.moveTo(a2.x,a2.y);c.lineTo(b2.x,b2.y);c.stroke();c.fillStyle='#27ae60';c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('L',a2.x,a2.y-10);}
  var pc=sqCenter(pPos),cc2=sqCenter(cPos);
  c.fillStyle='#2d3436';c.beginPath();c.arc(cc2.x+8,cc2.y+8,11,0,Math.PI*2);c.fill();
  c.fillStyle='#f1c40f';c.beginPath();c.arc(pc.x-8,pc.y-8,11,0,Math.PI*2);c.fill();
  c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('Dice: '+(dice||'-')+'   You: '+pPos+'   PC: '+cPos,240,470);
  msgLine(api,msg,450);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':'Computer wins',msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=800){aiWait=false;roll('C');if(!ended){turn='P';if(cPos!==100)msg+=' — your turn!';}}}draw();}catch(e){}});
 function doRoll(){if(state!=='play'||aiWait||turn!=='P')return;var won=roll('P');if(won)return;turn='C';aiWait=true;aiT=0;}
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}doRoll();}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();return;}doRoll();}catch(e){}});
 draw();
}
reg('brd-snakes-ladders','Snakes & Ladders','Race to square 100 against the computer — ladders lift you, snakes drop you.',playSnakes);

// ---------- 6. Ludo Lite ----------
function playLudo(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap or press Space to roll the dice!';
 var pPos=0,cPos=0,turn='P',aiT=0,aiWait=false,dice=0,FIN=30;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function sqCenter(p){if(p<=0)return {x:80,y:412};var idx=p-1,br=(idx/6)|0,off=idx%6;var vc=br%2===0?off:5-off,vr=4-br;return {x:48+vc*64+32,y:70+vr*64+32};}
 function roll(side){var d=1+rnd(6);dice=d;var pos=side==='P'?pPos:cPos;var np=pos+d;
  if(np>FIN){msg=(side==='P'?'You':'Computer')+' rolled '+d+' — need exact '+FIN+'!';return false;}
  pos=np;var extra='';
  if(side==='P'){if(pos===cPos&&cPos>0){cPos=0;extra=' — sent the computer back to start!';}pPos=pos;score=pPos;api.score(score);}
  else{if(pos===pPos&&pPos>0){pPos=0;score=pPos;api.score(score);extra=' — sent you back to start!';}cPos=pos;}
  msg=(side==='P'?'You':'Computer')+' rolled '+d+' → square '+pos+extra;
  if(pos===FIN){if(side==='P'){score+=20;api.score(score);msg='You win!';end('You win!','Your token reached home first!');}else{msg='Computer wins!';end('Computer wins','The computer token reached home first.');}return true;}
  return false;}
 function draw(){header(api,'Ludo Lite',score);
  if(state==='start'){startScr(api,'Ludo Lite',['Race your gold token home before the','computer token gets there. Tap or','press Space to roll the dice. Land on','the computer to send it back to start!','Exact roll needed to reach square 30.']);return;}
  var c=ctx,vr,vc;
  for(vr=0;vr<5;vr++)for(vc=0;vc<6;vc++){var br=4-vr;var num=br*6+(br%2===0?vc+1:6-vc);
   c.fillStyle=(vr+vc)%2?'#dfe6e9':'#ffffff';c.fillRect(48+vc*64,70+vr*64,64,64);
   c.strokeStyle='#b2bec3';c.lineWidth=1;c.strokeRect(48+vc*64+0.5,70+vr*64+0.5,63,63);
   c.fillStyle='#636e72';c.font='13px sans-serif';c.textAlign='left';c.textBaseline='top';c.fillText(''+num,48+vc*64+4,70+vr*64+4);}
  var pc=sqCenter(pPos),cc2=sqCenter(cPos);
  c.fillStyle='#2d3436';c.beginPath();c.arc(cc2.x+10,cc2.y+10,13,0,Math.PI*2);c.fill();c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();
  c.fillStyle='#f1c40f';c.beginPath();c.arc(pc.x-10,pc.y-10,13,0,Math.PI*2);c.fill();c.strokeStyle='#ffffff';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('Dice: '+(dice||'-')+'   You: '+pPos+'/30   Computer: '+cPos+'/30',240,415);
  msgLine(api,msg,445);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':'Computer wins',msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=800){aiWait=false;roll('C');if(!ended)turn='P';}}draw();}catch(e){}});
 function doRoll(){if(state!=='play'||aiWait||turn!=='P')return;if(roll('P'))return;turn='C';aiWait=true;aiT=0;}
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}doRoll();}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();return;}doRoll();}catch(e){}});
 draw();
}
reg('brd-ludo','Ludo Lite','Race your token home before the computer\'s token gets there.',playLudo);

// ---------- 7. Domino Match ----------
function playDomino(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap one of your dominoes to play it on a matching end.';
 var all=[];for(var a=0;a<=6;a++)for(var b=a;b<=6;b++)all.push({a:a,b:b});
 shuffle(all);
 var pHand=all.slice(0,7),cHand=all.slice(7,14),bone=all.slice(14);
 var L=null,Rv=null,chain=[],turn='P',passes=0,aiT=0,aiWait=false;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function pips(h){var n=0;for(var i=0;i<h.length;i++)n+=h[i].a+h[i].b;return n;}
 function canPlay(t){if(L===null)return true;return t.a===L||t.b===L||t.a===Rv||t.b===Rv;}
 function placeTile(t){if(L===null){L=t.a;Rv=t.b;chain.push({a:t.a,b:t.b});return true;}
  if(t.b===L){chain.unshift({a:t.a,b:t.b});L=t.a;return true;}
  if(t.a===L){chain.unshift({a:t.b,b:t.a});L=t.b;return true;}
  if(t.a===Rv){chain.push({a:t.a,b:t.b});Rv=t.b;return true;}
  if(t.b===Rv){chain.push({a:t.b,b:t.a});Rv=t.a;return true;}
  return false;}
 function blockedEnd(){var pp=pips(pHand),cp=pips(cHand);
  if(pp<cp){score+=10;api.score(score);msg='You win!';end('You win!','Blocked game — you hold fewer pips ('+pp+' vs '+cp+').');}
  else if(cp<pp){msg='Computer wins!';end('Computer wins','Blocked game — the computer holds fewer pips ('+cp+' vs '+pp+').');}
  else{msg='It is a draw.';end('Draw!','Blocked game — equal pips.');}}
 function aiMove(){var i;
  for(i=0;i<cHand.length;i++)if(canPlay(cHand[i])){var t=cHand.splice(i,1)[0];placeTile(t);passes=0;
   if(!cHand.length){msg='Computer wins!';end('Computer wins','The computer emptied its hand first.');return;}
   msg='Computer played a domino — your turn.';turn='P';return;}
  if(bone.length){cHand.push(bone.pop());passes=0;msg='Computer drew from the boneyard — your turn.';turn='P';return;}
  passes++;msg='Computer passes — your turn.';turn='P';
  if(passes>=2)blockedEnd();}
 function drawDomino(x,y,w,h,t){var c=api.ctx;c.fillStyle='#fffdf5';c.fillRect(x,y,w,h);c.strokeStyle='#333333';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,w-1,h-1);c.beginPath();c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke();c.fillStyle='#222222';c.font='bold '+Math.max(11,((h*0.32)|0))+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(''+t.a,x+w/2,y+h/4);c.fillText(''+t.b,x+w/2,y+3*h/4);}
 function draw(){header(api,'Domino Match',score);
  if(state==='start'){startScr(api,'Domino Match',['Match the domino ends and empty','your hand before the computer does.','Tap a domino to play it. If nothing','matches, tap Draw — or Pass when','the boneyard is empty.']);return;}
  var c=ctx,i;
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('Computer: '+cHand.length+' tiles    Boneyard: '+bone.length,14,58);
  c.fillText('Ends: '+(L===null?'-':L)+'  •  '+ (Rv===null?'-':Rv),14,80);
  for(i=0;i<chain.length;i++){var cx=30+(i%12)*36,cy=110+(((i/12)|0))*52;drawDomino(cx,cy,30,46,chain[i]);}
  btn(api,270,268,90,40,'Draw','#27ae60');
  btn(api,372,268,88,40,'Pass','#e67e22');
  for(i=0;i<pHand.length;i++){var hx=40+(i%7)*58,hy=325+(((i/7)|0))*62;drawDomino(hx,hy,44,56,pHand[i]);}
  msgLine(api,msg,466);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'Draw!'),msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=750){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play'||aiWait||turn!=='P')return;
  if(inR(x,y,270,268,90,40)){if(bone.length){pHand.push(bone.pop());passes=0;msg='You drew a domino.';turn='C';aiWait=true;aiT=0;}else msg='Boneyard is empty — tap Pass.';return;}
  if(inR(x,y,372,268,88,40)){passes++;msg='You passed.';if(passes>=2){blockedEnd();return;}turn='C';aiWait=true;aiT=0;return;}
  for(var i=0;i<pHand.length;i++){var hx=40+(i%7)*58,hy=325+(((i/7)|0))*62;
   if(inR(x,y,hx,hy,44,56)){var t=pHand[i];if(!canPlay(t)){msg='That domino matches neither end.';return;}
    pHand.splice(i,1);placeTile(t);score+=5;api.score(score);passes=0;
    if(!pHand.length){score+=10;api.score(score);msg='You win!';end('You win!','You emptied your hand first!');return;}
    msg='Nice match! Computer is thinking...';turn='C';aiWait=true;aiT=0;return;}}
 }catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-dominoes','Domino Match','Match the domino ends and empty your hand before the computer empties theirs.',playDomino);

// ---------- 8. Higher or Lower ----------
function playHL(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Will the next card be higher or lower?';
 var deck=mkDeck(),cur=deck.pop(),streak=0;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function guess(higher){if(state!=='play')return;
  if(!deck.length)deck=mkDeck();
  var nx=deck.pop();var ok=(higher&&nx.r>cur.r)||(!higher&&nx.r<cur.r);
  if(nx.r===cur.r){cur=nx;msg='Same rank — free card, streak kept!';return;}
  cur=nx;
  if(ok){streak++;score=streak*5;api.score(score);
   if(streak>=10){msg='You win!';end('You win!','Ten correct guesses in a row!');return;}
   msg='Correct! Streak: '+streak+' — keep going!';}
  else{msg='Wrong! The card was '+RANKS[nx.r]+SUITS[nx.s]+'.';end('Run over!','Wrong guess — your streak was '+streak+'. Score: '+score+'.');}}
 function draw(){header(api,'Higher or Lower',score);
  if(state==='start'){startScr(api,'Higher or Lower',['Guess whether the next card is','higher or lower than the one shown.','Correct guesses build your streak —','one wrong guess ends the run.','Reach a streak of 10 to win!']);return;}
  cardDraw(api,180,90,120,170,cur,false);
  var c=ctx;
  c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('Streak: '+streak+'   •   Cards left: '+deck.length,240,295);
  btn(api,40,330,190,70,'LOWER','#c0392b');
  btn(api,250,330,190,70,'HIGHER','#27ae60');
  c.fillStyle='#ffd166';c.font='15px sans-serif';c.fillText('Keys: Up = Higher, Down = Lower',240,425);
  msgLine(api,msg,452);
  if(state==='over')overScr(api,'Run over!',msg+' Streak: '+streak+'.');}
 api.loop(function(dt){try{if(!ended)draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  if(inR(x,y,40,330,190,70))guess(false);else if(inR(x,y,250,330,190,70))guess(true);}catch(e){}});
 api.key(function(e){try{if(ended)return;var k=e&&e.key;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  if(k==='ArrowUp'||k==='h'||k==='H')guess(true);else if(k==='ArrowDown'||k==='l'||k==='L')guess(false);}catch(e){}});
 draw();
}
reg('brd-higher-lower','Higher or Lower','Guess whether the next card is higher or lower — build a streak.',playHL);

// ---------- 9. Blackjack Lite ----------
function playBJ(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=100,msg='Tap Deal to start a round — bet is 10 chips.';
 var chips=100,deck=[],pHand=[],dHand=[],phase='bet',dT=0;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function hv(h){var tot=0,aces=0;for(var i=0;i<h.length;i++){var r=h[i].r;if(r===1){aces++;tot+=11;}else if(r>10)tot+=10;else tot+=r;}while(tot>21&&aces>0){tot-=10;aces--;}return tot;}
 function syncScore(){score=chips;api.score(chips);}
 function deal(){if(deck.length<15)deck=mkDeck();pHand=[deck.pop(),deck.pop()];dHand=[deck.pop(),deck.pop()];
  chips-=10;syncScore();phase='player';
  if(hv(pHand)===21){phase='dealer';dT=0;msg='Blackjack! Dealer draws...';}else msg='Hit or Stand?';}
 function resolve(){var pv=hv(pHand),dv=hv(dHand);
  if(dv>21){chips+=20;msg='Dealer busts! You win 10 chips.';}
  else if(pv>dv){if(pHand.length===2&&pv===21){chips+=25;msg='Blackjack! You win 15 chips.';}else{chips+=20;msg='You win 10 chips ('+pv+' vs '+dv+').';}}
  else if(pv===dv){chips+=10;msg='Push — your 10 chips back ('+pv+' vs '+dv+').';}
  else msg='Dealer wins ('+dv+' vs '+pv+').';
  syncScore();phase='roundover';
  if(chips<=0){msg='Out of chips!';end('Out of chips!','The dealer took your last chips.');}
  else if(chips>=200){msg='You win!';end('You win!','You doubled your chips to '+chips+'!');}}
 function draw(){header(api,'Blackjack Lite',chips);
  if(state==='start'){startScr(api,'Blackjack Lite',['Beat the dealer to 21 without going bust.','You start with 100 chips, 10 per round.','Dealer stands on 17. Reach 200 chips','to win — lose them all and the game ends.']);return;}
  var c=ctx,i;
  c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('Dealer ('+(phase==='player'?'?':hv(dHand))+')',20,70);
  for(i=0;i<dHand.length;i++){var down=(i===1&&phase==='player');cardDraw(api,20+i*62,80,56,78,dHand[i],down);}
  c.fillText('You ('+hv(pHand)+')',20,200);
  for(i=0;i<pHand.length;i++)cardDraw(api,20+i*62,210,56,78,pHand[i],false);
  if(phase==='bet'||phase==='roundover')btn(api,165,400,150,50,'DEAL','#27ae60');
  else if(phase==='player'){btn(api,60,400,150,50,'HIT','#c0392b');btn(api,270,400,150,50,'STAND','#2980b9');}
  c.fillStyle='#ffd166';c.font='15px sans-serif';c.textAlign='center';c.fillText('Keys: D = Deal, H = Hit, S = Stand',240,385);
  msgLine(api,msg,452);
  if(state==='over')overScr(api,chips<=0?'Out of chips!':'You win!',msg);}
 api.loop(function(dt){try{if(ended)return;
  if(state==='play'&&phase==='dealer'){dT+=dt;if(dT>=600){dT=0;if(hv(dHand)<17){if(!deck.length)deck=mkDeck();dHand.push(deck.pop());}else resolve();}}
  draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  if((phase==='bet'||phase==='roundover')&&inR(x,y,165,400,150,50)){deal();return;}
  if(phase==='player'){if(inR(x,y,60,400,150,50)){if(!deck.length)deck=mkDeck();pHand.push(deck.pop());if(hv(pHand)>21){syncScore();phase='roundover';msg='Bust! Over 21.';if(chips<=0){msg='Out of chips!';end('Out of chips!','The dealer took your last chips.');}}else msg='Hit or Stand?';}
   else if(inR(x,y,270,400,150,50)){phase='dealer';dT=0;msg='Dealer draws...';}}}catch(e){}});
 api.key(function(e){try{if(ended)return;var k=e&&e.key;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  if((k==='d'||k==='D'||k===' ')&&(phase==='bet'||phase==='roundover'))deal();
  else if(phase==='player'&&(k==='h'||k==='H')){if(!deck.length)deck=mkDeck();pHand.push(deck.pop());if(hv(pHand)>21){phase='roundover';msg='Bust! Over 21.';if(chips<=0){msg='Out of chips!';end('Out of chips!','The dealer took your last chips.');}}}
  else if(phase==='player'&&(k==='s'||k==='S')){phase='dealer';dT=0;msg='Dealer draws...';}}catch(e){}});
 draw();
}
reg('brd-blackjack','Blackjack Lite','Beat the dealer to 21 without going bust — start with 100 chips.',playBJ);

// ---------- 10. War ----------
function playWar(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap or press Space to flip a card!';
 var deck=mkDeck(),pDeck=deck.slice(0,26),cDeck=deck.slice(26);
 var round=0,pWins=0,cWins=0,pCard=null,cCard=null,lastResult='';
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function flip(){if(state!=='play'||round>=10)return;
  pCard=pDeck.pop();cCard=cDeck.pop();round++;
  var pv=cardVal(pCard),cv=cardVal(cCard);
  if(pv>cv){pWins++;score=pWins*10;api.score(score);lastResult='You take the round!';}
  else if(cv>pv){cWins++;lastResult='Computer takes the round.';}
  else lastResult='Tie — no point for either side.';
  if(round>=10){msg='Final: you '+pWins+' — computer '+cWins+'.';
   if(pWins>cWins)end('You win!','You won '+pWins+' rounds to '+cWins+'!');
   else if(cWins>pWins)end('Computer wins','The computer won '+cWins+' rounds to '+pWins+'.');
   else end('Draw!','Dead level at '+pWins+' rounds each.');
   return;}
  msg='Round '+round+'/10 done — tap to flip again.';}
 function draw(){header(api,'War',score);
  if(state==='start'){startScr(api,'War',['Flip cards against the computer.','Highest card takes the round —','ace is high. Ten rounds, most','rounds wins! Tap or press Space','to flip each round.']);return;}
  var c=ctx;
  c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('Round '+round+'/10    You: '+pWins+'    Computer: '+cWins,240,70);
  if(pCard)cardDraw(api,90,120,120,170,pCard,false);else cardDraw(api,90,120,120,170,{r:1,s:0},true);
  if(cCard)cardDraw(api,270,120,120,170,cCard,false);else cardDraw(api,270,120,120,170,{r:1,s:0},true);
  c.fillText('YOU',150,310);c.fillText('COMPUTER',330,310);
  c.fillStyle='#ffd166';c.font='18px sans-serif';c.fillText(lastResult,240,350);
  btn(api,165,390,150,50,round>=10?'DONE':'FLIP!','#27ae60');
  msgLine(api,msg,452);
  if(state==='over')overScr(api,pWins>cWins?'You win!':(cWins>pWins?'Computer wins':'Draw!'),msg);}
 api.loop(function(dt){try{if(!ended)draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}flip();}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();return;}flip();}catch(e){}});
 draw();
}
reg('brd-war','War','Flip cards against the computer — highest card takes the round, most rounds wins.',playWar);

// ---------- 11. Go Fish ----------
function playFish(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap one of your cards to ask the computer for that rank.';
 var deck=mkDeck(),pHand=deck.splice(0,5),cHand=deck.splice(0,5);
 var pSets=[],cSets=[],turn='P',aiT=0,aiWait=false,lastAsk='',dry=0;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function countRank(h,r){var n=0;for(var i=0;i<h.length;i++)if(h[i].r===r)n++;return n;}
 function takeRank(from,to,r){var n=0;for(var i=from.length-1;i>=0;i--)if(from[i].r===r){to.push(from.splice(i,1)[0]);n++;}return n;}
 function checkSet(h,sets,who){for(var r=1;r<=13;r++){if(countRank(h,r)===4){for(var i=h.length-1;i>=0;i--)if(h[i].r===r)h.splice(i,1);sets.push(r);if(who==='P'){score+=10;api.score(score);}return r;}}return 0;}
 function checkEnd(){if(deck.length===0&&(pHand.length===0||cHand.length===0||pSets.length+cSets.length===13)){
   endBySets();return true;}return false;}
 function endBySets(){if(pSets.length>cSets.length){msg='You win!';end('You win!','You collected '+pSets.length+' sets to '+cSets.length+'!');}
  else if(cSets.length>pSets.length){msg='Computer wins!';end('Computer wins','The computer collected '+cSets.length+' sets to '+pSets.length+'.');}
  else{msg='It is a draw.';end('Draw!','Equal sets at '+pSets.length+' each.');}}
 function askPlayer(r){if(state!=='play'||turn!=='P'||aiWait)return;
  lastAsk='You asked for '+RANKS[r]+'s.';
  var n=takeRank(cHand,pHand,r);
  if(n>0){dry=0;score+=2*n;api.score(score);msg='Got '+n+'! Ask again.';var s=checkSet(pHand,pSets,'P');if(s)msg='Set of '+RANKS[s]+'s complete! Ask again.';if(checkEnd())return;return;}
  msg='Go Fish! You drew a card.';
  if(deck.length){pHand.push(deck.pop());checkSet(pHand,pSets,'P');dry=0;}
  else{dry++;if(dry>=2){endBySets();return;}}
  if(checkEnd())return;turn='C';aiWait=true;aiT=0;}
 function aiMove(){if(pHand.length===0&&deck.length){pHand.push(deck.pop());}
  if(cHand.length===0){if(deck.length){cHand.push(deck.pop());}else{turn='P';return;}}
  var r=cHand[rnd(cHand.length)].r;lastAsk='Computer asked for '+RANKS[r]+'s.';
  var n=takeRank(pHand,cHand,r);
  if(n>0){dry=0;msg='Computer took '+n+' '+RANKS[r]+' from you!';checkSet(cHand,cSets,'C');if(checkEnd())return;aiWait=true;aiT=0;return;}
  msg='Computer went fishing and drew a card.';
  if(deck.length){cHand.push(deck.pop());checkSet(cHand,cSets,'C');dry=0;}
  else{dry++;if(dry>=2){endBySets();return;}}
  if(checkEnd())return;turn='P';}
 function draw(){header(api,'Go Fish',score);
  if(state==='start'){startScr(api,'Go Fish',['Ask for the ranks you need and','collect the sets before the computer.','Tap one of your cards to ask for','that rank. Four of a kind is a set!','Most sets wins.']);return;}
  var c=ctx,i;
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('Computer: '+cHand.length+' cards   Deck: '+deck.length,14,58);
  c.fillText('Your sets: '+(pSets.length?pSets.map(function(r){return RANKS[r];}).join(', '):'none')+'   Computer sets: '+cSets.length,14,80);
  for(i=0;i<cHand.length&&i<13;i++){c.fillStyle='#274b8f';c.fillRect(30+i*34,100,28,40);c.strokeStyle='#ffffff';c.lineWidth=1;c.strokeRect(30+i*34+0.5,100.5,27,39);}
  c.fillStyle='#ffffff';c.font='16px sans-serif';c.textAlign='center';c.fillText(lastAsk,240,170);
  var n=pHand.length,cw=n>9?Math.min(44,((400/n)|0)):44;
  for(i=0;i<n;i++){var hx=40+i*(cw+2);cardDraw(api,hx,380,cw,64,pHand[i],false);}
  c.fillStyle='#ffd166';c.font='15px sans-serif';c.fillText('Tap a card to ask for its rank',240,360);
  msgLine(api,msg,466);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'Draw!'),msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=900){aiWait=false;aiMove();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play'||turn!=='P'||aiWait)return;
  var n=pHand.length,cw=n>9?Math.min(44,((400/n)|0)):44;
  for(var i=0;i<n;i++){var hx=40+i*(cw+2);if(inR(x,y,hx,380,cw,64)){askPlayer(pHand[i].r);return;}}}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-go-fish','Go Fish','Ask for the ranks you need and collect the sets before the computer does.',playFish);

// ---------- 12. Clock Solitaire ----------
function playClock(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap or press Space to flip the next card.';
 var deck=mkDeck(),piles=[],faceUp=[],i;
 for(i=0;i<13;i++){piles.push(deck.splice(0,4));faceUp.push(0);}
 var cur=12,placed=0,kings=0,lastCard=null;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function step(){if(state!=='play'||ended)return;
  if(!piles[cur].length){var found=-1;for(var j=0;j<13;j++)if(piles[j].length){found=j;break;}
   if(found<0){msg='You win!';end('You win!','Every card laid round the clock!');return;}
   cur=found;}
  var card=piles[cur].pop();placed++;score=placed;api.score(score);lastCard=card;
  if(card.r===13){kings++;faceUp[12]++;
   if(kings===4){if(placed>=52){msg='You win!';end('You win!','Every card laid round the clock!');}else{msg='The clock struck twelve!';end('The clock struck twelve!','The fourth king appeared with '+placed+' of 52 cards laid.');}return;}}
  else{faceUp[card.r-1]++;cur=card.r-1;}
  if(placed>=52){msg='You win!';end('You win!','Every card laid round the clock!');return;}
  msg='Flipped '+RANKS[card.r]+SUITS[card.s]+' — it goes to the '+RANKS[card.r]+' pile.';}
 function draw(){header(api,'Clock Solitaire',score);
  if(state==='start'){startScr(api,'Clock Solitaire',['Lay the cards round the clock and','beat the clock before it strikes twelve.','Tap or press Space to flip the next card.','Each card goes to its own rank pile.','If the fourth king appears, you lose!']);return;}
  var c=ctx;
  for(var i2=0;i2<12;i2++){var ang=(i2/12)*Math.PI*2-Math.PI/2;var px=240+150*Math.cos(ang),py=245+150*Math.sin(ang);
   var isCur=(cur===i2);
   c.fillStyle=isCur?'#ffd166':'#1d4e89';c.fillRect(px-24,py-31,48,62);
   c.strokeStyle='#ffffff';c.lineWidth=isCur?3:1;c.strokeRect(px-24,py-31,48,62);
   c.fillStyle='#ffffff';c.font='bold 13px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText(RANKS[i2+1],px,py-12);
   c.font='11px sans-serif';c.fillText('x'+piles[i2].length,px,py+4);
   if(faceUp[i2]>0)c.fillText('up:'+faceUp[i2],px,py+18);}
  var cx=240,cy=245;
  c.fillStyle=cur===12?'#ffd166':'#8e44ad';c.fillRect(cx-26,cy-33,52,66);
  c.strokeStyle='#ffffff';c.lineWidth=cur===12?3:1;c.strokeRect(cx-26,cy-33,52,66);
  c.fillStyle='#ffffff';c.font='bold 15px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('K',cx,cy-10);c.font='11px sans-serif';c.fillText('x'+piles[12].length,cx,cy+8);
  if(faceUp[12]>0)c.fillText('up:'+faceUp[12],cx,cy+22);
  if(lastCard)cardDraw(api,14,60,44,62,lastCard,false);
  c.fillStyle='#ffffff';c.font='15px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('Placed: '+placed+'/52   Kings: '+kings+'/4',70,92);
  msgLine(api,msg,452);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':'The clock struck twelve!',msg);}
 api.loop(function(dt){try{if(!ended)draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}step();}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();return;}step();}catch(e){}});
 draw();
}
reg('brd-clock-solitaire','Clock Solitaire','Lay the cards round the clock and beat the clock before it strikes twelve.',playClock);

// ---------- 13. Karachi Bingo ----------
function playBingo(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Numbers are being called — tap a matching number on your card!';
 var grid=[],marked=[],cgrid=[],cmarked=[],r,c;
 function makeCard(){var g=[],m=[];for(var cc=0;cc<5;cc++){var pool=[];for(var n=cc*15+1;n<=cc*15+15;n++)pool.push(n);shuffle(pool);var col=pool.slice(0,5);for(var rr=0;rr<5;rr++){if(!g[rr])g[rr]=[];if(!m[rr])m[rr]=[];g[rr][cc]=col[rr];m[rr][cc]=false;}}g[2][2]=0;m[2][2]=true;return {g:g,m:m};}
 var pc=makeCard(),cc2=makeCard();grid=pc.g;marked=pc.m;cgrid=cc2.g;cmarked=cc2.m;
 var called={},calledList=[],callT=0,lastCalled=0,compMarks=1;
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function hasLine(m){for(var i=0;i<5;i++){var row=true,col=true;for(var j=0;j<5;j++){if(!m[i][j])row=false;if(!m[j][i])col=false;}if(row||col)return true;}
  var d1=true,d2=true;for(var k=0;k<5;k++){if(!m[k][k])d1=false;if(!m[k][4-k])d2=false;}return d1||d2;}
 function markComp(n){for(var i=0;i<5;i++)for(var j=0;j<5;j++)if(cgrid[i][j]===n&&!cmarked[i][j]){cmarked[i][j]=true;compMarks++;}}
 function callNext(){if(calledList.length>=75){msg='Numbers ran out!';end('No line!','All 75 numbers were called and nobody completed a line.');return;}
  var n;do{n=1+rnd(75);}while(called[n]);called[n]=true;calledList.push(n);lastCalled=n;
  markComp(n);
  if(hasLine(cmarked)){msg='Computer wins!';end('Computer wins','The computer completed a line first!');return;}
  msg='Called: '+n+' — tap it on your card if you have it!';}
 function draw(){header(api,'Karachi Bingo',score);
  if(state==='start'){startScr(api,'Karachi Bingo',['Mark the numbers as they are called —','complete a line to win! Tap a number','on your card when it is called.','The computer is playing its own card,','so mark fast!']);return;}
  var c=ctx,rr,cc;
  c.fillStyle='#ffffff';c.font='bold 18px sans-serif';c.textAlign='left';c.textBaseline='middle';
  c.fillText('Last called: '+(lastCalled||'-'),14,60);
  c.textAlign='right';c.fillText('Called: '+calledList.length+'/75   Computer marks: '+compMarks,466,60);
  var letters=['B','I','N','G','O'];
  for(cc=0;cc<5;cc++){c.fillStyle='#ffd166';c.font='bold 16px sans-serif';c.textAlign='center';c.fillText(letters[cc],60+cc*72+36,82);}
  for(rr=0;rr<5;rr++)for(cc=0;cc<5;cc++){var x=60+cc*72,y=90+rr*72;
   c.fillStyle=marked[rr][cc]?'#27ae60':'#ffffff';c.fillRect(x,y,72,72);
   c.strokeStyle='#333333';c.lineWidth=1;c.strokeRect(x+0.5,y+0.5,71,71);
   c.fillStyle=marked[rr][cc]?'#ffffff':'#222222';c.font='bold 20px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText(grid[rr][cc]===0?'FREE':''+grid[rr][cc],x+36,y+36);}
  msgLine(api,msg,466);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':(msg==='Computer wins!'?'Computer wins':'No line!'),msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'){callT+=dt;if(callT>=1300){callT=0;callNext();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play')return;
  var cc=((x-60)/72)|0,rr=((y-90)/72)|0;if(cc<0||cc>4||rr<0||rr>4)return;
  var n=grid[rr][cc];if(n===0||marked[rr][cc])return;
  if(!called[n]){msg='Number '+n+' has not been called yet!';return;}
  marked[rr][cc]=true;score+=2;api.score(score);msg='Marked '+n+'! Keep going!';
  if(hasLine(marked)){score+=20;api.score(score);msg='You win!';end('You win!','Bingo! You completed a line!');}}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-bingo','Karachi Bingo','Mark the numbers as they\'re called — complete a line to win.',playBingo);

// ---------- 14. Battleship Lite ----------
function playShip(api){
 var ctx=api.ctx;
 var state='start',ended=false,score=0,msg='Tap a square on the enemy sea to fire!';
 var fired={},cFired={},aiT=0,aiWait=false;
 function placeShips(){var ships={},sizes=[3,2,2],placed=0,guard=0;
  while(placed<3&&guard++<500){var sz=sizes[placed],horiz=rnd(2)===0;var r=rnd(5),c=rnd(5);
   if(horiz&&c+sz>5)continue;if(!horiz&&r+sz>5)continue;
   var cells=[],ok=true;for(var k=0;k<sz;k++){var key=horiz?(r+','+(c+k)):((r+k)+','+c);if(ships[key]){ok=false;break;}cells.push(key);}
   if(!ok)continue;for(var j=0;j<cells.length;j++)ships[cells[j]]=true;placed++;}
  return ships;}
 var eShips=placeShips(),oShips=placeShips();
 function shipCount(ships,hits){var n=0;for(var k in ships)if(!hits[k])n++;return n;}
 function end(t,s){if(ended)return;ended=true;state='over';api.over(t,s);}
 function compFire(){var opts=[];for(var r=0;r<5;r++)for(var c=0;c<5;c++)if(!cFired[r+','+c])opts.push(r+','+c);
  if(!opts.length)return;var key=opts[rnd(opts.length)];cFired[key]=true;
  if(oShips[key]){msg='Computer hit your ship at '+key.replace(',','-')+'!';
   if(shipCount(oShips,cFired)===0){msg='Computer wins!';end('Computer wins','All your ships were sunk!');return;}}
  else msg='Computer missed. Your turn — fire!';}
 function drawGrid(x0,y0,ships,hits,showShips){var c=api.ctx,rr,cc;
  for(rr=0;rr<5;rr++)for(cc=0;cc<5;cc++){var key=rr+','+cc;
   c.fillStyle=hits[key]?(ships[key]?'#d63031':'#b2bec3'):(showShips&&ships[key]?'#636e72':'#1d6fb8');
   c.fillRect(x0+cc*36,y0+rr*36,36,36);
   c.strokeStyle='#ffffff';c.lineWidth=1;c.strokeRect(x0+cc*36+0.5,y0+rr*36+0.5,35,35);
   if(hits[key]){c.fillStyle='#ffffff';c.font='bold 16px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ships[key]?'X':'·',x0+cc*36+18,y0+rr*36+19);}}}
 function draw(){header(api,'Battleship Lite',score);
  if(state==='start'){startScr(api,'Battleship Lite',['Sink the computer ships on a 5x5 sea','before yours are sunk. Tap a square','on the enemy sea to fire. A hit is','worth 10 points. Ships: 3, 2 and 2.']);return;}
  var c=ctx;
  c.fillStyle='#ffffff';c.font='bold 16px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('ENEMY SEA — ships left: '+shipCount(eShips,fired),240,58);
  drawGrid(150,70,eShips,fired,false);
  c.fillText('YOUR SEA — ships left: '+shipCount(oShips,cFired),240,272);
  drawGrid(150,284,oShips,cFired,true);
  msgLine(api,msg,466);
  if(state==='over')overScr(api,msg==='You win!'?'You win!':'Computer wins',msg);}
 api.loop(function(dt){try{if(ended)return;if(state==='play'&&aiWait){aiT+=dt;if(aiT>=650){aiWait=false;compFire();}}draw();}catch(e){}});
 api.click(function(x,y){try{if(ended)return;if(state==='start'){state='play';draw();return;}if(state!=='play'||aiWait)return;
  var cc=((x-150)/36)|0,rr=((y-70)/36)|0;if(cc<0||cc>4||rr<0||rr>4)return;
  var key=rr+','+cc;if(fired[key]){msg='You already fired there!';return;}
  fired[key]=true;
  if(eShips[key]){score+=10;api.score(score);msg='Hit! Nice shot!';
   if(shipCount(eShips,fired)===0){score+=20;api.score(score);msg='You win!';end('You win!','You sank all the computer ships!');return;}}
  else msg='Miss! Computer is firing...';
  aiWait=true;aiT=0;}catch(e){}});
 api.key(function(e){try{if(ended)return;if(state==='start'){state='play';draw();}}catch(e){}});
 draw();
}
reg('brd-battleship','Battleship Lite','Sink the computer\'s ships on a 5x5 sea before yours are sunk.',playShip);

})();
