export type GrowthSubTab =
  | 'garden'
  | 'collection'
  | 'decorations'
  | 'rewards'
  | 'progress'
  | 'settings';

export type PlantSpeciesId =
  | 'pink-daisy'
  | 'strawberry'
  | 'lavender'
  | 'sunflower'
  | 'pink-tulip'
  | 'sakura'
  | 'rainbow-daisy'
  | 'crystal-rose'
  | 'golden-sunflower'
  | 'moonflower';

export type PlantRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type PlantStage = 1 | 2 | 3 | 4 | 5;

export type GardenThemeId =
  | 'cozy-cottage'
  | 'matcha'
  | 'strawberry'
  | 'lavender'
  | 'sakura'
  | 'magical-fairy';

export type DecorationId =
  | 'wooden-bench'
  | 'birdhouse'
  | 'garden-fountain'
  | 'mushroom-house'
  | 'fairy-lights'
  | 'wooden-fence'
  | 'butterfly'
  | 'garden-pond'
  | 'picnic-table'
  | 'flower-arch';

export interface PlantSpeciesMeta {
  id: PlantSpeciesId;
  name: string;
  rarity: PlantRarity;
  starter: boolean;
  suggestedFor: string;
  unlockRequirement: string;
  accentColor: string;
  petalColor: string;
  description: string;
}

export interface DecorationMeta {
  id: DecorationId;
  name: string;
  unlockRequirement: string;
  unlockLevel?: number;
  description: string;
}

export interface GardenThemeMeta {
  id: GardenThemeId;
  name: string;
  skyTop: string;
  skyBottom: string;
  grassTop: string;
  grassBottom: string;
  soilColor: string;
  accentColor: string;
  unlockRequirement: string;
  starter: boolean;
}

export interface GardenLevelMeta {
  level: number;
  name: string;
  minPoints: number;
  nextPoints: number | null;
  rewardText: string;
  unlockDecoration?: DecorationId;
  unlockTheme?: GardenThemeId;
}

export interface PlantedItem {
  id: string;
  speciesId: PlantSpeciesId;
  customName?: string;
  linkedGoalId?: string;
  linkedGoalTitle?: string;
  progress: number; // 0..100
  stage: PlantStage;
  plantedAt: string;
  bloomingAt?: string;
  plotIndex: number;
}

export interface DecorationPlacement {
  slotIndex: number;
  decorationId: DecorationId;
}

export interface GardenAchievement {
  id: string;
  title: string;
  description: string;
  rewardLabel: string;
  unlockedAt: string;
  type: 'level' | 'bloom' | 'streak' | 'goal' | 'journal';
}

export interface GrowthGardenState {
  gardenName: string;
  growthPoints: number;
  level: number;
  theme: GardenThemeId;
  showButterflies: boolean;
  animationsEnabled: boolean;
  plants: PlantedItem[];
  unlockedSpecies: PlantSpeciesId[];
  unlockedDecorations: DecorationId[];
  placedDecorations: DecorationPlacement[];
  unlockedThemes: GardenThemeId[];
  achievements: GardenAchievement[];
  awardedActivityIds: string[];
  weeklyPoints: Record<string, number>;
  monthlyPoints: Record<string, number>;
  lastVisitDate: string;
  totalBloomedCount: number;
  completedGoalsCount: number;
  journalEntriesCount: number;
}
