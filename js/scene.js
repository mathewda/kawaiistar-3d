import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const WORLD_THEMES = {
  sakura: {
    bgTop: '#ffb7d5',
    bgBottom: '#6a4c93',
    fog: '#c98bb9',
    pedestal: '#ffe6f2',
    ring: '#ff7eb6',
    particleColor: 0xffb3d9,
    lightColor: 0xfff4f8,
  },
  starry: {
    bgTop: '#161136',
    bgBottom: '#3c2570',
    fog: '#23194f',
    pedestal: '#2d2159',
    ring: '#ffd966',
    particleColor: 0xffe680,
    lightColor: 0xd9d4ff,
  },
  clouds: {
    bgTop: '#89d8ff',
    bgBottom: '#ffe0f0',
    fog: '#c2e4ff',
    pedestal: '#ffffff',
    ring: '#80f5df',
    particleColor: 0xffffff,
    lightColor: 0xffffff,
  },
  cyber: {
    bgTop: '#0d0c24',
    bgBottom: '#2d124d',
    fog: '#190e38',
    pedestal: '#1c1838',
    ring: '#56e39f',
    particleColor: 0x56e39f,
    lightColor: 0xd0fff4,
  },
  studio: {
    bgTop: '#3c2b66',
    bgBottom: '#1d1533',
    fog: '#291d47',
    pedestal: '#f5edff',
    ring: '#b78bfa',
    particleColor: 0xd8b4fe,
    lightColor: 0xffffff,
  },
  beach: {
    bgTop: '#38bdf8',
    bgBottom: '#fde68a',
    fog: '#bae6fd',
    pedestal: '#fef3c7',
    ring: '#2dd4bf',
    particleColor: 0xffffff,
    lightColor: 0xfffbeb,
  },
  forest: {
    bgTop: '#14532d',
    bgBottom: '#4ade80',
    fog: '#166534',
    pedestal: '#dcfce7',
    ring: '#a3e635',
    particleColor: 0xfef08a,
    lightColor: 0xf0fdf4,
  },
  sunset: {
    bgTop: '#4c1d95',
    bgBottom: '#fb7185',
    fog: '#9d174d',
    pedestal: '#ffe4e6',
    ring: '#fbbf24',
    particleColor: 0xfde047,
    lightColor: 0xffedd5,
  },
  winter: {
    bgTop: '#93c5fd',
    bgBottom: '#eff6ff',
    fog: '#dbeafe',
    pedestal: '#ffffff',
    ring: '#60a5fa',
    particleColor: 0xffffff,
    lightColor: 0xf0f9ff,
  },
  candy: {
    bgTop: '#f9a8d4',
    bgBottom: '#a7f3d0',
    fog: '#fbcfe8',
    pedestal: '#fff1f2',
    ring: '#f472b6',
    particleColor: 0xffffff,
    lightColor: 0xfff5f9,
  },
  volcano: {
    bgTop: '#1c1917',
    bgBottom: '#b91c1c',
    fog: '#450a0a',
    pedestal: '#292524',
    ring: '#f97316',
    particleColor: 0xfb923c,
    lightColor: 0xffedd5,
  },
  cafe: {
    bgTop: '#78350f',
    bgBottom: '#fde68a',
    fog: '#92400e',
    pedestal: '#fef3c7',
    ring: '#d97706',
    particleColor: 0xfef9c3,
    lightColor: 0xfffbeb,
  },
};

