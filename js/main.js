import * as THREE from 'three';
import {
  DEFAULT_STATE,
  PRESETS,
  SKIN_PALETTE,
  HAIR_PALETTE,
  EYE_PALETTE,
  OUTFIT_PALETTE,
  randomizeState,
  loadSavedCharacters,
  saveCharacterSlot,
  deleteCharacterSlot,
} from './state.js';
import { AnimeCharacter } from './character.js';
import { StudioScene } from './scene.js';

let state = { ...DEFAULT_STATE };
let activeTab = 'presets';

const container = document.getElementById('canvas-container');
const panelBody = document.getElementById('panel-body');
const charNameInput = document.getElementById('char-name');
const posePills = document.getElementById('pose-pills');
const expressionPills = document.getElementById('expression-pills');
const toastEl = document.getElementById('toast');
const flashEl = document.getElementById('photo-flash');
const saveModal = document.getElementById('save-modal');
const savedListEl = document.getElementById('saved-list');

const studio = new StudioScene(container);
const character = new AnimeCharacter();
studio.scene.add(character.root);

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

function updateCharacter(rebuildWorld = false) {
  character.rebuild(state);
  if (rebuildWorld) studio.setWorld(state.world);
  charNameInput.value = state.name;
  renderFloatingDock();
}

function setField(key, value, rebuildWorld = false) {
  state[key] = value;
  updateCharacter(rebuildWorld);
  renderPanel();
}

// --- Floating Dock (Poses & Expressions) ---
const POSES = [
  { id: 'idle', label: '✨ Idle' },
  { id: 'wave', label: '👋 Wave' },
  { id: 'idol', label: '🎤 Idol' },
  { id: 'cheer', label: '🎉 Jump' },
  { id: 'float', label: '🪄 Float' },
  { id: 'spin', label: '💫 Spin' },
];

const EXPRESSIONS = [
  { id: 'happy', label: '😊 Happy' },
  { id: 'wink', label: '😉 Wink' },
  { id: 'cat', label: '😺 :3' },
  { id: 'surprised', label: '😮 Whoa' },
  { id: 'shy', label: '😳 Shy' },
];

function renderFloatingDock() {
  posePills.innerHTML = '';
  for (const p of POSES) {
    const btn = document.createElement('button');
    btn.className = `pill-btn ${state.pose === p.id ? 'active' : ''}`;
    btn.textContent = p.label;
    btn.onclick = () => {
      state.pose = p.id;
      character.state.pose = p.id;
      renderFloatingDock();
    };
    posePills.appendChild(btn);
  }

  expressionPills.innerHTML = '';
  for (const e of EXPRESSIONS) {
    const btn = document.createElement('button');
    btn.className = `pill-btn ${state.expression === e.id ? 'active' : ''}`;
    btn.textContent = e.label;
    btn.onclick = () => setField('expression', e.id);
    expressionPills.appendChild(btn);
  }
}

// --- UI Helper Builders ---
function createSection(title) {
  const sec = document.createElement('div');
  sec.className = 'section-block';
  const h = document.createElement('div');
  h.className = 'section-title';
  h.textContent = title;
  sec.appendChild(h);
  return sec;
}

function createOptionGrid(options, currentVal, onSelect, cols = 2) {
  const grid = document.createElement('div');
  grid.className = `card-grid ${cols === 3 ? 'cols-3' : ''}`;
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.className = `option-card ${currentVal === opt.id ? 'active' : ''}`;
    btn.innerHTML = `<span class="opt-emoji">${opt.emoji}</span><span>${opt.label}</span>`;
    btn.onclick = () => onSelect(opt.id);
    grid.appendChild(btn);
  }
  return grid;
}

function createSwatches(palette, currentColor, onSelect) {
  const row = document.createElement('div');
  row.className = 'swatch-row';
  for (const hex of palette) {
    const sw = document.createElement('button');
    sw.className = `swatch ${currentColor.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`;
    sw.style.backgroundColor = hex;
    sw.title = hex;
    sw.onclick = () => onSelect(hex);
    row.appendChild(sw);
  }
  const customWrap = document.createElement('label');
  customWrap.className = 'color-input-wrap';
  customWrap.title = 'Pick custom color';
  const input = document.createElement('input');
  input.type = 'color';
  input.value = currentColor;
  input.oninput = (e) => onSelect(e.target.value);
  customWrap.appendChild(input);
  row.appendChild(customWrap);
  return row;
}

