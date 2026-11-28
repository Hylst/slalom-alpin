import { ShopItem } from '../types/game';

export const SHOP_ITEMS: ShopItem[] = [
  // COMBINAISONS
  {
    id: 'suit_default',
    name: 'Rookie Alpin',
    category: 'suit',
    price: 0,
    unlocked: true,
    icon: 'Shirt',
    previewColor: '#38bdf8',
    description: 'Combinaison standard, fiable et chaude pour débuter.',
    statsBonus: { topSpeed: 1.0, turnHandling: 1.0, boostPower: 1.0 }
  },
  {
    id: 'suit_blaze',
    name: 'Flamme Infernale',
    category: 'suit',
    price: 250,
    unlocked: false,
    icon: 'Flame',
    previewColor: '#ef4444',
    description: 'Combinaison aérodynamique rouge. Réduit la résistance de l\'air.',
    statsBonus: { topSpeed: 1.08, turnHandling: 1.02, boostPower: 1.0 }
  },
  {
    id: 'suit_cyber',
    name: 'Cyber Néon 2077',
    category: 'suit',
    price: 600,
    unlocked: false,
    icon: 'Zap',
    previewColor: '#a855f7',
    description: 'Exo-combinaison polymère avec liserés néon. Contrôle de carre inégalé.',
    statsBonus: { topSpeed: 1.05, turnHandling: 1.15, boostPower: 1.1 }
  },
  {
    id: 'suit_gold',
    name: 'Champion Olympique Or',
    category: 'suit',
    price: 1500,
    unlocked: false,
    icon: 'Crown',
    previewColor: '#eab308',
    description: 'Tissée de fils d\'or véritable. Le summum du luxe alpin d\'élite.',
    statsBonus: { topSpeed: 1.15, turnHandling: 1.20, boostPower: 1.25 }
  },
  // SKIS
  {
    id: 'skis_default',
    name: 'Twin-Tips Croisière',
    category: 'skis',
    price: 0,
    unlocked: true,
    icon: 'TrendingUp',
    previewColor: '#ffffff',
    description: 'Skis polyvalents toutes-montagnes pour débutants.',
    statsBonus: { acceleration: 1.0, turnHandling: 1.0 }
  },
  {
    id: 'skis_slalom',
    name: 'Viper Edge Pro',
    category: 'skis',
    price: 300,
    unlocked: false,
    icon: 'Scissors',
    previewColor: '#22c55e',
    description: 'Skis de slalom ultra-rigides pour le passage de portes éclair.',
    statsBonus: { acceleration: 1.12, turnHandling: 1.15 }
  },
  {
    id: 'skis_rocket',
    name: 'Propulseurs Aéro',
    category: 'skis',
    price: 800,
    unlocked: false,
    icon: 'Rocket',
    previewColor: '#f97316',
    description: 'Micro-canaux de propulsion pour une puissance de saut maximale.',
    statsBonus: { acceleration: 1.25, topSpeed: 1.10 }
  },
  {
    id: 'skis_diamond',
    name: 'Glisseurs Diamant',
    category: 'skis',
    price: 2000,
    unlocked: false,
    icon: 'Gem',
    previewColor: '#06b6d4',
    description: 'Carres revêtues de diamant. Ignore totalement le verglas.',
    statsBonus: { acceleration: 1.30, turnHandling: 1.35, topSpeed: 1.20 }
  },
  // TRAÎNÉES DE NEIGE
  {
    id: 'spray_default',
    name: 'Poudreuse Blanche',
    category: 'spray',
    price: 0,
    unlocked: true,
    icon: 'CloudRain',
    previewColor: '#f8fafc',
    description: 'Classique poudreuse alpine soulevée par vos carres.'
  },
  {
    id: 'spray_sparkle',
    name: 'Étoiles Scintillantes',
    category: 'spray',
    price: 200,
    unlocked: false,
    icon: 'Sparkles',
    previewColor: '#38bdf8',
    description: 'Cristaux chatoyants qui brillent au soleil.'
  },
  {
    id: 'spray_flame',
    name: 'Traînée de Phénix',
    category: 'spray',
    price: 500,
    unlocked: false,
    icon: 'Flame',
    previewColor: '#f97316',
    description: 'Laissez une traînée de braises incandescentes derrière vous !'
  },
  {
    id: 'spray_rainbow',
    name: 'Arc-en-Ciel Prismatique',
    category: 'spray',
    price: 1000,
    unlocked: false,
    icon: 'Palette',
    previewColor: 'linear-gradient(90deg, #ef4444, #eab308, #22c55e, #38bdf8, #a855f7)',
    description: 'Une traînée multicolore époustouflante qui impressionne !'
  }
];
