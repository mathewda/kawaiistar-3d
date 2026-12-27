import * as THREE from 'three';
import {
  DEFAULT_STATE,
  PRESETS,
  PERSONALITIES,
  ELEMENT_TAGS,
  HOBBY_TAGS,
  QUIRK_TAGS,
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
  const safeColor = currentColor || '#ffffff';
  for (const hex of palette) {
    const sw = document.createElement('button');
    sw.className = `swatch ${safeColor.toLowerCase() === hex.toLowerCase() ? 'active' : ''}`;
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
  input.value = safeColor;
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
        state = { ...DEFAULT_STATE, ...p.state };
        updateCharacter(true);
        renderPanel();
        showToast(`Loaded ${p.label}! ✨`);
      };
      sec.appendChild(card);
    }
    panelBody.appendChild(sec);
  } else if (activeTab === 'hair') {
    const s1 = createSection('💇 Base / Back Hair');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'shortCrop', label: 'Short Crop', emoji: '✂️' },
          { id: 'messySpikes', label: 'Messy Spikes', emoji: '⚡' },
          { id: 'undercut', label: 'Undercut', emoji: '😎' },
          { id: 'wolfCut', label: 'Wolf Cut', emoji: '🐺' },
          { id: 'halfUp', label: 'Half-Up Bun', emoji: '🍡' },
          { id: 'twintails', label: 'Twin Tails', emoji: '🎀' },
          { id: 'long', label: 'Long Silky', emoji: '✨' },
          { id: 'bob', label: 'Cute Bob', emoji: '🌸' },
          { id: 'buns', label: 'Space Buns', emoji: '🪐' },
          { id: 'ponytail', label: 'Ponytail', emoji: '💫' },
        ],
        state.hairStyle,
        (v) => setField('hairStyle', v),
        2
      )
    );

    const s2 = createSection('✂️ Front Bangs');
    s2.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '⬆️' },
          { id: 'shortChoppy', label: 'Short Choppy', emoji: '⚡' },
          { id: 'longSkim', label: 'Long Skim', emoji: '🌊' },
          { id: 'curtains', label: 'Curtains', emoji: '🪟' },
          { id: 'swept', label: 'Swept', emoji: '💨' },
          { id: 'blunt', label: 'Blunt', emoji: '📏' },
          { id: 'hime', label: 'Hime Cut', emoji: '👑' },
        ],
        state.bangsStyle,
        (v) => setField('bangsStyle', v),
        2
      )
    );

    const s3 = createSection('🎨 Hair Color');
    s3.appendChild(createSwatches(HAIR_PALETTE, state.hairColor, (c) => setField('hairColor', c)));

    const s4 = createSection('🌈 Highlight & Ribbon Color');
    s4.appendChild(createSwatches(HAIR_PALETTE, state.hairAccent, (c) => setField('hairAccent', c)));

    panelBody.append(s1, s2, s3, s4);
  } else if (activeTab === 'face') {
    const sShape = createSection('👁️ 1. Eye Shape');
    sShape.appendChild(
      createOptionGrid(
        [
          { id: 'round', label: 'Big & Round', emoji: '🌟' },
          { id: 'tareme', label: 'Tareme (Gentle)', emoji: '🥺' },
          { id: 'tsurime', label: 'Tsurime (Sharp)', emoji: '😎' },
          { id: 'jitome', label: 'Jitome (Sleepy)', emoji: '😒' },
          { id: 'sanpaku', label: 'Sanpaku (Small)', emoji: '👁️' },
          { id: 'sad', label: 'Sad / Teary', emoji: '😢' },
          { id: 'angry', label: 'Fierce / Angry', emoji: '😠' },
        ],
        state.eyeShape,
        (v) => setField('eyeShape', v),
        2
      )
    );

    const sIris = createSection('💎 2. Iris Style & Colors');
    sIris.appendChild(
      createOptionGrid(
        [
          { id: 'gradient', label: 'Classic Gradient', emoji: '🌈' },
          { id: 'jewel', label: 'Jewel Faceted', emoji: '💎' },
          { id: 'watercolor', label: 'Soft Pastel', emoji: '🎨' },
          { id: 'concentric', label: 'Hypnotic Rings', emoji: '🌀' },
          { id: 'ombre', label: 'Dual-Tone Ombré', emoji: '🌅' },
        ],
        state.irisStyle,
        (v) => setField('irisStyle', v),
        2
      )
    );
    sIris.appendChild(createSwatches(EYE_PALETTE, state.eyeColor, (c) => setField('eyeColor', c)));

    if (state.irisStyle === 'ombre') {
      const sub = document.createElement('small');
      sub.style.color = 'var(--text-muted)';
      sub.textContent = 'Ombré Bottom Color:';
      sIris.appendChild(sub);
      sIris.appendChild(createSwatches(EYE_PALETTE, state.eyeColorSecondary, (c) => setField('eyeColorSecondary', c)));
    }

    sIris.appendChild(createToggle('🌈 Heterochromia (Two Eye Colors)', state.heterochromia, (v) => setField('heterochromia', v)));
    if (state.heterochromia) {
      const subR = document.createElement('small');
      subR.style.color = 'var(--text-muted)';
      subR.textContent = 'Right Eye Color:';
      sIris.appendChild(subR);
      sIris.appendChild(createSwatches(EYE_PALETTE, state.eyeColorRight, (c) => setField('eyeColorRight', c)));
    }

    const sPupil = createSection('✨ 3. Pupil & Eye Shine');
    sPupil.appendChild(
      createOptionGrid(
        [
          { id: 'oval', label: 'Standard', emoji: '⚫' },
          { id: 'cat', label: 'Cat Slit', emoji: '🐱' },
          { id: 'star', label: 'Star', emoji: '⭐' },
          { id: 'heart', label: 'Heart', emoji: '💖' },
          { id: 'diamond', label: 'Diamond', emoji: '🔷' },
          { id: 'ring', label: 'Hollow Ring', emoji: '⭕' },
          { id: 'none', label: 'Blank', emoji: '⚪' },
        ],
        state.pupilStyle,
        (v) => setField('pupilStyle', v),
        3
      )
    );
    sPupil.appendChild(
      createOptionGrid(
        [
          { id: 'doubleDot', label: 'Double Dot', emoji: '✨' },
          { id: 'sparkle', label: '4-Pt Star', emoji: '✴️' },
          { id: 'crescent', label: 'Crescent', emoji: '🌙' },
          { id: 'off', label: 'Off (Dull)', emoji: '😶' },
        ],
        state.catchlightStyle,
        (v) => setField('catchlightStyle', v),
        2
      )
    );

    const sBrows = createSection('🤨 Eyebrows & Skin');
    sBrows.appendChild(
      createOptionGrid(
        [
          { id: 'soft', label: 'Soft', emoji: '😊' },
          { id: 'thick', label: 'Thick', emoji: '➖' },
          { id: 'sharp', label: 'Sharp', emoji: '😠' },
          { id: 'notched', label: 'Notched', emoji: '⚡' },
        ],
        state.eyebrowStyle,
        (v) => setField('eyebrowStyle', v),
        2
      )
    );
    sBrows.appendChild(createSwatches(SKIN_PALETTE, state.skinColor, (c) => setField('skinColor', c)));

    const sExtras = createSection('🌸 Blush, Stickers & Size');
    sExtras.appendChild(
      createOptionGrid(
        [
          { id: 'soft', label: 'Pink Blush', emoji: '🌷' },
          { id: 'nose', label: 'Nose Blush', emoji: '🌸' },
          { id: 'cheekDots', label: 'Cheek Dots', emoji: '🔴' },
          { id: 'cheekSparks', label: 'Cheek Sparks', emoji: '⚡' },
          { id: 'freckles', label: 'Freckles', emoji: '☀️' },
          { id: 'scratches', label: 'Scratches', emoji: '💢' },
          { id: 'none', label: 'None', emoji: '➖' },
        ],
        state.blushStyle,
        (v) => setField('blushStyle', v),
        3
      )
    );
    sExtras.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'No Sticker', emoji: '➖' },
          { id: 'noseBandage', label: 'Nose Bandage', emoji: '🩹' },
          { id: 'bandaid', label: 'Cheek Bandage', emoji: '💗' },
          { id: 'star', label: 'Gold Star', emoji: '⭐' },
          { id: 'heart', label: 'Pink Heart', emoji: '💖' },
          { id: 'beautyMark', label: 'Beauty Mark', emoji: '✨' },
        ],
        state.faceSticker,
        (v) => setField('faceSticker', v),
        3
      )
    );

    const makeSlider = (labelLeft, labelMid, labelRight, key, min, max, step, fallback) => {
      const val = state[key] ?? fallback;
      const row = document.createElement('div');
      row.className = 'slider-row';
      const hdr = document.createElement('div');
      hdr.className = 'slider-header';
      hdr.innerHTML = `<span>${labelLeft}</span><span>${labelMid} ${Math.round(val * 100)}%</span><span>${labelRight}</span>`;
      const range = document.createElement('input');
      range.type = 'range';
      range.min = String(min);
      range.max = String(max);
      range.step = String(step);
      range.value = String(val);
      range.oninput = (e) => {
        const v = parseFloat(e.target.value);
        state[key] = v;
        hdr.innerHTML = `<span>${labelLeft}</span><span>${labelMid} ${Math.round(v * 100)}%</span><span>${labelRight}</span>`;
        updateCharacter();
      };
      row.append(hdr, range);
      return row;
    };

    const sSculpt = createSection('🗿 Face & Body Shape Sculpt');
    sSculpt.appendChild(
      createOptionGrid(
        [
          { id: 'anime', label: 'Tall Anime Base', emoji: '✨' },
          { id: 'chibi', label: 'Chibi Proportions', emoji: '🧸' },
        ],
        state.bodyStyle || 'anime',
        (v) => setField('bodyStyle', v),
        2
      )
    );
    sSculpt.append(
      makeSlider('Soft', 'Chin', 'Sharp V', 'chinSharpness', 0.12, 0.55, 0.02, 0.34),
      makeSlider('Slim', 'Face Width', 'Fuller', 'faceWidth', 0.85, 1.15, 0.02, 1.0),
      makeSlider('Flat', '3D Depth', 'Sculpted', 'faceDepth', 0.4, 1.6, 0.05, 1.0),
      makeSlider('Small', 'Head Size', 'Big', 'headScale', 0.82, 1.25, 0.02, 1.0),
      makeSlider('Petite', 'Height', 'Tall', 'bodyHeight', 0.85, 1.20, 0.02, 1.0),
      makeSlider('Narrow', 'Shoulders', 'Broad', 'shoulderWidth', 0.82, 1.25, 0.02, 1.0),
      makeSlider('Slender', 'Waist', 'Athletic', 'waistWidth', 0.75, 1.25, 0.02, 1.0),
      makeSlider('Short', 'Leg Length', 'Long', 'legLength', 0.85, 1.20, 0.02, 1.0)
    );

    panelBody.append(sShape, sIris, sPupil, sBrows, sExtras, sSculpt);
  } else if (activeTab === 'outfit') {
    const sTop = createSection('👕 Tops');
    sTop.appendChild(
      createOptionGrid(
        [
          { id: 'trainerJacket', label: 'Trainer Jacket', emoji: '⚡' },
          { id: 'tshirt', label: 'T-Shirt', emoji: '👕' },
          { id: 'longsleeve', label: 'Long Sleeve', emoji: '🧥' },
          { id: 'raglan', label: 'Raglan Tee', emoji: '⚾' },
          { id: 'layered', label: 'Layered Tee', emoji: '🎨' },
          { id: 'flannel', label: 'Open Flannel', emoji: '🪵' },
          { id: 'hoodie', label: 'Hoodie', emoji: '🧸' },
          { id: 'varsity', label: 'Varsity Jacket', emoji: '🏆' },
          { id: 'magical', label: 'Magical Top', emoji: '🪄' },
          { id: 'sailor', label: 'Sailor Top', emoji: '⚓' },
          { id: 'cyber', label: 'Cyber Top', emoji: '🎧' },
          { id: 'witch', label: 'Witch Cape', emoji: '🔮' },
        ],
        state.topStyle,
        (v) => setField('topStyle', v),
        2
      )
    );
    sTop.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitPrimary, (c) => setField('outfitPrimary', c)));
    sTop.appendChild(createToggle('🧤 Fingerless Trainer Gloves', !!state.gloves, (v) => setField('gloves', v)));

    const sEmblem = createSection('🎨 Chest Emblem Graphic');
    sEmblem.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'bolt', label: 'Bolt', emoji: '⚡' },
          { id: 'flame', label: 'Flame', emoji: '🔥' },
          { id: 'drop', label: 'Water', emoji: '💧' },
          { id: 'leaf', label: 'Leaf', emoji: '🍃' },
          { id: 'star', label: 'Star', emoji: '⭐' },
          { id: 'heart', label: 'Heart', emoji: '💖' },
        ],
        state.shirtEmblem || 'none',
        (v) => setField('shirtEmblem', v),
        3
      )
    );

    const sBot = createSection('👖 Bottoms');
    sBot.appendChild(
      createOptionGrid(
        [
          { id: 'jeans', label: 'Jeans', emoji: '👖' },
          { id: 'shorts', label: 'Shorts', emoji: '🩳' },
          { id: 'cargoShorts', label: 'Cargo Shorts', emoji: '🎒' },
          { id: 'joggers', label: 'Joggers', emoji: '🏃' },
          { id: 'cargoPants', label: 'Cargo Pants', emoji: '🥾' },
          { id: 'pleatedSkirt', label: 'Pleated Skirt', emoji: '👗' },
          { id: 'frillSkirt', label: 'Frill Skirt', emoji: '🎀' },
        ],
        state.bottomStyle,
        (v) => setField('bottomStyle', v),
        2
      )
    );
    sBot.appendChild(createSwatches(OUTFIT_PALETTE, state.bottomColor, (c) => setField('bottomColor', c)));

    const sShoes = createSection('👟 Footwear');
    sShoes.appendChild(
      createOptionGrid(
        [
          { id: 'lowSneakers', label: 'Low Sneakers', emoji: '👟' },
          { id: 'highTops', label: 'High-Tops', emoji: '🏀' },
          { id: 'running', label: 'Running Shoes', emoji: '⚡' },
          { id: 'maryJane', label: 'Mary-Janes', emoji: '👠' },
        ],
        state.shoeStyle,
        (v) => setField('shoeStyle', v),
        2
      )
    );
    sShoes.appendChild(createSwatches(OUTFIT_PALETTE, state.shoeColor, (c) => setField('shoeColor', c)));

    const sTrim = createSection('🤍 Trim & Accent Colors');
    sTrim.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitSecondary, (c) => setField('outfitSecondary', c)));
    sTrim.appendChild(createSwatches(OUTFIT_PALETTE, state.outfitAccent, (c) => setField('outfitAccent', c)));

    panelBody.append(sTop, sEmblem, sBot, sShoes, sTrim);
  } else if (activeTab === 'accessories') {
    const s1 = createSection('🧢 Hats & Headwear');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'trainerCap', label: 'Trainer Cap', emoji: '⚡' },
          { id: 'capForward', label: 'Cap (Forward)', emoji: '🧢' },
          { id: 'capBackward', label: 'Cap (Backward)', emoji: '😎' },
          { id: 'beanie', label: 'Knit Beanie', emoji: '🧶' },
          { id: 'bucketHat', label: 'Bucket Hat', emoji: '👒' },
          { id: 'headphonesHead', label: 'Headphones', emoji: '🎧' },
          { id: 'headphonesNeck', label: 'Neck Phones', emoji: '🎵' },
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

    const sEye = createSection('👓 Eyewear');
    sEye.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'round', label: 'Round Wire', emoji: '👓' },
          { id: 'square', label: 'Square Thick', emoji: '🤓' },
          { id: 'sunglasses', label: 'Sunglasses', emoji: '🕶️' },
        ],
        state.eyewear,
        (v) => setField('eyewear', v),
        2
      )
    );

    const s2 = createSection('🎒 Bags & Wings');
    s2.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'backpackPins', label: 'Backpack + Pins', emoji: '🎒' },
          { id: 'backpack', label: 'Backpack', emoji: '🧳' },
          { id: 'satchel', label: 'Field Satchel', emoji: '💼' },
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

    const sProp = createSection('🧭 Handheld Adventure Props');
    sProp.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'None', emoji: '➖' },
          { id: 'captureSphere', label: 'Capture Sphere', emoji: '🔴' },
          { id: 'fieldDex', label: 'Field Dex', emoji: '📱' },
          { id: 'badgeCase', label: 'Badge Case', emoji: '🏅' },
          { id: 'boba', label: 'Boba Tea', emoji: '🧋' },
          { id: 'plushie', label: 'Cute Plushie', emoji: '🧸' },
        ],
        state.handProp || 'none',
        (v) => setField('handProp', v),
        2
      )
    );

    const s3 = createSection('🐾 Pocket-Pals & Animal Companions');
    s3.appendChild(
      createOptionGrid(
        [
          { id: 'none', label: 'No Pet', emoji: '➖' },
          { id: 'spanielCorgi', label: 'Spaniel-Corgi', emoji: '🐶' },
          { id: 'goat', label: 'Cute Goat', emoji: '🐐' },
          { id: 'duck', label: 'Chubby Duck', emoji: '🦆' },
          { id: 'sloth', label: 'Sleepy Sloth', emoji: '🦥' },
          { id: 'trex', label: 'Tiny T-Rex', emoji: '🦖' },
          { id: 'giraffe', label: 'Tiny Giraffe', emoji: '🦒' },
          { id: 'hippo', label: 'Little Hippo', emoji: '🦛' },
          { id: 'crab', label: 'Happy Crab', emoji: '🦀' },
          { id: 'sparkMouse', label: 'Spark Mouse', emoji: '⚡' },
          { id: 'emberFox', label: 'Ember Fox', emoji: '🦊' },
          { id: 'dewAxolotl', label: 'Dew Axolotl', emoji: '💧' },
          { id: 'sproutSeed', label: 'Sprout Seed', emoji: '🌱' },
          { id: 'starMochi', label: 'Star Mochi', emoji: '⭐' },
        ],
        state.petType || 'none',
        (v) => setField('petType', v),
        2
      )
    );
    if (state.petType && state.petType !== 'none') {
      s3.appendChild(createSwatches(OUTFIT_PALETTE, state.petColor, (c) => setField('petColor', c)));
    }
    s3.appendChild(createToggle('🐈 Cat Tail', state.catTail, (v) => setField('catTail', v)));

    panelBody.append(s1, sEye, s2, sProp, s3);
  } else if (activeTab === 'world') {
    const sPers = createSection('✨ Personality / Vibe');
    sPers.appendChild(
      createOptionGrid(
        Object.entries(PERSONALITIES).map(([id, p]) => ({
          id,
          label: `${p.label} (${p.desc})`,
          emoji: p.emoji,
        })),
        state.personality || 'genki',
        (v) => {
          const p = PERSONALITIES[v];
          state.personality = v;
          state.pose = 'idle';
          if (p) {
            state.expression = p.expression;
            state.eyeShape = p.eyeShape;
          }
          updateCharacter();
          renderPanel();
          showToast(`Vibe set to ${p.label}! ${p.emoji}`);
        },
        2
      )
    );

    const sCard = createSection('🪪 Trainer Card Bio Tags');
    const cardPreview = document.createElement('div');
    cardPreview.style.cssText = 'background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.16);border-radius:12px;padding:10px 12px;font-size:12px;line-height:1.6;';
    const pInfo = PERSONALITIES[state.personality || 'genki'];
    cardPreview.innerHTML = `
      <div style="font-family:Fredoka,sans-serif;font-size:14px;margin-bottom:4px;">🪪 ${state.name || 'Trainer'} • ${pInfo.emoji} ${pInfo.label}</div>
      <div>✨ <b>Element:</b> ${state.elementTag || 'Starlight'} &nbsp;|&nbsp; 🎯 <b>Hobby:</b> ${state.hobbyTag || 'Badge Collector'}</div>
      <div>💫 <b>Quirk:</b> ${state.quirkTag || 'Sweet Tooth'}</div>
    `;
    sCard.appendChild(cardPreview);

    const makeTagRow = (label, list, key) => {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;margin-top:4px;';
      for (const tag of list) {
        const b = document.createElement('button');
        b.className = `pill-btn ${state[key] === tag ? 'active' : ''}`;
        b.textContent = tag;
        b.onclick = () => setField(key, tag);
        wrap.appendChild(b);
      }
      const lbl = document.createElement('small');
      lbl.style.color = 'var(--text-muted)';
      lbl.textContent = label;
      sCard.append(lbl, wrap);
    };
    makeTagRow('Elemental Affinity:', ELEMENT_TAGS, 'elementTag');
    makeTagRow('Hobby / Vibe:', HOBBY_TAGS, 'hobbyTag');
    makeTagRow('Quirk:', QUIRK_TAGS, 'quirkTag');

    const s1 = createSection('🌍 Background World');
    s1.appendChild(
      createOptionGrid(
        [
          { id: 'sakura', label: 'Sakura Park', emoji: '🌸' },
          { id: 'starry', label: 'Starry Night', emoji: '🌌' },
          { id: 'clouds', label: 'Dream Clouds', emoji: '☁️' },
          { id: 'cyber', label: 'Cyber Stage', emoji: '⚡' },
          { id: 'studio', label: 'Lavender Studio', emoji: '💜' },
          { id: 'beach', label: 'Sunny Beach', emoji: '🏖️' },
          { id: 'forest', label: 'Enchanted Forest', emoji: '🌲' },
          { id: 'sunset', label: 'Sunset Rooftop', emoji: '🌇' },
          { id: 'winter', label: 'Snowy Winter', emoji: '❄️' },
          { id: 'candy', label: 'Candy Kingdom', emoji: '🍭' },
          { id: 'volcano', label: 'Volcano Arena', emoji: '🌋' },
          { id: 'cafe', label: 'Cozy Cafe', emoji: '☕' },
        ],
        state.world,
        (v) => setField('world', v, true),
        2
      )
    );

    const s2 = createSection('🎨 Anime Rendering & Photo');
    s2.appendChild(
      createToggle('✏️ Anime Ink Outlines', state.outlineEnabled, (v) => setField('outlineEnabled', v))
    );
    s2.appendChild(
      createToggle('🪪 Trainer Card Photo Frame', state.cardFrame !== false, (v) => setField('cardFrame', v))
    );

    panelBody.append(sPers, sCard, s1, s2);
  }
}

