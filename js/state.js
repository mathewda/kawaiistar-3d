export const SKIN_PALETTE = [
  '#ffe7d6', '#ffdcc4', '#f7c8a6', '#e4ab84', '#c6865c', '#8d5535', '#f3e7ff', '#d8f5ff'
];

export const HAIR_PALETTE = [
  '#ff85b3', '#b88aff', '#63c5ff', '#ffe066', '#ff6b6b',
  '#56e39f', '#2c2540', '#1d1d26', '#5a3a29', '#a66d42', '#e8a87c', '#ffffff'
];

export const EYE_PALETTE = [
  '#ff5ca8', '#7c5cff', '#2db7ff', '#30d99b', '#ffb830',
  '#ff5252', '#3a2d4d', '#5c4033', '#2dd4bf', '#ff85d8'
];

export const OUTFIT_PALETTE = [
  '#ff7eb6', '#8c6bff', '#4dc3ff', '#ff5978', '#52e0a8',
  '#ffd166', '#2b2540', '#1f2937', '#3b5998', '#6b8cae', '#ffffff', '#e5e7eb', '#ff9f68', '#c77dff'
];

export const DEFAULT_STATE = {
  name: 'Sakura',
  skinColor: '#ffe7d6',

  // Modular Hair
  hairStyle: 'twintails',
  bangsStyle: 'swept',
  hairColor: '#ff85b3',
  hairAccent: '#ffd1e8',

  // 3-Layer Eye System
  eyeShape: 'round',           // round, tareme, tsurime, jitome, sanpaku
  irisStyle: 'gradient',       // gradient, jewel, watercolor, concentric, ombre
  eyeColor: '#7c5cff',
  eyeColorSecondary: '#ff85d8',
  heterochromia: false,
  eyeColorRight: '#2db7ff',
  pupilStyle: 'oval',          // oval, cat, star, heart, diamond, ring, none
  catchlightStyle: 'doubleDot',// doubleDot, sparkle, crescent, off

  // Eyebrows & Face Details
  eyebrowStyle: 'soft',        // soft, thick, sharp, notched
  blushStyle: 'soft',          // soft, nose, freckles, scratches, cheekDots, cheekSparks, none
  faceSticker: 'none',         // none, star, heart, bandaid, noseBandage, beautyMark
  expression: 'happy',         // happy, wink, cat, surprised, shy
  eyewear: 'none',             // none, round, square, sunglasses

  // Mix-and-Match Outfit
  topStyle: 'magical',         // tshirt, longsleeve, raglan, layered, flannel, hoodie, varsity, trainerJacket, magical, sailor, cyber, witch
  bottomStyle: 'frillSkirt',   // jeans, shorts, cargoShorts, joggers, cargoPants, pleatedSkirt, frillSkirt
  shoeStyle: 'maryJane',       // lowSneakers, highTops, running, maryJane
  gloves: false,               // fingerless trainer gloves
  shirtEmblem: 'star',         // none, bolt, flame, drop, leaf, star, heart
  outfitPrimary: '#ff7eb6',
  outfitSecondary: '#ffffff',
  outfitAccent: '#ffd166',
  bottomColor: '#ff7eb6',
  shoeColor: '#ff5ca8',

  // Headwear, Bags, Props & Pocket-Pals
  headwear: 'bow',             // none, trainerCap, capForward, capBackward, beanie, bucketHat, headphonesHead, headphonesNeck, bow, catEars, bunnyEars, witchHat, tiara, halo
  headwearColor: '#ff5ca8',
  backAccessory: 'angelWings', // none, backpack, backpackPins, satchel, angelWings, fairyWings, batWings
  wingColor: '#ffffff',
  handProp: 'none',            // none, captureSphere, fieldDex, badgeCase, boba, plushie
  catTail: false,
  petType: 'starMochi',        // none, starMochi, sparkMouse, emberFox, dewAxolotl, sproutSeed
  petColor: '#ffe066',

  // Personality & Trainer Card
  personality: 'genki',        // genki, chill, shy, tsundere, mysterious, mischievous
  elementTag: 'Starlight',
  hobbyTag: 'Badge Collector',
  quirkTag: 'Sweet Tooth',
  cardFrame: true,             // Overlay Trainer Card frame on Photo download

  // World, Pose & Face/Body Sculpt Sliders
  pose: 'idle',
  world: 'sakura',
  outlineEnabled: false,       // Smooth studio 3D look by default (toggleable in World tab)
  headScale: 1.0,
  bodyStyle: 'anime',          // anime (sleek sculpted proportions) or chibi
  chinSharpness: 0.34,         // 0.10 (round) -> 0.55 (sharp V-chin)
  faceWidth: 1.0,              // 0.85 -> 1.15
  faceDepth: 1.0,              // 0.4 -> 1.6 (eye sockets, nose, lips depth)
  bodyHeight: 1.0,             // 0.85 -> 1.20
  shoulderWidth: 1.0,          // 0.82 -> 1.25
  waistWidth: 1.0,             // 0.75 -> 1.25
  legLength: 1.0,              // 0.85 -> 1.20
};

