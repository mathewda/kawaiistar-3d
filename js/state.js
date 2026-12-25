export const SKIN_PALETTE = [
  '#ffe7d6', '#ffdcc4', '#f7c8a6', '#e4ab84', '#c6865c', '#8d5535', '#f3e7ff', '#d8f5ff'
];

export const HAIR_PALETTE = [
  '#ff85b3', '#b88aff', '#63c5ff', '#ffe066', '#ff6b6b',
  '#56e39f', '#2c2540', '#5a3a29', '#e8a87c', '#ffffff'
];

export const EYE_PALETTE = [
  '#ff5ca8', '#7c5cff', '#2db7ff', '#30d99b', '#ffb830',
  '#ff5252', '#3a2d4d', '#ff85d8'
];

export const OUTFIT_PALETTE = [
  '#ff7eb6', '#8c6bff', '#4dc3ff', '#ff5978', '#52e0a8',
  '#ffd166', '#2b2540', '#ffffff', '#ff9f68', '#c77dff'
];

export const DEFAULT_STATE = {
  name: 'Sakura',
  skinColor: '#ffe7d6',
  hairStyle: 'twintails',
  bangsStyle: 'swept',
  hairColor: '#ff85b3',
  hairAccent: '#ffd1e8',
  eyeStyle: 'sparkle',
  eyeColor: '#7c5cff',
  blushStyle: 'soft',
  faceSticker: 'none',
  expression: 'happy',
  outfitStyle: 'magical',
  outfitPrimary: '#ff7eb6',
  outfitSecondary: '#ffffff',
  outfitAccent: '#ffd166',
  shoeColor: '#ff5ca8',
  headwear: 'bow',
  headwearColor: '#ff5ca8',
  glasses: false,
  backAccessory: 'angelWings',
  wingColor: '#ffffff',
  catTail: false,
  companionPet: true,
  petColor: '#ffe066',
  pose: 'idle',
  world: 'sakura',
  outlineEnabled: true,
  headScale: 1.0,
};

