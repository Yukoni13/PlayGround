/* Rendu canvas : décor, sol, armes, héros, objets, effets */
(function () {
  const SF = window.SF;
  const R = (SF.Render = { canvas: null, ctx: null, W: 0, H: 0, DPR: 1, baseY: 0 });

  R.init = function () {
    R.canvas = document.getElementById('gameCanvas');
    R.ctx = R.canvas.getContext('2d');
    R.resize();
    window.addEventListener('resize', R.resize);
  };
  R.resize = function () {
    const W = (R.W = window.innerWidth);
    const H = (R.H = window.innerHeight);
    R.DPR = Math.min(2, window.devicePixelRatio || 1);
    R.canvas.width = Math.floor(W * R.DPR);
    R.canvas.height = Math.floor(H * R.DPR);
    R.canvas.style.width = W + 'px';
    R.canvas.style.height = H + 'px';
    R.baseY = W < H ? H * 0.60 : H * 0.80;
  };
  R.zoom = () => (R.W < R.H ? (R.W < 380 ? 0.72 : 0.8) : R.H < 420 ? 0.9 : 1);

  function rgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  R.rgba = rgba;

  // ------------------------------------------------------------------ DÉCORS
  const THEMES = {
    forest: { top: '#071416', mid: '#12322c', bot: '#2e5b46', accent: '#8ff5c1', far: '#123c35', near: '#0b2522', floor: '#16261f', floorTop: '#5ddba0' },
    swamp: { top: '#090d22', mid: '#1d2350', bot: '#49306f', accent: '#c08bff', far: '#211b44', near: '#100f2a', floor: '#17162e', floorTop: '#b07cff' },
    ruins: { top: '#1a1121', mid: '#44283c', bot: '#b0624f', accent: '#ffcf87', far: '#5a3341', near: '#2b1926', floor: '#2a1c24', floorTop: '#ffb16a' },
    forge: { top: '#170a10', mid: '#421719', bot: '#a23d22', accent: '#ffae55', far: '#4b1c1c', near: '#2a1012', floor: '#241214', floorTop: '#ff8a4c' },
    citadel: { top: '#080b1b', mid: '#161d48', bot: '#34307a', accent: '#7fe7ff', far: '#232659', near: '#10122d', floor: '#12152b', floorTop: '#8ba0ff' },
  };
  R.THEMES = THEMES;

  function mountain(ctx, cx, base, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, base);
    ctx.lineTo(cx - w * 0.16, base - h);
    ctx.lineTo(cx + w * 0.04, base - h * 0.72);
    ctx.lineTo(cx + w * 0.24, base - h * 1.12);
    ctx.lineTo(cx + w / 2, base);
    ctx.closePath();
    ctx.fill();
  }

  R.drawBackground = function (g) {
    const { ctx, W, H, baseY } = R;
    const theme = g.theme || 'forest';
    const T = THEMES[theme] || THEMES.forest;
    const t = g.time || 0;
    const cam = g.camX || 0;
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, T.top);
    sky.addColorStop(0.55, T.mid);
    sky.addColorStop(1, T.bot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // astre / halo
    const orbX = W * 0.72 - (cam * 0.03) % (W * 1.4);
    const orbY = H * 0.2;
    const halo = ctx.createRadialGradient(orbX, orbY, 4, orbX, orbY, W * 0.28);
    halo.addColorStop(0, rgba(T.accent, 0.5));
    halo.addColorStop(0.28, rgba(T.accent, 0.16));
    halo.addColorStop(1, rgba(T.accent, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = rgba(T.accent, 0.75);
    ctx.beginPath();
    ctx.arc(orbX, orbY, theme === 'ruins' ? 54 : 30, 0, 7);
    ctx.fill();

    // nuages / brume lente
    for (let i = 0; i < 4; i++) {
      const x = ((i * 311 + t * (5 + i * 2) - cam * 0.05) % (W + 500) + W + 500) % (W + 500) - 250;
      const y = H * (0.14 + i * 0.07);
      const cg = ctx.createRadialGradient(x, y, 5, x, y, 180 + i * 25);
      cg.addColorStop(0, rgba(T.accent, 0.08));
      cg.addColorStop(1, rgba(T.accent, 0));
      ctx.fillStyle = cg;
      ctx.fillRect(x - 240, y - 90, 480, 180);
    }

    // montagnes lointaines
    for (let i = -1; i < 8; i++) {
      const x = i * 230 - ((cam * 0.18) % 230) + 80;
      mountain(ctx, x, baseY + 12, 330, 150 + ((i * 53) % 70), rgba(T.far, 0.55));
    }
    // silhouette de milieu de plan
    const off = (cam * 0.42) % 260;
    if (theme === 'forest') {
      for (let i = -1; i < 9; i++) {
        const x = i * 190 - off + 40;
        ctx.fillStyle = rgba(T.near, 0.9);
        ctx.fillRect(x - 9, baseY - 170, 18, 190);
        ctx.beginPath();
        ctx.arc(x, baseY - 185, 55, 0, 7);
        ctx.arc(x - 38, baseY - 155, 38, 0, 7);
        ctx.arc(x + 40, baseY - 160, 42, 0, 7);
        ctx.fill();
      }
    } else if (theme === 'swamp') {
      for (let i = -1; i < 8; i++) {
        const x = i * 220 - off + 60;
        ctx.strokeStyle = rgba(T.near, 0.95);
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x, baseY + 5);
        ctx.quadraticCurveTo(x - 22, baseY - 110, x + 8, baseY - 190);
        ctx.moveTo(x - 2, baseY - 95);
        ctx.lineTo(x - 58, baseY - 130);
        ctx.moveTo(x + 2, baseY - 135);
        ctx.lineTo(x + 52, baseY - 168);
        ctx.stroke();
        ctx.fillStyle = rgba(T.accent, 0.11);
        ctx.beginPath();
        ctx.arc(x - 60, baseY - 134, 30, 0, 7);
        ctx.arc(x + 55, baseY - 172, 34, 0, 7);
        ctx.arc(x + 8, baseY - 198, 30, 0, 7);
        ctx.fill();
      }
    } else if (theme === 'ruins') {
      for (let i = -1; i < 8; i++) {
        const x = i * 250 - off + 80;
        const h = 80 + ((i * 71) % 90);
        ctx.fillStyle = rgba(T.near, 0.9);
        ctx.fillRect(x - 16, baseY - h, 32, h + 10);
        if (i % 2 === 0) ctx.fillRect(x - 26, baseY - h - 10, 52, 12);
        else {
          ctx.beginPath();
          ctx.moveTo(x - 26, baseY - h);
          ctx.lineTo(x - 26, baseY - h - 24);
          ctx.lineTo(x + 26, baseY - h);
          ctx.closePath();
          ctx.fill();
        }
      }
    } else if (theme === 'forge') {
      for (let i = -1; i < 8; i++) {
        const x = i * 235 - off + 50;
        ctx.fillStyle = rgba(T.near, 0.95);
        ctx.fillRect(x - 30, baseY - 130, 60, 140);
        ctx.fillRect(x + 30, baseY - 170, 16, 180);
        ctx.fillRect(x - 70, baseY - 76, 46, 90);
        const gl = ctx.createLinearGradient(0, baseY - 60, 0, baseY + 20);
        gl.addColorStop(0, rgba('#ff7a3a', 0.36));
        gl.addColorStop(1, rgba('#ff7a3a', 0));
        ctx.fillStyle = gl;
        ctx.fillRect(x - 72, baseY - 62, 144, 86);
      }
    } else {
      for (let i = -1; i < 8; i++) {
        const x = i * 240 - off + 60;
        const h = 120 + ((i * 47) % 100);
        ctx.fillStyle = rgba(T.near, 0.95);
        ctx.fillRect(x - 24, baseY - h, 48, h + 10);
        ctx.beginPath();
        ctx.moveTo(x - 34, baseY - h);
        ctx.lineTo(x, baseY - h - 46);
        ctx.lineTo(x + 34, baseY - h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = rgba(T.accent, 0.5);
        for (let k = 0; k < 3; k++) ctx.fillRect(x - 3, baseY - h + 22 + k * 28, 6, 12);
      }
    }

    // particules d’ambiance
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const seed = i * 137.5;
      const sp = theme === 'forge' ? 26 : theme === 'citadel' ? 16 : 9;
      const x = ((seed + t * sp * (0.4 + (i % 5) / 8) - cam * 0.25) % (W + 60) + W + 60) % (W + 60) - 30;
      const y = ((seed * 0.73 - t * sp) % (baseY + 40) + baseY + 40) % (baseY + 40);
      const a = 0.14 + (i % 4) * 0.08;
      ctx.fillStyle = theme === 'forest' && i % 3 === 0 ? 'rgba(180,255,170,.5)' : rgba(T.accent, a);
      ctx.beginPath();
      ctx.arc(x, y, 1.2 + (i % 3) * 0.9, 0, 7);
      ctx.fill();
    }
    ctx.restore();
  };

  R.drawFloor = function (g) {
    const { ctx, W, H, baseY } = R;
    const T = THEMES[g.theme] || THEMES.forest;
    const z = R.zoom();
    const floor = ctx.createLinearGradient(0, baseY, 0, H);
    floor.addColorStop(0, T.floor);
    floor.addColorStop(1, '#05060d');
    ctx.fillStyle = floor;
    ctx.fillRect(0, baseY, W, H - baseY + 2);
    // ligne de sol lumineuse
    const line = ctx.createLinearGradient(0, 0, W, 0);
    line.addColorStop(0, rgba(T.floorTop, 0.1));
    line.addColorStop(0.25, rgba(T.floorTop, 0.85));
    line.addColorStop(0.75, rgba(T.floorTop, 0.85));
    line.addColorStop(1, rgba(T.floorTop, 0.1));
    ctx.fillStyle = line;
    ctx.fillRect(0, baseY - 2, W, 3);
    ctx.fillStyle = rgba(T.floorTop, 0.12);
    ctx.fillRect(0, baseY + 1, W, 1);
    // tuiles en perspective
    ctx.save();
    ctx.strokeStyle = rgba(T.floorTop, 0.1);
    ctx.lineWidth = 1;
    const camX = g.camX || 0;
    const step = 78 * z;
    const offset = ((-camX * z) % step + step) % step;
    for (let x = -step + offset; x < W + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, baseY + 4);
      ctx.lineTo(x + (x - W / 2) * 0.26, H);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      const y = baseY + Math.pow(i / 6, 1.8) * (H - baseY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  };

  // ------------------------------------------------------------------ ARME
  function shapePath(ctx, w) {
    const L = w.len;
    const c = w.color, a = w.accent;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    switch (w.shape) {
      case 'fist': {
        ctx.fillStyle = '#f2f5ff';
        ctx.beginPath();
        ctx.arc(10, 0, 11, 0, 7);
        ctx.fill();
        ctx.strokeStyle = '#a9b4d6';
        ctx.lineWidth = 2;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.moveTo(12, i * 5 - 2);
          ctx.lineTo(19, i * 5 - 2);
          ctx.stroke();
        }
        break;
      }
      case 'dagger': {
        ctx.strokeStyle = '#2a2d3e';
        ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(2, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-12, 6); ctx.stroke();
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(L, 0); ctx.lineTo(2, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgba('#ffffff', 0.4);
        ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(L * 0.8, -1); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill();
        break;
      }
      case 'stinger': {
        ctx.strokeStyle = '#3d3b2e'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(4, 0); ctx.stroke();
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.moveTo(2, -5); ctx.lineTo(L, 0); ctx.lineTo(2, 5); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = a; ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(12 + i * 14, -5); ctx.lineTo(16 + i * 14, 5); ctx.stroke();
        }
        break;
      }
      case 'katana': {
        ctx.strokeStyle = '#24243a'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(-20, 5); ctx.lineTo(0, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(-2, -8); ctx.lineTo(4, 8); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 5;
        ctx.shadowColor = c; ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.moveTo(4, -1);
        ctx.quadraticCurveTo(L * 0.55, -9, L, -10);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = rgba('#ffffff', 0.85); ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(6, -2); ctx.quadraticCurveTo(L * 0.55, -10, L - 2, -10.5); ctx.stroke();
        break;
      }
      case 'card': {
        for (let i = -1; i <= 1; i++) {
          ctx.save();
          ctx.translate(6 + i * 5, i * 3);
          ctx.rotate(i * 0.26);
          ctx.fillStyle = '#f8f1e4';
          ctx.strokeStyle = '#1a1d2e';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(0, -10, 22, 20, 3); ctx.fill(); ctx.stroke();
          ctx.fillStyle = a;
          ctx.beginPath(); ctx.arc(11, 0, 4, 0, 7); ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'axe':
      case 'greataxe':
      case 'eaxe': {
        const big = w.shape !== 'axe';
        const handleEnd = L * (big ? 0.8 : 0.86);
        ctx.strokeStyle = '#3d2b22'; ctx.lineWidth = big ? 10 : 7;
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(handleEnd, 0); ctx.stroke();
        ctx.strokeStyle = w.shape === 'eaxe' ? c : a; ctx.lineWidth = big ? 3 : 2;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(-6 + i * (handleEnd / 4), -4); ctx.lineTo(-2 + i * (handleEnd / 4), 4); ctx.stroke();
        }
        const hx = handleEnd - 4;
        const hh = big ? 36 : 24;
        ctx.fillStyle = w.shape === 'eaxe' ? c : '#d7dce8';
        ctx.strokeStyle = '#11131e'; ctx.lineWidth = 3;
        ctx.shadowColor = w.shape === 'eaxe' ? a : 'transparent';
        ctx.shadowBlur = w.shape === 'eaxe' ? 16 : 0;
        ctx.beginPath();
        ctx.moveTo(hx - (big ? 16 : 10), 0);
        ctx.quadraticCurveTo(hx - 4, -hh, hx + (big ? 26 : 20), -hh * 0.86);
        ctx.quadraticCurveTo(hx + (big ? 12 : 10), -hh * 0.32, hx + (big ? 18 : 13), 0);
        ctx.quadraticCurveTo(hx + (big ? 12 : 10), hh * 0.32, hx + (big ? 26 : 20), hh * 0.86);
        ctx.quadraticCurveTo(hx - 4, hh, hx - (big ? 16 : 10), 0);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.stroke();
        if (big) {
          ctx.strokeStyle = w.shape === 'eaxe' ? a : rgba('#ffffff', 0.4);
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          if (w.shape === 'eaxe') {
            ctx.moveTo(hx + 12, -hh * 0.55); ctx.lineTo(hx - 2, -12); ctx.lineTo(hx + 9, -4); ctx.lineTo(hx - 3, 18); ctx.lineTo(hx + 13, hh * 0.56);
          } else {
            ctx.moveTo(hx + 14, -hh * 0.67); ctx.quadraticCurveTo(hx + 5, 0, hx + 14, hh * 0.67);
          }
          ctx.stroke();
          ctx.fillStyle = a;
          ctx.beginPath(); ctx.arc(handleEnd - 20, 0, 4, 0, 7); ctx.fill();
        }
        break;
      }
      case 'club': {
        const thick = w.mass > 40 ? 17 : 12;
        ctx.fillStyle = '#4a3528';
        ctx.beginPath();
        ctx.moveTo(-16, -5); ctx.lineTo(L * 0.35, -7); ctx.lineTo(L, -thick); ctx.quadraticCurveTo(L + 8, 0, L, thick); ctx.lineTo(L * 0.35, 7); ctx.lineTo(-16, 5); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = w.color;
        ctx.beginPath();
        ctx.moveTo(L * 0.42, -7); ctx.lineTo(L - 2, -thick + 1); ctx.quadraticCurveTo(L + 5, 0, L - 2, thick - 1); ctx.lineTo(L * 0.42, 7); ctx.closePath();
        ctx.fill();
        ctx.fillStyle = a;
        [[L * 0.62, -thick + 3], [L * 0.76, -thick + 2], [L * 0.88, -thick * 0.4], [L * 0.68, thick - 3], [L * 0.84, thick - 3]].forEach((p) => {
          ctx.beginPath(); ctx.arc(p[0], p[1], w.mass > 40 ? 3.2 : 2.4, 0, 7); ctx.fill();
        });
        break;
      }
      case 'staff': {
        ctx.strokeStyle = '#2e2a45'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-18, 2); ctx.lineTo(L - 8, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(L - 14, 0); ctx.quadraticCurveTo(L + 4, -14, L - 2, -2); ctx.quadraticCurveTo(L + 6, 12, L - 12, 5); ctx.stroke();
        ctx.fillStyle = c; ctx.shadowColor = a; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(L - 7, -13, 8, 0, 7); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(L - 9, -15, 2.5, 0, 7); ctx.fill();
        break;
      }
      case 'scythe': {
        ctx.strokeStyle = '#3a3147'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(L * 0.64, -8); ctx.stroke();
        ctx.strokeStyle = c; ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(L * 0.62, -8);
        ctx.quadraticCurveTo(L * 0.94, -54, L * 0.9, 16);
        ctx.quadraticCurveTo(L * 0.82, -24, L * 0.62, 4);
        ctx.closePath();
        ctx.fillStyle = c; ctx.fill();
        ctx.strokeStyle = rgba('#11131e', 0.5); ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = a;
        ctx.beginPath(); ctx.arc(L * 0.64, -8, 5, 0, 7); ctx.fill();
        break;
      }
      case 'sword':
      case 'greatsword':
      case 'rocketsword': {
        const big = w.shape !== 'sword';
        const bw = big ? 14 : 9;
        ctx.strokeStyle = '#26283a'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(2, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = big ? 6 : 4;
        ctx.beginPath(); ctx.moveTo(-2, 11); ctx.lineTo(-2, -11); ctx.stroke();
        ctx.fillStyle = c;
        ctx.strokeStyle = '#11131e'; ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -bw); ctx.lineTo(L - 14, -bw); ctx.lineTo(L, 0); ctx.lineTo(L - 14, bw); ctx.lineTo(0, bw); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = rgba('#ffffff', 0.42); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(L - 16, 0); ctx.stroke();
        if (w.shape === 'rocketsword') {
          ctx.fillStyle = '#2b2e42';
          ctx.beginPath(); ctx.roundRect(-22, -7, 16, 14, 5); ctx.fill();
          ctx.fillStyle = a;
          ctx.beginPath(); ctx.moveTo(-22, -5); ctx.lineTo(-32, 0); ctx.lineTo(-22, 5); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = a; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(L * 0.45, -bw + 3); ctx.lineTo(L * 0.62, 0); ctx.lineTo(L * 0.45, bw - 3); ctx.stroke();
        }
        break;
      }
      case 'bat': {
        ctx.strokeStyle = '#25283b'; ctx.lineWidth = 8;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(8, 0, L, 0); ctx.stroke();
        ctx.strokeStyle = '#d8dcff'; ctx.lineWidth = 14; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(L * 0.45, 0); ctx.lineTo(L, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(L * 0.56, -9); ctx.lineTo(L * 0.64, -2); ctx.lineTo(L * 0.72, -8); ctx.lineTo(L * 0.8, 0); ctx.lineTo(L * 0.88, -6);
        ctx.stroke();
        ctx.fillStyle = a; ctx.shadowColor = a; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(L, 0, 4, 0, 7); ctx.fill();
        ctx.shadowBlur = 0;
        break;
      }
      case 'tusks': {
        for (const s of [-1, 1]) {
          ctx.strokeStyle = '#f0eadc'; ctx.lineWidth = 9; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-6, s * 7); ctx.quadraticCurveTo(L * 0.6, s * 24, L, s * 4); ctx.stroke();
          ctx.strokeStyle = a; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(L * 0.68, s * 18); ctx.lineTo(L * 0.88, s * 11); ctx.stroke();
          ctx.strokeStyle = '#454b60'; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.moveTo(-8, s * 7); ctx.lineTo(6, s * 7); ctx.stroke();
        }
        break;
      }
      case 'hammer': {
        ctx.strokeStyle = '#3d302c'; ctx.lineWidth = w.mass > 150 ? 14 : 10;
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(L - 14, 0); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-4 + i * 16, -4); ctx.lineTo(0 + i * 16, 4); ctx.stroke(); }
        const hw = w.mass > 150 ? 26 : w.mass > 50 ? 18 : 22;
        const hh = w.mass > 150 ? 38 : 30;
        ctx.fillStyle = w.shape === 'hammer' ? (w.mass > 100 ? '#8b93ab' : '#b18f6d') : c;
        ctx.strokeStyle = '#10131e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(L - 14 - hw, -hh, hw * 2, hh * 2, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a;
        ctx.fillRect(L - 23, -hh + 6, 18, 7);
        ctx.fillRect(L - 23, hh - 13, 18, 7);
        ctx.fillStyle = rgba('#ffffff', 0.25);
        ctx.fillRect(L - 14 - hw + 5, -hh + 4, 5, hh * 2 - 8);
        break;
      }
      case 'flamer': {
        ctx.strokeStyle = '#333644'; ctx.lineWidth = 11;
        ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(L, 0); ctx.stroke();
        ctx.fillStyle = '#464a5c';
        ctx.beginPath(); ctx.roundRect(-8, 8, 28, 16, 5); ctx.fill();
        ctx.fillStyle = a;
        ctx.beginPath(); ctx.moveTo(L - 2, -9); ctx.lineTo(L + 14, 0); ctx.lineTo(L - 2, 9); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffcf6b';
        ctx.beginPath(); ctx.moveTo(L + 2, -4); ctx.lineTo(L + 10, 0); ctx.lineTo(L + 2, 4); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = a; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-2, 16, 7, 0, 7); ctx.stroke();
        break;
      }
      case 'gauntlet': {
        ctx.strokeStyle = '#393847'; ctx.lineWidth = 16;
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(L * 0.45, 0); ctx.stroke();
        ctx.fillStyle = '#666079'; ctx.strokeStyle = '#151622'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(L * 0.35, -24, 40, 48, 10); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = a; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(L * 0.52, -18); ctx.lineTo(L * 0.64, -2); ctx.lineTo(L * 0.55, 6); ctx.lineTo(L * 0.68, 20); ctx.stroke();
        ctx.fillStyle = '#444052';
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.roundRect(L * 0.72, -21 + i * 15, 14, 12, 4); ctx.fill(); }
        break;
      }
      case 'cannon': {
        ctx.strokeStyle = '#2d2e3d'; ctx.lineWidth = 20;
        ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(L - 6, 0); ctx.stroke();
        ctx.fillStyle = '#4d4a68'; ctx.strokeStyle = '#11131e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(L - 26, -22, 30, 44, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = a;
        ctx.beginPath(); ctx.ellipse(L + 2, 0, 7, 15, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#232435';
        ctx.beginPath(); ctx.arc(-2, 18, 14, 0, 7); ctx.fill();
        ctx.strokeStyle = a; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(-2, 18, 8, 0, 7); ctx.stroke();
        ctx.fillStyle = rgba(a, 0.7);
        ctx.fillRect(L - 46, -11, 6, 22);
        break;
      }
      default:
        ctx.strokeStyle = c; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(L, 0); ctx.stroke();
    }
  }
  R.drawWeaponShape = shapePath;
  R.drawWeapon = function (ctx, w, x, y, angle, opts = {}) {
    const L = w.len;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.translate(-L / 2, 0);
    const s = opts.scale || 1;
    if (s !== 1) ctx.scale(s, s);
    // ombre portée pour la lisibilité
    ctx.save();
    ctx.translate(2.5, 3.5);
    ctx.globalAlpha = 0.32;
    ctx.filter = 'brightness(0)';
    shapePath(ctx, w);
    ctx.restore();
    ctx.save();
    shapePath(ctx, w);
    ctx.restore();
    ctx.restore();
  };

  // ------------------------------------------------------------------ OBJETS
  R.drawProp = function (ctx, p) {
    const r = p.r;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle || 0);
    const t = p.type;
    ctx.lineJoin = 'round';
    if (t === 'stone' || t === 'boulder') {
      ctx.fillStyle = '#6b7189';
      ctx.strokeStyle = '#161925'; ctx.lineWidth = 3;
      ctx.beginPath();
      const n = t === 'boulder' ? 7 : 6;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2;
        const rad = r * (0.82 + ((i * 37) % 20) / 90);
        ctx[i ? 'lineTo' : 'moveTo'](Math.cos(ang) * rad, Math.sin(ang) * rad * 0.86);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.28, r * 0.36, r * 0.2, -0.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(120,220,150,.35)';
      ctx.beginPath(); ctx.ellipse(r * 0.2, -r * 0.4, r * 0.22, r * 0.1, 0.2, 0, 7); ctx.fill();
    } else if (t === 'crate' || t === 'metalcrate') {
      const metal = t === 'metalcrate';
      const g = ctx.createLinearGradient(-r, -r, r, r);
      g.addColorStop(0, metal ? '#8491ad' : '#b07a4e');
      g.addColorStop(1, metal ? '#4d5772' : '#6e4526');
      ctx.fillStyle = g;
      ctx.strokeStyle = '#191b28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-r, -r, r * 2, r * 2, 4); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = metal ? '#c6d1ea' : '#512f18'; ctx.lineWidth = 2.4;
      ctx.strokeRect(-r + 5, -r + 5, r * 2 - 10, r * 2 - 10);
      ctx.beginPath(); ctx.moveTo(-r + 5, -r + 5); ctx.lineTo(r - 5, r - 5); ctx.moveTo(r - 5, -r + 5); ctx.lineTo(-r + 5, r - 5); ctx.stroke();
      if (metal) {
        ctx.fillStyle = '#ffd166';
        for (const [cx, cy] of [[-r + 4, -r + 4], [r - 4, -r + 4], [-r + 4, r - 4], [r - 4, r - 4]]) { ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, 7); ctx.fill(); }
        ctx.strokeStyle = '#7fe7ff'; ctx.lineWidth = 2; ctx.strokeRect(-r * 0.35, -r * 0.35, r * 0.7, r * 0.7);
      }
    } else if (t === 'barrel') {
      ctx.fillStyle = '#7a5334';
      ctx.strokeStyle = '#1a1620'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-r * 0.82, -r, r * 1.64, r * 2, r * 0.45); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3c4154';
      ctx.fillRect(-r * 0.84, -r * 0.58, r * 1.68, 6);
      ctx.fillRect(-r * 0.84, r * 0.42, r * 1.68, 6);
      ctx.fillStyle = 'rgba(255,255,255,.17)';
      ctx.fillRect(-r * 0.45, -r * 0.7, 6, r * 1.4);
    } else if (t === 'anvil') {
      ctx.fillStyle = '#4e5872'; ctx.strokeStyle = '#141722'; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-r, -r * 0.55); ctx.lineTo(r, -r * 0.55); ctx.lineTo(r * 0.85, -r * 0.12); ctx.lineTo(r * 0.32, -r * 0.05); ctx.lineTo(r * 0.46, r * 0.52); ctx.lineTo(r * 0.62, r); ctx.lineTo(-r * 0.62, r); ctx.lineTo(-r * 0.46, r * 0.52); ctx.lineTo(-r * 0.32, -r * 0.05); ctx.lineTo(-r * 0.85, -r * 0.2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-r * 0.8, -r * 0.48, r * 1.6, 4);
    } else if (t === 'log') {
      ctx.fillStyle = '#7b5a3d'; ctx.strokeStyle = '#211710'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-r, -r * 0.72, r * 2, r * 1.44, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c59a6d';
      ctx.beginPath(); ctx.ellipse(r * 0.84, 0, r * 0.2, r * 0.7, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(60,35,15,.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.3); ctx.lineTo(r * 0.4, -r * 0.35); ctx.moveTo(-r * 0.5, r * 0.2); ctx.lineTo(r * 0.3, r * 0.3); ctx.stroke();
    }
    ctx.restore();
    // ombre au sol
  };

  // ------------------------------------------------------------------ HÉROS
  R.drawPlayer = function (g) {
    const p = g.player;
    const ctx = R.ctx;
    if (!p) return;
    const t = g.time;
    const feetY = p.y + 36;
    const downed = (p.downTimer || 0) > 0;
    // ombre
    const alt = Math.max(0, -36 - p.y);
    const sh = ctx.createRadialGradient(p.x, 0, 2, p.x, 0, 30 + alt * 0.1);
    sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(p.x, 3, 26 + alt * 0.08, 7, 0, 0, 7); ctx.fill();

    ctx.save();
    if (p.invuln > 0 && Math.floor(t * 22) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(p.x, feetY);
    const lean = downed ? -1.35 * p.fallDir : clamp(p.vx / 900, -0.22, 0.22) + (p.staggerTilt || 0);
    ctx.rotate(lean);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const facing = p.face || 1;

    if (p.trail && p.trail.length > 1) {
      for (let i = 0; i < p.trail.length; i++) {
        const tr = p.trail[i];
        const a = (i / p.trail.length) * 0.22;
        ctx.strokeStyle = `rgba(140,245,255,${a})`;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(tr.x - p.x, tr.y - feetY); ctx.lineTo(tr.x - p.x, tr.y - feetY - 48); ctx.stroke();
      }
    }
    // écharpe
    const wind = clamp(-p.vx / 260, -1, 1);
    const scarf = `rgba(255,209,102,.9)`;
    ctx.strokeStyle = scarf; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-facing * 2, -47);
    ctx.bezierCurveTo(-facing * 20, -52 + Math.sin(t * 9) * 5, -facing * (32 + wind * 8), -36 + Math.sin(t * 11 + 1) * 7, -facing * (44 + wind * 12), -44 + Math.cos(t * 8) * 6);
    ctx.stroke();

    // ombre portée du stickman
    ctx.save();
    ctx.translate(3, 4); ctx.globalAlpha *= 0.32;
    R._stickBody(ctx, p, t, '#000');
    ctx.restore();
    R._stickBody(ctx, p, t, p.hitFlash > 0 ? '#ff9aa9' : '#f4f7ff');
    ctx.restore();

    // arme en main ou au sol
    if (g.weapon && g.weapon.held) {
      const w = g.weapon.def;
      const ang = p.armAngle;
      ctx.save();
      // bras + arme
      const sx = p.x, sy = p.y - 12;
      const hx = sx + Math.cos(ang) * 29, hy = sy + Math.sin(ang) * 29;
      ctx.strokeStyle = '#eef2ff'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
      // main
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx, hy, 4.5, 0, 7); ctx.fill();
      R.drawWeapon(ctx, w, hx + Math.cos(ang) * w.len * 0.5, hy + Math.sin(ang) * w.len * 0.5, ang);
      ctx.restore();
    }
    // objet porté au-dessus de la tête
    if (g.carriedProp) {
      const cp = g.carriedProp;
      ctx.save();
      ctx.translate(p.x, p.y - 64 + Math.sin(t * 6) * 2);
      ctx.scale(cp.scale || 0.8, cp.scale || 0.8);
      R.drawProp(ctx, { ...cp, x: 0, y: 0, angle: 0 });
      ctx.restore();
    }
  };

  R._stickBody = function (ctx, p, t, color) {
    const facing = p.face || 1;
    const run = p.onGround && Math.abs(p.vx) > 35 ? Math.sin(t * 14) : 0;
    const air = !p.onGround;
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // jambes
    ctx.beginPath();
    if (air) {
      ctx.moveTo(0, -18); ctx.lineTo(facing * 13 - p.vx * 0.014, 2); ctx.lineTo(facing * 18 - p.vx * 0.012, 22);
      ctx.moveTo(0, -18); ctx.lineTo(-facing * 10 + p.vx * 0.01, 4); ctx.lineTo(-facing * 5 + p.vx * 0.012, 20);
    } else {
      ctx.moveTo(0, -18); ctx.lineTo(run * 11, 12); ctx.lineTo(run * 15 + 2, 0);
      ctx.moveTo(0, -18); ctx.lineTo(-run * 11, 12); ctx.lineTo(-run * 15 - 2, 0);
    }
    ctx.stroke();
    // torse
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, -50); ctx.stroke();
    // bras arrière
    ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(-facing * (16 + run * 8), -30 + run * 4); ctx.lineTo(-facing * (22 + run * 8), -18 + run * 3); ctx.stroke();
    // tête
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, -60, 11.5, 0, Math.PI * 2); ctx.fill();
    // visière / oeil
    ctx.strokeStyle = '#141827'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(facing * 3, -61); ctx.lineTo(facing * 9, -60); ctx.stroke();
    // contour lumineux
    ctx.strokeStyle = 'rgba(140,245,255,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -60, 13.5, 0, 7); ctx.stroke();
  };

  // ------------------------------------------------------------------ EFFETS
  R.drawWorld = function (g) {
    const { ctx, W, H, baseY } = R;
    const z = R.zoom();
    const camX = g.camX || 0;
    const shake = g.shake || 0;
    const sx = shake ? (Math.random() - 0.5) * shake : 0;
    const sy = shake ? (Math.random() - 0.5) * shake : 0;

    R.drawBackground(g);
    R.drawFloor(g);

    ctx.save();
    ctx.translate(W / 2 + sx, baseY + sy);
    ctx.scale(z, z);
    ctx.translate(-camX, 0);

    // ligne de sol (repère monde)
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(camX - W / z, 1); ctx.lineTo(camX + W / z, 1); ctx.stroke();

    // props et armes abandonnées (derrière)
    if (g.props) g.props.forEach((p) => R.drawProp(ctx, p));
    if (g.weapon && !g.weapon.held) {
      const w = g.weapon;
      R.drawWeapon(ctx, w.def, w.x, w.y, w.angle, { scale: 1 });
      // halo de ramassage
      const near = !w.held;
      if (near) {
        ctx.save(); ctx.globalAlpha = 0.35 + Math.sin(g.time * 5) * 0.15;
        ctx.strokeStyle = Math.hypot(w.x - g.player.x, w.y - (g.player.y - 36)) < 88 ? '#8ff5c1' : '#ffd166';
        ctx.lineWidth = 2; ctx.setLineDash([5, 6]);
        ctx.beginPath(); ctx.arc(w.x, w.y, 26 + Math.sin(g.time * 3) * 3, 0, 7); ctx.stroke(); ctx.restore();
      }
    }
    // relique
    if (g.relic && !g.relic.taken) {
      const rl = g.relic;
      ctx.save();
      ctx.translate(rl.x, rl.y);
      const bob = Math.sin(g.time * 2.2) * 7;
      const glow = ctx.createRadialGradient(0, -70 + bob, 4, 0, -70 + bob, 110);
      glow.addColorStop(0, rgba(rl.def.accent, 0.45)); glow.addColorStop(1, rgba(rl.def.accent, 0));
      ctx.fillStyle = glow; ctx.fillRect(-120, -190, 240, 240);
      // autel
      ctx.fillStyle = '#252a44'; ctx.strokeStyle = '#7f8bb8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-32, -24); ctx.lineTo(32, -24); ctx.lineTo(42, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#323a5e';
      ctx.beginPath(); ctx.roundRect(-27, -58, 54, 34, 5); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = rgba(rl.def.accent, 0.7); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-18, -48); ctx.lineTo(18, -48); ctx.moveTo(-14, -40); ctx.lineTo(14, -40); ctx.stroke();
      R.drawWeapon(ctx, rl.def, 0, -106 + bob, -0.42, { scale: rl.def.mass > 60 ? 0.72 : 0.9 });
      ctx.restore();
    }
    // téléportation / zones au sol sous les personnages
    if (g.telegraphs) g.telegraphs.forEach((tg) => R.drawTelegraph(ctx, tg));

    // ennemi
    if (g.enemy && g.enemy.alive !== false) {
      const drawFn = R.enemyDrawers[g.enemy.def.shape];
      if (drawFn) drawFn(ctx, g.enemy, g);
      else R.enemyDrawers._default(ctx, g.enemy, g);
    }
    // projectiles / zones
    if (g.hazards) g.hazards.forEach((h) => R.drawHazard(ctx, h, g));
    // orbe
    if (g.orb) R.drawOrb(ctx, g.orb, g);
    // joueur
    R.drawPlayer(g);
    // traînée d’arme
    if (g.weaponTrail) {
      ctx.save(); ctx.lineCap = 'round';
      for (let i = 1; i < g.weaponTrail.length; i++) {
        const a = g.weaponTrail[i - 1], b = g.weaponTrail[i];
        const al = Math.max(0, b.life / b.maxLife);
        ctx.strokeStyle = rgba(b.color, 0.55 * al);
        ctx.lineWidth = 2 + 8 * al;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }
    // particules
    if (g.particles) {
      for (const p of g.particles) {
        const al = Math.max(0, p.life / p.lifeMax);
        ctx.globalAlpha = Math.min(1, al * 1.6);
        ctx.fillStyle = p.color;
        if (p.color && p.color.startsWith('#')) ctx.shadowColor = p.color; else ctx.shadowColor = 'transparent';
        ctx.shadowBlur = p.glow ? 12 : 0;
        if (p.shape === 'square') {
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2); ctx.restore();
        } else if (p.shape === 'line') {
          ctx.strokeStyle = p.color; ctx.lineWidth = p.r;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * al), 0, 7); ctx.fill();
        }
      }
      ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    }
    // anneaux / ondes
    if (g.rings) {
      for (const r of g.rings) {
        const k = 1 - r.life / r.lifeMax;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - k) * (r.alpha || 0.9);
        ctx.strokeStyle = r.color; ctx.lineWidth = (r.width || 4) * (1 - k * 0.6);
        ctx.shadowColor = r.color; ctx.shadowBlur = 16;
        if (r.kind === 'vertical') {
          ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r + k * r.maxR, 10 + k * 18, 0, 0, 7); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(r.x, r.y, r.r + k * r.maxR, 0, 7); ctx.stroke();
        }
        ctx.restore();
      }
    }
    // arcs / slashes
    if (g.slashes) {
      for (const s of g.slashes) {
        const k = Math.max(0, s.life / s.lifeMax);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.globalAlpha = k;
        ctx.strokeStyle = s.color; ctx.shadowColor = s.color; ctx.shadowBlur = 16;
        ctx.lineWidth = (s.width || 9) * k + 1.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, s.r || 100, s.angle - s.arc / 2, s.angle + s.arc / 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    if (g.bolts) {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const b of g.bolts) {
        const k = Math.max(0, b.life / b.lifeMax);
        ctx.globalAlpha = k;
        ctx.strokeStyle = b.color; ctx.shadowColor = b.color; ctx.shadowBlur = 14;
        ctx.lineWidth = b.width || 3.5;
        ctx.beginPath();
        const segs = 8, dx = b.x2 - b.x1, dy = b.y2 - b.y1;
        const nx = -dy, ny = dx, len = Math.hypot(nx, ny) || 1;
        ctx.moveTo(b.x1, b.y1);
        const seed = (b.seed || 1) * 97;
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const off = Math.sin(seed + i * 12.9 + Math.floor(k * 9)) * (b.jitter || 14) * Math.sin(t * Math.PI);
          ctx.lineTo(b.x1 + dx * t + (nx / len) * off, b.y1 + dy * t + (ny / len) * off);
        }
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = (b.width || 3.5) * 0.4; ctx.stroke();
      }
      ctx.restore();
    }
    // nombres flottants
    if (g.floaters) {
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const f of g.floaters) {
        const k = Math.max(0, f.life / f.lifeMax);
        ctx.globalAlpha = Math.min(1, k * 2);
        ctx.font = `900 ${f.size || 18}px Inter, Arial, sans-serif`;
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,10,20,.85)';
        const y = f.y - (1 - k) * 46;
        ctx.strokeText(f.text, f.x + 1, y + 1);
        ctx.fillStyle = f.color || '#fff';
        ctx.fillText(f.text, f.x, y);
      }
      ctx.restore();
    }
    ctx.restore();

    // indicateur d’ennemi hors écran
    if (g.enemy && g.enemy.alive !== false) {
      const ex = W / 2 + (g.enemy.x - camX) * z;
      const margin = 34;
      if (ex < -10 || ex > W + 10) {
        const left = ex < 0;
        const ix = left ? margin : W - margin;
        const iy = baseY - 150;
        ctx.save();
        ctx.fillStyle = 'rgba(12,15,28,.8)'; ctx.strokeStyle = '#ff668d'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ix, iy, 22, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8ba8';
        ctx.beginPath();
        if (left) { ctx.moveTo(ix - 8, iy); ctx.lineTo(ix + 6, iy - 8); ctx.lineTo(ix + 6, iy + 8); }
        else { ctx.moveTo(ix + 8, iy); ctx.lineTo(ix - 6, iy - 8); ctx.lineTo(ix - 6, iy + 8); }
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    // voile rouge quand blessé
    if (g.player && g.player.hurtFlash > 0) {
      ctx.fillStyle = `rgba(255,40,70,${Math.min(0.28, g.player.hurtFlash * 0.6)})`;
      ctx.fillRect(0, 0, W, H);
    }
  };

  R.drawTelegraph = function (ctx, tg) {
    const p = clamp(tg.progress || 0, 0, 1);
    ctx.save();
    ctx.globalAlpha = 0.25 + p * 0.45;
    ctx.fillStyle = tg.color || '#ff5f7a';
    ctx.strokeStyle = tg.color || '#ff8ba8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    if (tg.shape === 'circle') {
      ctx.beginPath(); ctx.ellipse(tg.x, 0, tg.r, Math.max(10, tg.r * 0.22), 0, 0, 7);
      ctx.fill(); ctx.stroke();
      ctx.globalAlpha = p * 0.4;
      ctx.beginPath(); ctx.ellipse(tg.x, 0, tg.r * p, Math.max(6, tg.r * 0.22 * p), 0, 0, 7); ctx.fill();
    } else if (tg.shape === 'arc') {
      ctx.translate(tg.x, tg.y);
      ctx.beginPath(); ctx.arc(0, 0, tg.r, tg.angle - tg.arc / 2, tg.angle + tg.arc / 2); ctx.lineTo(0, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (tg.shape === 'lane') {
      ctx.translate(tg.x, tg.y); ctx.rotate(tg.angle || 0);
      ctx.fillRect(0, -tg.w / 2, tg.len, tg.w); ctx.strokeRect(0, -tg.w / 2, tg.len, tg.w);
    } else if (tg.shape === 'cone') {
      ctx.translate(tg.x, tg.y);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, tg.len, tg.angle - tg.arc / 2, tg.angle + tg.arc / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (tg.shape === 'strike') {
      ctx.beginPath(); ctx.ellipse(tg.x, 0, tg.r, tg.r * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(tg.x, 0, tg.r * p, tg.r * 0.3 * p, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  };

  R.drawHazard = function (ctx, h, g) {
    const k = h.kind || '';
    ctx.save();
    ctx.translate(h.x, h.y);
    // traînée
    const sp = Math.hypot(h.vx, h.vy);
    if (sp > 40) {
      ctx.strokeStyle = rgba(h.color || '#fff', 0.25); ctx.lineWidth = (h.r || 8) * 1.1; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-h.vx / sp * Math.min(54, sp * 0.09), -h.vy / sp * Math.min(54, sp * 0.09)); ctx.stroke();
    }
    if (k === 'card') {
      ctx.rotate(h.angle || Math.atan2(h.vy, h.vx));
      const col = h.cardColor || '#ffd166';
      ctx.fillStyle = '#fff7ea'; ctx.strokeStyle = '#1b1e30'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-13, -18, 26, 36, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b1e30'; ctx.font = '900 10px Arial'; ctx.textAlign = 'center'; ctx.fillText(h.suit || '★', 0, 3.5);
    } else if (k === 'flame') {
      const gr = ctx.createRadialGradient(0, 0, 1, 0, 0, (h.r || 14) * 2.2);
      gr.addColorStop(0, 'rgba(255,245,190,1)'); gr.addColorStop(0.4, 'rgba(255,160,70,.85)'); gr.addColorStop(1, 'rgba(255,80,30,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, (h.r || 14) * 2.2, 0, 7); ctx.fill();
    } else if (k === 'lightningCard' || k === 'playerBolt' || k === 'playerStorm') {
      ctx.shadowColor = h.color; ctx.shadowBlur = 18;
      ctx.fillStyle = h.color;
      ctx.beginPath(); ctx.arc(0, 0, h.r || 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, (h.r || 9) * 0.45, 0, 7); ctx.fill();
    } else if (k === 'cannon' || k === 'boulder') {
      ctx.rotate((h.spin || 0));
      ctx.fillStyle = h.color || '#6b7088'; ctx.strokeStyle = '#141724'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, h.r || 18, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.beginPath(); ctx.arc(-h.r * 0.3, -h.r * 0.3, h.r * 0.28, 0, 7); ctx.fill();
      if (k === 'cannon') { ctx.strokeStyle = h.color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, (h.r || 18) - 5, 0.4, 2.2); ctx.stroke(); }
    } else if (k === 'rocket') {
      ctx.rotate(Math.atan2(h.vy, h.vx));
      ctx.fillStyle = '#e6ecff'; ctx.strokeStyle = '#1a1e30'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(2, -7); ctx.lineTo(-12, -7); ctx.lineTo(-12, 7); ctx.lineTo(2, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = h.color || '#ff9b63';
      ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-24 - Math.random() * 8, 0); ctx.lineTo(-12, 5); ctx.closePath(); ctx.fill();
    } else if (k === 'rock' || k === 'ember') {
      ctx.rotate(h.spin || 0);
      ctx.fillStyle = h.color || '#9aa1b8'; ctx.strokeStyle = '#131622'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      const r = h.r || 12;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.3; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * 0.9); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (k === 'ember') { ctx.fillStyle = 'rgba(255,230,150,.6)'; ctx.beginPath(); ctx.arc(0, 0, r * 0.35, 0, 7); ctx.fill(); }
    } else {
      // orbe, poison, éclair ennemi, boule de feu
      const r = h.r || 11;
      const gr = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 1, 0, 0, r * 1.6);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, h.color || '#b58cff'); gr.addColorStop(1, rgba(h.color || '#b58cff', 0));
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = h.color || '#b58cff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, 7); ctx.fill();
    }
    ctx.restore();
  };

  R.drawOrb = function (ctx, orb, g) {
    const charge = orb.charge || 0;
    const r = orb.r || 12;
    ctx.save();
    ctx.translate(orb.x, orb.y);
    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 5);
    aura.addColorStop(0, 'rgba(160,245,255,.55)'); aura.addColorStop(0.45, 'rgba(117,232,255,.22)'); aura.addColorStop(1, 'rgba(117,232,255,0)');
    ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, r * 5, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(117,232,255,.5)'; ctx.lineWidth = 2; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.arc(0, 0, r * 2.1 + Math.sin(g.time * 10) * 3, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    const gr = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 1, 0, 0, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#9cf4ff'); gr.addColorStop(1, '#3c7dff');
    ctx.fillStyle = gr; ctx.shadowColor = '#75e8ff'; ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    // éclats d’éclair internes
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = g.time * 7 + i * 2.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.1, Math.sin(a) * r * 0.1);
      ctx.lineTo(Math.cos(a + 0.8) * r * 0.55, Math.sin(a + 0.8) * r * 0.55);
      ctx.lineTo(Math.cos(a + 0.4) * r * 0.88, Math.sin(a + 0.4) * r * 0.88);
      ctx.stroke();
    }
    if (orb.state === 'charging') {
      // jauge de charge
      ctx.strokeStyle = 'rgba(10,16,32,.65)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, r + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = charge >= 1 ? '#ffe66d' : '#75e8ff'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(0, 0, r + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, charge)); ctx.stroke();
    }
    ctx.restore();
  };

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
})();