export const PERSONALITIES = {
  genki: {
    label: 'Genki',
    emoji: '⚡',
    desc: 'Upbeat & Bold',
    expression: 'happy',
    eyeShape: 'round',
    blinkRate: 2.2,
  },
  chill: {
    label: 'Chill',
    emoji: '🎧',
    desc: 'Cool & Relaxed',
    expression: 'happy',
    eyeShape: 'jitome',
    blinkRate: 4.0,
  },
  shy: {
    label: 'Shy',
    emoji: '🌸',
    desc: 'Sweet & Gentle',
    expression: 'shy',
    eyeShape: 'tareme',
    blinkRate: 2.8,
  },
  tsundere: {
    label: 'Feisty',
    emoji: '🔥',
    desc: 'Confident & Sassy',
    expression: 'shy',
    eyeShape: 'tsurime',
    blinkRate: 2.5,
  },
  mysterious: {
    label: 'Mysterious',
    emoji: '🌙',
    desc: 'Calm & Stoic',
    expression: 'shy',
    eyeShape: 'sanpaku',
    blinkRate: 4.8,
  },
  mischievous: {
    label: 'Playful',
    emoji: '😈',
    desc: 'Chaotic & Fun',
    expression: 'cat',
    eyeShape: 'tsurime',
    blinkRate: 2.0,
  },
};

export const ELEMENT_TAGS = ['Spark', 'Ember', 'Dewdrop', 'Sprout', 'Starlight', 'Breeze'];
export const HOBBY_TAGS = ['Badge Collector', 'Night Owl', 'Snack Enthusiast', 'Sketchbook Artist', 'Arcade Champ', 'Cloud Watcher'];
export const QUIRK_TAGS = ['Always Lost', 'Over-Packer', 'Nap Master', 'Lucky Coin Flipper', 'Sweet Tooth'];