function createToggle(label, checked, onChange) {
  const row = document.createElement('div');
  row.className = 'toggle-row';
  const span = document.createElement('span');
  span.textContent = label;
  const btn = document.createElement('button');
  btn.className = `toggle-switch ${checked ? 'on' : ''}`;
  btn.onclick = () => onChange(!checked);
  row.append(span, btn);
  return row;
}

// --- Render Active Tab ---
function renderPanel() {
  panelBody.innerHTML = '';

  if (activeTab === 'presets') {
    const sec = createSection('🌟 Starter Characters');
    for (const p of PRESETS) {
      const card = document.createElement('button');
      card.className = 'preset-card';
      card.innerHTML = `
        <div class="preset-avatar" style="background:${p.bg}">${p.emoji}</div>
        <div class="preset-info">
          <h4>${p.label}</h4>
          <p>${p.desc}</p>
        </div>
      `;
      card.onclick = () => {
        state = { ...p.state };
        updateCharacter(true);
        renderPanel();
        showToast(`Loaded ${p.label}! ✨`);
      };
      sec.appendChild(card);
    }
    panelBody.appendChild(sec);
  } else if (activeTab === 'hair') {
    const s1 = createSection('💇‍♀️ Hairstyle');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'twintails', label: 'Twin Tails', emoji: '🎀' },
          { id: 'long', label: 'Long Silky', emoji: '✨' },
          { id: 'bob', label: 'Cute Bob', emoji: '🌸' },
          { id: 'buns', label: 'Space Buns', emoji: '🍡' },
          { id: 'ponytail', label: 'Ponytail', emoji: '⚡' },
          { id: 'spiky', label: 'Spiky Short', emoji: '🌟' },
        ],
        state.hairStyle,
        (v) => setField('hairStyle', v),
        2
      )
    );

    const s2 = createSection('✂️ Bangs Style');
    s2.appendChild(
      createOptionGrid(
        [
          { id: 'swept', label: 'Swept', emoji: '🌊' },
          { id: 'blunt', label: 'Blunt', emoji: '📏' },
          { id: 'hime', label: 'Hime Cut', emoji: '👑' },
        ],
        state.bangsStyle,
        (v) => setField('bangsStyle', v),
        3
      )
    );

    const s3 = createSection('🎨 Hair Color');
    s3.appendChild(createSwatches(HAIR_PALETTE, state.hairColor, (c) => setField('hairColor', c)));

    const s4 = createSection('🌈 Highlight & Ribbon Color');
    s4.appendChild(createSwatches(HAIR_PALETTE, state.hairAccent, (c) => setField('hairAccent', c)));

    panelBody.append(s1, s2, s3, s4);
  } else if (activeTab === 'face') {
    const s1 = createSection('👁️ Eye Style');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'sparkle', label: 'Sparkle Idol', emoji: '✨' },
          { id: 'cat', label: 'Cat Eyes', emoji: '🐱' },
          { id: 'star', label: 'Star Pupil', emoji: '⭐' },
          { id: 'heart', label: 'Heart Pupil', emoji: '💖' },
        ],
        state.eyeStyle,
        (v) => setField('eyeStyle', v),
        2
      )
    );

    const s2 = createSection('💎 Eye Color');
    s2.appendChild(createSwatches(EYE_PALETTE, state.eyeColor, (c) => setField('eyeColor', c)));

    const s3 = createSection('🩷 Skin Tone');
    s3.appendChild(createSwatches(SKIN_PALETTE, state.skinColor, (c) => setField('skinColor', c)));

    const s4 = createSection('🌸 Blush & Cheek Stickers');
    s4.appendChild(
      createOptionGrid(
        [
          { id: 'soft', label: 'Pink Blush', emoji: '🌷' },
          { id: 'freckles', label: 'Freckles', emoji: '☀️' },
          { id: 'none', label: 'None', emoji: '✨' },
        ],
        state.blushStyle,
        (v) => setField('blushStyle', v),
        3
      )
    );
    s4.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'No Sticker', emoji: '➖' },
          { id: 'star', label: 'Gold Star', emoji: '⭐' },
          { id: 'heart', label: 'Pink Heart', emoji: '💗' },
          { id: 'bandaid', label: 'Cute Bandage', emoji: '🩹' },
        ],
        state.faceSticker,
        (v) => setField('faceSticker', v),
        2
      )
    );

    // Chibi Head Size Slider
    const s5 = createSection('📏 Chibi Head Size');
    const sliderRow = document.createElement('div');
    sliderRow.className = 'slider-row';
    sliderRow.innerHTML = `<div class="slider-header"><span>Anime</span><span>${Math.round(state.headScale * 100)}%</span><span>Super Chibi</span></div>`;
    const range = document.createElement('input');
    range.type = 'range';
    range.min = '0.85';
    range.max = '1.22';
    range.step = '0.02';
    range.value = state.headScale;
    range.oninput = (e) => {
      state.headScale = parseFloat(e.target.value);
      updateCharacter();
    };
    sliderRow.appendChild(range);
    s5.appendChild(sliderRow);

    panelBody.append(s1, s2, s3, s4, s5);
  } else if (activeTab === 'outfit') {
    const s1 = createSection('👗 Outfit Style');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'magical', label: 'Magical Girl', emoji: '🪄' },
          { id: 'sailor', label: 'Sailor Uniform', emoji: '⚓' },
          { id: 'hoodie', label: 'Cozy Hoodie', emoji: '🧸' },
          { id: 'cyber', label: 'Cyber Idol', emoji: '🎧' },
          { id: 'witch', label: 'Star Witch', emoji: '🔮' },
        ],
        state.outfitStyle,
        (v) => setField('outfitStyle', v),
        2
      )
    );

    const s2 = createSection('🎨 Main Outfit Color');
    s2.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitPrimary, (c) => setField('outfitPrimary', c)));

    const s3 = createSection('🤍 Trim & Socks Color');
    s3.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitSecondary, (c) => setField('outfitSecondary', c)));

    const s4 = createSection('⭐ Ribbon & Accent Color');
    s4.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitAccent, (c) => setField('outfitAccent', c)));

    const s5 = createSection('👟 Shoe Color');
    s5.appendChild(createSwatches(OUTFIT_PALETTE, state.shoeColor, (c) => setField('shoeColor', c)));

    panelBody.append(s1, s2, s3, s4, s5);
  } else if (activeTab === 'accessories') {
    const s1 = createSection('👑 Headwear');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'bow', label: 'Big Bow', emoji: '🎀' },
          { id: 'catEars', label: 'Cat Ears', emoji: '🐱' },
          { id: 'bunnyEars', label: 'Bunny Ears', emoji: '🐰' },
          { id: 'witchHat', label: 'Witch Hat', emoji: '🧙‍♀️' },
          { id: 'tiara', label: 'Tiara', emoji: '👑' },
          { id: 'halo', label: 'Angel Halo', emoji: '😇' },
        ],
        state.headwear,
        (v) => setField('headwear', v),
        2
      )
    );
    s1.appendChild(createSwatches(OUTFIT_PALETTE, state.headwearColor, (c) => setField('headwearColor', c)));

    const s2 = createSection('🪽 Wings');
    s2.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'No Wings', emoji: '➖' },
          { id: 'angelWings', label: 'Angel Wings', emoji: '🕊️' },
          { id: 'fairyWings', label: 'Fairy Wings', emoji: '🦋' },
          { id: 'batWings', label: 'Bat Wings', emoji: '🦇' },
        ],
        state.backAccessory,
        (v) => setField('backAccessory', v),
        2
      )
    );
    s2.appendChild(createSwatches(OUTFIT_PALETTE, state.wingColor, (c) => setField('wingColor', c)));

    const s3 = createSection('✨ Fun Extras');
    s3.appendChild(createToggle('👓 Round Glasses', state.glasses, (v) => setField('glasses', v)));
    s3.appendChild(createToggle('🐈 Cat Tail', state.catTail, (v) => setField('catTail', v)));
    s3.appendChild(createToggle('🌟 Floating Star Pet', state.companionPet, (v) => setField('companionPet', v)));
    if (state.companionPet) {
      s3.appendChild(createSwatches(OUTFIT_PALETTE, state.petColor, (c) => setField('petColor', c)));
    }

    panelBody.append(s1, s2, s3);
  } else if (activeTab === 'world') {
    const s1 = createSection('🌍 Background World');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'sakura', label: 'Sakura Park', emoji: '🌸' },
          { id: 'starry', label: 'Starry Night', emoji: '🌌' },
          { id: 'clouds', label: 'Dream Clouds', emoji: '☁️' },
          { id: 'cyber', label: 'Cyber Stage', emoji: '⚡' },
          { id: 'studio', label: 'Lavender Studio', emoji: '💜' },
        ],
        state.world,
        (v) => setField('world', v, true),
        2
      )
    );

    const s2 = createSection('🎨 Anime Rendering');
    s2.appendChild(
      createToggle('✏️ Anime Ink Outlines', state.outlineEnabled, (v) => setField('outlineEnabled', v))
    );

    panelBody.append(s1, s2);
  }
}

