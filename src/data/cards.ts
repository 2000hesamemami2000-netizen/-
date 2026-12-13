import { AnimalCard, CardStats, Rarity, RealmId, RealmMeta, StatKey } from '../types/game';

export const STAT_LIST: { key: StatKey; nameFa: string; nameEn: string; shortFa: string }[] = [
  { key: 'power', nameFa: 'قدرت', nameEn: 'Power', shortFa: 'قدرت' },
  { key: 'speed', nameFa: 'سرعت', nameEn: 'Speed', shortFa: 'سرعت' },
  { key: 'intelligence', nameFa: 'هوش', nameEn: 'Intelligence', shortFa: 'هوش' },
  { key: 'vision', nameFa: 'بینایی', nameEn: 'Vision', shortFa: 'بینایی' },
  { key: 'hearing', nameFa: 'شنوایی', nameEn: 'Hearing', shortFa: 'شنوایی' },
  { key: 'smell', nameFa: 'بویایی', nameEn: 'Smell', shortFa: 'بویایی' },
  { key: 'size', nameFa: 'جثه', nameEn: 'Size', shortFa: 'جثه' },
  { key: 'defense', nameFa: 'دفاع', nameEn: 'Defense', shortFa: 'دفاع' },
];

export const STAT_META_MAP: Record<StatKey, { nameFa: string; nameEn: string }> = {
  power: { nameFa: 'قدرت', nameEn: 'Power' },
  speed: { nameFa: 'سرعت', nameEn: 'Speed' },
  intelligence: { nameFa: 'هوش', nameEn: 'Intelligence' },
  vision: { nameFa: 'بینایی', nameEn: 'Vision' },
  hearing: { nameFa: 'شنوایی', nameEn: 'Hearing' },
  smell: { nameFa: 'بویایی', nameEn: 'Smell' },
  size: { nameFa: 'جثه', nameEn: 'Size' },
  defense: { nameFa: 'دفاع', nameEn: 'Defense' },
};

export const REALM_META: Record<RealmId, RealmMeta> = {
  AQUA_DOMINION: {
    id: 'AQUA_DOMINION',
    nameFa: 'تاجداران ژرفا',
    nameEn: 'AQUA DOMINION',
    categoryFa: 'آبزیان',
    specialTraitTitleFa: 'حسگر اعماق',
    specialTraitDescFa: 'توانایی شناسایی موجودات و تهدیدها در محیط زیر آب',
    primaryHex: '#0D4F6B',
    secondaryHex: '#062738',
    accentHex: '#38BDF8',
    badgeBgClass: 'text-sky-300',
  },
  TITAN_CLAN: {
    id: 'TITAN_CLAN',
    nameFa: 'غولان زمین',
    nameEn: 'TITAN CLAN',
    categoryFa: 'پستانداران',
    specialTraitTitleFa: 'غریزه شکار',
    specialTraitDescFa: 'توانایی تشخیص و دنبال کردن هدف در نبردهای زمینی',
    primaryHex: '#7A3E12',
    secondaryHex: '#361A07',
    accentHex: '#F59E0B',
    badgeBgClass: 'text-amber-300',
  },
  SKY_LEGION: {
    id: 'SKY_LEGION',
    nameFa: 'سایه‌بالان آسمان',
    nameEn: 'SKY LEGION',
    categoryFa: 'پرندگان',
    specialTraitTitleFa: 'دقت شکار',
    specialTraitDescFa: 'توانایی حمله دقیق از فاصله یا ارتفاع زیاد',
    primaryHex: '#1D4E5F',
    secondaryHex: '#0D2733',
    accentHex: '#93C5FD',
    badgeBgClass: 'text-blue-200',
  },
  ANCIENT_ARMOR: {
    id: 'ANCIENT_ARMOR',
    nameFa: 'زره پوشان باستان',
    nameEn: 'ANCIENT ARMOR',
    categoryFa: 'خزندگان',
    specialTraitTitleFa: 'زره طبیعی',
    specialTraitDescFa: 'توانایی مقاومت بالا در برابر حملات سنگین',
    primaryHex: '#25522B',
    secondaryHex: '#102914',
    accentHex: '#84CC16',
    badgeBgClass: 'text-lime-300',
  },
  MYTHIC_LEGENDS: {
    id: 'MYTHIC_LEGENDS',
    nameFa: 'سایه‌زادگان افسانه',
    nameEn: 'MYTHIC LEGENDS',
    categoryFa: 'افسانه‌ای',
    specialTraitTitleFa: 'قدرت جادویی',
    specialTraitDescFa: 'قابلیت استفاده از نیروهای غیرطبیعی مثل آتش، یخ، باززایی و سایه',
    primaryHex: '#5B1E4E',
    secondaryHex: '#280B24',
    accentHex: '#F472B6',
    badgeBgClass: 'text-rose-300',
  },
};