export const PRESETS = [
  {
    id: 'trainerLeo',
    label: 'Pocket Trainer Leo',
    desc: 'Two-tone cap, trainer jacket, backpack w/ pins, capture sphere & Spark Mouse',
    emoji: '⚡',
    bg: 'linear-gradient(135deg, #ff5252, #ffd166)',
    state: {
      ...DEFAULT_STATE,
      name: 'Leo',
      skinColor: '#ffdcc4',
      hairStyle: 'messySpikes',
      bangsStyle: 'shortChoppy',
      hairColor: '#1d1d26',
      hairAccent: '#ff5252',
      eyeShape: 'round',
      irisStyle: 'gradient',
      eyeColor: '#5c4033',
      pupilStyle: 'oval',
      catchlightStyle: 'doubleDot',
      eyebrowStyle: 'thick',
      blushStyle: 'cheekSparks',
      faceSticker: 'noseBandage',
      expression: 'happy',
      eyewear: 'none',
      topStyle: 'trainerJacket',
      bottomStyle: 'jeans',
      shoeStyle: 'running',
      gloves: true,
      outfitPrimary: '#2563eb',
      outfitSecondary: '#ffffff',
      outfitAccent: '#ffd166',
      bottomColor: '#1f2937',
      shoeColor: '#ff5252',
      headwear: 'trainerCap',
      headwearColor: '#ff5252',
      backAccessory: 'backpackPins',
      wingColor: '#2563eb',
      handProp: 'captureSphere',
      catTail: false,
      petType: 'sparkMouse',
      petColor: '#ffe066',
      personality: 'genki',
      elementTag: 'Spark',
      hobbyTag: 'Badge Collector',
      quirkTag: 'Lucky Coin Flipper',
      pose: 'idle',
      world: 'clouds',
    },
  },
  {
    id: 'sakura',
    label: 'Sakura Magical Girl',
    desc: 'Pink twin-tails, jewel eyes, frill skirt & wings',
    emoji: '🌸',
    bg: 'linear-gradient(135deg, #ff85b3, #ffd1e8)',
    state: {
      ...DEFAULT_STATE,
      name: 'Sakura',
      eyeShape: 'round',
      irisStyle: 'jewel',
      pupilStyle: 'star',
      catchlightStyle: 'sparkle',
    },
  },
  {
    id: 'skaterBoy',
    label: 'Skater Boy Kai',
    desc: 'Short crop, backward cap, raglan tee, jeans & sneakers',
    emoji: '🧢',
    bg: 'linear-gradient(135deg, #4dc3ff, #3b5998)',
    state: {
      ...DEFAULT_STATE,
      name: 'Kai',
      skinColor: '#ffdcc4',
      hairStyle: 'shortCrop',
      bangsStyle: 'shortChoppy',
      hairColor: '#2c2540',
      hairAccent: '#4dc3ff',
      eyeShape: 'tsurime',
      irisStyle: 'gradient',
      eyeColor: '#2db7ff',
      pupilStyle: 'oval',
      catchlightStyle: 'doubleDot',
      eyebrowStyle: 'notched',
      blushStyle: 'none',
      faceSticker: 'bandaid',
      expression: 'happy',
      eyewear: 'none',
      topStyle: 'raglan',
      bottomStyle: 'jeans',
      shoeStyle: 'lowSneakers',
      outfitPrimary: '#ffffff',
      outfitSecondary: '#ff5978',
      outfitAccent: '#ffd166',
      bottomColor: '#3b5998',
      shoeColor: '#ff5978',
      headwear: 'capBackward',
      headwearColor: '#ff5978',
      backAccessory: 'none',
      catTail: false,
      companionPet: false,
      pose: 'idol',
      world: 'clouds',
    },
  },
  {
    id: 'sportyHero',
    label: 'Streetwear Ren',
    desc: 'Messy spikes, varsity jacket, joggers & headphones',
    emoji: '🎧',
    bg: 'linear-gradient(135deg, #ff9f68, #ff5978)',
    state: {
      ...DEFAULT_STATE,
      name: 'Ren',
      skinColor: '#f7c8a6',
      hairStyle: 'messySpikes',
      bangsStyle: 'curtains',
      hairColor: '#5a3a29',
      hairAccent: '#ff9f68',
      eyeShape: 'jitome',
      irisStyle: 'ombre',
      eyeColor: '#ffb830',
      eyeColorSecondary: '#ff5252',
      heterochromia: true,
      eyeColorRight: '#30d99b',
      pupilStyle: 'oval',
      catchlightStyle: 'crescent',
      eyebrowStyle: 'sharp',
      blushStyle: 'scratches',
      faceSticker: 'none',
      expression: 'cat',
      eyewear: 'none',
      topStyle: 'varsity',
      bottomStyle: 'joggers',
      shoeStyle: 'running',
      outfitPrimary: '#1f2937',
      outfitSecondary: '#ffffff',
      outfitAccent: '#ff9f68',
      bottomColor: '#2b2540',
      shoeColor: '#ff9f68',
      headwear: 'headphonesNeck',
      headwearColor: '#ff9f68',
      backAccessory: 'none',
      catTail: false,
      companionPet: false,
      pose: 'wave',
      world: 'cyber',
    },
  },
  {
    id: 'cyberNeko',
    label: 'Cyber Neko Idol',
    desc: 'Mint bob, cat-slit eyes, cat ears & neon cyber stage',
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
      eyeShape: 'tsurime',
      irisStyle: 'concentric',
      eyeColor: '#2db7ff',
      pupilStyle: 'cat',
      catchlightStyle: 'sparkle',
      eyebrowStyle: 'soft',
      blushStyle: 'soft',
      faceSticker: 'star',
      expression: 'cat',
      topStyle: 'cyber',
      bottomStyle: 'pleatedSkirt',
      shoeStyle: 'highTops',
      outfitPrimary: '#2b2540',
      outfitSecondary: '#56e39f',
      outfitAccent: '#ff5ca8',
      bottomColor: '#2b2540',
      shoeColor: '#56e39f',
      headwear: 'catEars',
      headwearColor: '#56e39f',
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
    desc: 'Lavender long hair, witch hat, heterochromia & bat wings',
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
      eyeShape: 'tareme',
      irisStyle: 'ombre',
      eyeColor: '#7c5cff',
      eyeColorSecondary: '#ffd166',
      heterochromia: true,
      eyeColorRight: '#ffb830',
      pupilStyle: 'diamond',
      catchlightStyle: 'sparkle',
      eyebrowStyle: 'soft',
      blushStyle: 'freckles',
      faceSticker: 'beautyMark',
      expression: 'wink',
      eyewear: 'round',
      topStyle: 'witch',
      bottomStyle: 'frillSkirt',
      shoeStyle: 'maryJane',
      outfitPrimary: '#3e2b7a',
      outfitSecondary: '#8c6bff',
      outfitAccent: '#ffd166',
      bottomColor: '#3e2b7a',
      shoeColor: '#2b2540',
      headwear: 'witchHat',
      headwearColor: '#3e2b7a',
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
    id: 'cozySchool',
    label: 'Cozy Bunny',
    desc: 'Pastel hoodie, bunny ears, heart pupils & studio stage',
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
      eyeShape: 'tareme',
      irisStyle: 'watercolor',
      eyeColor: '#ff5ca8',
      pupilStyle: 'heart',
      catchlightStyle: 'doubleDot',
      eyebrowStyle: 'soft',
      blushStyle: 'nose',
      faceSticker: 'bandaid',
      expression: 'shy',
      eyewear: 'round',
      topStyle: 'hoodie',
      bottomStyle: 'shorts',
      shoeStyle: 'lowSneakers',
      outfitPrimary: '#ff9ed2',
      outfitSecondary: '#ffffff',
      outfitAccent: '#8c6bff',
      bottomColor: '#ffffff',
      shoeColor: '#ff9ed2',
      headwear: 'bunnyEars',
      headwearColor: '#ffffff',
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
  const names = ['Sakura', 'Kai', 'Ren', 'Mochi', 'Yuki', 'Aoi', 'Kira', 'Luna', 'Sora', 'Leo', 'Hana'];
  const personality = pick(Object.keys(PERSONALITIES));
  const pInfo = PERSONALITIES[personality];
  const vibeTops = {
    genki: ['trainerJacket', 'raglan', 'tshirt', 'magical'],
    chill: ['hoodie', 'flannel', 'longsleeve', 'layered'],
    shy: ['hoodie', 'sailor', 'magical'],
    tsundere: ['varsity', 'cyber', 'trainerJacket'],
    mysterious: ['witch', 'longsleeve', 'varsity'],
    mischievous: ['cyber', 'raglan', 'layered', 'tshirt'],
  };
  const vibeHats = {
    genki: ['trainerCap', 'capForward', 'capBackward', 'bow'],
    chill: ['headphonesHead', 'headphonesNeck', 'beanie', 'bucketHat'],
    shy: ['bunnyEars', 'bow', 'beanie', 'none'],
    tsundere: ['catEars', 'capBackward', 'tiara'],
    mysterious: ['witchHat', 'halo', 'none'],
    mischievous: ['catEars', 'capBackward', 'headphonesHead'],
  };
  return {
    ...DEFAULT_STATE,
    name: currentName || pick(names),
    skinColor: pick(SKIN_PALETTE.slice(0, 6)),
    hairStyle: pick(['twintails', 'long', 'bob', 'buns', 'ponytail', 'shortCrop', 'messySpikes', 'undercut', 'wolfCut', 'halfUp']),
    bangsStyle: pick(['none', 'shortChoppy', 'longSkim', 'curtains', 'swept', 'blunt', 'hime']),
    hairColor: pick(HAIR_PALETTE),
    hairAccent: pick(HAIR_PALETTE),
    eyeShape: pInfo.eyeShape,
    irisStyle: pick(['gradient', 'jewel', 'watercolor', 'concentric', 'ombre']),
    eyeColor: pick(EYE_PALETTE),
    eyeColorSecondary: pick(EYE_PALETTE),
    heterochromia: Math.random() < 0.22,
    eyeColorRight: pick(EYE_PALETTE),
    pupilStyle: pick(['oval', 'oval', 'cat', 'star', 'heart', 'diamond', 'ring']),
    catchlightStyle: pick(['doubleDot', 'sparkle', 'crescent', 'off']),
    eyebrowStyle: pick(['soft', 'thick', 'sharp', 'notched']),
    blushStyle: pick(['soft', 'nose', 'cheekDots', 'cheekSparks', 'freckles', 'scratches', 'none']),
    faceSticker: pick(['none', 'none', 'star', 'heart', 'bandaid', 'noseBandage', 'beautyMark']),
    expression: pInfo.expression,
    eyewear: pick(['none', 'none', 'none', 'round', 'square', 'sunglasses']),
    topStyle: pick(vibeTops[personality]),
    bottomStyle: pick(['jeans', 'shorts', 'cargoShorts', 'joggers', 'cargoPants', 'pleatedSkirt', 'frillSkirt']),
    shoeStyle: pick(['lowSneakers', 'highTops', 'running', 'maryJane']),
    gloves: Math.random() < 0.35,
    outfitPrimary: pick(OUTFIT_PALETTE),
    outfitSecondary: pick(['#ffffff', '#fff2fa', '#2b2540', '#e8f6ff', '#ff5978']),
    outfitAccent: pick(OUTFIT_PALETTE),
    bottomColor: pick(OUTFIT_PALETTE),
    shoeColor: pick(OUTFIT_PALETTE),
    headwear: pick(vibeHats[personality]),
    headwearColor: pick(OUTFIT_PALETTE),
    backAccessory: pick(['none', 'backpack', 'backpackPins', 'satchel', 'angelWings', 'fairyWings', 'batWings']),
    wingColor: pick(['#ffffff', '#ff9ed2', '#80f5df', '#b78bfa', '#ffe066', '#2563eb']),
    handProp: pick(['none', 'none', 'captureSphere', 'fieldDex', 'badgeCase']),
    catTail: Math.random() < 0.25,
    petType: pick(['none', 'sparkMouse', 'emberFox', 'dewAxolotl', 'sproutSeed', 'starMochi']),
    petColor: pick(OUTFIT_PALETTE),
    personality,
    elementTag: pick(ELEMENT_TAGS),
    hobbyTag: pick(HOBBY_TAGS),
    quirkTag: pick(QUIRK_TAGS),
    pose: 'idle',
    world: pick(['sakura', 'starry', 'clouds', 'cyber', 'studio']),
    outlineEnabled: false,
    headScale: 1.0,
    bodyStyle: 'anime',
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
