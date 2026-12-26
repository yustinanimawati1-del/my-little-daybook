import type {
  DecorationMeta,
  GardenLevelMeta,
  GardenThemeMeta,
  GrowthGardenState,
  PlantSpeciesMeta,
  PlantStage,
} from '../types/growth';

export const GARDEN_LEVELS: GardenLevelMeta[] = [
  {
    level: 1,
    name: 'Little Seedling',
    minPoints: 0,
    nextPoints: 50,
    rewardText: 'Starter Garden & Wooden Fence',
    unlockDecoration: 'wooden-fence',
  },
  {
    level: 2,
    name: 'Sprout Garden',
    minPoints: 50,
    nextPoints: 150,
    rewardText: 'Birdhouse & Matcha Garden Theme',
    unlockDecoration: 'birdhouse',
    unlockTheme: 'matcha',
  },
  {
    level: 3,
    name: 'Cozy Meadow',
    minPoints: 150,
    nextPoints: 320,
    rewardText: 'Wooden Bench & Butterfly Decor',
    unlockDecoration: 'wooden-bench',
    unlockTheme: 'strawberry',
  },
  {
    level: 4,
    name: 'Blooming Garden',
    minPoints: 320,
    nextPoints: 550,
    rewardText: 'Garden Pond & Lavender Theme',
    unlockDecoration: 'garden-pond',
    unlockTheme: 'lavender',
  },
  {
    level: 5,
    name: 'Magical Garden',
    minPoints: 550,
    nextPoints: 900,
    rewardText: 'Mushroom House & Fairy Lights',
    unlockDecoration: 'mushroom-house',
    unlockTheme: 'sakura',
  },
  {
    level: 6,
    name: 'Enchanted Paradise',
    minPoints: 900,
    nextPoints: null,
    rewardText: 'Flower Arch & Magical Fairy Theme',
    unlockDecoration: 'flower-arch',
    unlockTheme: 'magical-fairy',
  },
];

export const PLANT_SPECIES: PlantSpeciesMeta[] = [
  {
    id: 'pink-daisy',
    name: 'Pink Daisy',
    rarity: 'common',
    starter: true,
    suggestedFor: 'Drink water & daily self-care',
    unlockRequirement: 'Starter plant',
    accentColor: '#F7B7C8',
    petalColor: '#F49BB4',
    description: 'Sweet blush petals that cheer up every morning.',
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    rarity: 'common',
    starter: true,
    suggestedFor: 'Saving money & budget goals',
    unlockRequirement: 'Starter plant',
    accentColor: '#F27D8B',
    petalColor: '#E55B6E',
    description: 'Little white blossoms that ripen into cozy berries.',
  },
  {
    id: 'lavender',
    name: 'Lavender',
    rarity: 'common',
    starter: true,
    suggestedFor: 'Reading books & calm routines',
    unlockRequirement: 'Starter plant',
    accentColor: '#C5B4E3',
    petalColor: '#A992D8',
    description: 'Fragrant violet spikes for peaceful focus.',
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    rarity: 'common',
    starter: true,
    suggestedFor: 'Exercise & healthy movement',
    unlockRequirement: 'Starter plant',
    accentColor: '#FBE6A2',
    petalColor: '#F3C754',
    description: 'Warm golden petals that always face the sunlight.',
  },
  {
    id: 'pink-tulip',
    name: 'Pink Tulip',
    rarity: 'common',
    starter: true,
    suggestedFor: 'Studying & learning new skills',
    unlockRequirement: 'Starter plant',
    accentColor: '#F8C5D4',
    petalColor: '#EA8EA9',
    description: 'Gentle cup-shaped blooms for steady progress.',
  },
  {
    id: 'sakura',
    name: 'Sakura',
    rarity: 'rare',
    starter: true,
    suggestedFor: 'Daily journaling & reflection',
    unlockRequirement: 'Starter plant',
    accentColor: '#FADADD',
    petalColor: '#F3A6B8',
    description: 'Delicate cherry blossoms drifting in a soft breeze.',
  },
  {
    id: 'rainbow-daisy',
    name: 'Rainbow Daisy',
    rarity: 'rare',
    starter: false,
    suggestedFor: 'Consistency & habit streaks',
    unlockRequirement: '7-day habit consistency streak',
    accentColor: '#FBE6A2',
    petalColor: '#F7B7C8',
    description: 'Pastel rainbow petals earned through gentle consistency.',
  },
  {
    id: 'crystal-rose',
    name: 'Crystal Rose',
    rarity: 'epic',
    starter: false,
    suggestedFor: 'Deep dedication',
    unlockRequirement: '30-day habit streak or Level 5',
    accentColor: '#CFE7F8',
    petalColor: '#98CBEF',
    description: 'Sparkling dewdrop rose that shimmers in morning light.',
  },
  {
    id: 'golden-sunflower',
    name: 'Golden Sunflower',
    rarity: 'epic',
    starter: false,
    suggestedFor: 'Goal achievers',
    unlockRequirement: 'Complete 10 goals',
    accentColor: '#FFE082',
    petalColor: '#F4B400',
    description: 'Radiant golden bloom celebrating your completed goals.',
  },
  {
    id: 'moonflower',
    name: 'Moonflower',
    rarity: 'legendary',
    starter: false,
    suggestedFor: 'Mindful journaling',
    unlockRequirement: 'Write 50 daily journal entries',
    accentColor: '#DCD4F5',
    petalColor: '#B39DDB',
    description: 'Rare luminous blossom that glows softly at twilight.',
  },
];