export const PRESETS = [
  {
    id: 'sakura',
    label: 'Sakura Magical Girl',
    desc: 'Pink twin-tails, angel wings & star pet',
    emoji: '🌸',
    bg: 'linear-gradient(135deg, #ff85b3, #ffd1e8)',
    state: {
      ...DEFAULT_STATE,
      name: 'Sakura',
    },
  },
  {
    id: 'cyberNeko',
    label: 'Cyber Neko Idol',
    desc: 'Mint bob, cat ears, tail & neon cyber stage',
    emoji: '🐱',
    bg: 'linear-gradient(135deg, #56e39f, #63c5ff)',
    state: {
      ...DEFAULT_STATE,
      name: 'Miku-Nyan',
      skinColor: '#ffe7d6',
      hairStyle: 'bob',
      bangsStyle: 'blunt',
      hairColor: '#56e39f',
      hairAccent: '#63c5ff',
      eyeStyle: 'cat',
      eyeColor: '#2db7ff',
      blushStyle: 'soft',
      faceSticker: 'star',
      expression: 'cat',
      outfitStyle: 'cyber',
      outfitPrimary: '#2b2540',
      outfitSecondary: '#56e39f',
      outfitAccent: '#ff5ca8',
      shoeColor: '#2b2540',
      headwear: 'catEars',
      headwearColor: '#56e39f',
      glasses: false,
      backAccessory: 'none',
      catTail: true,
      companionPet: true,
      petColor: '#63c5ff',
      pose: 'idol',
      world: 'cyber',
    },
  },
  {
    id: 'starWitch',
    label: 'Starlight Witch',
    desc: 'Lavender long hair, witch hat & starry night',
    emoji: '🔮',
    bg: 'linear-gradient(135deg, #8c6bff, #3a2d6d)',
    state: {
      ...DEFAULT_STATE,
      name: 'Luna',
      skinColor: '#ffdcc4',
      hairStyle: 'long',
      bangsStyle: 'swept',
      hairColor: '#b88aff',
      hairAccent: '#63c5ff',
      eyeStyle: 'star',
      eyeColor: '#ffb830',
      blushStyle: 'freckles',
      faceSticker: 'none',
      expression: 'wink',
      outfitStyle: 'witch',
      outfitPrimary: '#3e2b7a',
      outfitSecondary: '#8c6bff',
      outfitAccent: '#ffd166',
      shoeColor: '#2b2540',
      headwear: 'witchHat',
      headwearColor: '#3e2b7a',
      glasses: true,
      backAccessory: 'batWings',
      wingColor: '#6b4ce6',
      catTail: false,
      companionPet: true,
      petColor: '#ffd166',
      pose: 'float',
      world: 'starry',
    },
  },
  {
    id: 'forestFairy',
    label: 'Butterfly Fairy',
    desc: 'Golden space buns, fairy wings & pastel clouds',
    emoji: '🦋',
    bg: 'linear-gradient(135deg, #ffd166, #ff9f68)',
    state: {
      ...DEFAULT_STATE,
      name: 'Sunny',
      skinColor: '#f7c8a6',
      hairStyle: 'buns',
      bangsStyle: 'hime',
      hairColor: '#ffe066',
      hairAccent: '#ff9f68',
      eyeStyle: 'heart',
      eyeColor: '#30d99b',
      blushStyle: 'soft',
      faceSticker: 'heart',
      expression: 'happy',
      outfitStyle: 'magical',
      outfitPrimary: '#52e0a8',
      outfitSecondary: '#fff8d6',
      outfitAccent: '#ff85b3',
      shoeColor: '#52e0a8',
      headwear: 'tiara',
      headwearColor: '#ffd166',
      glasses: false,
      backAccessory: 'fairyWings',
      wingColor: '#80f5df',
      catTail: false,
      companionPet: true,
      petColor: '#ff85b3',
      pose: 'wave',
      world: 'clouds',
    },
  },
  {
    id: 'cozySchool',
    label: 'Cozy Bunny',
    desc: 'Pastel hoodie, bunny ears & studio stage',
    emoji: '🐰',
    bg: 'linear-gradient(135deg, #ff9ed2, #b78bfa)',
    state: {
      ...DEFAULT_STATE,
      name: 'Mochi',
      skinColor: '#ffe7d6',
      hairStyle: 'ponytail',
      bangsStyle: 'blunt',
      hairColor: '#5a3a29',
      hairAccent: '#ff85b3',
      eyeStyle: 'sparkle',
      eyeColor: '#ff5ca8',
      blushStyle: 'soft',
      faceSticker: 'bandaid',
      expression: 'shy',
      outfitStyle: 'hoodie',
      outfitPrimary: '#ff9ed2',
      outfitSecondary: '#ffffff',
      outfitAccent: '#8c6bff',
      shoeColor: '#ffffff',
      headwear: 'bunnyEars',
      headwearColor: '#ffffff',
      glasses: true,
      backAccessory: 'none',
      catTail: false,
      companionPet: true,
      petColor: '#ff9ed2',
      pose: 'cheer',
      world: 'studio',
    },
  },
];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function randomizeState(currentName) {
  const names = ['Sakura', 'Hana', 'Mochi', 'Yuki', 'Aoi', 'Kira', 'Luna', 'Sora', 'Mika', 'Rina'];
  return {
    name: currentName || pick(names),
    skinColor: pick(SKIN_PALETTE.slice(0, 6)),
    hairStyle: pick(['twintails', 'long', 'bob', 'buns', 'ponytail', 'spiky']),
    bangsStyle: pick(['swept', 'blunt', 'hime']),
    hairColor: pick(HAIR_PALETTE),
    hairAccent: pick(HAIR_PALETTE),
    eyeStyle: pick(['sparkle', 'cat', 'star', 'heart']),
    eyeColor: pick(EYE_PALETTE),
    blushStyle: pick(['soft', 'freckles', 'none']),
    faceSticker: pick(['none', 'none', 'star', 'heart', 'bandaid']),
    expression: pick(['happy', 'wink', 'cat', 'surprised', 'shy']),
    outfitStyle: pick(['magical', 'sailor', 'hoodie', 'cyber', 'witch']),
    outfitPrimary: pick(OUTFIT_PALETTE),
    outfitSecondary: pick(['#ffffff', '#fff2fa', '#2b2540', '#e8f6ff']),
    outfitAccent: pick(OUTFIT_PALETTE),
    shoeColor: pick(OUTFIT_PALETTE),
    headwear: pick(['none', 'bow', 'catEars', 'bunnyEars', 'witchHat', 'tiara', 'halo']),
    headwearColor: pick(OUTFIT_PALETTE),
    glasses: Math.random() < 0.25,
    backAccessory: pick(['none', 'angelWings', 'fairyWings', 'batWings']),
    wingColor: pick(['#ffffff', '#ff9ed2', '#80f5df', '#b78bfa', '#ffe066']),
    catTail: Math.random() < 0.35,
    companionPet: Math.random() < 0.75,
    petColor: pick(OUTFIT_PALETTE),
    pose: pick(['idle', 'wave', 'idol', 'cheer', 'float', 'spin']),
    world: pick(['sakura', 'starry', 'clouds', 'cyber', 'studio']),
    outlineEnabled: true,
    headScale: 1.0,
  };
}

const STORAGE_KEY = 'kawaiistar3d_saved_chars_v1';

export function loadSavedCharacters() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCharacterSlot(state) {
  const list = loadSavedCharacters();
  const entry = {
    id: Date.now().toString(36),
    savedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    state: { ...state },
  };
  list.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 12)));
  return entry;
}

export function deleteCharacterSlot(id) {
  const list = loadSavedCharacters().filter((c) => c.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}