export class StudioScene {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    this.camera.position.set(0, 1.55, 4.65);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true, // Needed for PNG photo snapshot!
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0, 1.15, 0);
    this.controls.minDistance = 1.9;
    this.controls.maxDistance = 6.8;
    this.controls.maxPolarAngle = Math.PI * 0.56;

    // Lights
    this.hemiLight = new THREE.HemisphereLight(0xffffff, 0xb892ff, 1.05);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xffffff, 1.35);
    this.dirLight.position.set(2.5, 4.8, 3.6);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0xff9ed2, 0.7);
    this.rimLight.position.set(-3, 2.5, -3);
    this.scene.add(this.rimLight);

    // Stage pedestal
    this.buildStage();

    // Floating ambient sparkles/petals
    this.particles = null;
    this.particleSpeeds = [];
    this.buildParticles(0xffb3d9);

    this.setWorld('sakura');

    window.addEventListener('resize', () => this.onResize());
  }

  buildStage() {
    this.stageGroup = new THREE.Group();

    const baseGeo = new THREE.CylinderGeometry(1.15, 1.28, 0.14, 48);
    this.pedestalMat = new THREE.MeshStandardMaterial({
      color: 0xffe6f2,
      roughness: 0.45,
      metalness: 0.05,
    });
    const base = new THREE.Mesh(baseGeo, this.pedestalMat);
    base.position.y = -0.07;
    base.receiveShadow = true;
    this.stageGroup.add(base);

    const ringGeo = new THREE.TorusGeometry(1.18, 0.03, 12, 48);
    this.ringMat = new THREE.MeshBasicMaterial({ color: 0xff7eb6 });
    const ring = new THREE.Mesh(ringGeo, this.ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.0;
    this.stageGroup.add(ring);

    this.scene.add(this.stageGroup);
  }

  buildParticles(colorHex) {
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      this.particles.material.dispose();
    }

    const count = 90;
    const positions = new Float32Array(count * 3);
    this.particleSpeeds = [];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 7.5;
      positions[i * 3 + 1] = Math.random() * 4.5 + 0.1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
      this.particleSpeeds.push({
        vy: 0.18 + Math.random() * 0.25,
        vx: (Math.random() - 0.5) * 0.15,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      size: 0.09,
      transparent: true,
      opacity: 0.85,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  setWorld(worldId) {
    const theme = WORLD_THEMES[worldId] || WORLD_THEMES.sakura;

    // Gradient sky texture
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2, 256);

    const bgTex = new THREE.CanvasTexture(canvas);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    this.scene.background = bgTex;
    this.scene.fog = new THREE.FogExp2(theme.fog, 0.06);

    this.pedestalMat.color.set(theme.pedestal);
    this.ringMat.color.set(theme.ring);
    this.dirLight.color.set(theme.lightColor);
    this.buildParticles(theme.particleColor);
  }

  resetCamera() {
    this.camera.position.set(0, 1.55, 4.65);
    this.controls.target.set(0, 1.18, 0);
    this.controls.update();
  }

  capturePhoto(filename = 'kawaiistar-character.png', cardInfo = null) {
    this.renderer.render(this.scene, this.camera);
    const srcCanvas = this.renderer.domElement;

    if (!cardInfo) {
      const link = document.createElement('a');
      link.download = filename;
      link.href = srcCanvas.toDataURL('image/png');
      link.click();
      return;
    }

    // Composite collectible Trainer Card PNG
    const out = document.createElement('canvas');
    const w = 900;
    const h = 1160;
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');

    // Outer card gradient background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#2a1b4e');
    bg.addColorStop(1, '#140e29');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Gold/pink inner border
    ctx.strokeStyle = '#ff8ec7';
    ctx.lineWidth = 14;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Header bar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px Fredoka, sans-serif';
    ctx.fillText(`✨ ${cardInfo.name || 'Trainer'}`, 52, 92);

    ctx.fillStyle = '#ffd966';
    ctx.font = 'bold 28px Nunito, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${cardInfo.personalityEmoji} ${cardInfo.personalityLabel}`, w - 52, 88);
    ctx.textAlign = 'left';

    // Draw 3D viewport snapshot cropped nicely in center
    const imgX = 48;
    const imgY = 124;
    const imgW = w - 96;
    const imgH = 770;
    const srcAspect = srcCanvas.width / srcCanvas.height;
    const dstAspect = imgW / imgH;
    let sx = 0, sy = 0, sw = srcCanvas.width, sh = srcCanvas.height;
    if (srcAspect > dstAspect) {
      sw = srcCanvas.height * dstAspect;
      sx = (srcCanvas.width - sw) / 2;
    } else {
      sh = srcCanvas.width / dstAspect;
      sy = (srcCanvas.height - sh) / 2;
    }
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 24);
    ctx.clip();
    ctx.drawImage(srcCanvas, sx, sy, sw, sh, imgX, imgY, imgW, imgH);
    ctx.restore();

    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgW, imgH, 24);
    ctx.stroke();

    // Footer bio tags panel
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(48, 922, w - 96, 186, 20);
    ctx.fill();

    ctx.fillStyle = '#ff9ed2';
    ctx.font = 'bold 26px Fredoka, sans-serif';
    ctx.fillText('🪪 TRAINER CARD', 76, 968);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 25px Nunito, sans-serif';
    ctx.fillText(`✨ Element: ${cardInfo.elementTag}`, 76, 1018);
    ctx.fillText(`🎯 Hobby: ${cardInfo.hobbyTag}`, 440, 1018);
    ctx.fillText(`💫 Quirk: ${cardInfo.quirkTag}`, 76, 1068);
    ctx.fillText(`🐾 Partner: ${cardInfo.petLabel}`, 440, 1068);

    const link = document.createElement('a');
    link.download = filename;
    link.href = out.toDataURL('image/png');
    link.click();
  }

  hitTestObject(clientX, clientY, targetObj) {
    if (!targetObj) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    return raycaster.intersectObject(targetObj, true).length > 0;
  }

  update(time, dt) {
    this.controls.update();

    if (this.particles) {
      const pos = this.particles.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const sp = this.particleSpeeds[i];
        let y = pos.getY(i) - sp.vy * dt;
        let x = pos.getX(i) + Math.sin(time + sp.phase) * 0.12 * dt;
        if (y < 0.05) {
          y = 4.5;
          x = (Math.random() - 0.5) * 7.5;
        }
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  onResize() {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }
}
