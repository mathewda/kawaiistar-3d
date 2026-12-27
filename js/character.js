import * as THREE from 'three';
import { createToonGradientMap, createAnimeFaceTexture } from './textures.js';

const HAT_TUCK_TYPES = new Set(['trainerCap', 'capForward', 'capBackward', 'beanie', 'bucketHat', 'witchHat']);

function createAnimeHeadGeometry(radius = 0.42, opts = {}) {
  const chinSharp = opts.chinSharpness ?? 0.34;
  const fDepth = opts.faceDepth ?? 1.0;
  const geo = new THREE.SphereGeometry(radius, 56, 48);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    const ny = y / radius;
    const nz = z / radius;
    const absZ = Math.abs(nz);

    if (y < 0) {
      const t = Math.min(1, -ny);
      const jawTaper = 1.0 - chinSharp * Math.pow(t, 1.35);
      z *= jawTaper;
      x *= 1.0 - (chinSharp * 0.42) * Math.pow(t, 1.4);
      y *= 1.0 + chinSharp * 0.28;
      if (x > 0) x += 0.024 * Math.pow(t, 1.5);
    } else {
      y *= 1.02;
    }

    if (x > 0) {
      const frontMask = Math.min(1, x / (radius * 0.6)) * fDepth;

      const eyeSocket = Math.exp(-Math.pow((ny - 0.01) / 0.17, 2) - Math.pow((absZ - 0.39) / 0.21, 2));
      x -= 0.042 * eyeSocket * frontMask;

      const browRidge = Math.exp(-Math.pow((ny - 0.21) / 0.11, 2) - Math.pow((absZ - 0.35) / 0.26, 2));
      x += 0.024 * browRidge * frontMask;

      const cheek = Math.exp(-Math.pow((ny + 0.18) / 0.16, 2) - Math.pow((absZ - 0.45) / 0.22, 2));
      x += 0.028 * cheek * frontMask;

      const noseBridge = Math.exp(-Math.pow((ny + 0.12) / 0.15, 2) - Math.pow(nz / 0.085, 2));
      const noseTip = Math.exp(-Math.pow((ny + 0.22) / 0.065, 2) - Math.pow(nz / 0.07, 2));
      x += (0.032 * noseBridge + 0.042 * noseTip) * frontMask;

      const upperLip = Math.exp(-Math.pow((ny + 0.36) / 0.05, 2) - Math.pow(nz / 0.15, 2));
      const lowerLip = Math.exp(-Math.pow((ny + 0.43) / 0.055, 2) - Math.pow(nz / 0.13, 2));
      const chinIndent = Math.exp(-Math.pow((ny + 0.51) / 0.055, 2) - Math.pow(nz / 0.14, 2));
      const chinTip = Math.exp(-Math.pow((ny + 0.62) / 0.08, 2) - Math.pow(nz / 0.16, 2));
      x += (0.020 * upperLip + 0.024 * lowerLip - 0.016 * chinIndent + 0.018 * chinTip) * frontMask;
    }

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sleek 5-heads-tall anime torso with customizable shoulder & waist width.
 */
function createAnimeTorsoGeometry(shoulderW = 1.0, waistW = 1.0) {
  const pts = [
    new THREE.Vector2(0.0, -0.32),
    new THREE.Vector2(0.145 * Math.max(0.9, waistW * 0.95), -0.30),
    new THREE.Vector2(0.155 * Math.max(0.9, waistW * 0.95), -0.22),
    new THREE.Vector2(0.102 * waistW, -0.05),
    new THREE.Vector2(0.132 * shoulderW, 0.14),
    new THREE.Vector2(0.145 * shoulderW, 0.25),
    new THREE.Vector2(0.055, 0.30),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/**
 * Gracefully tapered anime leg (thigh -> knee -> calf -> slender ankle).
 */
function createAnimeLegGeometry() {
  const pts = [
    new THREE.Vector2(0.0, -0.92),
    new THREE.Vector2(0.034, -0.92), // ankle
    new THREE.Vector2(0.046, -0.72), // calf
    new THREE.Vector2(0.042, -0.50), // knee
    new THREE.Vector2(0.062, -0.24), // mid thigh
    new THREE.Vector2(0.072, 0.0),   // upper thigh
    new THREE.Vector2(0.0, 0.04),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

/**
 * Slender tapered anime arm (shoulder -> elbow -> forearm -> wrist).
 */
function createAnimeArmGeometry() {
  const pts = [
    new THREE.Vector2(0.0, -0.64),
    new THREE.Vector2(0.032, -0.64), // wrist
    new THREE.Vector2(0.040, -0.42), // forearm
    new THREE.Vector2(0.042, -0.30), // elbow
    new THREE.Vector2(0.050, -0.10), // upper arm
    new THREE.Vector2(0.054, 0.0),   // shoulder
    new THREE.Vector2(0.0, 0.03),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

export class AnimeCharacter {
  constructor() {
    this.root = new THREE.Group();
    this.gradientMap = createToonGradientMap();
    this.outlineMat = new THREE.MeshBasicMaterial({
      color: 0x2b1b3d,
      side: THREE.BackSide,
    });

    this.state = null;
    this.faceMat = null;
    this.faceTexture = null;
    this.blinkTexture = null;
    this.isBlinking = false;
    this.blinkTimer = 2.5;
    this.petFlipTimer = 0;

    this.pivots = {
      body: null,
      head: null,
      leftArm: null,
      rightArm: null,
      leftLeg: null,
      rightLeg: null,
      wingLeft: null,
      wingRight: null,
      tail: null,
      pet: null,
      hairSway: [],
    };
  }

  toonMat(color, extra = {}) {
    if (!this.state?.outlineEnabled) {
      return new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        roughness: 0.55,
        metalness: 0.04,
        ...extra,
      });
    }
    return new THREE.MeshToonMaterial({
      color: new THREE.Color(color),
      gradientMap: this.gradientMap,
      ...extra,
    });
  }

  addOutline(mesh, scale = 1.045) {
    if (!this.state?.outlineEnabled) return;
    const outline = new THREE.Mesh(mesh.geometry, this.outlineMat);
    outline.scale.setScalar(scale);
    mesh.add(outline);
  }

  makePart(geo, mat, outlineScale = 1.045) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (outlineScale > 0) this.addOutline(mesh, outlineScale);
    return mesh;
  }

  rebuild(state) {
    this.state = { ...state };

    while (this.root.children.length > 0) {
      this.root.remove(this.root.children[0]);
    }
    if (this.faceTexture) this.faceTexture.dispose();
    if (this.blinkTexture) this.blinkTexture.dispose();

    this.pivots.hairSway = [];
    this.pivots.wingLeft = null;
    this.pivots.wingRight = null;
    this.pivots.tail = null;
    this.pivots.pet = null;

    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state.skinColor),
      roughness: 0.62,
      metalness: 0.02,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state.hairColor),
      roughness: 0.42,
      metalness: 0.05,
    });
    const hairAccentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(state.hairAccent),
      roughness: 0.42,
      metalness: 0.05,
    });
    const primaryMat = this.toonMat(state.outfitPrimary);
    const secondaryMat = this.toonMat(state.outfitSecondary);
    const accentMat = this.toonMat(state.outfitAccent);
    const bottomMat = this.toonMat(state.bottomColor || state.outfitPrimary);
    const shoeMat = this.toonMat(state.shoeColor);
    const whiteMat = this.toonMat('#ffffff');

    const bodyGroup = new THREE.Group();
    const isAnimeBody = state.bodyStyle !== 'chibi';
    const bodyHeight = state.bodyHeight ?? 1.0;
    const shoulderW = state.shoulderWidth ?? 1.0;
    const waistW = state.waistWidth ?? 1.0;
    const legLen = state.legLength ?? 1.0;
    bodyGroup.scale.set(1.0, bodyHeight, 1.0);
    this.root.add(bodyGroup);
    this.pivots.body = bodyGroup;

    // --- LEGS, BOTTOMS (PANTS/SHORTS) & FOOTWEAR ---
    const bottom = state.bottomStyle || 'frillSkirt';
    const isPants = bottom === 'jeans' || bottom === 'joggers' || bottom === 'cargoPants';
    const isShorts = bottom === 'shorts' || bottom === 'cargoShorts';

    const legY = (isAnimeBody ? 0.98 : 0.72) * legLen;
    const legX = isAnimeBody ? 0.095 : 0.145;

    const buildLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * legX, legY, 0);
      pivot.scale.set(1, legLen, 1);

      // Base skin leg
      const legMesh = isAnimeBody
        ? this.makePart(createAnimeLegGeometry(), skinMat)
        : this.makePart(new THREE.CapsuleGeometry(0.08, 0.42, 8, 16), skinMat);
      if (!isAnimeBody) legMesh.position.y = -0.26;
      pivot.add(legMesh);

      if (isPants) {
        const len = isAnimeBody ? 0.84 : 0.50;
        const py = isAnimeBody ? -0.44 : -0.26;
        const rScale = isAnimeBody ? 0.72 : 1.0;
        const radiusTop = (bottom === 'cargoPants' ? 0.108 : 0.095) * rScale;
        const radiusBot = (bottom === 'joggers' ? 0.072 : bottom === 'cargoPants' ? 0.102 : 0.082) * rScale;
        const pantLeg = this.makePart(
          new THREE.CylinderGeometry(radiusTop, radiusBot, len, 16),
          bottomMat
        );
        pantLeg.position.y = py;
        pivot.add(pantLeg);

        if (bottom === 'joggers') {
          const stripe = this.makePart(new THREE.BoxGeometry(0.016, len * 0.88, 0.025), secondaryMat, 0);
          stripe.position.set(side * radiusTop * 0.95, py, 0);
          pivot.add(stripe);
          const cuff = this.makePart(new THREE.TorusGeometry(radiusBot, 0.013, 8, 16), secondaryMat, 0);
          cuff.rotation.x = Math.PI / 2;
          cuff.position.y = py - len / 2;
          pivot.add(cuff);
        } else if (bottom === 'cargoPants') {
          const pocket = this.makePart(new THREE.BoxGeometry(0.032, 0.12, 0.08), bottomMat, 1.03);
          pocket.position.set(side * radiusTop, py + 0.04, 0.01);
          pivot.add(pocket);
        } else if (bottom === 'jeans') {
          const cuff = this.makePart(new THREE.TorusGeometry(radiusBot, 0.014, 8, 16), secondaryMat, 0);
          cuff.rotation.x = Math.PI / 2;
          cuff.position.y = py - len / 2;
          pivot.add(cuff);
        }
      } else if (isShorts) {
        const sLen = isAnimeBody ? 0.34 : 0.24;
        const rScale = isAnimeBody ? 0.76 : 1.0;
        const shortLeg = this.makePart(
          new THREE.CylinderGeometry(0.098 * rScale, 0.092 * rScale, sLen, 16),
          bottomMat
        );
        shortLeg.position.y = -sLen / 2 - 0.02;
        pivot.add(shortLeg);

        if (bottom === 'cargoShorts') {
          const pocket = this.makePart(new THREE.BoxGeometry(0.03, 0.09, 0.07), bottomMat, 1.03);
          pocket.position.set(side * 0.08, -sLen / 2 - 0.02, 0.01);
          pivot.add(pocket);
        }
        const sock = this.makePart(new THREE.CylinderGeometry(0.052, 0.044, 0.16, 14), whiteMat);
        sock.position.y = isAnimeBody ? -0.78 : -0.46;
        pivot.add(sock);
      } else {
        // Skirt mode: sleek knee-high socks
        const sockMesh = isAnimeBody
          ? this.makePart(new THREE.CylinderGeometry(0.050, 0.038, 0.38, 16), secondaryMat)
          : this.makePart(new THREE.CylinderGeometry(0.088, 0.078, 0.30, 16), secondaryMat);
        sockMesh.position.y = isAnimeBody ? -0.68 : -0.38;
        pivot.add(sockMesh);

        const sockTrim = this.makePart(new THREE.TorusGeometry(isAnimeBody ? 0.051 : 0.087, 0.010, 8, 20), accentMat, 0);
        sockTrim.rotation.x = Math.PI / 2;
        sockTrim.position.y = isAnimeBody ? -0.50 : -0.24;
        pivot.add(sockTrim);
      }

      // Footwear
      const shoeGroup = new THREE.Group();
      if (isAnimeBody) {
        shoeGroup.position.y = -0.27;
        shoeGroup.scale.set(0.70, 0.74, 0.84);
      }
      this.buildShoe(shoeGroup, state.shoeStyle || 'maryJane', shoeMat, whiteMat, accentMat);
      pivot.add(shoeGroup);

      bodyGroup.add(pivot);
      return pivot;
    };

    this.pivots.leftLeg = buildLeg(-1);
    this.pivots.rightLeg = buildLeg(1);

    // --- TORSO & TOPS + SKIRTS ---
    const legDelta = legY - (isAnimeBody ? 0.98 : 0.72);
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = (isAnimeBody ? 1.30 : 1.02) + legDelta;
    bodyGroup.add(torsoGroup);

    const torsoGeo = isAnimeBody
      ? createAnimeTorsoGeometry(shoulderW, waistW)
      : new THREE.CylinderGeometry(0.19 * shoulderW, 0.225 * waistW, 0.56, 20);
    const torsoMesh = this.makePart(torsoGeo, primaryMat);
    torsoGroup.add(torsoMesh);

    // Smooth sculpted pelvis/hip join connecting torso seamlessly to thighs
    if (isAnimeBody) {
      const pelvis = this.makePart(new THREE.SphereGeometry(0.148, 20, 16), bottom === 'frillSkirt' || bottom === 'pleatedSkirt' ? bottomMat : bottomMat);
      pelvis.scale.set(1.06, 0.85, 0.88);
      pelvis.position.y = -0.32;
      torsoGroup.add(pelvis);
    }

    // Slender anime neck
    const neckMesh = isAnimeBody
      ? this.makePart(new THREE.CylinderGeometry(0.048, 0.058, 0.16, 14), skinMat)
      : this.makePart(new THREE.CylinderGeometry(0.08, 0.095, 0.16, 14), skinMat);
    neckMesh.position.y = 0.34;
    torsoGroup.add(neckMesh);

    this.buildTop(torsoGroup, state, primaryMat, secondaryMat, accentMat);
    this.buildBottomWaist(torsoGroup, state, bottomMat, secondaryMat, accentMat);

    // --- ARMS (sleek tapered arms in anime mode) ---
    const top = state.topStyle || 'magical';
    const isLongSleeve = ['longsleeve', 'raglan', 'layered', 'flannel', 'hoodie', 'varsity'].includes(top);

    const buildArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * (isAnimeBody ? 0.175 * shoulderW : 0.25 * shoulderW), (isAnimeBody ? 1.54 : 1.24) + legDelta, 0);

      const sleeveMat =
        top === 'sailor' || top === 'raglan' || top === 'varsity'
          ? secondaryMat
          : primaryMat;

      const sleeveRadius = isAnimeBody ? 0.052 : (top === 'hoodie' || top === 'varsity' ? 0.105 : 0.092);
      const sleeve = this.makePart(new THREE.SphereGeometry(sleeveRadius, 14, 14), sleeveMat);
      sleeve.scale.set(1.0, 1.05, 0.95);
      sleeve.position.y = -0.01;
      pivot.add(sleeve);

      if (top === 'layered') {
        const shortOuter = this.makePart(new THREE.CylinderGeometry(isAnimeBody ? 0.052 : 0.082, isAnimeBody ? 0.048 : 0.078, 0.18, 12), primaryMat);
        shortOuter.position.y = -0.10;
        pivot.add(shortOuter);
        const underArm = isAnimeBody
          ? this.makePart(createAnimeArmGeometry(), secondaryMat)
          : this.makePart(new THREE.CapsuleGeometry(0.062, 0.34, 8, 14), secondaryMat);
        if (!isAnimeBody) underArm.position.y = -0.25;
        pivot.add(underArm);
      } else {
        const armMat = isLongSleeve ? sleeveMat : skinMat;
        const armMesh = isAnimeBody
          ? this.makePart(createAnimeArmGeometry(), armMat)
          : this.makePart(new THREE.CapsuleGeometry(0.062, 0.34, 8, 14), armMat);
        if (!isAnimeBody) armMesh.position.y = -0.25;
        pivot.add(armMesh);
      }

      const wristY = isAnimeBody ? -0.62 : -0.39;
      if (isLongSleeve || top === 'magical' || top === 'sailor') {
        const cuffMat = top === 'varsity' ? accentMat : secondaryMat;
        const cuff = this.makePart(new THREE.TorusGeometry(isAnimeBody ? 0.036 : 0.066, 0.012, 8, 16), cuffMat, 0);
        cuff.rotation.x = Math.PI / 2;
        cuff.position.y = wristY;
        pivot.add(cuff);
      }

      // Soft graceful anime hand (rounded oval palm + tiny thumb)
      const hand = isAnimeBody
        ? this.makePart(new THREE.SphereGeometry(0.042, 12, 12), skinMat)
        : this.makePart(new THREE.SphereGeometry(0.068, 12, 12), skinMat);
      if (isAnimeBody) {
        hand.scale.set(0.95, 1.38, 0.56);
        hand.position.y = -0.69;
        const thumb = this.makePart(new THREE.SphereGeometry(0.020, 8, 8), skinMat, 0);
        thumb.position.set(-side * 0.034, -0.67, 0.015);
        pivot.add(thumb);
      } else {
        hand.position.y = -0.46;
      }
      pivot.add(hand);

      if (state.gloves) {
        const glovePalm = this.makePart(new THREE.CylinderGeometry(isAnimeBody ? 0.036 : 0.068, isAnimeBody ? 0.032 : 0.064, 0.08, 12), this.toonMat('#241c33'), 1.03);
        glovePalm.position.y = wristY - 0.04;
        pivot.add(glovePalm);
        const gloveCuff = this.makePart(new THREE.TorusGeometry(isAnimeBody ? 0.036 : 0.066, 0.014, 8, 14), accentMat, 0);
        gloveCuff.rotation.x = Math.PI / 2;
        gloveCuff.position.y = wristY;
        pivot.add(gloveCuff);
      }

      if (side === 1 && state.handProp && state.handProp !== 'none') {
        const propWrap = new THREE.Group();
        if (isAnimeBody) propWrap.position.y = -0.24;
        this.buildHandProp(propWrap, state.handProp, accentMat);
        pivot.add(propWrap);
      }

      pivot.rotation.z = side * (isAnimeBody ? 0.24 : 0.18);
      bodyGroup.add(pivot);
      return pivot;
    };

    this.pivots.leftArm = buildArm(-1);
    this.pivots.rightArm = buildArm(1);

    // --- HEAD & ANIME FACE ---
    const headPivot = new THREE.Group();
    headPivot.position.y = (isAnimeBody ? 1.72 : 1.44) + legDelta;
    const baseHeadScale = isAnimeBody ? 0.72 : 1.0;
    const hScale = (state.headScale || 1.0) * baseHeadScale;
    const fWidth = state.faceWidth ?? 1.0;
    headPivot.scale.set(hScale * fWidth, hScale, hScale);
    bodyGroup.add(headPivot);
    this.pivots.head = headPivot;

    this.faceTexture = createAnimeFaceTexture(state, false);
    this.blinkTexture = createAnimeFaceTexture(state, true);
    // Smooth PBR skin shading so the sculpted 3D eye sockets, nose, cheekbones & lips catch light naturally!
    this.faceMat = new THREE.MeshStandardMaterial({
      map: this.faceTexture,
      roughness: 0.62,
      metalness: 0.02,
    });

    const headGeo = createAnimeHeadGeometry(0.42, {
      chinSharpness: state.chinSharpness ?? 0.34,
      faceDepth: state.faceDepth ?? 1.0,
    });
    const headMesh = this.makePart(headGeo, this.faceMat, 1.032);
    headMesh.position.y = 0.28;
    headMesh.rotation.y = -Math.PI / 2;
    headMesh.scale.set(1.0, 0.96, 0.94);
    headPivot.add(headMesh);

    // (3D nose bridge & tip are now sculpted directly into the head mesh!)

    // Ears
    for (const side of [-1, 1]) {
      const ear = this.makePart(new THREE.SphereGeometry(0.07, 12, 12), skinMat);
      ear.scale.set(0.55, 1.0, 0.7);
      ear.position.set(side * 0.40, 0.24, -0.02);
      headPivot.add(ear);
    }

    // --- HAIR (Hat-Compatible Auto-Tuck) ---
    const hasHat = HAT_TUCK_TYPES.has(state.headwear);
    this.buildHair(headPivot, state, hairMat, hairAccentMat, hasHat);

    // --- HEADWEAR & EYEWEAR ---
    this.buildHeadwear(headPivot, torsoGroup, state);
    if (state.eyewear && state.eyewear !== 'none') {
      this.buildEyewear(headPivot, state.eyewear);
    }

    // --- BACK ACCESSORIES (WINGS / BACKPACK / SATCHEL) & POCKET-PAL ---
    if (state.backAccessory && state.backAccessory !== 'none') {
      if (state.backAccessory === 'backpack' || state.backAccessory === 'backpackPins') {
        this.buildBackpack(bodyGroup, state, state.backAccessory === 'backpackPins');
      } else if (state.backAccessory === 'satchel') {
        this.buildSatchel(bodyGroup, state);
      } else {
        this.buildWings(bodyGroup, state);
      }
    }
    if (state.catTail) {
      this.buildCatTail(bodyGroup, hairMat);
    }
    const petType = state.petType || (state.companionPet ? 'starMochi' : 'none');
    if (petType && petType !== 'none') {
      this.buildCompanionPet(state, petType);
    }
  }

  buildShoe(pivot, shoeStyle, shoeMat, whiteMat, accentMat) {
    if (shoeStyle === 'lowSneakers') {
      const sole = this.makePart(new THREE.CapsuleGeometry(0.088, 0.11, 8, 14), whiteMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1, 1, 0.45);
      sole.position.set(0, -0.62, 0.045);
      pivot.add(sole);

      const upper = this.makePart(new THREE.CapsuleGeometry(0.084, 0.10, 8, 14), shoeMat);
      upper.rotation.x = Math.PI / 2;
      upper.scale.set(0.95, 0.95, 0.8);
      upper.position.set(0, -0.58, 0.042);
      pivot.add(upper);
    } else if (shoeStyle === 'highTops') {
      const sole = this.makePart(new THREE.CapsuleGeometry(0.088, 0.11, 8, 14), whiteMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1, 1, 0.45);
      sole.position.set(0, -0.62, 0.045);
      pivot.add(sole);

      const upper = this.makePart(new THREE.CapsuleGeometry(0.084, 0.10, 8, 14), shoeMat);
      upper.rotation.x = Math.PI / 2;
      upper.position.set(0, -0.58, 0.04);
      pivot.add(upper);

      const ankle = this.makePart(new THREE.CylinderGeometry(0.088, 0.088, 0.12, 14), shoeMat);
      ankle.position.set(0, -0.51, 0);
      pivot.add(ankle);
    } else if (shoeStyle === 'running') {
      const sole = this.makePart(new THREE.CapsuleGeometry(0.095, 0.13, 8, 14), whiteMat);
      sole.rotation.x = Math.PI / 2;
      sole.scale.set(1.05, 1.05, 0.55);
      sole.position.set(0, -0.62, 0.055);
      pivot.add(sole);

      const upper = this.makePart(new THREE.CapsuleGeometry(0.084, 0.10, 8, 14), shoeMat);
      upper.rotation.x = Math.PI / 2;
      upper.position.set(0, -0.57, 0.04);
      pivot.add(upper);

      const stripe = this.makePart(new THREE.BoxGeometry(0.18, 0.025, 0.06), accentMat, 0);
      stripe.position.set(0, -0.57, 0.05);
      pivot.add(stripe);
    } else {
      // Mary-Jane
      const shoeBase = this.makePart(new THREE.CapsuleGeometry(0.088, 0.10, 8, 14), shoeMat);
      shoeBase.rotation.x = Math.PI / 2;
      shoeBase.position.set(0, -0.60, 0.045);
      pivot.add(shoeBase);

      const shoeBow = this.makePart(new THREE.SphereGeometry(0.032, 10, 10), accentMat, 0);
      shoeBow.position.set(0, -0.55, 0.11);
      pivot.add(shoeBow);
    }
  }

  buildTop(torsoGroup, state, primaryMat, secondaryMat, accentMat) {
    const top = state.topStyle || 'magical';

    if (top === 'tshirt' || top === 'longsleeve' || top === 'raglan' || top === 'layered') {
      // Crewneck collar ring
      const collar = this.makePart(new THREE.TorusGeometry(0.12, 0.02, 8, 20), secondaryMat, 0);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.27;
      torsoGroup.add(collar);
    } else if (top === 'flannel') {
      // Inner white tee panel
      const innerTee = this.makePart(new THREE.BoxGeometry(0.14, 0.48, 0.04), secondaryMat, 0);
      innerTee.position.set(0, 0.02, 0.195);
      torsoGroup.add(innerTee);

      // Shirt collar
      const collar = this.makePart(new THREE.CylinderGeometry(0.15, 0.18, 0.08, 16), primaryMat);
      collar.position.y = 0.26;
      torsoGroup.add(collar);
    } else if (top === 'hoodie') {
      const hood = this.makePart(new THREE.SphereGeometry(0.20, 14, 14), primaryMat);
      hood.scale.set(1.1, 0.8, 0.9);
      hood.position.set(0, 0.22, -0.18);
      torsoGroup.add(hood);

      for (const side of [-1, 1]) {
        const str = this.makePart(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), secondaryMat, 0);
        str.position.set(side * 0.06, 0.12, 0.21);
        torsoGroup.add(str);
      }
      // Kangaroo pocket
      const pocket = this.makePart(new THREE.BoxGeometry(0.26, 0.14, 0.05), primaryMat, 1.03);
      pocket.position.set(0, -0.12, 0.21);
      torsoGroup.add(pocket);
    } else if (top === 'trainerJacket') {
      // High-contrast collar + chest stripes + sleeve badge feel
      const collar = this.makePart(new THREE.CylinderGeometry(0.145, 0.16, 0.09, 16), secondaryMat);
      collar.position.y = 0.28;
      torsoGroup.add(collar);

      const zipLine = this.makePart(new THREE.BoxGeometry(0.03, 0.50, 0.04), secondaryMat, 0);
      zipLine.position.set(0, 0.01, 0.205);
      torsoGroup.add(zipLine);

      const stripe = this.makePart(new THREE.BoxGeometry(0.36, 0.065, 0.035), accentMat, 0);
      stripe.position.set(0, 0.12, 0.195);
      torsoGroup.add(stripe);
    } else if (top === 'varsity') {
      // Snap-button front stripe + striped collar
      const placket = this.makePart(new THREE.BoxGeometry(0.045, 0.50, 0.04), secondaryMat, 0);
      placket.position.set(0, 0.01, 0.205);
      torsoGroup.add(placket);

      const collar = this.makePart(new THREE.TorusGeometry(0.135, 0.028, 8, 20), accentMat, 0);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 0.27;
      torsoGroup.add(collar);

      // Varsity letter patch
      const patch = this.makePart(new THREE.BoxGeometry(0.075, 0.075, 0.025), accentMat, 0);
      patch.position.set(0.09, 0.12, 0.205);
      torsoGroup.add(patch);
    } else if (top === 'sailor') {
      const collar = this.makePart(new THREE.CylinderGeometry(0.23, 0.25, 0.14, 18), secondaryMat);
      collar.position.y = 0.22;
      torsoGroup.add(collar);

      const bow = this.createBow(accentMat, 0.9);
      bow.position.set(0, 0.16, 0.22);
      torsoGroup.add(bow);
    } else if (top === 'magical') {
      const brooch = this.makePart(new THREE.OctahedronGeometry(0.075, 0), accentMat, 0);
      brooch.position.set(0, 0.14, 0.22);
      brooch.scale.set(1, 1, 0.5);
      torsoGroup.add(brooch);
    } else if (top === 'cyber') {
      const neonMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(state.outfitSecondary) });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.05), neonMat);
      stripe.position.set(0, 0.12, 0.20);
      torsoGroup.add(stripe);

      const choker = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 8, 20), neonMat);
      choker.rotation.x = Math.PI / 2;
      choker.position.y = 0.32;
      torsoGroup.add(choker);
    } else if (top === 'witch') {
      const cape = this.makePart(new THREE.ConeGeometry(0.34, 0.28, 20), secondaryMat);
      cape.position.y = 0.18;
      torsoGroup.add(cape);

      const gem = this.makePart(new THREE.OctahedronGeometry(0.065, 0), accentMat, 0);
      gem.position.set(0, 0.16, 0.24);
      torsoGroup.add(gem);
    }

    // Optional Chest Graphic Emblem on casual & trainer tops
    if (
      state.shirtEmblem &&
      state.shirtEmblem !== 'none' &&
      ['tshirt', 'longsleeve', 'raglan', 'layered', 'hoodie', 'trainerJacket'].includes(top)
    ) {
      const emblemMap = { bolt: '⚡', flame: '🔥', drop: '💧', leaf: '🍃', star: '⭐', heart: '💖' };
      const symbol = emblemMap[state.shirtEmblem];
      if (symbol) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');
        ctx.font = '96px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(symbol, 64, 68);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        const decal = new THREE.Mesh(
          new THREE.PlaneGeometry(0.16, 0.16),
          new THREE.MeshBasicMaterial({ map: tex, transparent: true })
        );
        decal.position.set(0, 0.10, 0.222);
        torsoGroup.add(decal);
      }
    }
  }

  buildBottomWaist(torsoGroup, state, bottomMat, secondaryMat, accentMat) {
    const bottom = state.bottomStyle || 'frillSkirt';

    // Waistband / belt
    const belt = this.makePart(new THREE.TorusGeometry(0.225, 0.032, 10, 24), accentMat, 0);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = -0.24;
    torsoGroup.add(belt);

    if (bottom === 'frillSkirt' || bottom === 'pleatedSkirt') {
      const skirtRadius = bottom === 'frillSkirt' ? 0.44 : 0.36;
      const skirt = this.makePart(new THREE.ConeGeometry(skirtRadius, 0.42, 24), bottomMat);
      skirt.position.y = -0.28;
      torsoGroup.add(skirt);

      const frill = this.makePart(
        new THREE.TorusGeometry(skirtRadius * 0.94, 0.034, 10, 28),
        secondaryMat,
        1.03
      );
      frill.rotation.x = Math.PI / 2;
      frill.position.y = -0.47;
      torsoGroup.add(frill);

      if (bottom === 'frillSkirt') {
        const ruffle = this.makePart(new THREE.ConeGeometry(0.35, 0.24, 20), secondaryMat);
        ruffle.position.y = -0.20;
        torsoGroup.add(ruffle);
      }
    } else {
      // Pelvis / hip block for pants & shorts
      const hips = this.makePart(new THREE.CylinderGeometry(0.228, 0.235, 0.18, 20), bottomMat);
      hips.position.y = -0.32;
      torsoGroup.add(hips);
    }
  }

  buildHair(headPivot, state, hairMat, accentMat, hasHat) {
    const hairGroup = new THREE.Group();
    hairGroup.position.y = 0.28;
    headPivot.add(hairGroup);

    // Base hair cap covering top of head (tilted slightly back so eyes & brows are clear)
    const capGeo = new THREE.SphereGeometry(0.455, 28, 24, 0, Math.PI * 2, 0, Math.PI * 0.40);
    const cap = this.makePart(capGeo, hairMat, 1.03);
    cap.rotation.x = -0.34;
    hairGroup.add(cap);

    // Back hair shell covering the back of the head (-Z)
    const backCap = this.makePart(
      new THREE.SphereGeometry(0.452, 24, 20, 0, Math.PI, Math.PI * 0.15, Math.PI * 0.78),
      hairMat,
      1.03
    );
    backCap.rotation.y = Math.PI;
    hairGroup.add(backCap);

    // --- FRONT BANGS ---
    const bangsGroup = new THREE.Group();
    hairGroup.add(bangsGroup);
    const bangs = state.bangsStyle || 'swept';

    if (bangs === 'none') {
      // Slicked back / exposed forehead — clean hairline ridge
      if (!hasHat) {
        const sweep = this.makePart(new THREE.TorusGeometry(0.36, 0.055, 10, 20, Math.PI), hairMat, 1.02);
        sweep.rotation.x = Math.PI * 0.42;
        sweep.position.set(0, 0.30, 0.16);
        bangsGroup.add(sweep);
      }
    } else if (bangs === 'shortChoppy') {
      for (let i = -3; i <= 3; i++) {
        const strand = this.makePart(new THREE.ConeGeometry(0.058, 0.13, 8), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.88;
        strand.rotation.z = (i % 2 === 0 ? 0.12 : -0.12);
        strand.position.set(i * 0.075, 0.26 - Math.abs(i) * 0.01, 0.38 - Math.abs(i) * 0.025);
        bangsGroup.add(strand);
      }
    } else if (bangs === 'longSkim') {
      const angles = [-0.42, -0.20, 0.0, 0.22, 0.42];
      angles.forEach((a, idx) => {
        const strand = this.makePart(new THREE.ConeGeometry(0.074, 0.25, 10), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.89;
        strand.rotation.z = a * 0.35 + 0.18;
        strand.position.set(a * 0.58, 0.22 - (idx % 2) * 0.015, 0.38 - Math.abs(a) * 0.11);
        bangsGroup.add(strand);
      });
    } else if (bangs === 'curtains') {
      for (const side of [-1, 1]) {
        const outer = this.makePart(new THREE.CapsuleGeometry(0.068, 0.22, 8, 12), hairMat, 1.025);
        outer.position.set(side * 0.26, 0.14, 0.31);
        outer.rotation.z = side * 0.35;
        bangsGroup.add(outer);

        const inner = this.makePart(new THREE.ConeGeometry(0.065, 0.20, 10), hairMat, 1.025);
        inner.scale.set(1, 1, 0.45);
        inner.rotation.x = Math.PI * 0.88;
        inner.rotation.z = side * 0.42;
        inner.position.set(side * 0.13, 0.23, 0.38);
        bangsGroup.add(inner);
      }
    } else if (bangs === 'blunt') {
      for (let i = -3; i <= 3; i++) {
        const strand = this.makePart(new THREE.ConeGeometry(0.068, 0.20, 10), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.88;
        strand.position.set(i * 0.08, 0.23 - Math.abs(i) * 0.012, 0.38 - Math.abs(i) * 0.025);
        bangsGroup.add(strand);
      }
    } else if (bangs === 'hime') {
      for (let i = -2; i <= 2; i++) {
        const strand = this.makePart(new THREE.ConeGeometry(0.072, 0.19, 10), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.88;
        strand.position.set(i * 0.085, 0.23 - Math.abs(i) * 0.01, 0.385 - Math.abs(i) * 0.02);
        bangsGroup.add(strand);
      }
      for (const side of [-1, 1]) {
        const sideLock = this.makePart(new THREE.CapsuleGeometry(0.068, 0.36, 8, 12), hairMat, 1.03);
        sideLock.position.set(side * 0.38, -0.06, 0.15);
        bangsGroup.add(sideLock);
      }
    } else {
      // Swept anime bangs
      const angles = [-0.42, -0.20, 0.02, 0.22, 0.42];
      angles.forEach((a, idx) => {
        const strand = this.makePart(new THREE.ConeGeometry(0.072, 0.21, 10), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.88;
        strand.rotation.z = a * 0.5 + 0.14;
        strand.position.set(a * 0.60, 0.235 - (idx % 2) * 0.012, 0.38 - Math.abs(a) * 0.12);
        bangsGroup.add(strand);
      });
    }

    // Cute ahoge (hidden when wearing a hat!)
    if (!hasHat && state.hairStyle !== 'shortCrop' && state.hairStyle !== 'undercut') {
      const ahoge = this.makePart(new THREE.ConeGeometry(0.04, 0.18, 10), accentMat, 0);
      ahoge.position.set(0.04, 0.49, 0.04);
      ahoge.rotation.z = -0.35;
      hairGroup.add(ahoge);
    }

    // --- BASE / BACK HAIRSTYLES ---
    const style = state.hairStyle || 'twintails';

    if (style === 'shortCrop') {
      // Clean tapered short crop hugging nape & sides
      for (let i = -2; i <= 2; i++) {
        const tuft = this.makePart(new THREE.ConeGeometry(0.085, 0.20, 8), hairMat, 1.025);
        tuft.rotation.x = Math.PI * 0.92;
        tuft.position.set(i * 0.12, -0.26, -0.32 + Math.abs(i) * 0.05);
        hairGroup.add(tuft);
      }
      for (const side of [-1, 1]) {
        const sideburn = this.makePart(new THREE.ConeGeometry(0.06, 0.18, 8), hairMat, 1.025);
        sideburn.rotation.x = Math.PI;
        sideburn.position.set(side * 0.40, -0.02, 0.08);
        hairGroup.add(sideburn);
      }
    } else if (style === 'messySpikes' || style === 'spiky') {
      const spikes = [
        [-0.36, 0.18, -0.08, 0.75],
        [0.36, 0.18, -0.08, -0.75],
        [-0.32, -0.06, -0.24, 1.1],
        [0.32, -0.06, -0.24, -1.1],
      ];
      if (!hasHat) {
        spikes.push([-0.24, 0.40, -0.14, 0.4], [0.24, 0.40, -0.14, -0.4], [0, 0.46, -0.18, 0]);
      }
      for (const [x, y, z, rz] of spikes) {
        const spike = this.makePart(new THREE.ConeGeometry(0.11, 0.30, 10), hairMat);
        spike.position.set(x, y, z);
        spike.rotation.z = rz;
        hairGroup.add(spike);
      }
    } else if (style === 'undercut') {
      // Swept volume on top (tucked if hat) + clean tapered back
      if (!hasHat) {
        const topVol = this.makePart(new THREE.CapsuleGeometry(0.18, 0.30, 10, 14), hairMat);
        topVol.rotation.z = Math.PI / 2;
        topVol.rotation.y = 0.2;
        topVol.position.set(0.02, 0.40, 0.02);
        hairGroup.add(topVol);
      }
    } else if (style === 'wolfCut') {
      // Shaggy collar-length layers
      for (let i = -3; i <= 3; i++) {
        const layer = this.makePart(new THREE.ConeGeometry(0.095, 0.36, 10), i === 0 ? accentMat : hairMat);
        layer.rotation.x = Math.PI * 0.92;
        layer.rotation.z = i * 0.12;
        layer.position.set(i * 0.11, -0.34, -0.26 + Math.abs(i) * 0.05);
        hairGroup.add(layer);
      }
    } else if (style === 'halfUp') {
      // Relaxed low half-up bun at back
      const bun = this.makePart(new THREE.SphereGeometry(0.15, 16, 14), hairMat);
      bun.position.set(0, -0.02, -0.48);
      hairGroup.add(bun);

      const tie = this.makePart(new THREE.TorusGeometry(0.09, 0.022, 8, 16), accentMat, 0);
      tie.position.set(0, -0.02, -0.44);
      hairGroup.add(tie);

      for (let i = -1; i <= 1; i++) {
        const lock = this.makePart(new THREE.CapsuleGeometry(0.10, 0.32, 8, 12), hairMat);
        lock.position.set(i * 0.14, -0.32, -0.26);
        hairGroup.add(lock);
      }
    } else if (style === 'twintails') {
      for (const side of [-1, 1]) {
        const tailPivot = new THREE.Group();
        tailPivot.position.set(side * 0.42, 0.16, -0.10);

        const tie = this.makePart(new THREE.TorusGeometry(0.07, 0.025, 8, 16), accentMat, 0);
        tailPivot.add(tie);

        const upper = this.makePart(new THREE.CapsuleGeometry(0.11, 0.42, 10, 16), hairMat);
        upper.position.set(side * 0.12, -0.24, -0.05);
        upper.rotation.z = side * 0.28;
        tailPivot.add(upper);

        const tip = this.makePart(new THREE.ConeGeometry(0.11, 0.38, 14), accentMat);
        tip.rotation.x = Math.PI;
        tip.rotation.z = -side * 0.18;
        tip.position.set(side * 0.22, -0.62, -0.08);
        tailPivot.add(tip);

        hairGroup.add(tailPivot);
        this.pivots.hairSway.push({ pivot: tailPivot, side, baseZ: 0 });
      }
    } else if (style === 'long') {
      const backPivot = new THREE.Group();
      backPivot.position.set(0, 0.05, -0.22);
      for (let i = -2; i <= 2; i++) {
        const lock = this.makePart(new THREE.CapsuleGeometry(0.13, 0.65, 10, 14), hairMat);
        lock.position.set(i * 0.14, -0.38, -0.12 + Math.abs(i) * 0.04);
        backPivot.add(lock);
      }
      const highlight = this.makePart(new THREE.CapsuleGeometry(0.10, 0.50, 8, 12), accentMat, 0);
      highlight.position.set(0, -0.46, -0.18);
      backPivot.add(highlight);
      hairGroup.add(backPivot);
      this.pivots.hairSway.push({ pivot: backPivot, side: 1, baseZ: 0 });
    } else if (style === 'bob') {
      for (const side of [-1, 1]) {
        const sideBob = this.makePart(new THREE.CapsuleGeometry(0.13, 0.26, 10, 14), hairMat);
        sideBob.position.set(side * 0.36, -0.12, -0.04);
        sideBob.rotation.z = -side * 0.12;
        hairGroup.add(sideBob);

        const clip = this.makePart(new THREE.BoxGeometry(0.10, 0.035, 0.03), accentMat, 0);
        clip.position.set(side * 0.28, 0.16, 0.34);
        clip.rotation.z = side * 0.2;
        hairGroup.add(clip);
      }
      const backBob = this.makePart(new THREE.CylinderGeometry(0.42, 0.44, 0.32, 20, 1, false, Math.PI * 0.6, Math.PI * 1.8), hairMat);
      backBob.position.set(0, -0.14, -0.04);
      hairGroup.add(backBob);
    } else if (style === 'buns') {
      if (!hasHat) {
        for (const side of [-1, 1]) {
          const bun = this.makePart(new THREE.SphereGeometry(0.18, 18, 16), hairMat);
          bun.position.set(side * 0.36, 0.38, -0.06);
          hairGroup.add(bun);

          const ring = this.makePart(new THREE.TorusGeometry(0.13, 0.025, 8, 18), accentMat, 0);
          ring.position.set(side * 0.34, 0.33, -0.04);
          ring.rotation.x = Math.PI / 2;
          ring.rotation.y = side * 0.4;
          hairGroup.add(ring);
        }
      }
    } else if (style === 'ponytail') {
      const ponyPivot = new THREE.Group();
      ponyPivot.position.set(0, 0.24, -0.40);
      const tie = this.makePart(new THREE.TorusGeometry(0.08, 0.03, 8, 16), accentMat, 0);
      ponyPivot.add(tie);

      const pony = this.makePart(new THREE.CapsuleGeometry(0.13, 0.56, 10, 16), hairMat);
      pony.position.set(0, -0.28, -0.14);
      pony.rotation.x = 0.28;
      ponyPivot.add(pony);

      hairGroup.add(ponyPivot);
      this.pivots.hairSway.push({ pivot: ponyPivot, side: 1, baseZ: 0 });
    }
  }

  buildHeadwear(headPivot, torsoGroup, state) {
    const hwMat = this.toonMat(state.headwearColor);
    const innerPink = this.toonMat('#ffb3d9');
    const goldMat = this.toonMat('#ffd966');
    const darkMat = this.toonMat('#241c33');

    if (state.headwear === 'trainerCap' || state.headwear === 'capForward' || state.headwear === 'capBackward') {
      const capGroup = new THREE.Group();
      capGroup.position.set(0, 0.50, 0);
      if (state.headwear === 'capBackward') {
        capGroup.rotation.y = Math.PI;
      }

      const dome = this.makePart(new THREE.SphereGeometry(0.465, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), hwMat);
      dome.position.y = -0.14;
      capGroup.add(dome);

      if (state.headwear === 'trainerCap') {
        // Two-tone white front panel + minimalist geometric emblem
        const whitePanel = this.makePart(
          new THREE.SphereGeometry(0.472, 16, 12, Math.PI * 0.22, Math.PI * 0.56, 0, Math.PI * 0.42),
          this.toonMat('#ffffff'),
          0
        );
        whitePanel.position.y = -0.14;
        capGroup.add(whitePanel);

        const emblem = this.makePart(new THREE.ConeGeometry(0.08, 0.10, 3), hwMat, 0);
        emblem.position.set(0, 0.16, 0.435);
        emblem.rotation.x = 0.25;
        capGroup.add(emblem);
      }

      const btn = this.makePart(new THREE.SphereGeometry(0.04, 10, 10), goldMat, 0);
      btn.position.y = 0.32;
      capGroup.add(btn);

      const brim = this.makePart(new THREE.CylinderGeometry(0.32, 0.34, 0.035, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9), hwMat);
      brim.scale.set(1.15, 1, 1.45);
      brim.position.set(0, 0.05, 0.28);
      brim.rotation.x = 0.14;
      capGroup.add(brim);

      headPivot.add(capGroup);
    } else if (state.headwear === 'beanie') {
      const beanie = new THREE.Group();
      beanie.position.set(0, 0.42, -0.02);
      const dome = this.makePart(new THREE.SphereGeometry(0.47, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), hwMat);
      dome.scale.set(1, 1.12, 1.05);
      beanie.add(dome);

      const cuff = this.makePart(new THREE.TorusGeometry(0.45, 0.075, 10, 28), hwMat);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = 0.02;
      beanie.add(cuff);
      headPivot.add(beanie);
    } else if (state.headwear === 'bucketHat') {
      const hat = new THREE.Group();
      hat.position.set(0, 0.56, 0);
      const crown = this.makePart(new THREE.CylinderGeometry(0.39, 0.44, 0.24, 24), hwMat);
      hat.add(crown);
      const brim = this.makePart(new THREE.ConeGeometry(0.62, 0.16, 28, 1, true), hwMat);
      brim.position.y = -0.10;
      hat.add(brim);
      headPivot.add(hat);
    } else if (state.headwear === 'headphonesHead') {
      const hp = new THREE.Group();
      hp.position.set(0, 0.32, 0);
      const band = this.makePart(new THREE.TorusGeometry(0.47, 0.038, 10, 28, Math.PI), hwMat);
      hp.add(band);
      for (const side of [-1, 1]) {
        const cup = this.makePart(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 16), hwMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(side * 0.47, -0.05, 0);
        hp.add(cup);
        const pad = this.makePart(new THREE.CylinderGeometry(0.095, 0.095, 0.04, 16), darkMat, 0);
        pad.rotation.z = Math.PI / 2;
        pad.position.set(side * 0.43, -0.05, 0);
        hp.add(pad);
      }
      headPivot.add(hp);
    } else if (state.headwear === 'headphonesNeck') {
      const hp = new THREE.Group();
      hp.position.set(0, 0.30, 0.03);
      const band = this.makePart(new THREE.TorusGeometry(0.15, 0.024, 8, 20), hwMat);
      band.rotation.x = Math.PI / 2;
      hp.add(band);
      for (const side of [-1, 1]) {
        const cup = this.makePart(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 14), hwMat);
        cup.rotation.z = Math.PI / 2;
        cup.position.set(side * 0.14, -0.02, 0.09);
        hp.add(cup);
      }
      torsoGroup.add(hp);
    } else if (state.headwear === 'catEars') {
      for (const side of [-1, 1]) {
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.28, 0.68, 0.02);
        earGroup.rotation.z = -side * 0.25;
        const outer = this.makePart(new THREE.ConeGeometry(0.13, 0.26, 4), hwMat);
        earGroup.add(outer);
        const inner = this.makePart(new THREE.ConeGeometry(0.075, 0.16, 4), innerPink, 0);
        inner.position.set(0, -0.01, 0.04);
        earGroup.add(inner);
        headPivot.add(earGroup);
      }
    } else if (state.headwear === 'bunnyEars') {
      for (const side of [-1, 1]) {
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.18, 0.76, 0.0);
        earGroup.rotation.z = -side * 0.14;
        const outer = this.makePart(new THREE.CapsuleGeometry(0.085, 0.36, 8, 14), hwMat);
        outer.scale.set(1, 1, 0.55);
        earGroup.add(outer);
        const inner = this.makePart(new THREE.CapsuleGeometry(0.048, 0.26, 8, 12), innerPink, 0);
        inner.position.set(0, -0.02, 0.03);
        earGroup.add(inner);
        headPivot.add(earGroup);
      }
    } else if (state.headwear === 'witchHat') {
      const hatGroup = new THREE.Group();
      hatGroup.position.set(0, 0.66, -0.02);
      hatGroup.rotation.x = -0.1;
      const brim = this.makePart(new THREE.CylinderGeometry(0.62, 0.64, 0.04, 28), hwMat);
      hatGroup.add(brim);
      const cone = this.makePart(new THREE.ConeGeometry(0.34, 0.66, 20), hwMat);
      cone.position.y = 0.32;
      cone.rotation.z = 0.1;
      hatGroup.add(cone);
      const band = this.makePart(new THREE.TorusGeometry(0.32, 0.035, 8, 24), goldMat, 0);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.06;
      hatGroup.add(band);
      headPivot.add(hatGroup);
    } else if (state.headwear === 'tiara') {
      const tiaraGroup = new THREE.Group();
      tiaraGroup.position.set(0, 0.68, 0.16);
      const band = this.makePart(new THREE.TorusGeometry(0.22, 0.022, 8, 20, Math.PI), goldMat, 0);
      band.rotation.x = Math.PI / 2;
      tiaraGroup.add(band);
      const gem = this.makePart(new THREE.OctahedronGeometry(0.06, 0), hwMat, 0);
      gem.position.set(0, 0.08, 0.20);
      tiaraGroup.add(gem);
      headPivot.add(tiaraGroup);
    } else if (state.headwear === 'halo') {
      const haloMat = new THREE.MeshBasicMaterial({ color: 0xffe680 });
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 12, 32), haloMat);
      halo.rotation.x = Math.PI / 2;
      halo.position.set(0, 0.88, -0.02);
      headPivot.add(halo);
    } else if (state.headwear === 'bow') {
      const bow = this.createBow(hwMat, 1.35);
      bow.position.set(0, 0.68, 0.12);
      headPivot.add(bow);
    }
  }

  buildEyewear(headPivot, eyewear) {
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x241733 });
    const lensMat = new THREE.MeshBasicMaterial({
      color: 0x1b1429,
      transparent: true,
      opacity: 0.72,
    });
    const glasses = new THREE.Group();
    glasses.position.set(0, 0.26, 0.415);

    if (eyewear === 'round') {
      for (const side of [-1, 1]) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.013, 10, 24), frameMat);
        rim.position.x = side * 0.145;
        glasses.add(rim);
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.015, 0.015), frameMat);
      glasses.add(bridge);
    } else if (eyewear === 'square' || eyewear === 'sunglasses') {
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.02), frameMat);
        frame.position.x = side * 0.145;
        if (eyewear === 'square') {
          // Hollow frame using 4 bars
          const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.024, 0.02), frameMat);
          topBar.position.set(side * 0.145, 0.06, 0);
          const botBar = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.024, 0.02), frameMat);
          botBar.position.set(side * 0.145, -0.06, 0);
          const leftBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.02), frameMat);
          leftBar.position.set(side * 0.145 - 0.09, 0, 0);
          const rightBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.14, 0.02), frameMat);
          rightBar.position.set(side * 0.145 + 0.09, 0, 0);
          glasses.add(topBar, botBar, leftBar, rightBar);
        } else {
          // Tinted sunglasses
          glasses.add(frame);
          const lens = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.11, 0.024), lensMat);
          lens.position.x = side * 0.145;
          glasses.add(lens);
        }
      }
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.024, 0.02), frameMat);
      bridge.position.y = 0.03;
      glasses.add(bridge);
    }

    headPivot.add(glasses);
  }

  buildWings(bodyGroup, state) {
    const wingMat = this.toonMat(state.wingColor, {
      transparent: state.backAccessory === 'fairyWings',
      opacity: state.backAccessory === 'fairyWings' ? 0.78 : 1.0,
      side: THREE.DoubleSide,
    });

    const buildWing = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.14, 1.15, -0.22);

      if (state.backAccessory === 'angelWings') {
        const feathers = [
          [0.24, 0.14, 0.34, 0.11, 0.35],
          [0.34, 0.02, 0.42, 0.10, 0.1],
          [0.26, -0.14, 0.32, 0.09, -0.2],
        ];
        for (const [x, y, len, r, rot] of feathers) {
          const f = this.makePart(new THREE.CapsuleGeometry(r, len, 6, 12), wingMat);
          f.scale.set(1, 1, 0.35);
          f.position.set(side * x, y, -0.05);
          f.rotation.z = side * (Math.PI / 2 - rot);
          pivot.add(f);
        }
      } else if (state.backAccessory === 'fairyWings') {
        const topWing = this.makePart(new THREE.CircleGeometry(0.34, 20), wingMat, 0);
        topWing.scale.set(1.25, 0.85, 1);
        topWing.position.set(side * 0.36, 0.18, -0.04);
        topWing.rotation.y = -side * 0.35;
        pivot.add(topWing);

        const botWing = this.makePart(new THREE.CircleGeometry(0.22, 18), wingMat, 0);
        botWing.scale.set(1.1, 0.9, 1);
        botWing.position.set(side * 0.26, -0.16, -0.04);
        botWing.rotation.y = -side * 0.35;
        pivot.add(botWing);
      } else if (state.backAccessory === 'batWings') {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.lineTo(side * 0.55, 0.32);
        shape.lineTo(side * 0.45, -0.18);
        shape.lineTo(side * 0.28, -0.06);
        shape.lineTo(side * 0.14, -0.22);
        shape.closePath();
        const wingGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: false });
        const wing = this.makePart(wingGeo, wingMat);
        wing.rotation.y = -side * 0.3;
        pivot.add(wing);
      }

      bodyGroup.add(pivot);
      return pivot;
    };

    this.pivots.wingLeft = buildWing(-1);
    this.pivots.wingRight = buildWing(1);
  }

  buildCatTail(bodyGroup, hairMat) {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.78, -0.22);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.05, -0.25),
      new THREE.Vector3(0.12, 0.12, -0.44),
      new THREE.Vector3(0.06, 0.34, -0.50),
    ]);
    const tailGeo = new THREE.TubeGeometry(curve, 18, 0.045, 10, false);
    const tail = this.makePart(tailGeo, hairMat);
    tailPivot.add(tail);
    bodyGroup.add(tailPivot);
    this.pivots.tail = tailPivot;
  }

  buildHandProp(armPivot, propType, accentMat) {
    const g = new THREE.Group();
    g.position.set(0.02, -0.52, 0.08);

    if (propType === 'captureSphere') {
      // Two-tone spherical gadget: colored top, white bottom, dark band + glowing center button
      const topHalf = this.makePart(new THREE.SphereGeometry(0.10, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), this.toonMat('#ff4d5a'), 1.04);
      const botHalf = this.makePart(new THREE.SphereGeometry(0.10, 18, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), this.toonMat('#ffffff'), 1.04);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.101, 0.012, 8, 24), new THREE.MeshBasicMaterial({ color: 0x221b30 }));
      band.rotation.x = Math.PI / 2;
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), new THREE.MeshBasicMaterial({ color: 0x80f5ff }));
      btn.position.set(0, 0, 0.095);
      g.add(topHalf, botHalf, band, btn);
    } else if (propType === 'fieldDex') {
      const body = this.makePart(new THREE.BoxGeometry(0.14, 0.19, 0.035), this.toonMat('#ff4d5a'));
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0x7df9ff }));
      screen.position.y = 0.02;
      const ant = this.makePart(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), this.toonMat('#241c33'), 0);
      ant.position.set(0.05, 0.12, 0);
      g.add(body, screen, ant);
    } else if (propType === 'badgeCase') {
      const caseBox = this.makePart(new THREE.BoxGeometry(0.18, 0.14, 0.035), this.toonMat('#2b2540'));
      const pinColors = [0xff5252, 0x4dc3ff, 0x52e0a8, 0xffd166];
      pinColors.forEach((col, i) => {
        const pin = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), new THREE.MeshBasicMaterial({ color: col }));
        pin.position.set(-0.045 + (i % 2) * 0.09, i < 2 ? 0.03 : -0.03, 0.022);
        caseBox.add(pin);
      });
      g.add(caseBox);
    } else if (propType === 'boba') {
      // Cute Boba Milk Tea Cup with straw & tapioca pearls!
      const cup = this.makePart(new THREE.CylinderGeometry(0.068, 0.052, 0.16, 16), this.toonMat('#f6d7b0'));
      const lid = this.makePart(new THREE.SphereGeometry(0.068, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.toonMat('#ffffff'), 0);
      lid.position.y = 0.08;
      const straw = this.makePart(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 8), this.toonMat('#ff6eb4'), 0);
      straw.position.set(0.015, 0.13, 0);
      straw.rotation.z = -0.18;
      const pearls = this.makePart(new THREE.CylinderGeometry(0.055, 0.052, 0.04, 14), this.toonMat('#2b1e2e'), 0);
      pearls.position.y = -0.06;
      g.add(cup, lid, straw, pearls);
    } else if (propType === 'plushie') {
      // Adorable mini teddy/bunny plushie
      const pMat = this.toonMat('#ffb3d9');
      const head = this.makePart(new THREE.SphereGeometry(0.085, 14, 12), pMat);
      head.position.y = 0.05;
      const pBody = this.makePart(new THREE.SphereGeometry(0.075, 14, 12), pMat);
      pBody.position.y = -0.06;
      for (const s of [-1, 1]) {
        const ear = this.makePart(new THREE.SphereGeometry(0.035, 10, 10), pMat);
        ear.position.set(s * 0.065, 0.12, 0);
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: 0x241733 }));
        eye.position.set(s * 0.028, 0.06, 0.078);
        g.add(ear, eye);
      }
      g.add(head, pBody);
    }

    armPivot.add(g);
  }

  triggerPetFlip() {
    this.petFlipTimer = 0.85;
  }

  buildBackpack(bodyGroup, state, withPins) {
    const packGroup = new THREE.Group();
    packGroup.position.set(0, 1.05, -0.28);
    const bagMat = this.toonMat(state.wingColor || state.outfitPrimary);
    const trimMat = this.toonMat(state.outfitAccent || '#ffd166');

    const mainBag = this.makePart(new THREE.BoxGeometry(0.36, 0.42, 0.18), bagMat);
    packGroup.add(mainBag);

    const pocket = this.makePart(new THREE.BoxGeometry(0.28, 0.18, 0.08), trimMat);
    pocket.position.set(0, -0.08, -0.10);
    packGroup.add(pocket);

    if (withPins) {
      // Row of colorful metallic geometric badge pins!
      const pinColors = [0xff5252, 0x4dc3ff, 0x52e0a8, 0xffd166, 0xc77dff];
      pinColors.forEach((col, i) => {
        const pin = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.026, 0),
          new THREE.MeshBasicMaterial({ color: col })
        );
        pin.position.set(-0.10 + i * 0.05, 0.11, -0.105);
        packGroup.add(pin);
      });
    }

    bodyGroup.add(packGroup);
  }

  buildSatchel(bodyGroup, state) {
    const satchel = new THREE.Group();
    const bagMat = this.toonMat(state.wingColor || '#8c6bff');
    const strap = this.makePart(new THREE.TorusGeometry(0.29, 0.022, 8, 24), this.toonMat('#2b2540'), 0);
    strap.position.set(0, 1.02, 0);
    strap.rotation.z = 0.72;
    strap.rotation.y = 0.25;
    satchel.add(strap);

    const pouch = this.makePart(new THREE.BoxGeometry(0.18, 0.20, 0.10), bagMat);
    pouch.position.set(-0.24, 0.78, 0.08);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
    clasp.position.set(0, 0.01, 0.055);
    pouch.add(clasp);
    satchel.add(pouch);

    bodyGroup.add(satchel);
  }

  buildCompanionPet(state, petType = 'starMochi') {
    const petGroup = new THREE.Group();
    const petMat = this.toonMat(state.petColor || '#ffe066');
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x221533 });
    const whiteMat = this.toonMat('#ffffff');

    const body = this.makePart(new THREE.SphereGeometry(0.16, 18, 16), petMat);
    body.scale.set(1.08, 0.92, 0.95);
    petGroup.add(body);

    // Eyes
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeMat);
      eye.position.set(side * 0.055, 0.02, 0.145);
      petGroup.add(eye);
    }

    if (petType === 'sparkMouse') {
      // Long lop ears + red cheek dots + zigzag tail
      for (const side of [-1, 1]) {
        const ear = this.makePart(new THREE.CapsuleGeometry(0.038, 0.15, 6, 10), petMat);
        ear.position.set(side * 0.11, 0.18, 0);
        ear.rotation.z = -side * 0.35;
        petGroup.add(ear);

        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff5252 }));
        cheek.position.set(side * 0.11, -0.02, 0.12);
        petGroup.add(cheek);
      }
      const tail = this.makePart(new THREE.BoxGeometry(0.03, 0.16, 0.04), this.toonMat('#ffb830'), 0);
      tail.position.set(0, 0.04, -0.18);
      tail.rotation.x = -0.5;
      petGroup.add(tail);
    } else if (petType === 'emberFox') {
      // Pointy fox ears + cream neck ruff + flame tail tuft
      for (const side of [-1, 1]) {
        const ear = this.makePart(new THREE.ConeGeometry(0.055, 0.14, 6), petMat);
        ear.position.set(side * 0.10, 0.16, 0);
        ear.rotation.z = -side * 0.25;
        petGroup.add(ear);
      }
      const ruff = this.makePart(new THREE.TorusGeometry(0.13, 0.04, 8, 16), this.toonMat('#fff4d6'), 0);
      ruff.rotation.x = Math.PI / 2;
      ruff.position.y = -0.06;
      petGroup.add(ruff);

      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), new THREE.MeshBasicMaterial({ color: 0xff6b35 }));
      flame.position.set(0, 0.06, -0.20);
      petGroup.add(flame);
    } else if (petType === 'dewAxolotl') {
      // Glossy water axolotl with frilly pink ear gills
      const gillMat = this.toonMat('#ff85b3');
      for (const side of [-1, 1]) {
        for (let g = -1; g <= 1; g++) {
          const gill = this.makePart(new THREE.CapsuleGeometry(0.018, 0.07, 6, 8), gillMat, 0);
          gill.position.set(side * 0.18, g * 0.04, 0.02);
          gill.rotation.z = side * (Math.PI / 2 + g * 0.35);
          petGroup.add(gill);
        }
      }
    } else if (petType === 'sproutSeed') {
      // Two cheerful green leaves sprouting from the top
      const leafMat = this.toonMat('#52e0a8');
      for (const side of [-1, 1]) {
        const leaf = this.makePart(new THREE.SphereGeometry(0.065, 10, 10), leafMat);
        leaf.scale.set(1.4, 0.45, 0.8);
        leaf.position.set(side * 0.07, 0.18, 0);
        leaf.rotation.z = side * 0.45;
        petGroup.add(leaf);
      }
    } else if (petType === 'goat') {
      // Cute Goat: curved horns, floppy ears, tiny beard
      const hornMat = this.toonMat('#d6c3a5');
      for (const side of [-1, 1]) {
        const horn = this.makePart(new THREE.ConeGeometry(0.028, 0.13, 8), hornMat);
        horn.position.set(side * 0.07, 0.19, -0.02);
        horn.rotation.z = -side * 0.35;
        horn.rotation.x = -0.35;
        petGroup.add(horn);

        const ear = this.makePart(new THREE.CapsuleGeometry(0.025, 0.08, 6, 8), petMat);
        ear.position.set(side * 0.16, 0.06, 0);
        ear.rotation.z = side * 1.1;
        petGroup.add(ear);
      }
      const snout = this.makePart(new THREE.SphereGeometry(0.065, 12, 10), whiteMat);
      snout.position.set(0, -0.03, 0.13);
      petGroup.add(snout);
      const beard = this.makePart(new THREE.ConeGeometry(0.03, 0.08, 6), whiteMat, 0);
      beard.rotation.x = Math.PI;
      beard.position.set(0, -0.10, 0.13);
      petGroup.add(beard);
    } else if (petType === 'duck') {
      // Chubby Duck: flat orange bill + tiny wings + top tuft
      const billMat = this.toonMat('#ff9f1c');
      const bill = this.makePart(new THREE.SphereGeometry(0.065, 12, 10), billMat);
      bill.scale.set(1.2, 0.45, 1.1);
      bill.position.set(0, -0.02, 0.16);
      petGroup.add(bill);
      for (const side of [-1, 1]) {
        const wing = this.makePart(new THREE.SphereGeometry(0.07, 10, 10), petMat);
        wing.scale.set(0.45, 0.85, 1.1);
        wing.position.set(side * 0.16, -0.02, 0);
        petGroup.add(wing);
      }
      const tuft = this.makePart(new THREE.ConeGeometry(0.025, 0.07, 6), petMat, 0);
      tuft.position.set(0, 0.18, 0.02);
      petGroup.add(tuft);
    } else if (petType === 'sloth') {
      // Sleepy Sloth: cream face mask, dark eye patches, cute claws
      const mask = this.makePart(new THREE.SphereGeometry(0.125, 14, 12), this.toonMat('#f5e6d3'), 0);
      mask.scale.set(1.05, 0.85, 0.45);
      mask.position.set(0, 0.01, 0.11);
      petGroup.add(mask);
      const patchMat = this.toonMat('#5a3a29');
      for (const side of [-1, 1]) {
        const patch = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), patchMat);
        patch.scale.set(1.2, 0.8, 0.3);
        patch.position.set(side * 0.055, 0.02, 0.145);
        petGroup.add(patch);
        const paw = this.makePart(new THREE.CapsuleGeometry(0.032, 0.08, 6, 8), patchMat);
        paw.position.set(side * 0.14, -0.06, 0.06);
        paw.rotation.z = side * 0.4;
        petGroup.add(paw);
      }
    } else if (petType === 'trex') {
      // Tiny T-Rex: chunky snout, tiny front arms, dino tail & back spikes
      const snout = this.makePart(new THREE.BoxGeometry(0.15, 0.11, 0.14), petMat);
      snout.position.set(0, 0.02, 0.14);
      petGroup.add(snout);
      const tail = this.makePart(new THREE.ConeGeometry(0.08, 0.24, 10), petMat);
      tail.rotation.x = -Math.PI / 2.2;
      tail.position.set(0, -0.04, -0.22);
      petGroup.add(tail);
      for (const side of [-1, 1]) {
        const tinyArm = this.makePart(new THREE.CapsuleGeometry(0.02, 0.05, 6, 8), petMat);
        tinyArm.position.set(side * 0.12, -0.05, 0.10);
        tinyArm.rotation.x = 0.8;
        petGroup.add(tinyArm);
      }
      const spikeMat = this.toonMat('#ffd166');
      for (let i = 0; i < 3; i++) {
        const sp = this.makePart(new THREE.ConeGeometry(0.026, 0.06, 6), spikeMat, 0);
        sp.position.set(0, 0.16 - i * 0.06, -0.04 - i * 0.08);
        petGroup.add(sp);
      }
    } else if (petType === 'giraffe') {
      // Tiny Giraffe: tall neck, little ossicone horns, brown spots
      const neck = this.makePart(new THREE.CylinderGeometry(0.055, 0.075, 0.24, 12), petMat);
      neck.position.set(0, 0.14, 0.04);
      petGroup.add(neck);
      const head = this.makePart(new THREE.SphereGeometry(0.095, 14, 12), petMat);
      head.position.set(0, 0.28, 0.07);
      petGroup.add(head);
      const spotMat = this.toonMat('#8d5524');
      for (const side of [-1, 1]) {
        const horn = this.makePart(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 8), spotMat, 0);
        horn.position.set(side * 0.04, 0.37, 0.06);
        petGroup.add(horn);
        const gEye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), eyeMat);
        gEye.position.set(side * 0.04, 0.29, 0.155);
        petGroup.add(gEye);
        const spot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), spotMat);
        spot.position.set(side * 0.12, 0.0, 0.06);
        petGroup.add(spot);
      }
    } else if (petType === 'hippo') {
      // Little Hippo: big round snout, tiny ears, two cute tusks
      const snout = this.makePart(new THREE.SphereGeometry(0.11, 14, 12), petMat);
      snout.scale.set(1.2, 0.8, 0.9);
      snout.position.set(0, -0.02, 0.14);
      petGroup.add(snout);
      for (const side of [-1, 1]) {
        const ear = this.makePart(new THREE.SphereGeometry(0.038, 10, 10), petMat);
        ear.position.set(side * 0.10, 0.14, 0.0);
        petGroup.add(ear);
        const tusk = this.makePart(new THREE.ConeGeometry(0.018, 0.045, 6), whiteMat, 0);
        tusk.position.set(side * 0.06, -0.07, 0.21);
        petGroup.add(tusk);
      }
    } else if (petType === 'crab') {
      // Happy Crab: wide shell, raised pincer claws, eye stalks
      body.scale.set(1.35, 0.72, 1.0);
      for (const side of [-1, 1]) {
        const stalk = this.makePart(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), petMat, 0);
        stalk.position.set(side * 0.06, 0.14, 0.08);
        petGroup.add(stalk);
        const cEye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), eyeMat);
        cEye.position.set(side * 0.06, 0.19, 0.09);
        petGroup.add(cEye);
        const claw = this.makePart(new THREE.SphereGeometry(0.065, 10, 10), petMat);
        claw.scale.set(1.2, 0.85, 0.8);
        claw.position.set(side * 0.24, 0.08, 0.08);
        petGroup.add(claw);
      }
    } else if (petType === 'spanielCorgi') {
      // Small black with white spots Cocker Spaniel Corgi mix!
      const blackMat = this.toonMat('#1f1f28');
      body.material = blackMat;
      body.scale.set(1.0, 0.82, 1.45); // Long low corgi body!

      // White chest blaze + white spots + white paws
      const chest = this.makePart(new THREE.SphereGeometry(0.10, 12, 10), whiteMat, 0);
      chest.position.set(0, -0.02, 0.17);
      petGroup.add(chest);

      const spot1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), whiteMat);
      spot1.position.set(0.11, 0.04, -0.04);
      const spot2 = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), whiteMat);
      spot2.position.set(-0.10, 0.06, 0.05);
      petGroup.add(spot1, spot2);

      // Head
      const head = this.makePart(new THREE.SphereGeometry(0.13, 16, 14), blackMat);
      head.position.set(0, 0.12, 0.14);
      petGroup.add(head);

      // White muzzle + nose
      const muzzle = this.makePart(new THREE.SphereGeometry(0.055, 10, 10), whiteMat, 0);
      muzzle.position.set(0, 0.09, 0.25);
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
      nose.position.set(0, 0.11, 0.295);
      petGroup.add(muzzle, nose);

      // Floppy Cocker Spaniel ears + eyes
      for (const side of [-1, 1]) {
        const ear = this.makePart(new THREE.CapsuleGeometry(0.042, 0.12, 8, 10), blackMat);
        ear.position.set(side * 0.13, 0.08, 0.12);
        ear.rotation.z = side * 0.22;
        petGroup.add(ear);

        const dEye = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), whiteMat);
        dEye.position.set(side * 0.048, 0.14, 0.25);
        petGroup.add(dEye);
      }

      // Stubby wagging corgi tail
      const tail = this.makePart(new THREE.SphereGeometry(0.045, 8, 8), whiteMat);
      tail.position.set(0, 0.05, -0.23);
      petGroup.add(tail);
    } else {
      // Classic Star Mochi
      for (const side of [-1, 1]) {
        const ear = this.makePart(new THREE.ConeGeometry(0.055, 0.12, 8), petMat);
        ear.position.set(side * 0.10, 0.14, 0);
        ear.rotation.z = -side * 0.3;
        petGroup.add(ear);
      }
      const star = this.makePart(new THREE.OctahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xfff3a1 }), 0);
      star.position.set(0, 0.24, 0);
      petGroup.add(star);
    }

    petGroup.position.set(0.75, 1.55, 0.25);
    this.root.add(petGroup);
    this.pivots.pet = petGroup;
  }

  createBow(mat, scale = 1) {
    const g = new THREE.Group();
    const left = this.makePart(new THREE.ConeGeometry(0.075, 0.14, 10), mat);
    left.rotation.z = -Math.PI / 2;
    left.position.x = -0.075;
    g.add(left);

    const right = this.makePart(new THREE.ConeGeometry(0.075, 0.14, 10), mat);
    right.rotation.z = Math.PI / 2;
    right.position.x = 0.075;
    g.add(right);

    const knot = this.makePart(new THREE.SphereGeometry(0.042, 10, 10), mat, 0);
    g.add(knot);
    g.scale.setScalar(scale);
    return g;
  }

  update(time, dt) {
    if (!this.state || !this.pivots.body) return;

    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0) {
      if (!this.isBlinking) {
        this.isBlinking = true;
        if (this.faceMat) {
          this.faceMat.map = this.blinkTexture;
          this.faceMat.needsUpdate = true;
        }
        this.blinkTimer = 0.13;
      } else {
        this.isBlinking = false;
        if (this.faceMat) {
          this.faceMat.map = this.faceTexture;
          this.faceMat.needsUpdate = true;
        }
        const rates = { genki: 2.0, chill: 4.2, shy: 2.8, tsundere: 2.5, mysterious: 4.8, mischievous: 1.9 };
        const baseRate = rates[this.state.personality] || 2.5;
        this.blinkTimer = baseRate + Math.random() * 1.8;
      }
    }

    const p = this.pivots;
    const pose = this.state.pose;
    const pers = this.state.personality || 'genki';

    p.body.position.set(0, 0, 0);
    p.body.rotation.set(0, 0, 0);
    p.head.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(0, 0, -0.22);
    p.rightArm.rotation.set(0, 0, 0.22);
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);

    if (pose === 'idle') {
      if (pers === 'genki') {
        p.body.position.y = Math.abs(Math.sin(time * 3.4)) * 0.035;
        p.head.rotation.z = Math.sin(time * 2.0) * 0.05;
        p.leftArm.rotation.z = -0.55;
        p.rightArm.rotation.z = 1.65 + Math.sin(time * 3.4) * 0.12;
      } else if (pers === 'chill') {
        p.body.position.y = Math.sin(time * 1.6) * 0.015;
        p.head.rotation.z = -0.06;
        p.head.rotation.x = 0.04;
        p.leftArm.rotation.z = -0.14;
        p.rightArm.rotation.z = 0.14;
      } else if (pers === 'shy') {
        p.body.position.y = Math.sin(time * 2.0) * 0.015;
        p.head.rotation.z = 0.09;
        p.leftArm.rotation.z = 0.18;
        p.rightArm.rotation.z = -0.18;
        p.leftLeg.rotation.y = -0.2;
        p.rightLeg.rotation.y = 0.2;
      } else if (pers === 'tsundere') {
        p.body.position.y = Math.sin(time * 2.2) * 0.02;
        p.body.rotation.y = 0.22;
        p.head.rotation.y = -0.22;
        p.head.rotation.x = -0.08;
        p.leftArm.rotation.z = 0.45;
        p.rightArm.rotation.z = -0.45;
      } else if (pers === 'mysterious') {
        p.body.position.y = Math.sin(time * 1.4) * 0.015;
        p.rightArm.rotation.z = 1.15;
        p.rightArm.rotation.x = -0.6;
        p.leftArm.rotation.z = -0.15;
      } else if (pers === 'mischievous') {
        p.body.position.y = Math.sin(time * 3.2) * 0.03;
        p.body.rotation.x = 0.08;
        p.head.rotation.z = -0.12;
        p.rightArm.rotation.z = 1.95;
        p.leftArm.rotation.z = -0.45;
        p.rightLeg.rotation.x = -0.25;
      }
    } else if (pose === 'wave') {
      p.body.position.y = Math.sin(time * 3.0) * 0.025;
      p.head.rotation.z = 0.08;
      p.rightArm.rotation.z = 2.45 + Math.sin(time * 9.0) * 0.28;
      p.leftArm.rotation.z = -0.35;
    } else if (pose === 'idol') {
      p.body.position.y = Math.abs(Math.sin(time * 4.2)) * 0.06;
      p.body.rotation.y = Math.sin(time * 2.1) * 0.18;
      p.head.rotation.z = -0.10;
      p.leftArm.rotation.z = -2.35;
      p.rightArm.rotation.z = 0.95;
      p.rightLeg.rotation.x = -0.28;
    } else if (pose === 'cheer') {
      p.body.position.y = Math.abs(Math.sin(time * 5.2)) * 0.16;
      p.leftArm.rotation.z = -2.55 + Math.sin(time * 5.2) * 0.15;
      p.rightArm.rotation.z = 2.55 - Math.sin(time * 5.2) * 0.15;
      p.leftLeg.rotation.z = -0.12;
      p.rightLeg.rotation.z = 0.12;
    } else if (pose === 'float') {
      p.body.position.y = 0.22 + Math.sin(time * 2.6) * 0.09;
      p.head.rotation.x = -0.06;
      p.leftArm.rotation.z = -0.75 + Math.sin(time * 2.6) * 0.1;
      p.rightArm.rotation.z = 0.75 - Math.sin(time * 2.6) * 0.1;
      p.leftLeg.rotation.x = 0.25;
      p.rightLeg.rotation.x = -0.18;
    } else if (pose === 'spin') {
      p.body.rotation.y = time * 2.6;
      p.body.position.y = Math.sin(time * 5.2) * 0.04;
      p.leftArm.rotation.z = -1.25;
      p.rightArm.rotation.z = 1.25;
    }

    for (const h of p.hairSway) {
      h.pivot.rotation.z = h.baseZ + Math.sin(time * 2.6 + h.side) * 0.06;
    }
    if (p.wingLeft && p.wingRight) {
      const flap = Math.sin(time * 5.5) * 0.22;
      p.wingLeft.rotation.y = flap;
      p.wingRight.rotation.y = -flap;
    }
    if (p.tail) {
      p.tail.rotation.y = Math.sin(time * 3.8) * 0.35;
    }
    if (p.pet) {
      p.pet.rotation.x = 0;
      if (pers === 'genki') {
        p.pet.position.set(0.68, 0.22 + Math.abs(Math.sin(time * 5.2)) * 0.24, 0.22);
        p.pet.rotation.y = Math.sin(time * 3.0) * 0.35;
      } else if (pers === 'chill') {
        p.pet.position.set(0.66, 0.16 + Math.sin(time * 1.4) * 0.015, 0.18);
        p.pet.rotation.z = Math.sin(time * 1.4) * 0.08;
      } else if (pers === 'shy') {
        p.pet.position.set(-0.46 + Math.sin(time * 1.5) * 0.06, 0.20, -0.18);
        p.pet.rotation.y = 0.35;
      } else if (pers === 'mischievous') {
        p.pet.position.set(Math.cos(time * 2.4) * 0.72, 0.32 + Math.abs(Math.sin(time * 6.0)) * 0.22, Math.sin(time * 2.4) * 0.55);
        p.pet.rotation.y = -time * 2.4;
      } else {
        p.pet.position.x = Math.cos(time * 1.1) * 0.78;
        p.pet.position.z = Math.sin(time * 1.1) * 0.45 + 0.15;
        p.pet.position.y = 1.55 + Math.sin(time * 3.2) * 0.10;
        p.pet.rotation.y = Math.sin(time * 1.5) * 0.35;
      }

      // Happy flip when petted!
      if (this.petFlipTimer > 0) {
        this.petFlipTimer = Math.max(0, this.petFlipTimer - dt);
        const prog = 1 - this.petFlipTimer / 0.85;
        p.pet.position.y += Math.sin(prog * Math.PI) * 0.55;
        p.pet.rotation.x = prog * Math.PI * 2;
      }
    }
  }
}
