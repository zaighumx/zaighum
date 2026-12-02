// zaighum-visuals.js — cinematic, GTA-style visual helpers for the Play page games.
// Loaded by play.html after zaighum-sprite.js, before the game chunks.
// Games call these inside their draw() for rich backgrounds. Pure canvas, no external assets.
// Every helper takes the game's ctx. W/H are the canvas size (480x480).
window.ZV = (function(){
  "use strict";

  // Deterministic pseudo-random generator from a seed, so skylines look the same every frame.
  function rnd(seed){
    var s = (seed >>> 0) || 1;
    return function(){
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Vice City-style sunset sky: deep purple top, magenta middle, orange horizon.
  // Plus a glowing sun disc. Call first in draw(), before anything else.
  function sunset(ctx, W, H){
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1b1040');
    g.addColorStop(0.45, '#57204e');
    g.addColorStop(0.75, '#c14b6a');
    g.addColorStop(1, '#ff9a5a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // sun with glow
    var sx = W * 0.68, sy = H * 0.34, sr = 44;
    var glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr * 3);
    glow.addColorStop(0, 'rgba(255, 214, 130, 0.85)');
    glow.addColorStop(0.4, 'rgba(255, 150, 90, 0.35)');
    glow.addColorStop(1, 'rgba(255, 150, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffd682';
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.beginPath(); ctx.arc(sx - 12, sy - 12, 12, 0, Math.PI * 2); ctx.fill();
  }

  // Night sky: deep navy gradient + stars.
  function night(ctx, W, H){
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#070b1d');
    g.addColorStop(0.6, '#101736');
    g.addColorStop(1, '#1d2b52');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    stars(ctx, W, H, 70, 7);
  }

  function stars(ctx, W, H, n, seed){
    var r = rnd(seed || 7);
    ctx.fillStyle = '#ffffff';
    for(var i = 0; i < n; i++){
      var x = r() * W, y = r() * H * 0.6, s = r() * 1.8 + 0.4;
      ctx.globalAlpha = 0.35 + r() * 0.6;
      ctx.fillRect(x, y, s, s);
    }
    ctx.globalAlpha = 1;
  }

  // Karachi skyline silhouette with lit windows. baseY = ground line.
  // seed picks the building layout; color defaults to near-black purple.
  function skyline(ctx, W, baseY, seed, color){
    var r = rnd(seed || 11);
    ctx.fillStyle = color || '#160a2e';
    var x = -10;
    while(x < W + 10){
      var bw = 28 + r() * 46;
      var bh = 40 + r() * 110;
      // a couple of landmark towers: taller, with a spire
      if(r() < 0.12){ bh += 60; }
      ctx.fillRect(x, baseY - bh, bw, bh);
      if(r() < 0.15){ // spire
        ctx.beginPath();
        ctx.moveTo(x + bw / 2 - 4, baseY - bh);
        ctx.lineTo(x + bw / 2, baseY - bh - 22);
        ctx.lineTo(x + bw / 2 + 4, baseY - bh);
        ctx.closePath(); ctx.fill();
      }
      // lit windows
      ctx.fillStyle = 'rgba(255, 214, 130, 0.85)';
      for(var wy = baseY - bh + 8; wy < baseY - 8; wy += 14){
        for(var wx = x + 6; wx < x + bw - 6; wx += 12){
          if(r() < 0.35) ctx.fillRect(wx, wy, 5, 7);
        }
      }
      ctx.fillStyle = color || '#160a2e';
      x += bw + 4 + r() * 10;
    }
  }

  // Road with a teal edge line and yellow dashes, at the bottom of the scene.
  function road(ctx, W, H, top){
    ctx.fillStyle = '#14101f';
    ctx.fillRect(0, top, W, H - top);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(0, top, W, 3);
    ctx.fillStyle = '#ffb347';
    for(var x = 8; x < W; x += 34){
      ctx.fillRect(x, top + (H - top) / 2 - 2, 20, 4);
    }
  }

  // Neon-glow text (title / big labels).
  function neonText(ctx, str, x, y, size, color, align){
    ctx.save();
    ctx.font = '700 ' + size + 'px "IBM Plex Sans", system-ui, sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.9;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // Soft radial glow behind a hero/object.
  function glowDisc(ctx, x, y, r, color){
    var g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Palm tree silhouette (Vice City vibes).
  function palm(ctx, x, y, s, color){
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.strokeStyle = color || '#0d1526';
    ctx.fillStyle = color || '#0d1526';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -34, 16, -58); ctx.stroke();
    for(var i = 0; i < 6; i++){
      var a = -Math.PI * (0.08 + i * 0.16);
      ctx.beginPath();
      ctx.moveTo(16, -58);
      ctx.quadraticCurveTo(16 + Math.cos(a) * 30, -58 + Math.sin(a) * 16 - 8, 16 + Math.cos(a) * 44, -58 + Math.sin(a) * 22 + 10);
      ctx.quadraticCurveTo(16 + Math.cos(a) * 30, -58 + Math.sin(a) * 16 + 2, 16, -58);
      ctx.fill();
    }
    ctx.restore();
  }

  // One-frame celebration burst (stars + dots) at (x, y).
  function burst(ctx, x, y, color, n, seed){
    var r = rnd(seed || 3);
    for(var i = 0; i < (n || 14); i++){
      var a = r() * Math.PI * 2, d = 8 + r() * 34;
      var px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      ctx.fillStyle = i % 3 === 0 ? '#ffb347' : (color || '#2dd4bf');
      ctx.globalAlpha = 0.9 - (d / 48);
      ctx.beginPath(); ctx.arc(px, py, 2 + r() * 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Cinematic vignette: darkens the corners so the action pops.
  function vignette(ctx, W, H){
    var g = ctx.createRadialGradient(W/2, H/2, H*0.35, W/2, H/2, H*0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  return {
    rnd: rnd, sunset: sunset, night: night, stars: stars,
    skyline: skyline, road: road, neonText: neonText,
    glowDisc: glowDisc, palm: palm, burst: burst, vignette: vignette
  };
})();
