import * as THREE from 'three';

/**
 * Creates a crisp 3-step anime cel-shading gradient map for MeshToonMaterial.
 */
export function createToonGradientMap() {
  const colors = new Uint8Array([
    155, 155, 155, 255,
    215, 215, 215, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Draws an expressive high-res anime face texture (eyes, eyebrows, blush, stickers, mouth)
 * onto a CanvasTexture mapped onto the front of the head sphere.
 */
export function createAnimeFaceTexture(state, isBlinking = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base skin fill
  ctx.fillStyle = state.skinColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Face center on sphere UV: u=0.5 (x=512), v=0.5 (y=512)
  const cx = 512;
  const eyeY = 518;
  const eyeSpacing = 112;

  // 1. Blush
  if (state.blushStyle === 'soft' || state.expression === 'shy') {
    const blushAlpha = state.expression === 'shy' ? 0.55 : 0.36;
    for (const dir of [-1, 1]) {
      const bx = cx + dir * 130;
      const by = eyeY + 86;
      const grad = ctx.createRadialGradient(bx, by, 8, bx, by, 58);
      grad.addColorStop(0, `rgba(255, 110, 155, ${blushAlpha})`);
      grad.addColorStop(1, 'rgba(255, 110, 155, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, by, 60, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cute anime blush hatch lines
      ctx.strokeStyle = `rgba(255, 95, 145, ${blushAlpha * 0.9})`;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(bx + i * 16 - 5, by + 10);
        ctx.lineTo(bx + i * 16 + 5, by - 10);
        ctx.stroke();
      }
    }
  } else if (state.blushStyle === 'freckles') {
    ctx.fillStyle = 'rgba(175, 110, 85, 0.55)';
    for (const dir of [-1, 1]) {
      const bx = cx + dir * 126;
      const by = eyeY + 82;
      const pts = [[-18, -4], [0, 4], [18, -2], [-8, 14], [12, 12]];
      for (const [dx, dy] of pts) {
        ctx.beginPath();
        ctx.arc(bx + dx, by + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2. Face Sticker (on right cheek)
  if (state.faceSticker && state.faceSticker !== 'none') {
    const sx = cx + 150;
    const sy = eyeY + 78;
    ctx.save();
    ctx.translate(sx, sy);
    if (state.faceSticker === 'star') {
      drawStar(ctx, 0, 0, 5, 22, 10, '#ffd966', '#ff9f43');
    } else if (state.faceSticker === 'heart') {
      drawHeart(ctx, 0, 4, 22, '#ff5ca8');
    } else if (state.faceSticker === 'bandaid') {
      ctx.rotate(-0.3);
      ctx.fillStyle = '#ff9ed2';
      roundRect(ctx, -26, -11, 52, 22, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe5f2';
      roundRect(ctx, -10, -8, 20, 16, 4);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Eyes (Left and Right)
  const drawSingleEye = (x, y, isRight) => {
    const closed = isBlinking || (state.expression === 'wink' && isRight);
    ctx.save();
    ctx.translate(x, y);

    if (closed) {
      // Happy curved closed anime eye
      ctx.strokeStyle = '#2a1d3a';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 18, 46, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      // Cute side lash
      ctx.beginPath();
      ctx.moveTo(isRight ? 40 : -40, 2);
      ctx.lineTo(isRight ? 54 : -54, -8);
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Sclera (white of eye)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iris gradient
    const irisGrad = ctx.createLinearGradient(0, -42, 0, 50);
    irisGrad.addColorStop(0, shadeColor(state.eyeColor, -35));
    irisGrad.addColorStop(0.55, state.eyeColor);
    irisGrad.addColorStop(1, shadeColor(state.eyeColor, 48));

    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.ellipse(0, 6, 40, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil
    ctx.fillStyle = '#1b112c';
    if (state.eyeStyle === 'cat') {
      ctx.beginPath();
      ctx.ellipse(0, 8, 12, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 8, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Special anime iris motifs
    if (state.eyeStyle === 'star') {
      drawStar(ctx, 0, 22, 5, 15, 7, '#fff7c2');
    } else if (state.eyeStyle === 'heart') {
      drawHeart(ctx, 0, 22, 15, '#ffd4ec');
    }

    // Big glossy anime catchlights!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-16, -16, 15, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(16, 20, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(-20, 12, 5, 0, Math.PI * 2);
    ctx.fill();

    // Upper thick anime eyelash arch
    ctx.strokeStyle = '#241733';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 4, 54, 54, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // Winged outer lash
    const wingDir = isRight ? 1 : -1;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(wingDir * 48, -14);
    ctx.lineTo(wingDir * 64, -26);
    ctx.stroke();

    // Subtle lower lash
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 12, 46, Math.PI * 0.25, Math.PI * 0.75);
    ctx.stroke();

    ctx.restore();
  };

  drawSingleEye(cx - eyeSpacing, eyeY, false);
  drawSingleEye(cx + eyeSpacing, eyeY, true);

  // 4. Eyebrows
  ctx.strokeStyle = shadeColor(state.hairColor, -28);
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    const bx = cx + dir * eyeSpacing;
    const by = eyeY - 82;
    ctx.beginPath();
    if (state.expression === 'shy') {
      ctx.moveTo(bx - dir * 34, by + 6);
      ctx.quadraticCurveTo(bx, by - 6, bx + dir * 32, by - 10);
    } else if (state.expression === 'surprised') {
      ctx.moveTo(bx - 32, by - 6);
      ctx.quadraticCurveTo(bx, by - 28, bx + 32, by - 6);
    } else {
      ctx.moveTo(bx - 34, by);
      ctx.quadraticCurveTo(bx, by - 16, bx + 34, by + 2);
    }
    ctx.stroke();
  }

  // 5. Cute tiny anime nose dot
  ctx.fillStyle = 'rgba(160, 105, 95, 0.35)';
  ctx.beginPath();
  ctx.arc(cx, eyeY + 72, 4, 0, Math.PI * 2);
  ctx.fill();

  // 6. Mouth
  const my = eyeY + 118;
  ctx.strokeStyle = '#5c2d3e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (state.expression === 'happy' || state.expression === 'wink') {
    // Open cute anime smile
    ctx.fillStyle = '#ff7b9c';
    ctx.beginPath();
    ctx.arc(cx, my - 4, 24, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (state.expression === 'cat') {
    // :3 cat smile
    ctx.beginPath();
    ctx.arc(cx - 14, my - 2, 14, 0.1 * Math.PI, 0.95 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 14, my - 2, 14, 0.05 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (state.expression === 'surprised') {
    ctx.fillStyle = '#ff7b9c';
    ctx.beginPath();
    ctx.ellipse(cx, my + 4, 14, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (state.expression === 'shy') {
    ctx.beginPath();
    ctx.moveTo(cx - 16, my + 4);
    ctx.quadraticCurveTo(cx, my - 4, cx + 16, my + 4);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawHeart(ctx, cx, cy, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.45);
  ctx.bezierCurveTo(cx - size, cy - size * 0.2, cx - size * 0.55, cy - size, cx, cy - size * 0.35);
  ctx.bezierCurveTo(cx + size * 0.55, cy - size, cx + size, cy - size * 0.2, cx, cy + size * 0.45);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function shadeColor(hex, percent) {
  const num = parseInt(hex.replace('#', ''), 16);
  const amt = Math.round(2.55 * percent);
  const r = Math.min(255, Math.max(0, (num >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
  const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