export const GARDEN_DECORATIONS: DecorationMeta[] = [
  {
    id: 'wooden-fence',
    name: 'Wooden Fence',
    unlockRequirement: 'Starter / Level 1',
    unlockLevel: 1,
    description: 'Cozy white-washed picket fence bordering your garden.',
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    unlockRequirement: 'Starter / Level 1',
    unlockLevel: 1,
    description: 'Gentle pastel butterflies fluttering above your blooms.',
  },
  {
    id: 'birdhouse',
    name: 'Birdhouse',
    unlockRequirement: 'Reach Level 2 (Sprout Garden)',
    unlockLevel: 2,
    description: 'A tiny pastel wooden birdhouse for morning visitors.',
  },
  {
    id: 'wooden-bench',
    name: 'Wooden Bench',
    unlockRequirement: 'Reach Level 3 (Cozy Meadow)',
    unlockLevel: 3,
    description: 'A quiet garden bench to rest and read a book.',
  },
  {
    id: 'picnic-table',
    name: 'Picnic Table',
    unlockRequirement: 'Bloom 3 plants',
    description: 'Checkered cloth and teacup ready for a sunny picnic.',
  },
  {
    id: 'garden-pond',
    name: 'Garden Pond',
    unlockRequirement: 'Reach Level 4 (Blooming Garden)',
    unlockLevel: 4,
    description: 'A tranquil little pond with lily pads.',
  },
  {
    id: 'garden-fountain',
    name: 'Garden Fountain',
    unlockRequirement: 'Complete 3 goals',
    description: 'Softly trickling stone fountain in the meadow.',
  },
  {
    id: 'mushroom-house',
    name: 'Mushroom House',
    unlockRequirement: 'Reach Level 5 (Magical Garden)',
    unlockLevel: 5,
    description: 'A whimsical polka-dot toadstool cottage.',
  },
  {
    id: 'fairy-lights',
    name: 'Fairy Lights',
    unlockRequirement: 'Reach Level 5 (Magical Garden)',
    unlockLevel: 5,
    description: 'Warm glowing string lights across the garden.',
  },
  {
    id: 'flower-arch',
    name: 'Flower Arch',
    unlockRequirement: 'Reach Level 6 (Enchanted Paradise)',
    unlockLevel: 6,
    description: 'A lush pastel floral archway welcoming every bloom.',
  },
];