export const RARITY_META: Record<
  Rarity,
  { nameFa: string; rangeFa: string; colorHex: string; borderHex: string; textClass: string }
> = {
  Common: {
    nameFa: 'معمولی',
    rangeFa: '۰ تا ۵۹',
    colorHex: '#94A3B8',
    borderHex: '#64748B',
    textClass: 'text-slate-300',
  },
  Uncommon: {
    nameFa: 'غیرمعمول',
    rangeFa: '۶۰ تا ۶۹',
    colorHex: '#34D399',
    borderHex: '#10B981',
    textClass: 'text-emerald-300',
  },
  Rare: {
    nameFa: 'کمیاب',
    rangeFa: '۷۰ تا ۷۹',
    colorHex: '#38BDF8',
    borderHex: '#0284C7',
    textClass: 'text-sky-300',
  },
  Epic: {
    nameFa: 'حماسی',
    rangeFa: '۸۰ تا ۸۹',
    colorHex: '#C084FC',
    borderHex: '#9333EA',
    textClass: 'text-purple-300',
  },
  Legendary: {
    nameFa: 'افسانه‌ای',
    rangeFa: '۹۰ تا ۱۰۰',
    colorHex: '#FBBF24',
    borderHex: '#D97706',
    textClass: 'text-amber-300',
  },
};

export function computeRarity(average: number): Rarity {
  if (average >= 90) return 'Legendary';
  if (average >= 80) return 'Epic';
  if (average >= 70) return 'Rare';
  if (average >= 60) return 'Uncommon';
  return 'Common';
}

function buildCard(
  index: number,
  id: string,
  nameFa: string,
  nameEn: string,
  realm: RealmId,
  isExtinct: boolean,
  power: number,
  speed: number,
  intelligence: number,
  vision: number,
  hearing: number,
  smell: number,
  size: number,
  defense: number
): AnimalCard {
  const stats: CardStats = {
    power,
    speed,
    intelligence,
    vision,
    hearing,
    smell,
    size,
    defense,
  };
  const sum = power + speed + intelligence + vision + hearing + smell + size + defense;
  const average = Math.round((sum / 8) * 10) / 10;
  return {
    id,
    index,
    nameFa,
    nameEn,
    realm,
    isExtinct,
    stats,
    average,
    rarity: computeRarity(average),
  };
}