document.querySelectorAll('.cat-tab').forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll('.cat-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    activeTab = tab.dataset.tab;
    renderPanel();
  };
});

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
  const pInfo = PERSONALITIES[state.personality || 'genki'];
  const petLabels = {
    none: 'Solo',
    spanielCorgi: 'Spaniel-Corgi',
    goat: 'Cute Goat',
    duck: 'Chubby Duck',
    sloth: 'Sleepy Sloth',
    trex: 'Tiny T-Rex',
    giraffe: 'Tiny Giraffe',
    hippo: 'Little Hippo',
    crab: 'Happy Crab',
    sparkMouse: 'Spark Mouse',
    emberFox: 'Ember Fox',
    dewAxolotl: 'Dew Axolotl',
    sproutSeed: 'Sprout Seed',
    starMochi: 'Star Mochi',
  };
  const cardInfo =
    state.cardFrame !== false
      ? {
          name: state.name,
          personalityLabel: pInfo.label,
          personalityEmoji: pInfo.emoji,
          elementTag: state.elementTag || 'Starlight',
          hobbyTag: state.hobbyTag || 'Badge Collector',
          quirkTag: state.quirkTag || 'Sweet Tooth',
          petLabel: petLabels[state.petType] || 'Star Mochi',
        }
      : null;
  studio.capturePhoto(`${safeName}-trainer-card.png`, cardInfo);
  showToast(cardInfo ? '🪪 Trainer Card Photo saved!' : '📸 Photo saved!');
};

// Interactive Pocket-Pal Petting!
container.addEventListener('pointerdown', (e) => {
  if (character.pivots.pet && studio.hitTestObject(e.clientX, e.clientY, character.pivots.pet)) {
    character.triggerPetFlip();
    showToast('🐾 Your Pocket-Pal loved that! ✨');
  }
});

document.getElementById('btn-reset-cam').onclick = () => {
  studio.resetCamera();
  showToast('🎯 Camera reset');
};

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

document.getElementById('btn-export-code').onclick = async () => {
  const code = JSON.stringify(state);
  try {
    await navigator.clipboard.writeText(code);
    showToast('📋 Character Share Code copied!');
  } catch {
    window.prompt('Copy your Character Share Code:', code);
  }
};

document.getElementById('btn-import-code').onclick = () => {
  const code = window.prompt('Paste a Character Share Code (JSON):');
  if (!code) return;
  try {
    const parsed = JSON.parse(code);
    state = { ...DEFAULT_STATE, ...parsed };
    updateCharacter(true);
    renderPanel();
    saveModal.classList.add('hidden');
    showToast(`Imported ${state.name || 'Character'}! ✨`);
  } catch {
    showToast('⚠️ Invalid Share Code');
  }
};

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