// --- Category Tab Switching ---
document.querySelectorAll('.cat-tab').forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeTab = tab.dataset.tab;
    renderPanel();
  };
});

// --- Top Bar Buttons ---
charNameInput.addEventListener('input', (e) => {
  state.name = e.target.value;
});

document.getElementById('btn-randomize').onclick = () => {
  state = randomizeState();
  updateCharacter(true);
  renderPanel();
  showToast(`Meet ${state.name}! 🎲✨`);
};

document.getElementById('btn-photo').onclick = () => {
  flashEl.classList.add('flash');
  setTimeout(() => flashEl.classList.remove('flash'), 60);
  const safeName = (state.name || 'anime-character').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  studio.capturePhoto(`${safeName}-kawaiistar3d.png`);
  showToast('📸 Photo saved!');
};

document.getElementById('btn-reset-cam').onclick = () => {
  studio.resetCamera();
  showToast('🎯 Camera reset');
};

// --- Save / Load Modal ---
function renderSavedList() {
  const list = loadSavedCharacters();
  savedListEl.innerHTML = '';
  if (list.length === 0) {
    savedListEl.innerHTML = '<p style="color:var(--text-muted);font-size:13px;text-align:center;">No saved characters yet! Click above to save one.</p>';
    return;
  }
  for (const item of list) {
    const row = document.createElement('div');
    row.className = 'saved-item';
    row.innerHTML = `
      <div>
        <div class="saved-item-name">✨ ${item.state.name || 'Unnamed'}</div>
        <small style="color:var(--text-muted)">Saved at ${item.savedAt}</small>
      </div>
      <div class="saved-item-actions">
        <button class="mini-btn load">Load</button>
        <button class="mini-btn del">✕</button>
      </div>
    `;
    row.querySelector('.load').onclick = () => {
      state = { ...DEFAULT_STATE, ...item.state };
      updateCharacter(true);
      renderPanel();
      saveModal.classList.add('hidden');
      showToast(`Loaded ${state.name}! ✨`);
    };
    row.querySelector('.del').onclick = () => {
      deleteCharacterSlot(item.id);
      renderSavedList();
    };
    savedListEl.appendChild(row);
  }
}

document.getElementById('btn-save').onclick = () => {
  renderSavedList();
  saveModal.classList.remove('hidden');
};

document.getElementById('btn-close-modal').onclick = () => {
  saveModal.classList.add('hidden');
};

document.getElementById('btn-save-slot').onclick = () => {
  saveCharacterSlot(state);
  renderSavedList();
  showToast(`Saved ${state.name || 'Character'}! 💾`);
};

// --- Init & Animation Loop ---
updateCharacter(true);
renderPanel();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();
  character.update(elapsed, dt);
  studio.update(elapsed, dt);
}
animate();