export const GARDEN_THEMES: GardenThemeMeta[] = [
  {
    id: 'cozy-cottage',
    name: 'Cozy Cottage Garden',
    skyTop: '#EAF4FB',
    skyBottom: '#FDF8F2',
    grassTop: '#D4E9C8',
    grassBottom: '#BBD8AA',
    soilColor: '#B88D6F',
    accentColor: '#E889A2',
    unlockRequirement: 'Starter theme',
    starter: true,
  },
  {
    id: 'matcha',
    name: 'Matcha Garden',
    skyTop: '#EEF5EA',
    skyBottom: '#FAF8EE',
    grassTop: '#CFE2BE',
    grassBottom: '#B3CE9E',
    soilColor: '#9E8267',
    accentColor: '#7FA677',
    unlockRequirement: 'Reach Level 2',
    starter: false,
  },
  {
    id: 'strawberry',
    name: 'Strawberry Garden',
    skyTop: '#FFF0F3',
    skyBottom: '#FFF8F3',
    grassTop: '#D9EBC7',
    grassBottom: '#C0DBA7',
    soilColor: '#B48269',
    accentColor: '#EA7088',
    unlockRequirement: 'Reach Level 3',
    starter: false,
  },
  {
    id: 'lavender',
    name: 'Lavender Garden',
    skyTop: '#EFEAF9',
    skyBottom: '#FBF7FD',
    grassTop: '#D1E5CE',
    grassBottom: '#B5D1B3',
    soilColor: '#A38A78',
    accentColor: '#9B82CE',
    unlockRequirement: 'Reach Level 4',
    starter: false,
  },
  {
    id: 'sakura',
    name: 'Sakura Garden',
    skyTop: '#FDECF1',
    skyBottom: '#FFF9F6',
    grassTop: '#DCEAC7',
    grassBottom: '#C4D9AA',
    soilColor: '#AA8672',
    accentColor: '#E995AC',
    unlockRequirement: 'Reach Level 5',
    starter: false,
  },
  {
    id: 'magical-fairy',
    name: 'Magical Fairy Garden',
    skyTop: '#E2E4FA',
    skyBottom: '#F6ECFB',
    grassTop: '#C5E3D4',
    grassBottom: '#A6CFB9',
    soilColor: '#967F8B',
    accentColor: '#B68CE2',
    unlockRequirement: 'Reach Level 6',
    starter: false,
  },
];

export const STAGE_LABELS: Record<PlantStage, string> = {
  1: 'Seed',
  2: 'Sprout',
  3: 'Growing',
  4: 'Budding',
  5: 'Blooming',
};

export function progressToStage(progress: number): PlantStage {
  const clamped = Math.max(0, Math.min(100, progress));
  if (clamped >= 100) return 5;
  if (clamped >= 50) return 4;
  if (clamped >= 25) return 3;
  if (clamped >= 1) return 2;
  return 1;
}

export function getLevelForPoints(points: number): GardenLevelMeta {
  let current = GARDEN_LEVELS[0];
  for (const lvl of GARDEN_LEVELS) {
    if (points >= lvl.minPoints) {
      current = lvl;
    }
  }
  return current;
}

export function createInitialGrowthGardenState(todayKey: string): GrowthGardenState {
  return {
    gardenName: 'My Cozy Garden',
    growthPoints: 0,
    level: 1,
    theme: 'cozy-cottage',
    showButterflies: true,
    animationsEnabled: true,
    plants: [],
    unlockedSpecies: ['pink-daisy', 'strawberry', 'lavender', 'sunflower', 'pink-tulip', 'sakura'],
    unlockedDecorations: ['wooden-fence', 'butterfly'],
    placedDecorations: [],
    unlockedThemes: ['cozy-cottage'],
    achievements: [],
    awardedActivityIds: [],
    weeklyPoints: {},
    monthlyPoints: {},
    lastVisitDate: todayKey,
    totalBloomedCount: 0,
    completedGoalsCount: 0,
    journalEntriesCount: 0,
  };
}

