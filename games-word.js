(function(){
'use strict';
window.ZGAMES = window.ZGAMES || [];
function WL(s,m){var w=String(s).split(' '),o=[],l='';for(var i=0;i<w.length;i++){if((l+' '+w[i]).trim().length>m&&l){o.push(l);l=w[i];}else{l=(l+' '+w[i]).trim();}}if(l)o.push(l);return o;}
function SH(a){var b=a.slice();for(var i=b.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=b[i];b[i]=b[j];b[j]=t;}return b;}
function BTN(api,x,y,w,h,txt,bg,fg,sz){var c=api.ctx;c.fillStyle=bg;c.fillRect(x,y,w,h);c.strokeStyle='#0f2236';c.lineWidth=1;c.strokeRect(x,y,w,h);api.text(txt,x+w/2,y+h/2+6,sz||16,fg||'#0f2236');}
function STARTS(api,title,lines){api.clear('#eef1ee');api.text(title,240,70,26,'#0f2236');for(var i=0;i<lines.length;i++)api.text(lines[i],240,130+i*28,16,'#334155');var c=api.ctx;c.fillStyle='#b9975b';c.fillRect(150,330,180,52);c.strokeStyle='#0f2236';c.lineWidth=2;c.strokeRect(150,330,180,52);api.text('TAP TO START',240,362,18,'#0f2236');api.text('Tap anywhere or press Space',240,420,13,'#334155');}
function TBAR(api,frac,y){var c=api.ctx;c.fillStyle='#d7dee5';c.fillRect(40,y,400,10);c.fillStyle=frac>0.45?'#0e6b5e':(frac>0.2?'#b9975b':'#d64545');c.fillRect(40,y,400*Math.max(0,Math.min(1,frac)),10);c.strokeStyle='#0f2236';c.lineWidth=1;c.strokeRect(40,y,400,10);}

window.ZGAMES.push(
{ id:'wrd-word-search', name:'Karachi Word Search', tag:'Word & Creative',
  desc:'Find the hidden Karachi words in the letter grid before time runs out.',
  play:function(api){
    var WORDS=['CHAI','SINDH','DHABA','KARACHI','CLIFTON','BIRYANI','MASALA','RICKSHAW'];
    var N=10,GX=60,GY=96,CS=36,TIME=120000;
    var grid=[],found=[],foundCell=[],sel=null,state='start',sc=0,overCalled=false,timeLeft=TIME,msg='Find all 8 words!';
    function build(){
      grid=[];for(var r=0;r<N;r++){grid.push([]);for(var c=0;c<N;c++)grid[r].push('');}
      var dirs=[[1,0],[0,1],[1,1]];
      for(var wi=0;wi<WORDS.length;wi++){
        var w=WORDS[wi],placed=false;
        for(var t=0;t<800&&!placed;t++){
          var d=dirs[Math.floor(Math.random()*dirs.length)];
          var r0=Math.floor(Math.random()*N),c0=Math.floor(Math.random()*N);
          var r1=r0+d[0]*(w.length-1),c1=c0+d[1]*(w.length-1);
          if(r1<0||r1>=N||c1<0||c1>=N)continue;
          var ok=true;
          for(var k=0;k<w.length;k++){var g=grid[r0+d[0]*k][c0+d[1]*k];if(g&&g!==w[k]){ok=false;break;}}
          if(!ok)continue;
          for(var k2=0;k2<w.length;k2++)grid[r0+d[0]*k2][c0+d[1]*k2]=w[k2];
          placed=true;
        }
        if(!placed){for(var k3=0;k3<w.length;k3++)grid[wi][k3]=w[k3];}
      }
      var letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      for(var r2=0;r2<N;r2++)for(var c2=0;c2<N;c2++)if(!grid[r2][c2])grid[r2][c2]=letters[Math.floor(Math.random()*26)];
      found=[];foundCell=[];for(var i=0;i<WORDS.length;i++)found.push(false);
      for(var f=0;f<N*N;f++)foundCell.push(false);
    }
    build();
    function nFound(){var n=0;for(var i=0;i<found.length;i++)if(found[i])n++;return n;}
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'KARACHI WORD SEARCH',['Find the hidden Karachi words','in the letter grid.','Tap a word\'s first letter, then','its last letter — in a straight line.','120 seconds. 8 words to find.']);return;}
      api.text('KARACHI WORD SEARCH',240,30,20,'#0f2236');
      api.text('Score '+sc+'   •   Found '+nFound()+'/8   •   '+Math.ceil(timeLeft/1000)+'s',240,56,15,'#0e6b5e');
      api.text(msg,240,84,13,'#d64545');
      var c=api.ctx;
      for(var r=0;r<N;r++)for(var cc=0;cc<N;cc++){
        var x=GX+cc*CS,y=GY+r*CS;
        c.fillStyle=foundCell[r*N+cc]?'#b9975b':((sel&&sel.r===r&&sel.c===cc)?'#0e6b5e':'#ffffff');
        c.fillRect(x,y,CS-2,CS-2);c.strokeStyle='#0f2236';c.lineWidth=1;c.strokeRect(x,y,CS-2,CS-2);
        api.text(grid[r][cc],x+CS/2,y+CS/2+7,18,foundCell[r*N+cc]?'#ffffff':'#0f2236');
      }
      var wx=20;
      for(var wi=0;wi<WORDS.length;wi++){api.text(WORDS[wi],wx,470,11,found[wi]?'#b9975b':'#334155','left');wx+=WORDS[wi].length*7+10;}
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){timeLeft=0;draw();end('Time up!','You found '+nFound()+' of 8 words. Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();}});
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      var cc=Math.floor((x-GX)/CS),r=Math.floor((y-GY)/CS);
      if(r<0||r>=N||cc<0||cc>=N)return;
      if(!sel){sel={r:r,c:cc};draw();return;}
      var dr=r-sel.r,dc=cc-sel.c;
      if(dr===0&&dc===0){sel=null;draw();return;}
      var steps=Math.max(Math.abs(dr),Math.abs(dc));
      if(!((dr===0)||(dc===0)||(Math.abs(dr)===Math.abs(dc)))){sel={r:r,c:cc};draw();return;}
      var sdr=dr/steps,sdc=dc/steps,str='',cells=[];
      for(var k=0;k<=steps;k++){var rr=sel.r+sdr*k,ccc=sel.c+sdc*k;str+=grid[rr][ccc];cells.push(rr*N+ccc);}
      var rev=str.split('').reverse().join('');
      var idx=WORDS.indexOf(str);if(idx<0)idx=WORDS.indexOf(rev);
      if(idx>=0&&!found[idx]){found[idx]=true;for(var m=0;m<cells.length;m++)foundCell[cells[m]]=true;sc+=10;api.score(sc);msg='Found '+WORDS[idx]+'! +10';api.beep(660,0.08);if(nFound()===WORDS.length){draw();end('All words found!','Brilliant — every Karachi word found. Score: '+sc);return;}}
      else if(idx>=0){msg='Already found!';}
      else{msg='Not a hidden word — try again';}
      sel=null;draw();
    });
  }
},
{ id:'wrd-hangman', name:'Dhaba Hangman', tag:'Word & Creative',
  desc:'Guess the word letter by letter before the chai gets cold.',
  play:function(api){
    var WORDS=[{w:'BIRYANI',h:'Karachi\'s favourite rice dish'},{w:'RICKSHAW',h:'Three-wheeled taxi'},{w:'KARACHI',h:'Pakistan\'s biggest city'},{w:'DHABA',h:'Roadside eatery'},{w:'CHAIWALA',h:'The man who pours the chai'},{w:'MASALA',h:'Spice mix for the karahi'},{w:'CLIFTON',h:'Beach area of Karachi'},{w:'SINDH',h:'Karachi\'s province'}];
    var pick=WORDS[Math.floor(Math.random()*WORDS.length)];
    var word=pick.w,guessed={},lives=6,state='start',sc=0,overCalled=false,msg='Guess a letter!';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function guessLetter(L){
      if(state!=='play'||overCalled||guessed[L])return;
      guessed[L]=true;
      if(word.indexOf(L)>=0){
        var n=0;for(var i=0;i<word.length;i++)if(word[i]===L)n++;
        sc+=n*10;api.score(sc);api.beep(660,0.08);msg='Good! '+L+' is in the word.';
        var done=true;for(var j=0;j<word.length;j++)if(!guessed[word[j]])done=false;
        if(done){sc+=30;api.score(sc);draw();end('Word guessed!','The word was '+word+'. Score: '+sc);return;}
      }else{
        lives--;api.beep(220,0.15,'sawtooth');msg='No '+L+' — the chai is getting cold!';
        if(lives<=0){draw();end('The chai went cold!','The word was '+word+'. Score: '+sc);return;}
      }
      draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'DHABA HANGMAN',['Guess the hidden word, one letter','at a time. Six wrong guesses and','the chai goes cold.','Tap a letter or type on your keyboard.']);return;}
      api.text('DHABA HANGMAN',240,30,20,'#0f2236');
      api.text('Score '+sc+'   •   Wrong guesses left: '+lives,240,56,15,'#0e6b5e');
      api.text(pick.h,240,84,14,'#334155');
      var c=api.ctx,wrong=6-lives;
      c.strokeStyle='#0f2236';c.lineWidth=3;c.beginPath();
      c.moveTo(70,230);c.lineTo(70,50);c.lineTo(190,50);c.lineTo(190,80);c.stroke();
      if(wrong>=1){c.beginPath();c.arc(190,98,18,0,Math.PI*2);c.stroke();}
      if(wrong>=2){c.beginPath();c.moveTo(190,116);c.lineTo(190,170);c.stroke();}
      if(wrong>=3){c.beginPath();c.moveTo(190,130);c.lineTo(160,150);c.moveTo(190,130);c.lineTo(220,150);c.stroke();}
      if(wrong>=4){c.beginPath();c.moveTo(190,170);c.lineTo(170,205);c.stroke();}
      if(wrong>=5){c.beginPath();c.moveTo(190,170);c.lineTo(210,205);c.stroke();}
      c.fillStyle='#b9975b';c.fillRect(330,90,70,60);c.strokeStyle='#0f2236';c.lineWidth=2;c.strokeRect(330,90,70,60);
      c.fillStyle='#d64545';c.fillRect(334,146-lives*8,62,lives*8);
      api.text('CHAI',365,180,13,'#0f2236');
      var sx=240-word.length*15;
      for(var i=0;i<word.length;i++){
        var x=sx+i*30;
        api.text(guessed[word[i]]?word[i]:'',x+15,270,26,'#0f2236');
        c.fillStyle='#0f2236';c.fillRect(x,282,26,3);
      }
      api.text(msg,240,308,14,'#d64545');
      var rows=['ABCDEFGHIJKLM','NOPQRSTUVWXYZ'];
      for(var r=0;r<2;r++){
        for(var k=0;k<13;k++){
          var L=rows[r][k],x=6+k*36,y=330+r*52;
          var bg=guessed[L]?(word.indexOf(L)>=0?'#0e6b5e':'#d64545'):'#ffffff';
          c.fillStyle=bg;c.fillRect(x,y,34,44);c.strokeStyle='#0f2236';c.lineWidth=1;c.strokeRect(x,y,34,44);
          api.text(L,x+17,y+30,18,guessed[L]?'#ffffff':'#0f2236');
        }
      }
      api.text('Tap a letter, or type it.',240,452,13,'#334155');
    }
    draw();
    api.loop(function(){if(overCalled)return;draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      var L=e.key.toUpperCase();
      if(L.length===1&&L>='A'&&L<='Z')guessLetter(L);
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      var rows=['ABCDEFGHIJKLM','NOPQRSTUVWXYZ'];
      for(var r=0;r<2;r++){var yy=330+r*52;if(y>=yy&&y<=yy+44){var k=Math.floor((x-6)/36);if(k>=0&&k<13)guessLetter(rows[r][k]);}}
    });
  }
},
{ id:'wrd-anagram', name:'Anagram Scramble', tag:'Word & Creative',
  desc:'Unscramble the words against the clock — type your answer.',
  play:function(api){
    var WORDS=[{w:'KARACHI',h:'City by the sea'},{w:'BIRYANI',h:'Rice dish, Karachi favourite'},{w:'RICKSHAW',h:'Three-wheeled taxi'},{w:'MASALA',h:'Spice mix'},{w:'DHABA',h:'Roadside eatery'},{w:'CLIFTON',h:'Beach in Karachi'},{w:'CHAIWALA',h:'The man who pours the chai'},{w:'SINDH',h:'Karachi\'s province'},{w:'KEAMARI',h:'Karachi harbour area'},{w:'PARATHA',h:'Flaky flatbread'}];
    var order=SH(WORDS),i=0,input='',state='start',sc=0,overCalled=false,timeLeft=20000,msg='Type the unscrambled word, then Enter.';
    function scr(w){var a;for(var t=0;t<30;t++){a=SH(w.split(''));if(a.join('')!==w)return a.join('');}return a.join('');}
    var cur=order[0],scram=scr(cur.w);
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function next(){
      i++;
      if(i>=order.length){end('Anagram complete!','You scored '+sc+' points over 10 words.');return;}
      cur=order[i];scram=scr(cur.w);input='';timeLeft=20000;
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'ANAGRAM SCRAMBLE',['Unscramble the letters to find','the Karachi word. Ten words,','20 seconds each. Type your answer','and press Enter.']);return;}
      api.text('ANAGRAM SCRAMBLE',240,30,20,'#0f2236');
      api.text('Word '+(i+1)+' / 10   •   Score '+sc,240,56,15,'#0e6b5e');
      TBAR(api,timeLeft/20000,76);
      api.text('Hint: '+cur.h,240,110,15,'#334155');
      var sx=240-scram.length*17;
      for(var k=0;k<scram.length;k++){
        var x=sx+k*34;
        api.ctx.fillStyle='#ffffff';api.ctx.fillRect(x,140,30,40);
        api.ctx.strokeStyle='#0f2236';api.ctx.lineWidth=1;api.ctx.strokeRect(x,140,30,40);
        api.text(scram[k],x+15,168,22,'#0f2236');
      }
      var show=input;while(show.length<cur.w.length)show+='_';
      api.text(show.split('').join(' '),240,240,26,'#0e6b5e');
      api.text(msg,240,300,14,'#d64545');
      api.text('Type letters • Backspace to delete • Enter to check',240,420,13,'#334155');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){msg='Time! The word was '+cur.w;next();if(!overCalled)draw();return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){input=input.slice(0,-1);draw();}
      else if(e.key==='Enter'){
        if(input===cur.w){var bonus=Math.floor(timeLeft/2000);sc+=10+bonus;api.score(sc);api.beep(660,0.08);msg='Correct! +'+(10+bonus);next();if(!overCalled)draw();}
        else{msg='Not quite — try again';input='';draw();}
      }
      else if(e.key.length===1){var L=e.key.toUpperCase();if(L>='A'&&L<='Z'&&input.length<cur.w.length){input+=L;draw();}}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();}});
  }
},
{ id:'wrd-word-builder', name:'Word Builder', tag:'Word & Creative',
  desc:'Make as many words as you can from seven letters in two minutes.',
  play:function(api){
    var LETTERS='BIRYANI';
    var VALID=['BIRYANI','BRAIN','RAIN','RAINY','BRINY','AIR','RAN','YARN','BARN','RIB','BIN','BAR','BAY','RAY','NIB','BRAN'];
    var used=[],input='',state='start',sc=0,overCalled=false,timeLeft=120000,msg='Type a word and press Enter.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function submit(){
      var w=input.toUpperCase();
      if(!w)return;
      if(used.indexOf(w)>=0){msg='Already used: '+w;}
      else if(VALID.indexOf(w)>=0){used.push(w);sc+=w.length*5;api.score(sc);api.beep(660,0.08);msg='+'+(w.length*5)+' for '+w+'!';}
      else{msg=w+' is not on the list — try another';}
      input='';draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'WORD BUILDER',['Make as many real words as you can','from the seven letters below.','3 letters or more. Two minutes.','Longer words score more.']);return;}
      api.text('WORD BUILDER',240,30,20,'#0f2236');
      api.text('Score '+sc+'   •   Words made: '+used.length+'   •   '+Math.ceil(timeLeft/1000)+'s',240,56,15,'#0e6b5e');
      TBAR(api,timeLeft/120000,76);
      var sx=240-LETTERS.length*24;
      for(var k=0;k<LETTERS.length;k++){
        var x=sx+k*48;
        api.ctx.fillStyle='#ffffff';api.ctx.fillRect(x,120,44,44);
        api.ctx.strokeStyle='#0f2236';api.ctx.lineWidth=1;api.ctx.strokeRect(x,120,44,44);
        api.text(LETTERS[k],x+22,150,24,'#0f2236');
      }
      api.text('Tap letters or type them',240,190,13,'#334155');
      var show=input||'_';
      api.text(show,240,240,28,'#0e6b5e');
      BTN(api,150,270,90,40,'ENTER','#b9975b','#0f2236',16);
      BTN(api,250,270,90,40,'CLEAR','#ffffff','#0f2236',16);
      api.text(msg,240,340,14,'#d64545');
      api.text('Words you made:',240,372,15,'#0f2236');
      var lines=WL(used.join(', ')||'None yet — good luck!',44);
      for(var l=0;l<lines.length&&l<3;l++)api.text(lines[l],240,396+l*22,14,'#334155');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){timeLeft=0;draw();end('Time up!','You made '+used.length+' words. Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){input=input.slice(0,-1);draw();}
      else if(e.key==='Enter'){submit();}
      else if(e.key.length===1){var L=e.key.toUpperCase();if(L>='A'&&L<='Z'&&LETTERS.indexOf(L)>=0){input+=L;draw();}}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      var sx=240-LETTERS.length*24;
      if(y>=120&&y<=164){var k=Math.floor((x-sx)/48);if(k>=0&&k<LETTERS.length){input+=LETTERS[k];draw();return;}}
      if(y>=270&&y<=310){if(x>=150&&x<=240){submit();return;}if(x>=250&&x<=340){input='';msg='Cleared.';draw();return;}}
    });
  }
},
{ id:'wrd-spelling', name:'Spelling Challenge', tag:'Word & Creative',
  desc:'Spell the word from its definition — type it in before time runs out.',
  play:function(api){
    var Q=[{w:'BIRYANI',d:'Spicy rice dish, a Karachi favourite'},{w:'RICKSHAW',d:'Three-wheeled taxi'},{w:'KARACHI',d:'Pakistan\'s largest city'},{w:'MASALA',d:'A mix of ground spices'},{w:'PARATHA',d:'Flaky fried flatbread'},{w:'DHABA',d:'Roadside food eatery'},{w:'CLIFTON',d:'Karachi beach neighbourhood'},{w:'SINDH',d:'Province Karachi belongs to'},{w:'CHAIWALA',d:'A man who sells tea'},{w:'KEAMARI',d:'Karachi harbour district'}];
    var i=0,input='',state='start',sc=0,overCalled=false,timeLeft=15000,feedback='Type the word that fits the clue.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function advance(correct){
      feedback=correct?'Correct! +10':'The word was '+Q[i].w;
      i++;
      if(i>=Q.length){end('Spelling complete!','You spelled '+sc/10+' of 10 words right. Score: '+sc);return;}
      input='';timeLeft=15000;draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'SPELLING CHALLENGE',['Read the clue, then spell the word.','Ten words, 15 seconds each.','Type your answer and press Enter.']);return;}
      api.text('SPELLING CHALLENGE',240,30,20,'#0f2236');
      api.text('Word '+(i+1)+' / 10   •   Score '+sc,240,56,15,'#0e6b5e');
      TBAR(api,timeLeft/15000,76);
      api.text('Clue:',240,120,16,'#334155');
      var lines=WL(Q[i].d,36);
      for(var l=0;l<lines.length;l++)api.text(lines[l],240,150+l*26,20,'#0f2236');
      api.text(Q[i].w.length+' letters',240,230,14,'#b9975b');
      var show=input;while(show.length<Q[i].w.length)show+='_';
      api.text(show.split('').join(' '),240,290,26,'#0e6b5e');
      api.text(feedback,240,340,14,'#d64545');
      api.text('Type letters • Backspace to delete • Enter to check',240,420,13,'#334155');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){advance(false);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){input=input.slice(0,-1);draw();}
      else if(e.key==='Enter'){
        if(input===Q[i].w){sc+=10;api.score(sc);api.beep(660,0.08);advance(true);}
        else{advance(false);}
      }
      else if(e.key.length===1){var L=e.key.toUpperCase();if(L>='A'&&L<='Z'&&input.length<Q[i].w.length){input+=L;draw();}}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();}});
  }
},
{ id:'wrd-crossword', name:'Crossword Lite', tag:'Word & Creative',
  desc:'A small crossword with Karachi clues — fill every square.',
  play:function(api){
    var PLACE=[{w:'KARACHI',r:3,c:0,d:0,num:4},{w:'SUKKUR',r:0,c:0,d:1,num:1},{w:'DHABA',r:1,c:1,d:1,num:2},{w:'CHAI',r:2,c:5,d:1,num:3}];
    var cells={},fill={},checked={};
    for(var p=0;p<PLACE.length;p++){var pl=PLACE[p];for(var k=0;k<pl.w.length;k++){var r=pl.r+(pl.d===1?k:0),c=pl.c+(pl.d===0?k:0),key=r+','+c;cells[key]={letter:pl.w[k],num:(k===0?pl.num:0)};}}
    var total=0;for(var kk in cells)total++;
    var GX=96,GY=66,CS=40,sel=null,state='start',sc=0,overCalled=false,timeLeft=180000,msg='Tap a square, then type its letter.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function check(){
      var correct=0;
      for(var key in cells){var ok=fill[key]===cells[key].letter;checked[key]=ok;if(ok)correct++;}
      sc=correct*5;api.score(sc);
      if(correct===total){draw();end('Crossword complete!','Every square filled correctly. Score: '+sc);return;}
      msg=correct+' of '+total+' squares correct — keep going!';      draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'CROSSWORD LITE',['A small crossword with Karachi clues.','Tap a square and type the letter.','Press CHECK when you think it is done.','180 seconds. Every square counts.']);return;}
      api.text('CROSSWORD LITE',240,26,20,'#0f2236');
      api.text('Score '+sc+'   •   '+Math.ceil(timeLeft/1000)+'s left',240,48,14,'#0e6b5e');
      var c=api.ctx;
      for(var key in cells){
        var parts=key.split(','),r=+parts[0],cc=+parts[1],x=GX+cc*CS,y=GY+r*CS,cell=cells[key];
        c.fillStyle=checked[key]===true?'#cfe8dd':(checked[key]===false?'#f6c9c9':'#ffffff');
        c.fillRect(x,y,CS-2,CS-2);
        c.strokeStyle=(sel&&sel.r===r&&sel.c===cc)?'#b9975b':'#0f2236';c.lineWidth=(sel&&sel.r===r&&sel.c===cc)?3:1;c.strokeRect(x,y,CS-2,CS-2);
        if(cell.num)c.fillStyle='#0f2236',api.text(''+cell.num,x+7,y+12,9,'#334155','left');
        if(fill[key])api.text(fill[key],x+CS/2,y+CS/2+7,20,'#0f2236');
      }
      api.text('1 Down: City on the Indus, north of Karachi',20,326,13,'#334155','left');
      api.text('2 Down: Roadside eatery',20,344,13,'#334155','left');
      api.text('3 Down: Hot milky tea',20,362,13,'#334155','left');
      api.text('4 Across: Pakistan\'s biggest city',20,380,13,'#334155','left');
      BTN(api,180,396,120,34,'CHECK','#b9975b','#0f2236',16);
      api.text(msg,240,452,13,'#d64545');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){timeLeft=0;draw();end('Time up!','Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){if(sel)delete fill[sel.r+','+sel.c];draw();}
      else if(e.key.length===1){var L=e.key.toUpperCase();if(L>='A'&&L<='Z'&&sel&&cells[sel.r+','+sel.c]){fill[sel.r+','+sel.c]=L;draw();}}
      else if(e.key.indexOf('Arrow')===0&&sel){
        var dr=0,dc=0;
        if(e.key==='ArrowUp')dr=-1;else if(e.key==='ArrowDown')dr=1;else if(e.key==='ArrowLeft')dc=-1;else if(e.key==='ArrowRight')dc=1;
        var nr=sel.r+dr,nc=sel.c+dc;
        if(cells[nr+','+nc]){sel={r:nr,c:nc};draw();}
      }
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      if(y>=396&&y<=430&&x>=180&&x<=300){check();return;}
      var cc=Math.floor((x-GX)/CS),r=Math.floor((y-GY)/CS);
      if(cells[r+','+cc]){sel={r:r,c:cc};draw();}
    });
  }
},
{ id:'wrd-rhymes', name:'Rhyming Words', tag:'Word & Creative',
  desc:'Pick the word that rhymes — ten rounds, no second chances on a miss.',
  play:function(api){
    var PAIRS=[{t:'MOON',a:'SPOON',d:['CHAIR','BREAD','STONE']},{t:'CAT',a:'HAT',d:['DOG','SUN','FISH']},{t:'NIGHT',a:'LIGHT',d:['DARK','WIND','RAIN']},{t:'CHAI',a:'BHAI',d:['RICE','MILK','SUGAR']},{t:'TEA',a:'SEA',d:['CUP','MILK','CAKE']},{t:'STAR',a:'CAR',d:['MOON','TREE','BOOK']},{t:'KING',a:'RING',d:['QUEEN','CROWN','GOLD']},{t:'SONG',a:'LONG',d:['SHORT','FAST','BLUE']},{t:'BALL',a:'CALL',d:['KICK','RUN','JUMP']},{t:'RICE',a:'PRICE',d:['BREAD','MILK','CHAIR']}];
    var i=0,opts=SH([PAIRS[0].a].concat(PAIRS[0].d)),state='start',sc=0,overCalled=false,timeLeft=15000;
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function answer(idx){
      if(state!=='play'||overCalled||idx<0||idx>=opts.length)return;
      if(opts[idx]===PAIRS[i].a){
        sc+=10;api.score(sc);api.beep(660,0.08);
        i++;
        if(i>=PAIRS.length){end('Perfect rhymes!','All 10 rhymes right. Score: '+sc);return;}
        opts=SH([PAIRS[i].a].concat(PAIRS[i].d));timeLeft=15000;draw();
      }else{
        draw();end('Wrong rhyme!',''+PAIRS[i].t+' rhymes with '+PAIRS[i].a+', not '+opts[idx]+'. Score: '+sc);
      }
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'RHYMING WORDS',['Pick the word that rhymes with','the word on top. Ten rounds.','One wrong pick ends the game —','no second chances. 15 seconds a round.']);return;}
      api.text('RHYMING WORDS',240,30,20,'#0f2236');
      api.text('Round '+(i+1)+' / 10   •   Score '+sc,240,56,15,'#0e6b5e');
      TBAR(api,timeLeft/15000,76);
      api.text('What rhymes with',240,120,16,'#334155');
      api.text(PAIRS[i].t,240,165,36,'#0f2236');
      for(var k=0;k<4;k++){
        var x=40+(k%2)*210,y=210+Math.floor(k/2)*80;
        BTN(api,x,y,190,60,opts[k],'#ffffff','#0f2236',20);
        api.text(''+(k+1),x+14,y+16,12,'#b9975b','left');
      }
      api.text('Tap an answer, or press 1-4.',240,420,13,'#334155');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){draw();end('Too slow!',''+PAIRS[i].t+' rhymes with '+PAIRS[i].a+'. Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key>='1'&&e.key<='4')answer(+e.key-1);
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      for(var k=0;k<4;k++){var bx=40+(k%2)*210,by=210+Math.floor(k/2)*80;if(x>=bx&&x<=bx+190&&y>=by&&y<=by+60){answer(k);return;}}
    });
  }
},
{ id:'wrd-ladder', name:'Word Ladder', tag:'Word & Creative',
  desc:'Change one letter at a time to climb from the start word to the target.',
  play:function(api){
    var LADDERS=[{s:'CAT',t:'DOG'},{s:'TEA',t:'CUP'},{s:'BUS',t:'CAR'}];
    var VALID=['CAT','COT','DOT','DOG','BAT','BAG','BOG','LOG','FOG','DIG','COG','COW','HOW','HOG','HOT','HAT','RAT','MAT','SAT','SIT','BIT','BIG','PIG','FIG','JOG','TEA','PEA','PET','PUT','CUT','CUP','SEA','SEE','BEE','BEG','LEG','LEA','LEE','PEE','PEW','SEW','SAW','PAW','PUP','POP','COP','TOW','TOE','TIE','PIE','PIT','PAT','POT','BUS','BUT','BAR','CAR','FAR','FUR','BUG','RUG','RUN','SUN','FUN','GUN','BUN','NUT','HUT','SAG'];
    var li=0,cur='CAT',input='',lives=3,state='start',sc=0,overCalled=false,msg='Type a word, change ONE letter.',path=['CAT'];
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function diff(a,b){var n=0;for(var k=0;k<3;k++)if(a[k]!==b[k])n++;return n;}
    function submit(){
      var w=input.toUpperCase();
      if(w.length!==3){msg='Type a 3-letter word.';input='';draw();return;}
      if(w===cur){msg='That is the same word — change a letter.';input='';draw();return;}
      if(diff(w,cur)!==1||VALID.indexOf(w)<0){
        lives--;api.beep(220,0.15,'sawtooth');
        msg=diff(w,cur)!==1?'Change only ONE letter!':'That word is not on the ladder list.';
        input='';draw();
        if(lives<=0)end('Ladder broken!','Out of lives on '+cur+' to '+LADDERS[li].t+'. Score: '+sc);
        return;
      }
      cur=w;path.push(w);input='';api.beep(660,0.08);
      if(cur===LADDERS[li].t){
        sc+=30;api.score(sc);
        li++;
        if(li>=LADDERS.length){end('All ladders climbed!','You climbed all 3 ladders. Score: '+sc);return;}
        cur=LADDERS[li].s;path=[cur];msg='Ladder done! Next: '+cur+' to '+LADDERS[li].t;
      }else{msg='Good step! Keep climbing.';}
      draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'WORD LADDER',['Change ONE letter at a time to','climb from the start word to the','target word. Three ladders,','three lives. Type and press Enter.']);return;}
      api.text('WORD LADDER',240,30,20,'#0f2236');
      api.text('Ladder '+(li+1)+' / 3   •   Score '+sc+'   •   Lives '+lives,240,56,15,'#0e6b5e');
      api.text(LADDERS[li].s,150,120,28,'#334155');
      api.text('→',240,120,28,'#b9975b');
      api.text(LADDERS[li].t,330,120,28,'#0e6b5e');
      api.text('You are on:',240,165,15,'#334155');
      api.text(cur,240,205,40,'#0f2236');
      var show=input;while(show.length<3)show+='_';
      api.text(show.split('').join(' '),240,270,28,'#0e6b5e');
      api.text(msg,240,315,14,'#d64545');
      var trail=path.slice(-6).join('  →  ');
      api.text(trail,240,360,14,'#334155');
      api.text('Type letters • Backspace to delete • Enter to step',240,420,13,'#334155');
    }
    draw();
    api.loop(function(){if(overCalled)return;draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){input=input.slice(0,-1);draw();}
      else if(e.key==='Enter'){submit();}
      else if(e.key.length===1){var L=e.key.toUpperCase();if(L>='A'&&L<='Z'&&input.length<3){input+=L;draw();}}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();}});
  }
},
{ id:'wrd-typing', name:'Chai Order Typing', tag:'Word & Creative',
  desc:'Type the dhaba orders as fast as they come in.',
  play:function(api){
    var ORDERS=SH(['CHAI PARATHA','MASALA CHAI','BIRYANI RAITA','ANDA BURGER','DOODH PATTI','FALOODA KULFI','SAMOSA CHUTNEY','KEEMA NAAN','CHAI BISKUT','LASSI PARATHA','KARAHI NAAN','DAAL CHAWAL']);
    var idx=0,input='',state='start',sc=0,done=0,overCalled=false,timeLeft=60000,msg='Type the order exactly, then Enter.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'CHAI ORDER TYPING',['The dhaba orders keep coming in.','Type each order exactly as shown','and press Enter. 60 seconds —','how many orders can you serve?']);return;}
      api.text('CHAI ORDER TYPING',240,30,20,'#0f2236');
      api.text('Score '+sc+'   •   Orders served: '+done+'   •   '+Math.ceil(timeLeft/1000)+'s',240,56,15,'#0e6b5e');
      TBAR(api,timeLeft/60000,76);
      api.text('Customer '+ (done+1) +' wants:',240,130,16,'#334155');
      var order=ORDERS[idx];
      var lines=WL(order,18);
      for(var l=0;l<lines.length;l++)api.text(lines[l],240,175+l*34,30,'#0f2236');
      api.text(input||'_',240,270,26,'#0e6b5e');
      api.text(msg,240,320,14,'#d64545');
      api.text('Type letters and spaces • Backspace to delete',240,420,13,'#334155');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){timeLeft=0;draw();end('Orders closed!','You served '+done+' orders. Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key==='Backspace'){input=input.slice(0,-1);draw();}
      else if(e.key==='Enter'){
        if(input.trim()===ORDERS[idx]){sc+=10;done++;api.score(sc);api.beep(660,0.08);msg='Served! +10';idx=(idx+1)%ORDERS.length;input='';}
        else{msg='Not quite — check the order and try again';input='';}
        draw();
      }
      else if(e.key.length===1){var L=e.key.toUpperCase();if((L>='A'&&L<='Z')||e.key===' '){if(input.length<ORDERS[idx].length+2){input+=e.key===' '? ' ':L;draw();}}}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();}});
  }
},
{ id:'wrd-emoji-story', name:'Emoji Story', tag:'Word & Creative',
  desc:'Guess the phrase from the emojis — ten puzzles to solve.',
  play:function(api){
    var P=[{e:'🌧️🏙️',a:'Karachi rains',o:['Sunny beach day','Desert night','Snow in Murree']},
      {e:'🍵⏰',a:'Chai time',o:['Lunch break','Sleeping in','Going to school']},
      {e:'🌙🍛',a:'Dhaba night',o:['Morning walk','Office meeting','Library day']},
      {e:'🛺💨',a:'Rickshaw ride',o:['Train journey','Boat trip','Camel ride']},
      {e:'🍚🎉',a:'Biryani party',o:['Quiet dinner','Salad bar','Soup night']},
      {e:'🏏🏆',a:'Cricket match',o:['Football final','Chess game','Swimming race']},
      {e:'🌊👀',a:'Sea view',o:['Mountain top','City lights','Forest walk']},
      {e:'🚗🚗🚗',a:'Traffic jam',o:['Empty road','Fast highway','Quiet lane']},
      {e:'🌅☕',a:'Morning chai',o:['Midnight snack','Evening news','Afternoon nap']},
      {e:'🌙🍖',a:'Eid feast',o:['Birthday cake','Picnic lunch','Office lunch']}];
    var i=0,opts=SH([P[0].a].concat(P[0].d||P[0].o)),state='start',sc=0,overCalled=false,feedback='What does this mean?';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function answer(idx){
      if(state!=='play'||overCalled||idx<0||idx>=opts.length)return;
      if(opts[idx]===P[i].a){sc+=10;api.score(sc);api.beep(660,0.08);feedback='Correct! +10';}
      else{feedback='It was: '+P[i].a;}
      i++;
      if(i>=P.length){end('Emoji stories done!','You guessed '+sc/10+' of 10 phrases. Score: '+sc);return;}
      opts=SH([P[i].a].concat(P[i].o));draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'EMOJI STORY',['Guess the Karachi phrase from','the emojis. Ten puzzles.','Tap the answer that fits best.']);return;}
      api.text('EMOJI STORY',240,30,20,'#0f2236');
      api.text('Puzzle '+(i+1)+' / 10   •   Score '+sc,240,56,15,'#0e6b5e');
      api.text(P[i].e,240,140,44,'#0f2236');
      api.text(feedback,240,185,14,'#334155');
      for(var k=0;k<4;k++){
        BTN(api,40,205+k*58,400,48,opts[k],'#ffffff','#0f2236',18);
        api.text(''+(k+1),54,236+k*58,12,'#b9975b','left');
      }
      api.text('Tap an answer, or press 1-4.',240,452,13,'#334155');
    }
    draw();
    api.loop(function(){if(overCalled)return;draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key>='1'&&e.key<='4')answer(+e.key-1);
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      for(var k=0;k<4;k++){if(y>=205+k*58&&y<=253+k*58&&x>=40&&x<=440){answer(k);return;}}
    });
  }
},
{ id:'wrd-paint', name:'Paint the Rickshaw', tag:'Word & Creative',
  desc:'Colour the rickshaw with the palette — finish it to score.',
  play:function(api){
    var COLORS=['#d64545','#0e6b5e','#b9975b','#2f6fb2','#e07b39','#7a4a9e'];
    var ZONES=[
      {name:'Canopy',x:130,y:70,w:220,h:60,col:null},
      {name:'Window',x:150,y:175,w:70,h:45,col:null},
      {name:'Light',x:345,y:175,w:30,h:30,col:null},
      {name:'Body',x:110,y:160,w:260,h:80,col:null},
      {name:'Left wheel',x:140,y:240,w:60,h:60,col:null},
      {name:'Right wheel',x:280,y:240,w:60,h:60,col:null}
    ];
    var sel=0,state='start',sc=0,overCalled=false,msg='Tap a colour, then tap a part of the rickshaw.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function painted(){var n=0;for(var i=0;i<ZONES.length;i++)if(ZONES[i].col)n++;return n;}
    function colOf(name){for(var i=0;i<ZONES.length;i++)if(ZONES[i].name===name)return ZONES[i].col||'#d7dee5';return '#d7dee5';}
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'PAINT THE RICKSHAW',['Colour the rickshaw with the','palette below. Tap a colour,','then tap a part. Paint all','six parts to finish.']);return;}
      var c=api.ctx;
      api.text('PAINT THE RICKSHAW',240,30,20,'#0f2236');
      api.text('Painted '+painted()+' / 6   •   Score '+sc,240,56,15,'#0e6b5e');
      c.fillStyle='#0f2236';c.fillRect(40,312,400,4);
      c.fillStyle=colOf('Canopy');
      c.beginPath();c.arc(240,130,110,Math.PI,0);c.closePath();c.fill();
      c.strokeStyle='#0f2236';c.lineWidth=2;c.stroke();
      c.fillStyle=colOf('Body');c.fillRect(110,160,260,80);c.strokeRect(110,160,260,80);
      c.fillStyle=colOf('Window');c.fillRect(150,175,70,45);c.strokeRect(150,175,70,45);
      c.fillStyle=colOf('Light');c.beginPath();c.arc(360,190,15,0,Math.PI*2);c.fill();c.stroke();
      var wheels=[[170,'Left wheel'],[310,'Right wheel']];
      for(var w=0;w<2;w++){
        var wx=wheels[w][0];
        c.fillStyle=colOf(wheels[w][1]);c.beginPath();c.arc(wx,270,30,0,Math.PI*2);c.fill();c.stroke();
        c.fillStyle='#ffffff';c.beginPath();c.arc(wx,270,10,0,Math.PI*2);c.fill();c.stroke();
      }
      api.text(msg,240,360,14,'#334155');
      api.text('Palette — tap a colour:',240,392,14,'#0f2236');
      for(var k=0;k<COLORS.length;k++){
        var x=30+k*72;
        c.fillStyle=COLORS[k];c.fillRect(x,410,56,40);
        c.strokeStyle=k===sel?'#b9975b':'#0f2236';c.lineWidth=k===sel?4:1;c.strokeRect(x,410,56,40);
      }
      api.text('Tap a part of the rickshaw to paint it.',240,468,13,'#334155');
    }
    draw();
    api.loop(function(){if(overCalled)return;draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(e.key>='1'&&e.key<='6'){sel=+e.key-1;draw();}
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      if(y>=410&&y<=450){var k=Math.floor((x-30)/72);if(k>=0&&k<6){sel=k;msg='Colour picked — now tap a part.';draw();}return;}
      for(var i=0;i<ZONES.length;i++){
        var z=ZONES[i];
        if(x>=z.x&&x<=z.x+z.w&&y>=z.y&&y<=z.y+z.h){
          z.col=COLORS[sel];sc=painted()*10;api.score(sc);api.beep(660,0.08);
          msg=z.name+' painted!';
          if(painted()===ZONES.length){draw();end('Rickshaw painted!','All six parts coloured. Score: '+sc);return;}
          draw();return;
        }
      }
    });
  }
},
{ id:'wrd-story', name:'Story Builder', tag:'Word & Creative',
  desc:'Choose what happens next and build your own Karachi story.',
  play:function(api){
    var NODES=[
      {t:'Morning in Gulistan-e-Jauhar. Your alarm rings at 7. The chai is on the stove and a bank test is at 10.',c:[['Drink the chai slowly',1],['Skip chai and revise notes',2],['Call a friend for a lift',3]]},
      {t:'The chai is perfect — doodh patti, just sweet enough. You feel calm and ready for the day.',c:[['Walk to the bus stop',4],['Take a rickshaw',5]]},
      {t:'You revise formulae for an hour. Your head is full of ratios and your stomach is empty.',c:[['Grab a paratha on the way',4],['Go hungry and save time',5]]},
      {t:'Your friend says the rickshaw is already outside. You grab your bag and run down the stairs.',c:[['Hop in the rickshaw',5]]},
      {t:'The bus is packed, but a kind uncle gives you his seat. You reach the test centre early.',c:[['Help a lost candidate find the hall',6],['Find a quiet corner to breathe',7]]},
      {t:'The rickshaw weaves through traffic. The driver tells you his son also dreams of a bank job.',c:[['Wish his son good luck',6],['Ask the driver about his route',7]]},
      {t:'Inside the hall you help someone else — and your own nerves settle. The paper begins.',c:[['Answer the easy questions first',8],['Start from question one',8]]},
      {t:'You take three deep breaths. The city noise fades. You are ready for whatever the paper holds.',c:[['Answer the easy questions first',8],['Start from question one',8]]},
      {t:'You finish the paper with a smile. Whatever the result, today you showed up — and Karachi showed up for you. The end.',c:[]}
    ];
    var node=0,choices=0,state='start',sc=0,overCalled=false;
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function choose(idx){
      if(state!=='play'||overCalled)return;
      var cur=NODES[node];
      if(cur.c.length===0){end('Story complete!','You made '+choices+' choices. Score: '+sc);return;}
      if(idx<0||idx>=cur.c.length)return;
      node=cur.c[idx][1];choices++;sc+=10;api.score(sc);api.beep(660,0.08);
      if(NODES[node].c.length===0){sc+=20;api.score(sc);}
      draw();
    }
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'STORY BUILDER',['Build your own Karachi story.','Read what happens, then choose','what happens next. Every choice','shapes the ending.']);return;}
      api.text('STORY BUILDER',240,30,20,'#0f2236');
      api.text('Score '+sc+'   •   Choices made: '+choices,240,56,15,'#0e6b5e');
      var lines=WL(NODES[node].t,42);
      for(var l=0;l<lines.length;l++)api.text(lines[l],240,110+l*26,17,'#0f2236');
      var cur=NODES[node];
      if(cur.c.length===0){
        api.text('Tap anywhere to finish your story.',240,300,16,'#b9975b');
      }else{
        api.text('What happens next?',240,260,15,'#334155');
        for(var k=0;k<cur.c.length;k++){
          BTN(api,40,280+k*52,400,44,cur.c[k][0],'#ffffff','#0f2236',15);
          api.text(''+(k+1),54,308+k*52,12,'#b9975b','left');
        }
        api.text('Tap a choice, or press 1-'+cur.c.length+'.',240,452,13,'#334155');
      }
    }
    draw();
    api.loop(function(){if(overCalled)return;draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;
      if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();return;}
      if(state!=='play')return;
      if(NODES[node].c.length===0){end('Story complete!','You made '+choices+' choices. Score: '+sc);return;}
      if(e.key>='1'&&e.key<='3')choose(+e.key-1);
    });
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      var cur=NODES[node];
      if(cur.c.length===0){end('Story complete!','You made '+choices+' choices. Score: '+sc);return;}
      for(var k=0;k<cur.c.length;k++){if(y>=280+k*52&&y<=324+k*52&&x>=40&&x<=440){choose(k);return;}}
    });
  }
},
{ id:'wrd-poetry', name:'Poetry Match', tag:'Word & Creative',
  desc:'Match each first line to its second line and complete the couplets.',
  play:function(api){
    var PAIRS=[
      {f:'Dil-e-nadan tujhe hua kya hai',s:'Aakhir is dard ki dawa kya hai',p:'Ghalib'},
      {f:'Hazaaron khwahishen aisi',s:'ke har khwahish pe dam nikle',p:'Ghalib'},
      {f:'Khudi ko kar buland itna',s:'ke har taqdeer se pehle',p:'Iqbal'},
      {f:'Ye na thi hamari qismat',s:'ke visal-e-yaar hota',p:'Ghalib'},
      {f:'Sitaron se aage jahan aur bhi hain',s:'abhi ishq ke imtihan aur bhi hain',p:'Iqbal'},
      {f:'Bazeecha-e-atfal hai duniya mere aage',s:'hota hai shab-o-roz tamasha mere aage',p:'Ghalib'}
    ];
    var seconds=SH(PAIRS.map(function(pr,i){return {text:pr.s,pair:i};}));
    var sel=-1,locked={},matched=0,state='start',sc=0,overCalled=false,timeLeft=120000,msg='Tap a first line, then its second line.';
    function end(t,s){if(overCalled)return;overCalled=true;api.stop();api.over(t,s);}
    function draw(){
      api.clear('#eef1ee');
      if(state==='start'){STARTS(api,'POETRY MATCH',['Match each first line to its','second line and complete the','couplets of Ghalib and Iqbal.','Six couplets. 120 seconds.']);return;}
      api.text('POETRY MATCH',240,28,20,'#0f2236');
      api.text('Score '+sc+'   •   Matched '+matched+' / 6   •   '+Math.ceil(timeLeft/1000)+'s',240,52,14,'#0e6b5e');
      api.text(msg,240,78,13,'#d64545');
      api.text('First lines',122,98,13,'#334155');
      api.text('Second lines',357,98,13,'#334155');
      var c=api.ctx;
      for(var i=0;i<6;i++){
        var y=108+i*52;
        var done=locked[i];
        c.fillStyle=done?'#b9975b':(sel===i?'#cfe8dd':'#ffffff');
        c.fillRect(20,y,205,44);c.strokeStyle='#0f2236';c.lineWidth=sel===i?3:1;c.strokeRect(20,y,205,44);
        var fl=WL(PAIRS[i].f,26);
        for(var a=0;a<fl.length&&a<2;a++)api.text(fl[a],122,y+16+a*15,12,done?'#ffffff':'#0f2236');
        var sec=seconds[i],doneR=locked[sec.pair];
        c.fillStyle=doneR?'#b9975b':'#ffffff';
        c.fillRect(255,y,205,44);c.strokeStyle='#0f2236';c.lineWidth=1;c.strokeRect(255,y,205,44);
        var sl=WL(sec.text,26);
        for(var b=0;b<sl.length&&b<2;b++)api.text(sl[b],357,y+16+b*15,12,doneR?'#ffffff':'#0f2236');
      }
      api.text('Tap a first line (left), then its matching second line (right).',240,440,13,'#334155');
      api.text('Couplets by Ghalib and Iqbal.',240,462,12,'#b9975b');
    }
    draw();
    api.loop(function(dt){if(overCalled)return;if(state==='play'){timeLeft-=dt||16;if(timeLeft<=0){timeLeft=0;draw();end('Time up!','You matched '+matched+' of 6 couplets. Score: '+sc);return;}}draw();});
    api.key(function(e){if(overCalled||!e||typeof e.key!=='string')return;if(state==='start'&&(e.key===' '||e.key==='Enter')){state='play';draw();}});
    api.click(function(x,y){if(overCalled)return;if(state==='start'){state='play';draw();return;}
      if(typeof x!=='number'||typeof y!=='number')return;
      var row=Math.floor((y-108)/52);
      if(row<0||row>5)return;
      if(x>=20&&x<=225){
        if(locked[row])return;
        sel=row;msg='Now tap its second line on the right.';draw();return;
      }
      if(x>=255&&x<=460){
        var sec=seconds[row];
        if(locked[sec.pair])return;
        if(sel<0){msg='Pick a first line on the left first.';draw();return;}
        if(sec.pair===sel){
          locked[sel]=true;matched++;sc+=10;api.score(sc);api.beep(660,0.08);
          msg='Matched! +10';sel=-1;
          if(matched===6){draw();end('All couplets complete!','Six couplets matched. Score: '+sc);return;}
        }else{msg='Not a match — try again';sel=-1;}
        draw();
      }
    });
  }
}
);
})();
