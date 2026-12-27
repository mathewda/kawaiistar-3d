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
 * Draws an expressive high-res anime face texture with:
 * - 5 Eye Shapes (round, tareme, tsurime, jitome, sanpaku)
 * - 5 Iris Shading Styles (gradient, jewel, watercolor, concentric, ombre) + Heterochromia
 * - 7 Pupil Shapes (oval, cat, star, heart, diamond, ring, none)
 * - 4 Catchlight Styles (doubleDot, sparkle, crescent, off)
 * - 4 Eyebrow Shapes (soft, thick, sharp, notched)
 * - Blush, scratches, freckles, beauty mark & stickers
 */
export function createAnimeFaceTexture(state, isBlinking = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base skin fill + soft 3D facial contour shading (jawline, temples, eye sockets)
  ctx.fillStyle = state.skinColor;
  ctx.fillRect(0, 0, 1024, 1024);

  const cx = 512;
  const eyeY = 520;
  const eyeSpacing = 112;

  // Soft studio ambient shading around face perimeter & under-eye sockets for realistic 3D depth
  const faceShade = ctx.createRadialGradient(cx, eyeY + 35, 110, cx, eyeY + 35, 310);
  faceShade.addColorStop(0, 'rgba(255, 255, 255, 0.10)');
  faceShade.addColorStop(0.65, 'rgba(180, 110, 95, 0.0)');
  faceShade.addColorStop(1, 'rgba(140, 80, 75, 0.22)');
  ctx.fillStyle = faceShade;
  ctx.fillRect(160, 220, 704, 620);

  // Subtle cheekbone highlight
  for (const dir of [-1, 1]) {
    const ch = ctx.createRadialGradient(cx + dir * 126, eyeY + 62, 4, cx + dir * 126, eyeY + 62, 44);
    ch.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
    ch.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = ch;
    ctx.beginPath();
    ctx.ellipse(cx + dir * 126, eyeY + 62, 44, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 1. Blush / Freckles / Scratches
  drawCheekDetails(ctx, state, cx, eyeY);

  // 2. Face Sticker / Beauty Mark
  drawFaceSticker(ctx, state, cx, eyeY);

  // 3. Eyes (Left and Right)
  const leftColor = state.eyeColor || '#7c5cff';
  const rightColor = state.heterochromia ? (state.eyeColorRight || '#2db7ff') : leftColor;
  drawSingleEye(ctx, cx - eyeSpacing, eyeY, false, state, leftColor, isBlinking);
  drawSingleEye(ctx, cx + eyeSpacing, eyeY, true, state, rightColor, isBlinking);

  // 4. Eyebrows
  drawEyebrows(ctx, state, cx, eyeY, eyeSpacing);

  // 5. Defined semi-realistic anime nose bridge, tip highlight & subtle nostrils
  const noseGrad = ctx.createLinearGradient(cx - 12, eyeY + 28, cx + 16, eyeY + 84);
  noseGrad.addColorStop(0, 'rgba(145, 88, 78, 0.0)');
  noseGrad.addColorStop(0.55, 'rgba(145, 88, 78, 0.28)');
  noseGrad.addColorStop(1, 'rgba(145, 88, 78, 0.42)');
  ctx.fillStyle = noseGrad;
  ctx.beginPath();
  ctx.moveTo(cx + 3, eyeY + 26);
  ctx.lineTo(cx + 15, eyeY + 74);
  ctx.quadraticCurveTo(cx + 4, eyeY + 84, cx - 10, eyeY + 76);
  ctx.closePath();
  ctx.fill();

  // Nose bridge & tip specular highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(cx - 2, eyeY + 58, 4.5, 14, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 1, eyeY + 72, 5, 0, Math.PI * 2);
  ctx.fill();

  // Subtle lower-lip tint & shadow for realistic 3D mouth definition
  ctx.fillStyle = 'rgba(225, 115, 130, 0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, eyeY + 132, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
  ctx.beginPath();
  ctx.ellipse(cx, eyeY + 131, 9, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(145, 85, 90, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, eyeY + 148, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 6. Mouth
  drawMouth(ctx, state, cx, eyeY + 118);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function drawSingleEye(ctx, x, y, isRight, state, irisColor, isBlinking) {
  const closed = isBlinking || (state.expression === 'wink' && isRight);
  const shape = state.eyeShape || 'round';
  const irisStyle = state.irisStyle || 'gradient';
  const pupilStyle = state.pupilStyle || 'oval';
  const catchlight = state.catchlightStyle || 'doubleDot';
  const dir = isRight ? 1 : -1;

  ctx.save();
  ctx.translate(x, y);

  if (closed) {
    ctx.strokeStyle = '#241733';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 18, 46, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dir * 40, 2);
    ctx.lineTo(dir * 54, -8);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // --- Layer 1: Eye Socket & Lid Shape Path ---
  const buildEyePath = () => {
    ctx.beginPath();
    if (shape === 'tareme') {
      // Drooping / gentle eyes: outer corner slopes downward
      ctx.moveTo(-dir * 52, -16);
      ctx.bezierCurveTo(-dir * 20, -56, dir * 32, -46, dir * 56, 10);
      ctx.bezierCurveTo(dir * 38, 54, -dir * 32, 54, -dir * 52, -16);
    } else if (shape === 'tsurime') {
      // Upturned / sharp eyes: outer corner angled upward
      ctx.moveTo(-dir * 52, 8);
      ctx.bezierCurveTo(-dir * 24, -44, dir * 24, -48, dir * 58, -22);
      ctx.bezierCurveTo(dir * 34, 42, -dir * 26, 46, -dir * 52, 8);
    } else if (shape === 'jitome') {
      // Half-lidded / sleepy eyes: flat heavy upper lid
      ctx.moveTo(-dir * 54, -10);
      ctx.lineTo(dir * 54, -10);
      ctx.bezierCurveTo(dir * 46, 52, -dir * 46, 52, -dir * 54, -10);
    } else if (shape === 'angry') {
      // Fierce / angry eyes: steep downward inner corner
      ctx.moveTo(-dir * 52, -2);
      ctx.bezierCurveTo(-dir * 18, -24, dir * 24, -46, dir * 56, -24);
      ctx.bezierCurveTo(dir * 38, 42, -dir * 32, 42, -dir * 52, -2);
    } else if (shape === 'sad') {
      // Emotional / teary eyes: drooping outer corner + soft rounded bottom
      ctx.moveTo(-dir * 52, -20);
      ctx.bezierCurveTo(-dir * 16, -54, dir * 34, -42, dir * 56, 14);
      ctx.bezierCurveTo(dir * 36, 54, -dir * 34, 54, -dir * 52, -20);
    } else {
      // Big & Round (and Sanpaku uses round socket with smaller iris)
      ctx.ellipse(0, 4, 52, 55, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
  };

  // Clip to eye socket
  ctx.save();
  buildEyePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.clip();

  // Subtle top eyelid shadow on sclera
  ctx.fillStyle = 'rgba(130, 120, 165, 0.16)';
  ctx.fillRect(-65, -65, 130, 38);

  // --- Layer 2: Iris Texture & Shading ---
  const irisRx = shape === 'sanpaku' ? 27 : 39;
  const irisRy = shape === 'sanpaku' ? 31 : 46;
  const irisCy = shape === 'jitome' ? 12 : 6;

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, irisCy, irisRx, irisRy, 0, 0, Math.PI * 2);
  ctx.clip();

  if (irisStyle === 'ombre') {
    const g = ctx.createLinearGradient(0, irisCy - irisRy, 0, irisCy + irisRy);
    g.addColorStop(0, shadeColor(irisColor, -22));
    g.addColorStop(0.5, irisColor);
    g.addColorStop(1, state.eyeColorSecondary || '#ff85d8');
    ctx.fillStyle = g;
    ctx.fillRect(-50, irisCy - irisRy, 100, irisRy * 2);
  } else if (irisStyle === 'watercolor') {
    const g = ctx.createRadialGradient(0, irisCy + 10, 6, 0, irisCy, irisRy);
    g.addColorStop(0, shadeColor(irisColor, 55));
    g.addColorStop(0.6, shadeColor(irisColor, 18));
    g.addColorStop(1, shadeColor(irisColor, -15));
    ctx.fillStyle = g;
    ctx.fillRect(-50, irisCy - irisRy, 100, irisRy * 2);
  } else if (irisStyle === 'concentric') {
    ctx.fillStyle = shadeColor(irisColor, -25);
    ctx.fillRect(-50, irisCy - irisRy, 100, irisRy * 2);
    const rings = [0.85, 0.65, 0.45];
    rings.forEach((r, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? shadeColor(irisColor, 40) : shadeColor(irisColor, -40);
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, irisCy, irisRx * r, irisRy * r, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (irisStyle === 'jewel') {
    const g = ctx.createLinearGradient(0, irisCy - irisRy, 0, irisCy + irisRy);
    g.addColorStop(0, shadeColor(irisColor, -40));
    g.addColorStop(0.5, irisColor);
    g.addColorStop(1, shadeColor(irisColor, 52));
    ctx.fillStyle = g;
    ctx.fillRect(-50, irisCy - irisRy, 100, irisRy * 2);

    // Faceted gemstone shards
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, irisCy);
      ctx.lineTo(Math.cos(a) * irisRx, irisCy + Math.sin(a) * irisRy);
      ctx.lineTo(Math.cos(a + 0.35) * irisRx * 0.7, irisCy + Math.sin(a + 0.35) * irisRy * 0.7);
      ctx.closePath();
      ctx.fill();
    }
    // Glowing lower crescent
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, irisCy + 4, irisRx * 0.72, Math.PI * 0.2, Math.PI * 0.8);
    ctx.stroke();
  } else {
    // Classic Gradient Iris
    const g = ctx.createLinearGradient(0, irisCy - irisRy, 0, irisCy + irisRy);
    g.addColorStop(0, shadeColor(irisColor, -38));
    g.addColorStop(0.55, irisColor);
    g.addColorStop(1, shadeColor(irisColor, 50));
    ctx.fillStyle = g;
    ctx.fillRect(-50, irisCy - irisRy, 100, irisRy * 2);

    // Soft glowing lower crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, irisCy + irisRy * 0.55, irisRx * 0.65, irisRy * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark iris outer rim
  ctx.strokeStyle = shadeColor(irisColor, -50);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, irisCy, irisRx - 1, irisRy - 1, 0, 0, Math.PI * 2);
  ctx.stroke();

  // --- Layer 3: Pupil Shape ---
  const pScale = shape === 'sanpaku' ? 0.72 : 1.0;
  ctx.fillStyle = '#1b112c';
  if (pupilStyle === 'oval') {
    ctx.beginPath();
    ctx.ellipse(0, irisCy + 2, 16 * pScale, 20 * pScale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pupilStyle === 'cat') {
    ctx.beginPath();
    ctx.ellipse(0, irisCy + 2, 9 * pScale, 29 * pScale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (pupilStyle === 'star') {
    drawStar(ctx, 0, irisCy + 2, 5, 19 * pScale, 9 * pScale, '#1b112c');
  } else if (pupilStyle === 'heart') {
    drawHeart(ctx, 0, irisCy + 4, 20 * pScale, '#1b112c');
  } else if (pupilStyle === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(0, irisCy - 20 * pScale);
    ctx.lineTo(15 * pScale, irisCy + 2);
    ctx.lineTo(0, irisCy + 24 * pScale);
    ctx.lineTo(-15 * pScale, irisCy + 2);
    ctx.closePath();
    ctx.fill();
  } else if (pupilStyle === 'ring') {
    ctx.strokeStyle = '#1b112c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, irisCy + 2, 14 * pScale, 17 * pScale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // pupilStyle === 'none' draws nothing

  // --- Layer 4: Catchlight Highlights ---
  if (catchlight === 'doubleDot') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-15 * pScale, irisCy - 18 * pScale, 14 * pScale, 12 * pScale, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(15 * pScale, irisCy + 16 * pScale, 6.5 * pScale, 0, Math.PI * 2);
    ctx.fill();
  } else if (catchlight === 'sparkle') {
    drawFourPointStar(ctx, -14 * pScale, irisCy - 16 * pScale, 18 * pScale, '#ffffff');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(16 * pScale, irisCy + 16 * pScale, 6 * pScale, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-18 * pScale, irisCy + 12 * pScale, 4 * pScale, 0, Math.PI * 2);
    ctx.fill();
  } else if (catchlight === 'crescent') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 9 * pScale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, irisCy, irisRx * 0.68, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }
  // catchlight === 'off' leaves eyes dull/blank!

  ctx.restore(); // end iris clip
  ctx.restore(); // end eye socket clip

  // --- Eyelashes, Feathered Flicks & Eyelid Crease (Image 1 anime style) ---
  // Soft rosy-peach upper lid shading
  const lidGrad = ctx.createRadialGradient(0, -28, 10, 0, -24, 72);
  lidGrad.addColorStop(0, 'rgba(235, 145, 155, 0.28)');
  lidGrad.addColorStop(1, 'rgba(235, 145, 155, 0)');
  ctx.fillStyle = lidGrad;
  ctx.beginPath();
  ctx.ellipse(0, -20, 68, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#241733';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (shape === 'jitome') {
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(-dir * 54, -10);
    ctx.lineTo(dir * 56, -10);
    ctx.stroke();
    // Delicate eyelid crease
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(70, 40, 55, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-dir * 42, -26);
    ctx.quadraticCurveTo(0, -32, dir * 44, -24);
    ctx.stroke();
  } else if (shape === 'tareme' || shape === 'sad') {
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-dir * 52, -16);
    ctx.bezierCurveTo(-dir * 20, -56, dir * 32, -46, dir * 58, 10);
    ctx.stroke();
    // Soft double-eyelid crease
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(70, 40, 55, 0.52)';
    ctx.beginPath();
    ctx.moveTo(-dir * 40, -34);
    ctx.quadraticCurveTo(dir * 6, -64, dir * 50, -20);
    ctx.stroke();
  } else if (shape === 'tsurime' || shape === 'angry') {
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-dir * 52, 8);
    ctx.bezierCurveTo(-dir * 24, -44, dir * 24, -48, dir * 64, -26);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(70, 40, 55, 0.52)';
    ctx.beginPath();
    ctx.moveTo(-dir * 38, -24);
    ctx.quadraticCurveTo(dir * 8, -56, dir * 52, -40);
    ctx.stroke();
  } else {
    // Round & Sanpaku upper lash arch
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.ellipse(0, 4, 53, 54, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    // Delicate double-eyelid crease above lash
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(70, 40, 55, 0.52)';
    ctx.beginPath();
    ctx.ellipse(0, -10, 46, 52, 0, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }

  // Delicate feathered upper eyelashes (characteristic of the 10 Anime Eye Styles chart!)
  ctx.strokeStyle = '#241733';
  ctx.lineWidth = 4.5;
  const lashOffsets = [
    [dir * 20, -45, dir * 30, -58],
    [dir * 36, -34, dir * 50, -47],
    [dir * 48, -18, dir * 64, -28],
    [dir * 52, -4, dir * 66, -10],
  ];
  for (const [x1, y1, x2, y2] of lashOffsets) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Subtle lower lash
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 12, 44, Math.PI * 0.28, Math.PI * 0.72);
  ctx.stroke();

  // Sparkling anime teardrops for Sad / Teary eyes
  if (shape === 'sad') {
    ctx.fillStyle = 'rgba(180, 235, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(dir * 34, 42, 12, 8, dir * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(dir * 31, 40, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawEyebrows(ctx, state, cx, eyeY, eyeSpacing) {
  const style = state.eyebrowStyle || 'soft';
  ctx.strokeStyle = shadeColor(state.hairColor, -28);
  ctx.lineCap = 'round';

  for (const dir of [-1, 1]) {
    const bx = cx + dir * eyeSpacing;
    const by = eyeY - 82;
    ctx.lineWidth = style === 'thick' || style === 'notched' ? 12 : 8;

    ctx.beginPath();
    if (state.expression === 'shy') {
      ctx.moveTo(bx - dir * 34, by + 6);
      ctx.quadraticCurveTo(bx, by - 6, bx + dir * 32, by - 10);
    } else if (state.expression === 'surprised') {
      ctx.moveTo(bx - 32, by - 6);
      ctx.quadraticCurveTo(bx, by - 28, bx + 32, by - 6);
    } else if (style === 'sharp') {
      ctx.moveTo(bx - dir * 36, by + 8);
      ctx.lineTo(bx + dir * 34, by - 12);
    } else if (style === 'thick') {
      ctx.moveTo(bx - dir * 36, by);
      ctx.lineTo(bx + dir * 34, by - 2);
    } else if (style === 'notched') {
      ctx.moveTo(bx - dir * 36, by + 2);
      ctx.lineTo(bx + dir * 34, by - 6);
    } else {
      ctx.moveTo(bx - 34, by);
      ctx.quadraticCurveTo(bx, by - 16, bx + 34, by + 2);
    }
    ctx.stroke();

    // Cool anime eyebrow slit/notch on right brow
    if (style === 'notched' && dir === 1) {
      ctx.strokeStyle = state.skinColor;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(bx + 14, by - 16);
      ctx.lineTo(bx + 8, by + 10);
      ctx.stroke();
      ctx.strokeStyle = shadeColor(state.hairColor, -28);
    }
  }
}

function drawCheekDetails(ctx, state, cx, eyeY) {
  const blush = state.blushStyle || 'soft';

  if (blush === 'soft' || blush === 'nose' || state.expression === 'shy') {
    const alpha = state.expression === 'shy' ? 0.55 : 0.36;
    for (const dir of [-1, 1]) {
      const bx = cx + dir * 130;
      const by = eyeY + 86;
      const grad = ctx.createRadialGradient(bx, by, 8, bx, by, 58);
      grad.addColorStop(0, `rgba(255, 110, 155, ${alpha})`);
      grad.addColorStop(1, 'rgba(255, 110, 155, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, by, 60, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 95, 145, ${alpha * 0.9})`;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(bx + i * 16 - 5, by + 10);
        ctx.lineTo(bx + i * 16 + 5, by - 10);
        ctx.stroke();
      }
    }
    if (blush === 'nose') {
      const grad = ctx.createRadialGradient(cx, eyeY + 62, 6, cx, eyeY + 62, 52);
      grad.addColorStop(0, 'rgba(255, 115, 155, 0.35)');
      grad.addColorStop(1, 'rgba(255, 115, 155, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, eyeY + 62, 55, 22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (blush === 'freckles') {
    ctx.fillStyle = 'rgba(175, 110, 85, 0.55)';
    for (const dir of [-1, 1]) {
      const bx = cx + dir * 124;
      const by = eyeY + 82;
      const pts = [[-18, -4], [0, 4], [18, -2], [-8, 14], [12, 12]];
      for (const [dx, dy] of pts) {
        ctx.beginPath();
        ctx.arc(bx + dx, by + dy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (blush === 'scratches') {
    // Playful anime cheek scratches
    ctx.strokeStyle = 'rgba(165, 85, 95, 0.7)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    const sx = cx - 134;
    const sy = eyeY + 82;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(sx - 18, sy + i * 12 - 4);
      ctx.lineTo(sx + 18, sy + i * 12 + 4);
      ctx.stroke();
    }
  } else if (blush === 'cheekDots') {
    // Trainer-core circular cheek dots (electric-type energy!)
    ctx.fillStyle = '#ff5252';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + dir * 136, eyeY + 84, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.arc(cx + dir * 136 - 6, eyeY + 78, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff5252';
    }
  } else if (blush === 'cheekSparks') {
    // Mini lightning-bolt cheek sparks
    ctx.strokeStyle = '#ffb830';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const dir of [-1, 1]) {
      const sx = cx + dir * 136;
      const sy = eyeY + 84;
      ctx.beginPath();
      ctx.moveTo(sx - dir * 18, sy - 10);
      ctx.lineTo(sx, sy + 2);
      ctx.lineTo(sx - dir * 6, sy + 10);
      ctx.lineTo(sx + dir * 16, sy + 18);
      ctx.stroke();
    }
  }
}

function drawFaceSticker(ctx, state, cx, eyeY) {
  if (!state.faceSticker || state.faceSticker === 'none') return;
  const sx = cx + 150;
  const sy = eyeY + 78;
  ctx.save();
  if (state.faceSticker === 'noseBandage') {
    ctx.translate(cx, eyeY + 68);
    ctx.fillStyle = '#f5d0b5';
    roundRect(ctx, -42, -13, 84, 26, 10);
    ctx.fill();
    ctx.strokeStyle = '#c89b7b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff4eb';
    roundRect(ctx, -16, -9, 32, 18, 5);
    ctx.fill();
    ctx.restore();
    return;
  }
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
  } else if (state.faceSticker === 'beautyMark') {
    ctx.fillStyle = '#3a243b';
    ctx.beginPath();
    ctx.arc(-26, -18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMouth(ctx, state, cx, my) {
  ctx.strokeStyle = '#5c2d3e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (state.expression === 'happy' || state.expression === 'wink') {
    ctx.fillStyle = '#ff7b9c';
    ctx.beginPath();
    ctx.arc(cx, my - 4, 24, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (state.expression === 'cat') {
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

function drawFourPointStar(ctx, cx, cy, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r);
  ctx.quadraticCurveTo(cx, cy, cx + r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + r);
  ctx.quadraticCurveTo(cx, cy, cx - r, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - r);
  ctx.closePath();
  ctx.fill();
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
