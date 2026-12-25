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
};

export class StudioScene {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();

    const w = container.clientWidth || 800;
    const h = container.clientHeight || 600;

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    this.camera.position.set(0, 1.55, 4.15);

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
    this.camera.position.set(0, 1.55, 4.15);
    this.controls.target.set(0, 1.15, 0);
    this.controls.update();
  }

  capturePhoto(filename = 'kawaiistar-character.png') {
    this.renderer.render(this.scene, this.camera);
    const dataUrl = this.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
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