const LEVEL_ID_MAP: Record<number, { name: string; rewardText: string }> = {
  1: { name: 'Benih Kecil', rewardText: 'Taman Awal & Pagar Kayu' },
  2: { name: 'Taman Tunas', rewardText: 'Rumah Burung & Tema Taman Matcha' },
  3: { name: 'Padang Hangat', rewardText: 'Bangku Kayu & Dekorasi Kupu-kupu' },
  4: { name: 'Taman Mekar', rewardText: 'Kolam Taman & Tema Lavender' },
  5: { name: 'Taman Ajaib', rewardText: 'Rumah Jamur & Lampu Peri' },
  6: { name: 'Surga Memukau', rewardText: 'Gerbang Bunga & Tema Peri Ajaib' },
};

const PLANT_ID_MAP: Record<
  string,
  { name: string; suggestedFor: string; unlockRequirement: string; description: string }
> = {
  'pink-daisy': {
    name: 'Daisy Merah Muda',
    suggestedFor: 'Minum air & perawatan diri harian',
    unlockRequirement: 'Tanaman awal',
    description: 'Kelopak merah muda manis yang menceriakan setiap pagi.',
  },
  strawberry: {
    name: 'Stroberi',
    suggestedFor: 'Menabung & target anggaran',
    unlockRequirement: 'Tanaman awal',
    description: 'Bunga putih mungil yang matang menjadi buah stroberi manis.',
  },
  lavender: {
    name: 'Lavender',
    suggestedFor: 'Membaca buku & rutinitas tenang',
    unlockRequirement: 'Tanaman awal',
    description: 'Tangkai ungu harum untuk fokus yang damai.',
  },
  sunflower: {
    name: 'Bunga Matahari',
    suggestedFor: 'Olahraga & gerak sehat',
    unlockRequirement: 'Tanaman awal',
    description: 'Kelopak keemasan hangat yang selalu menghadap mentari.',
  },
  'pink-tulip': {
    name: 'Tulip Merah Muda',
    suggestedFor: 'Belajar & menguasai keterampilan baru',
    unlockRequirement: 'Tanaman awal',
    description: 'Bunga cangkir lembut untuk kemajuan yang stabil.',
  },
  sakura: {
    name: 'Sakura',
    suggestedFor: 'Menulis jurnal harian & refleksi',
    unlockRequirement: 'Tanaman awal',
    description: 'Kelopak sakura lembut yang berhembus bersama angin pagi.',
  },
  'rainbow-daisy': {
    name: 'Daisy Pelangi',
    suggestedFor: 'Konsistensi & rangkaian kebiasaan',
    unlockRequirement: 'Konsisten kebiasaan 7 hari berturut-turut',
    description: 'Kelopak pelangi pastel hasil ketekunan yang lembut.',
  },
  'crystal-rose': {
    name: 'Mawar Kristal',
    suggestedFor: 'Dedikasi mendalam',
    unlockRequirement: 'Kebiasaan 30 hari atau Level 5',
    description: 'Mawar embun berkilau yang memancarkan cahaya pagi.',
  },
  'golden-sunflower': {
    name: 'Bunga Matahari Emas',
    suggestedFor: 'Pencapai target',
    unlockRequirement: 'Selesaikan 10 target',
    description: 'Mekaran emas cemerlang merayakan target yang tercapai.',
  },
  moonflower: {
    name: 'Bunga Bulan',
    suggestedFor: 'Jurnal penuh kesadaran',
    unlockRequirement: 'Tulis 50 entri jurnal harian',
    description: 'Bunga langka bercahaya lembut saat senja tiba.',
  },
};