export const ALL_CARDS: AnimalCard[] = [
  // 1. تاجداران ژرفا (AQUA DOMINION) — 12 Cards
  buildCard(1, 'great_white_shark', 'کوسه سفید', 'Great White Shark', 'AQUA_DOMINION', false, 88, 78, 55, 82, 70, 95, 82, 72),
  buildCard(2, 'blue_whale', 'نهنگ آبی', 'Blue Whale', 'AQUA_DOMINION', false, 75, 62, 65, 78, 88, 80, 100, 80),
  buildCard(3, 'orca', 'اورکا', 'Orca', 'AQUA_DOMINION', false, 92, 88, 94, 90, 92, 88, 88, 82),
  buildCard(4, 'bottlenose_dolphin', 'دلفین بینی‌بطری', 'Bottlenose Dolphin', 'AQUA_DOMINION', false, 58, 90, 96, 92, 95, 85, 48, 55),
  buildCard(5, 'giant_octopus', 'اختاپوس غول‌پیکر', 'Giant Octopus', 'AQUA_DOMINION', false, 62, 45, 98, 85, 70, 80, 65, 58),
  buildCard(6, 'sailfish', 'ماهی بادبان', 'Sailfish', 'AQUA_DOMINION', false, 55, 100, 45, 88, 65, 50, 45, 42),
  buildCard(7, 'swordfish', 'شمشیرماهی', 'Swordfish', 'AQUA_DOMINION', false, 82, 92, 48, 85, 65, 55, 68, 60),
  buildCard(8, 'sawfish', 'اره‌ماهی', 'Sawfish', 'AQUA_DOMINION', false, 75, 62, 55, 65, 80, 82, 75, 72),
  buildCard(9, 'megalodon', 'مگالودون', 'Megalodon', 'AQUA_DOMINION', true, 100, 72, 48, 80, 65, 90, 100, 88),
  buildCard(10, 'pliosaur', 'پلیوسور', 'Pliosaur', 'AQUA_DOMINION', true, 98, 70, 52, 75, 62, 65, 92, 90),
  buildCard(11, 'giant_ammonite', 'آمونیت غول‌پیکر', 'Giant Ammonite', 'AQUA_DOMINION', true, 35, 28, 35, 48, 40, 42, 75, 72),
  buildCard(12, 'narwhal', 'ناروال', 'Narwhal', 'AQUA_DOMINION', false, 52, 68, 72, 88, 82, 75, 62, 58),

  // 2. غولان زمین (TITAN CLAN) — 12 Cards
  buildCard(13, 'lion', 'شیر', 'Lion', 'TITAN_CLAN', false, 90, 82, 72, 82, 72, 85, 88, 78),
  buildCard(14, 'tiger', 'ببر', 'Tiger', 'TITAN_CLAN', false, 94, 88, 75, 88, 68, 92, 82, 75),
  buildCard(15, 'african_elephant', 'فیل آفریقایی', 'African Elephant', 'TITAN_CLAN', false, 98, 48, 88, 82, 88, 78, 100, 95),
  buildCard(16, 'gray_wolf', 'گرگ خاکستری', 'Gray Wolf', 'TITAN_CLAN', false, 78, 88, 82, 78, 88, 98, 62, 72),
  buildCard(17, 'polar_bear', 'خرس قطبی', 'Polar Bear', 'TITAN_CLAN', false, 96, 72, 78, 82, 78, 92, 94, 88),
  buildCard(18, 'gorilla', 'گوریل', 'Gorilla', 'TITAN_CLAN', false, 92, 55, 90, 82, 78, 72, 90, 88),
  buildCard(19, 'cheetah', 'یوزپلنگ', 'Cheetah', 'TITAN_CLAN', false, 75, 100, 62, 88, 65, 78, 65, 55),
  buildCard(20, 'hippopotamus', 'اسب آبی', 'Hippopotamus', 'TITAN_CLAN', false, 94, 52, 58, 68, 72, 78, 92, 94),
  buildCard(21, 'woolly_mammoth', 'ماموت پشمالو', 'Woolly Mammoth', 'TITAN_CLAN', true, 96, 48, 72, 72, 82, 78, 98, 92),
  buildCard(22, 'saber_tooth_tiger', 'ببر دندان‌خنجری', 'Saber-Tooth Tiger', 'TITAN_CLAN', true, 98, 82, 62, 78, 65, 90, 78, 82),
  buildCard(23, 'dire_wolf', 'گرگ وحشت', 'Dire Wolf', 'TITAN_CLAN', true, 88, 78, 65, 75, 82, 92, 78, 78),
  buildCard(24, 'woolly_rhino', 'کرگدن پشمالو', 'Woolly Rhinoceros', 'TITAN_CLAN', true, 96, 52, 55, 68, 70, 75, 94, 98),

  // 3. سایه‌بالان آسمان (SKY LEGION) — 12 Cards
  buildCard(25, 'golden_eagle', 'عقاب طلایی', 'Golden Eagle', 'SKY_LEGION', false, 78, 92, 78, 100, 82, 75, 62, 65),
  buildCard(26, 'peregrine_falcon', 'شاهین بحری', 'Peregrine Falcon', 'SKY_LEGION', false, 68, 100, 72, 98, 78, 68, 45, 52),
  buildCard(27, 'great_owl', 'جغد بزرگ', 'Great Owl', 'SKY_LEGION', false, 48, 62, 82, 92, 100, 88, 48, 58),
  buildCard(28, 'raven', 'کلاغ', 'Raven', 'SKY_LEGION', false, 42, 72, 98, 88, 85, 82, 38, 48),
  buildCard(29, 'ostrich', 'شترمرغ', 'Ostrich', 'SKY_LEGION', false, 78, 88, 62, 82, 68, 72, 82, 72),
  buildCard(30, 'cassowary', 'کاسواری', 'Cassowary', 'SKY_LEGION', false, 88, 72, 58, 75, 68, 62, 78, 85),
  buildCard(31, 'pelican', 'پلیکان', 'Pelican', 'SKY_LEGION', false, 42, 65, 58, 78, 65, 55, 72, 58),
  buildCard(32, 'albatross', 'آلباتروس', 'Albatross', 'SKY_LEGION', false, 45, 88, 68, 90, 78, 62, 75, 62),
  buildCard(33, 'moa', 'موآ', 'Moa', 'SKY_LEGION', true, 82, 48, 52, 65, 58, 55, 88, 78),
  buildCard(34, 'dodo', 'دودو', 'Dodo', 'SKY_LEGION', true, 32, 28, 35, 52, 45, 42, 48, 42),
  buildCard(35, 'terror_bird', 'پرنده وحشت', 'Terror Bird', 'SKY_LEGION', true, 96, 82, 58, 78, 65, 72, 92, 82),
  buildCard(36, 'elephant_bird', 'فیل‌مرغ', 'Elephant Bird', 'SKY_LEGION', true, 90, 42, 45, 58, 52, 48, 100, 82),

  // 4. زره پوشان باستان (ANCIENT ARMOR) — 12 Cards
  buildCard(37, 'komodo_dragon', 'اژدهای کومودو', 'Komodo Dragon', 'ANCIENT_ARMOR', false, 88, 62, 62, 78, 68, 90, 78, 92),
  buildCard(38, 'nile_crocodile', 'تمساح نیل', 'Nile Crocodile', 'ANCIENT_ARMOR', false, 96, 58, 58, 75, 72, 88, 92, 96),
  buildCard(39, 'anaconda', 'آناکوندا', 'Anaconda', 'ANCIENT_ARMOR', false, 90, 48, 55, 62, 58, 82, 88, 82),
  buildCard(40, 'king_cobra', 'مار کبرا', 'King Cobra', 'ANCIENT_ARMOR', false, 62, 82, 68, 78, 72, 88, 42, 68),
  buildCard(41, 'giant_tortoise', 'لاک‌پشت غول‌پیکر', 'Giant Tortoise', 'ANCIENT_ARMOR', false, 48, 22, 55, 62, 48, 52, 90, 100),
  buildCard(42, 'marine_iguana', 'ایگوانای دریایی', 'Marine Iguana', 'ANCIENT_ARMOR', false, 42, 48, 45, 62, 48, 42, 48, 62),
  buildCard(43, 'python', 'مار پیتون', 'Python', 'ANCIENT_ARMOR', false, 82, 52, 55, 62, 58, 78, 82, 78),
  buildCard(44, 'gecko', 'گکو', 'Gecko', 'ANCIENT_ARMOR', false, 18, 82, 52, 78, 65, 58, 12, 42),
  buildCard(45, 'mosasaurus', 'موساسور', 'Mosasaurus', 'ANCIENT_ARMOR', true, 100, 78, 55, 82, 68, 72, 98, 92),
  buildCard(46, 'deinosuchus', 'داینوسوچوس', 'Deinosuchus', 'ANCIENT_ARMOR', true, 100, 48, 52, 72, 68, 82, 100, 100),
  buildCard(47, 'tyrannosaurus', 'تیرانوسوروس', 'Tyrannosaurus', 'ANCIENT_ARMOR', true, 100, 82, 68, 82, 72, 85, 100, 96),
  buildCard(48, 'ankylosaurus', 'آنکیلوسور', 'Ankylosaurus', 'ANCIENT_ARMOR', true, 92, 38, 48, 62, 58, 62, 95, 100),

  // 5. سایه‌زادگان افسانه (MYTHIC LEGENDS) — 12 Cards
  buildCard(49, 'fire_dragon', 'اژدهای آتشین', 'Fire Dragon', 'MYTHIC_LEGENDS', false, 100, 82, 88, 92, 85, 90, 100, 100),
  buildCard(50, 'phoenix', 'ققنوس', 'Phoenix', 'MYTHIC_LEGENDS', false, 78, 100, 95, 100, 88, 90, 72, 100),
  buildCard(51, 'griffin', 'گریفین', 'Griffin', 'MYTHIC_LEGENDS', false, 92, 92, 82, 100, 82, 78, 88, 92),
  buildCard(52, 'hydra', 'هیدرا', 'Hydra', 'MYTHIC_LEGENDS', false, 100, 58, 72, 78, 75, 88, 100, 100),
  buildCard(53, 'unicorn', 'اسب تک‌شاخ', 'Unicorn', 'MYTHIC_LEGENDS', false, 72, 100, 90, 100, 88, 95, 78, 82),
  buildCard(54, 'kraken', 'کراکن', 'Kraken', 'MYTHIC_LEGENDS', false, 100, 42, 85, 88, 82, 92, 100, 98),
  buildCard(55, 'minotaur', 'مینوتور', 'Minotaur', 'MYTHIC_LEGENDS', false, 98, 62, 75, 72, 68, 78, 98, 95),
  buildCard(56, 'werewolf', 'گرگینه', 'Werewolf', 'MYTHIC_LEGENDS', false, 92, 95, 78, 88, 85, 100, 82, 88),
  buildCard(57, 'simurgh', 'سیمرغ', 'Simurgh', 'MYTHIC_LEGENDS', false, 92, 100, 98, 100, 95, 95, 92, 95),
  buildCard(58, 'basilisk', 'باسیلیسک', 'Basilisk', 'MYTHIC_LEGENDS', false, 88, 72, 85, 100, 78, 100, 72, 88),
  buildCard(59, 'ice_dragon', 'اژدهای یخی', 'Ice Dragon', 'MYTHIC_LEGENDS', false, 98, 72, 88, 92, 90, 88, 100, 100),
  buildCard(60, 'shadow_phoenix', 'ققنوس سایه', 'Shadow Phoenix', 'MYTHIC_LEGENDS', false, 88, 100, 100, 100, 95, 100, 75, 98),
];

export const CARD_BY_ID: Record<string, AnimalCard> = Object.fromEntries(
  ALL_CARDS.map((c) => [c.id, c])
);
