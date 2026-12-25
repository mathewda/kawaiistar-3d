import * as THREE from 'three';
import { createToonGradientMap, createAnimeFaceTexture } from './textures.js';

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

    // Rigged pivots for animation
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

    // Dispose previous children
    while (this.root.children.length > 0) {
      const child = this.root.children[0];
      this.root.remove(child);
    }
    if (this.faceTexture) this.faceTexture.dispose();
    if (this.blinkTexture) this.blinkTexture.dispose();

    this.pivots.hairSway = [];
    this.pivots.wingLeft = null;
    this.pivots.wingRight = null;
    this.pivots.tail = null;
    this.pivots.pet = null;

    const skinMat = this.toonMat(state.skinColor);
    const hairMat = this.toonMat(state.hairColor);
    const hairAccentMat = this.toonMat(state.hairAccent);
    const primaryMat = this.toonMat(state.outfitPrimary);
    const secondaryMat = this.toonMat(state.outfitSecondary);
    const accentMat = this.toonMat(state.outfitAccent);
    const shoeMat = this.toonMat(state.shoeColor);

    // Body root (for breathing / jumping / floating)
    const bodyGroup = new THREE.Group();
    this.root.add(bodyGroup);
    this.pivots.body = bodyGroup;

    // --- LEGS & SHOES ---
    const buildLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.145, 0.72, 0);

      // Thigh & calf
      const legMesh = this.makePart(new THREE.CapsuleGeometry(0.082, 0.42, 8, 16), skinMat);
      legMesh.position.y = -0.26;
      pivot.add(legMesh);

      // Cute knee-high socks
      const sockMesh = this.makePart(new THREE.CylinderGeometry(0.088, 0.078, 0.30, 16), secondaryMat);
      sockMesh.position.y = -0.38;
      pivot.add(sockMesh);

      // Sock stripe
      const sockTrim = this.makePart(new THREE.TorusGeometry(0.087, 0.012, 8, 20), accentMat, 0);
      sockTrim.rotation.x = Math.PI / 2;
      sockTrim.position.y = -0.24;
      pivot.add(sockTrim);

      // Cute Mary-Jane / anime shoe
      const shoeBase = this.makePart(new THREE.CapsuleGeometry(0.088, 0.10, 8, 14), shoeMat);
      shoeBase.rotation.x = Math.PI / 2;
      shoeBase.position.set(0, -0.60, 0.045);
      pivot.add(shoeBase);

      const shoeBow = this.makePart(new THREE.SphereGeometry(0.032, 10, 10), accentMat, 0);
      shoeBow.position.set(0, -0.55, 0.11);
      pivot.add(shoeBow);

      bodyGroup.add(pivot);
      return pivot;
    };

    this.pivots.leftLeg = buildLeg(-1);
    this.pivots.rightLeg = buildLeg(1);

    // --- TORSO & OUTFIT ---
    const torsoGroup = new THREE.Group();
    torsoGroup.position.y = 1.02;
    bodyGroup.add(torsoGroup);

    // Base torso
    const torsoMesh = this.makePart(new THREE.CylinderGeometry(0.19, 0.23, 0.56, 20), primaryMat);
    torsoGroup.add(torsoMesh);

    // Neck
    const neckMesh = this.makePart(new THREE.CylinderGeometry(0.08, 0.095, 0.16, 14), skinMat);
    neckMesh.position.y = 0.34;
    torsoGroup.add(neckMesh);

    // Outfit-specific details
    this.buildOutfit(torsoGroup, state, primaryMat, secondaryMat, accentMat);

    // --- ARMS ---
    const buildArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.25, 1.24, 0);

      // Puff or sleeve
      const sleeveRadius = state.outfitStyle === 'hoodie' ? 0.105 : 0.095;
      const sleeve = this.makePart(
        new THREE.SphereGeometry(sleeveRadius, 14, 14),
        state.outfitStyle === 'sailor' ? secondaryMat : primaryMat
      );
      sleeve.scale.set(1, 1.2, 1);
      sleeve.position.y = -0.04;
      pivot.add(sleeve);

      // Arm
      const armMat = state.outfitStyle === 'hoodie' ? primaryMat : skinMat;
      const armMesh = this.makePart(new THREE.CapsuleGeometry(0.062, 0.34, 8, 14), armMat);
      armMesh.position.y = -0.25;
      pivot.add(armMesh);

      // Cute cuff
      const cuff = this.makePart(new THREE.TorusGeometry(0.066, 0.014, 8, 16), secondaryMat, 0);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.39;
      pivot.add(cuff);

      // Hand
      const hand = this.makePart(new THREE.SphereGeometry(0.068, 12, 12), skinMat);
      hand.position.y = -0.46;
      pivot.add(hand);

      pivot.rotation.z = side * 0.18;
      bodyGroup.add(pivot);
      return pivot;
    };

    this.pivots.leftArm = buildArm(-1);
    this.pivots.rightArm = buildArm(1);

    // --- HEAD & ANIME FACE ---
    const headPivot = new THREE.Group();
    headPivot.position.y = 1.44;
    headPivot.scale.setScalar(state.headScale || 1.0);
    bodyGroup.add(headPivot);
    this.pivots.head = headPivot;

    this.faceTexture = createAnimeFaceTexture(state, false);
    this.blinkTexture = createAnimeFaceTexture(state, true);
    this.faceMat = new THREE.MeshToonMaterial({
      map: this.faceTexture,
      gradientMap: this.gradientMap,
    });

    const headGeo = new THREE.SphereGeometry(0.42, 36, 32);
    const headMesh = this.makePart(headGeo, this.faceMat, 1.032);
    headMesh.position.y = 0.28;
    // Align UV u=0.5 to +Z (front)
    headMesh.rotation.y = -Math.PI / 2;
    headMesh.scale.set(1.0, 0.96, 0.94);
    headPivot.add(headMesh);

    // Cute ears
    for (const side of [-1, 1]) {
      const ear = this.makePart(new THREE.SphereGeometry(0.07, 12, 12), skinMat);
      ear.scale.set(0.55, 1.0, 0.7);
      ear.position.set(side * 0.40, 0.24, -0.02);
      headPivot.add(ear);
    }

    // --- HAIR ---
    this.buildHair(headPivot, state, hairMat, hairAccentMat);

    // --- HEADWEAR & GLASSES ---
    this.buildHeadwear(headPivot, state);
    if (state.glasses) this.buildGlasses(headPivot);

    // --- BACK ACCESSORIES (WINGS & CAT TAIL) ---
    if (state.backAccessory && state.backAccessory !== 'none') {
      this.buildWings(bodyGroup, state);
    }
    if (state.catTail) {
      this.buildCatTail(bodyGroup, hairMat);
    }

    // --- FLOATING COMPANION PET ---
    if (state.companionPet) {
      this.buildCompanionPet(state);
    }
  }

  buildOutfit(torsoGroup, state, primaryMat, secondaryMat, accentMat) {
    // Skirt base (pleated / flared)
    const skirtRadius = state.outfitStyle === 'magical' || state.outfitStyle === 'witch' ? 0.44 : 0.36;
    const skirtGeo = new THREE.ConeGeometry(skirtRadius, 0.42, 24, 1, false);
    const skirt = this.makePart(skirtGeo, state.outfitStyle === 'sailor' ? primaryMat : primaryMat);
    skirt.position.y = -0.26;
    torsoGroup.add(skirt);

    // White lace/frill hem under skirt
    const frill = this.makePart(
      new THREE.TorusGeometry(skirtRadius * 0.94, 0.035, 10, 28),
      secondaryMat,
      1.03
    );
    frill.rotation.x = Math.PI / 2;
    frill.position.y = -0.45;
    torsoGroup.add(frill);

    // Waist ribbon / belt
    const belt = this.makePart(new THREE.TorusGeometry(0.225, 0.032, 10, 24), accentMat, 0);
    belt.rotation.x = Math.PI / 2;
    belt.position.y = -0.10;
    torsoGroup.add(belt);

    // Outfit-specific top details
    if (state.outfitStyle === 'sailor') {
      // Sailor collar
      const collar = this.makePart(new THREE.CylinderGeometry(0.23, 0.25, 0.14, 18), secondaryMat);
      collar.position.y = 0.22;
      torsoGroup.add(collar);

      // Front sailor bow
      const bow = this.createBow(accentMat, 0.9);
      bow.position.set(0, 0.16, 0.22);
      torsoGroup.add(bow);
    } else if (state.outfitStyle === 'magical') {
      // Star brooch on chest
      const brooch = this.makePart(new THREE.OctahedronGeometry(0.075, 0), accentMat, 0);
      brooch.position.set(0, 0.14, 0.22);
      brooch.scale.set(1, 1, 0.5);
      torsoGroup.add(brooch);

      // Second layered skirt ruffle
      const ruffle = this.makePart(new THREE.ConeGeometry(0.35, 0.24, 20), secondaryMat);
      ruffle.position.y = -0.18;
      torsoGroup.add(ruffle);
    } else if (state.outfitStyle === 'hoodie') {
      // Cozy hood behind neck
      const hood = this.makePart(new THREE.SphereGeometry(0.20, 14, 14), primaryMat);
      hood.scale.set(1.1, 0.8, 0.9);
      hood.position.set(0, 0.22, -0.18);
      torsoGroup.add(hood);

      // Drawstrings
      for (const side of [-1, 1]) {
        const str = this.makePart(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), secondaryMat, 0);
        str.position.set(side * 0.06, 0.12, 0.21);
        torsoGroup.add(str);
      }
    } else if (state.outfitStyle === 'cyber') {
      // Glowing neon chest stripe & collar
      const neonMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(state.outfitSecondary) });
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.05), neonMat);
      stripe.position.set(0, 0.12, 0.20);
      torsoGroup.add(stripe);

      const choker = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.016, 8, 20), neonMat);
      choker.rotation.x = Math.PI / 2;
      choker.position.y = 0.32;
      torsoGroup.add(choker);
    } else if (state.outfitStyle === 'witch') {
      // Capelet around shoulders
      const cape = this.makePart(new THREE.ConeGeometry(0.34, 0.28, 20), secondaryMat);
      cape.position.y = 0.18;
      torsoGroup.add(cape);

      const gem = this.makePart(new THREE.OctahedronGeometry(0.065, 0), accentMat, 0);
      gem.position.set(0, 0.16, 0.24);
      torsoGroup.add(gem);
    }
  }

  buildHair(headPivot, state, hairMat, accentMat) {
    const hairGroup = new THREE.Group();
    hairGroup.position.y = 0.28;
    headPivot.add(hairGroup);

    // Base hair cap covering top of head (tilted slightly back with -X rotation so forehead & eyes are fully visible)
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

    // --- BANGS (sleek tapered strands tucked into the hairline above the eyes) ---
    const bangsGroup = new THREE.Group();
    hairGroup.add(bangsGroup);

    if (state.bangsStyle === 'blunt') {
      for (let i = -3; i <= 3; i++) {
        const strand = this.makePart(new THREE.ConeGeometry(0.068, 0.20, 10), hairMat, 1.025);
        strand.scale.set(1, 1, 0.45);
        strand.rotation.x = Math.PI * 0.88;
        strand.position.set(i * 0.08, 0.23 - Math.abs(i) * 0.012, 0.38 - Math.abs(i) * 0.025);
        bangsGroup.add(strand);
      }
    } else if (state.bangsStyle === 'hime') {
      // Straight forehead fringe + long cheek locks framing the face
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
      // Swept anime bangs (soft tapered strands framing forehead above eyes)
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

    // Cute ahoge (top anime hair sprout)
    const ahoge = this.makePart(new THREE.ConeGeometry(0.04, 0.20, 10), accentMat, 0);
    ahoge.position.set(0.04, 0.50, 0.05);
    ahoge.rotation.z = -0.35;
    hairGroup.add(ahoge);

    // --- HAIRSTYLES ---
    if (state.hairStyle === 'twintails') {
      for (const side of [-1, 1]) {
        const tailPivot = new THREE.Group();
        tailPivot.position.set(side * 0.42, 0.16, -0.10);

        // Ribbon tie
        const tie = this.makePart(new THREE.TorusGeometry(0.07, 0.025, 8, 16), accentMat, 0);
        tailPivot.add(tie);

        // Long bouncy tail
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
    } else if (state.hairStyle === 'long') {
      const backPivot = new THREE.Group();
      backPivot.position.set(0, 0.05, -0.22);
      for (let i = -2; i <= 2; i++) {
        const lock = this.makePart(new THREE.CapsuleGeometry(0.13, 0.65, 10, 14), i === 0 ? hairMat : hairMat);
        lock.position.set(i * 0.14, -0.38, -0.12 + Math.abs(i) * 0.04);
        backPivot.add(lock);
      }
      const highlight = this.makePart(new THREE.CapsuleGeometry(0.10, 0.50, 8, 12), accentMat, 0);
      highlight.position.set(0, -0.46, -0.18);
      backPivot.add(highlight);
      hairGroup.add(backPivot);
      this.pivots.hairSway.push({ pivot: backPivot, side: 1, baseZ: 0 });
    } else if (state.hairStyle === 'bob') {
      for (const side of [-1, 1]) {
        const sideBob = this.makePart(new THREE.CapsuleGeometry(0.13, 0.26, 10, 14), hairMat);
        sideBob.position.set(side * 0.36, -0.12, -0.04);
        sideBob.rotation.z = -side * 0.12;
        hairGroup.add(sideBob);

        // Cute hairclip
        const clip = this.makePart(new THREE.BoxGeometry(0.10, 0.035, 0.03), accentMat, 0);
        clip.position.set(side * 0.28, 0.16, 0.34);
        clip.rotation.z = side * 0.2;
        hairGroup.add(clip);
      }
      const backBob = this.makePart(new THREE.CylinderGeometry(0.42, 0.44, 0.32, 20, 1, false, Math.PI * 0.6, Math.PI * 1.8), hairMat);
      backBob.position.set(0, -0.14, -0.04);
      hairGroup.add(backBob);
    } else if (state.hairStyle === 'buns') {
      for (const side of [-1, 1]) {
        const bun = this.makePart(new THREE.SphereGeometry(0.18, 18, 16), hairMat);
        bun.position.set(side * 0.36, 0.38, -0.06);
        hairGroup.add(bun);

        const ring = this.makePart(new THREE.TorusGeometry(0.13, 0.025, 8, 18), accentMat, 0);
        ring.position.set(side * 0.34, 0.33, -0.04);
        ring.rotation.x = Math.PI / 2;
        ring.rotation.y = side * 0.4;
        hairGroup.add(ring);

        const strandPivot = new THREE.Group();
        strandPivot.position.set(side * 0.38, 0.24, -0.06);
        const strand = this.makePart(new THREE.ConeGeometry(0.06, 0.36, 10), accentMat);
        strand.rotation.x = Math.PI;
        strand.position.y = -0.18;
        strandPivot.add(strand);
        hairGroup.add(strandPivot);
        this.pivots.hairSway.push({ pivot: strandPivot, side, baseZ: 0 });
      }
    } else if (state.hairStyle === 'ponytail') {
      const ponyPivot = new THREE.Group();
      ponyPivot.position.set(0, 0.28, -0.40);
      const tie = this.makePart(new THREE.TorusGeometry(0.08, 0.03, 8, 16), accentMat, 0);
      ponyPivot.add(tie);

      const pony = this.makePart(new THREE.CapsuleGeometry(0.13, 0.56, 10, 16), hairMat);
      pony.position.set(0, -0.28, -0.14);
      pony.rotation.x = 0.28;
      ponyPivot.add(pony);

      hairGroup.add(ponyPivot);
      this.pivots.hairSway.push({ pivot: ponyPivot, side: 1, baseZ: 0 });
    } else if (state.hairStyle === 'spiky') {
      const spikePositions = [
        [-0.36, 0.22, -0.05, 0.7],
        [0.36, 0.22, -0.05, -0.7],
        [-0.26, 0.40, -0.18, 0.4],
        [0.26, 0.40, -0.18, -0.4],
        [0, 0.46, -0.22, 0],
        [-0.32, 0.0, -0.22, 1.1],
        [0.32, 0.0, -0.22, -1.1],
      ];
      for (const [x, y, z, rz] of spikePositions) {
        const spike = this.makePart(new THREE.ConeGeometry(0.11, 0.32, 10), hairMat);
        spike.position.set(x, y, z);
        spike.rotation.z = rz;
        hairGroup.add(spike);
      }
    }
  }

  buildHeadwear(headPivot, state) {
    const hwMat = this.toonMat(state.headwearColor);
    const innerPink = this.toonMat('#ffb3d9');
    const goldMat = this.toonMat('#ffd966');

    if (state.headwear === 'catEars') {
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

  buildGlasses(headPivot) {
    const frameMat = new THREE.MeshBasicMaterial({ color: 0x2d1e40 });
    const glasses = new THREE.Group();
    glasses.position.set(0, 0.26, 0.41);
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.014, 10, 24), frameMat);
      rim.position.x = side * 0.145;
      glasses.add(rim);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.016), frameMat);
    glasses.add(bridge);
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

  buildCompanionPet(state) {
    const petGroup = new THREE.Group();
    const petMat = this.toonMat(state.petColor);
    const body = this.makePart(new THREE.SphereGeometry(0.16, 18, 16), petMat);
    body.scale.set(1.08, 0.92, 0.95);
    petGroup.add(body);

    // Cute pet ears
    for (const side of [-1, 1]) {
      const ear = this.makePart(new THREE.ConeGeometry(0.055, 0.12, 8), petMat);
      ear.position.set(side * 0.10, 0.14, 0);
      ear.rotation.z = -side * 0.3;
      petGroup.add(ear);
    }

    // Pet eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x221533 });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), eyeMat);
      eye.position.set(side * 0.055, 0.02, 0.145);
      petGroup.add(eye);
    }

    // Little halo / star on pet
    const star = this.makePart(new THREE.OctahedronGeometry(0.045, 0), new THREE.MeshBasicMaterial({ color: 0xfff3a1 }), 0);
    star.position.set(0, 0.24, 0);
    petGroup.add(star);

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

    // 1. Automatic cute blinking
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
        this.blinkTimer = 2.4 + Math.random() * 2.8;
      }
    }

    const p = this.pivots;
    const pose = this.state.pose;

    // Reset base transforms
    p.body.position.set(0, 0, 0);
    p.body.rotation.set(0, 0, 0);
    p.head.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(0, 0, -0.22);
    p.rightArm.rotation.set(0, 0, 0.22);
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);

    // 2. Pose animations
    if (pose === 'idle') {
      p.body.position.y = Math.sin(time * 2.4) * 0.025;
      p.head.rotation.z = Math.sin(time * 1.4) * 0.04;
      p.leftArm.rotation.z = -0.22 - Math.sin(time * 2.4) * 0.04;
      p.rightArm.rotation.z = 0.22 + Math.sin(time * 2.4) * 0.04;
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

    // 3. Secondary motion (hair, wings, tail, companion pet)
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
      p.pet.position.x = Math.cos(time * 1.1) * 0.78;
      p.pet.position.z = Math.sin(time * 1.1) * 0.45 + 0.15;
      p.pet.position.y = 1.55 + Math.sin(time * 3.2) * 0.10;
      p.pet.rotation.y = Math.sin(time * 1.5) * 0.35;
    }
  }
}