const DECOR_ID_MAP: Record<string, { name: string; unlockRequirement: string; description: string }> = {
  'wooden-fence': {
    name: 'Pagar Kayu',
    unlockRequirement: 'Awal / Level 1',
    description: 'Pagar kayu putih hangat yang mengelilingi tamanmu.',
  },
  butterfly: {
    name: 'Kupu-kupu',
    unlockRequirement: 'Awal / Level 1',
    description: 'Kupu-kupu pastel lembut yang menari di atas bunga.',
  },
  birdhouse: {
    name: 'Rumah Burung',
    unlockRequirement: 'Capai Level 2 (Taman Tunas)',
    description: 'Rumah burung kayu pastel mungil untuk tamu pagi.',
  },
  'wooden-bench': {
    name: 'Bangku Kayu',
    unlockRequirement: 'Capai Level 3 (Padang Hangat)',
    description: 'Bangku taman tenang untuk beristirahat dan membaca buku.',
  },
  'picnic-table': {
    name: 'Meja Piknik',
    unlockRequirement: 'Mekarkan 3 tanaman',
    description: 'Taplak kotak-kotak dan cangkir teh siap untuk piknik cerah.',
  },
  'garden-pond': {
    name: 'Kolam Taman',
    unlockRequirement: 'Capai Level 4 (Taman Mekar)',
    description: 'Kolam kecil yang damai dengan daun teratai.',
  },
  'garden-fountain': {
    name: 'Air Mancur Taman',
    unlockRequirement: 'Selesaikan 3 target',
    description: 'Air mancur batu berdesir lembut di padang rumput.',
  },
  'mushroom-house': {
    name: 'Rumah Jamur',
    unlockRequirement: 'Capai Level 5 (Taman Ajaib)',
    description: 'Pondok jamur polkadot yang penuh pesona.',
  },
  'fairy-lights': {
    name: 'Lampu Peri',
    unlockRequirement: 'Capai Level 5 (Taman Ajaib)',
    description: 'Untaian lampu hangat yang menerangi seluruh taman.',
  },
  'flower-arch': {
    name: 'Gerbang Bunga',
    unlockRequirement: 'Capai Level 6 (Surga Memukau)',
    description: 'Gerbang bunga pastel rimbun menyambut setiap mekaran.',
  },
};

const THEME_ID_MAP: Record<string, { name: string; unlockRequirement: string }> = {
  'cozy-cottage': { name: 'Taman Pondok Hangat', unlockRequirement: 'Tema awal' },
  matcha: { name: 'Taman Matcha', unlockRequirement: 'Capai Level 2' },
  strawberry: { name: 'Taman Stroberi', unlockRequirement: 'Capai Level 3' },
  lavender: { name: 'Taman Lavender', unlockRequirement: 'Capai Level 4' },
  sakura: { name: 'Taman Sakura', unlockRequirement: 'Capai Level 5' },
  'magical-fairy': { name: 'Taman Peri Ajaib', unlockRequirement: 'Capai Level 6' },
};

export function getLevelName(lvl: GardenLevelMeta, lang: string): string {
  return lang === 'id' ? LEVEL_ID_MAP[lvl.level]?.name ?? lvl.name : lvl.name;
}

export function getLevelRewardText(lvl: GardenLevelMeta, lang: string): string {
  return lang === 'id' ? LEVEL_ID_MAP[lvl.level]?.rewardText ?? lvl.rewardText : lvl.rewardText;
}

export function getPlantText(sp: PlantSpeciesMeta, lang: string) {
  if (lang !== 'id') return sp;
  const tr = PLANT_ID_MAP[sp.id];
  return tr ? { ...sp, ...tr } : sp;
}

export function getDecorText(dec: DecorationMeta, lang: string) {
  if (lang !== 'id') return dec;
  const tr = DECOR_ID_MAP[dec.id];
  return tr ? { ...dec, ...tr } : dec;
}

export function getThemeText(th: GardenThemeMeta, lang: string) {
  if (lang !== 'id') return th;
  const tr = THEME_ID_MAP[th.id];
  return tr ? { ...th, ...tr } : th;
}

export function getRarityLabel(rarity: string, lang: string): string {
  if (lang !== 'id') return rarity;
  if (rarity === 'all') return 'Semua';
  if (rarity === 'common') return 'Umum';
  if (rarity === 'rare') return 'Langka';
  if (rarity === 'epic') return 'Epik';
  if (rarity === 'legendary') return 'Legendaris';
  return rarity;
}

