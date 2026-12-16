export interface PaletteSwatch {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  cssVar: string;
  role: string;
  usedIn: CharacterId[];
}

export type CharacterId = 'santa' | 'snowman' | 'tree' | 'reindeer';

export type AnimationPose =
  | 'idle'
  | 'walk'
  | 'run'
  | 'wave'
  | 'jump'
  | 'dance'
  | 'celebrate'
  | 'sleep';

export type ExpressionId = 'smile' | 'happy' | 'surprised' | 'blink' | 'sleepy';

export type DecorativeId =
  | 'snowflake'
  | 'sparkles'
  | 'gift'
  | 'candycane'
  | 'ornament'
  | 'pinecone'
  | 'bell'
  | 'frostpuff'
  | 'gloworb';

export type SceneId = 'santa-snowman' | 'tree-celebration' | 'reindeer-surprise' | 'gift-delivery';

export interface CharacterVariantOption {
  label: string;
  pose: AnimationPose;
  expression: ExpressionId;
}

export interface CharacterSpec {
  id: CharacterId;
  name: string;
  shortName: string;
  scalePercent: number;
  targetHeightPx: number;
  baseWidthRatio: number;
  traits: string[];
  description: string;
  paletteIds: string[];
  greetingText: string;
  variants: CharacterVariantOption[];
}

export const PALETTE_SWATCHES: PaletteSwatch[] = [
  {
    id: 'warm-ink',
    name: 'Warm Ink',
    hex: '#3A261E',
    rgb: '58, 38, 30',
    cssVar: '--color-ink',
    role: 'Единый контур персонажей',
    usedIn: ['santa', 'snowman', 'tree', 'reindeer'],
  },
  {
    id: 'santa-crimson',
    name: 'Santa Crimson',
    hex: '#A82A2A',
    rgb: '168, 42, 42',
    cssVar: '--color-crimson',
    role: 'Костюм Санты, лента оленя',
    usedIn: ['santa', 'reindeer', 'tree', 'snowman'],
  },
  {
    id: 'cozy-fur-cream',
    name: 'Cozy Fur Cream',
    hex: '#F3E3C3',
    rgb: '243, 227, 195',
    cssVar: '--color-cream',
    role: 'Меховая отделка, тёплый блик',
    usedIn: ['santa', 'snowman', 'reindeer'],
  },
  {
    id: 'snowball-white',
    name: 'Snowball White',
    hex: '#FAF8F4',
    rgb: '250, 248, 244',
    cssVar: '--color-snow',
    role: 'Снеговик, борода, снежинки',
    usedIn: ['santa', 'snowman', 'tree', 'reindeer'],
  },
  {
    id: 'pine-forest',
    name: 'Pine Forest',
    hex: '#5D823A',
    rgb: '93, 130, 58',
    cssVar: '--color-pine',
    role: 'Хвоя ёлочки, полоски шарфа',
    usedIn: ['tree', 'snowman'],
  },
  {
    id: 'reindeer-amber',
    name: 'Reindeer Amber',
    hex: '#B67845',
    rgb: '182, 120, 69',
    cssVar: '--color-amber',
    role: 'Шерсть оленя, мешок подарков',
    usedIn: ['reindeer', 'santa', 'tree'],
  },
  {
    id: 'starlight-gold',
    name: 'Starlight Gold',
    hex: '#F5B841',
    rgb: '245, 184, 65',
    cssVar: '--color-gold',
    role: 'Звезда, колокольчик, огоньки',
    usedIn: ['tree', 'reindeer', 'santa'],
  },
  {
    id: 'carrot-blush',
    name: 'Carrot & Blush',
    hex: '#E87138',
    rgb: '232, 113, 56',
    cssVar: '--color-blush',
    role: 'Нос-морковка и тёплый румянец',
    usedIn: ['snowman', 'santa', 'reindeer'],
  },
];

export const CHARACTER_SPECS: CharacterSpec[] = [
  {
    id: 'santa',
    name: 'Санта-Клаус',
    shortName: 'Санта',
    scalePercent: 100,
    targetHeightPx: 420,
    baseWidthRatio: 0.78,
    traits: ['Добродушный', 'Энергичный', 'Забавный', 'Немного неуклюжий'],
    description: 'Пухлый сказочный Санта с большой белой бородой, меховой отделкой и мягким мешком подарков.',
    paletteIds: ['warm-ink', 'santa-crimson', 'cozy-fur-cream', 'snowball-white', 'reindeer-amber', 'starlight-gold', 'carrot-blush'],
    greetingText: 'Хо-хо-хо! Пусть рабочий стол светится уютом!',
    variants: [
      { label: 'Стоит и улыбается', pose: 'idle', expression: 'smile' },
      { label: 'Идёт', pose: 'walk', expression: 'smile' },
      { label: 'Машет рукой', pose: 'wave', expression: 'happy' },
      { label: 'Несёт мешок подарков', pose: 'walk', expression: 'happy' },
      { label: 'Наклоняется / приседает', pose: 'jump', expression: 'smile' },
      { label: 'Удивляется', pose: 'idle', expression: 'surprised' },
      { label: 'Сидит и отдыхает', pose: 'sleep', expression: 'sleepy' },
    ],
  },
  {
    id: 'snowman',
    name: 'Снеговик',
    shortName: 'Снеговик',
    scalePercent: 90,
    targetHeightPx: 380,
    baseWidthRatio: 0.74,
    traits: ['Весёлый', 'Дружелюбный', 'Наивный', 'Любит Санту'],
    description: 'Три округлых снежных кома, полосатый шарф Pine Forest, шляпа и ярко-морковный нос.',
    paletteIds: ['warm-ink', 'snowball-white', 'pine-forest', 'santa-crimson', 'carrot-blush', 'cozy-fur-cream'],
    greetingText: 'Хрустящего снега и тёплого чая у монитора!',
    variants: [
      { label: 'Стоит и улыбается', pose: 'idle', expression: 'smile' },
      { label: 'Идёт', pose: 'walk', expression: 'smile' },
      { label: 'Машет веточкой', pose: 'wave', expression: 'happy' },
      { label: 'Радуется', pose: 'celebrate', expression: 'happy' },
      { label: 'Удивляется', pose: 'idle', expression: 'surprised' },
      { label: 'Танцует', pose: 'dance', expression: 'happy' },
      { label: 'Смешно покачивается', pose: 'jump', expression: 'surprised' },
    ],
  },
  {
    id: 'tree',
    name: 'Ёлочка',
    shortName: 'Ёлочка',
    scalePercent: 80,
    targetHeightPx: 340,
    baseWidthRatio: 0.78,
    traits: ['Скромная', 'Миловидная', 'Застенчивая', 'Любит внимание'],
    description: 'Маленькая живая рождественская ёлочка с глазами, тёплыми огоньками и звездой на макушке.',
    paletteIds: ['warm-ink', 'pine-forest', 'starlight-gold', 'santa-crimson', 'reindeer-amber', 'snowball-white'],
    greetingText: 'Огоньки зажглись — время зимних чудес!',
    variants: [
      { label: 'Обычная поза', pose: 'idle', expression: 'smile' },
      { label: 'Радостная поза', pose: 'celebrate', expression: 'happy' },
      { label: 'Лёгкое покачивание', pose: 'dance', expression: 'smile' },
      { label: 'Моргание', pose: 'idle', expression: 'blink' },
      { label: 'Сияние огоньков', pose: 'wave', expression: 'happy' },
      { label: 'Удивление', pose: 'jump', expression: 'surprised' },
    ],
  },
  {
    id: 'reindeer',
    name: 'Оленёнок',
    shortName: 'Оленёнок',
    scalePercent: 75,
    targetHeightPx: 315,
    baseWidthRatio: 0.78,
    traits: ['Любопытный', 'Игривый', 'Подвижный', 'Озорной'],
    description: 'Маленький северный олень с мягкой шерстью Reindeer Amber, красной лентой и золотым бубенцом.',
    paletteIds: ['warm-ink', 'reindeer-amber', 'cozy-fur-cream', 'santa-crimson', 'starlight-gold', 'carrot-blush', 'snowball-white'],
    greetingText: 'Бубенец звенит — подарки уже в пути!',
    variants: [
      { label: 'Стоит', pose: 'idle', expression: 'smile' },
      { label: 'Бежит', pose: 'run', expression: 'happy' },
      { label: 'Прыгает', pose: 'jump', expression: 'happy' },
      { label: 'Поворачивает голову', pose: 'wave', expression: 'surprised' },
      { label: 'Радуется', pose: 'celebrate', expression: 'happy' },
      { label: 'Сидит / отдыхает', pose: 'sleep', expression: 'sleepy' },
    ],
  },
];

export const DRAWING_RULES = [
  {
    id: 'outline',
    title: 'Контур и силуэт',
    items: [
      {
        lead: 'Живой тушевой контур #3A261E',
        body: 'толщина 2.5–3.5 px при высоте персонажа 512 px.',
      },
      {
        lead: 'Мягкие округлые формы без острых углов',
        body: 'читаемый силуэт даже при уменьшении до 128–256 px.',
      },
      {
        lead: 'Глаза с крупным белым бликом',
        body: 'и тёмно-коричневой радужкой для тёплого «мультяшного» взгляда.',
      },
    ],
  },
  {
    id: 'lighting',
    title: 'Свет, фактура и оверлей',
    items: [
      {
        lead: 'Лёгкая акварельно-карандашная зернистость',
        body: 'внутри заливок, мягкий верхний тёплый свет.',
      },
      {
        lead: 'Прозрачный альфа-канал вокруг силуэта',
        body: 'без фоновых плашек и жёстких теней.',
      },
      {
        lead: 'Унифицированные ячейки для sprite sheets',
        body: 'равный размер кадра, без рамок и подписей.',
      },
    ],
  },
];

export const ANIMATION_POSES: { id: AnimationPose; label: string; fpsDefault: 4 | 8 | 12 }[] = [
  { id: 'idle', label: 'Idle · Покой', fpsDefault: 4 },
  { id: 'walk', label: 'Walk · Ходьба', fpsDefault: 8 },
  { id: 'run', label: 'Run · Бег', fpsDefault: 12 },
  { id: 'wave', label: 'Wave · Приветствие', fpsDefault: 8 },
  { id: 'jump', label: 'Jump · Прыжок', fpsDefault: 8 },
  { id: 'dance', label: 'Dance · Танец', fpsDefault: 8 },
  { id: 'celebrate', label: 'Celebrate · Радость', fpsDefault: 8 },
  { id: 'sleep', label: 'Sleep · Отдых', fpsDefault: 4 },
];

export const EXPRESSION_OPTIONS: { id: ExpressionId; label: string }[] = [
  { id: 'smile', label: 'Улыбка' },
  { id: 'happy', label: 'Радость' },
  { id: 'surprised', label: 'Удивление' },
  { id: 'blink', label: 'Моргание' },
  { id: 'sleepy', label: 'Сон / Отдых' },
];

export interface DecorativeSpec {
  id: DecorativeId;
  name: string;
  usage: string;
  sizeHint: string;
}

export const DECORATIVE_ASSETS: DecorativeSpec[] = [
  { id: 'snowflake', name: 'Снежинки', usage: 'Падающий слой поверх окон', sizeHint: '24–64 px' },
  { id: 'sparkles', name: 'Звёздочки и искры', usage: 'Вспышки при клике и празднике', sizeHint: '32–96 px' },
  { id: 'gift', name: 'Рождественский подарок', usage: 'Сцена доставки подарков', sizeHint: '64–128 px' },
  { id: 'candycane', name: 'Карамельная трость', usage: 'Праздничный декор и иконки', sizeHint: '48–96 px' },
  { id: 'ornament', name: 'Ёлочный шар', usage: 'Украшение и оверлейные акценты', sizeHint: '48–96 px' },
  { id: 'pinecone', name: 'Зимняя ветка с шишкой', usage: 'Уголки окон и рамки карточек', sizeHint: '96–160 px' },
  { id: 'bell', name: 'Золотой колокольчик', usage: 'Звуковой сигнал и декор оленя', sizeHint: '48–96 px' },
  { id: 'frostpuff', name: 'Облачко морозного пара', usage: 'Дыхание на морозе, шаги бега', sizeHint: '48–96 px' },
  { id: 'gloworb', name: 'Светящиеся частицы', usage: 'Мягкое сияние вокруг ёлочки', sizeHint: '32–96 px' },
];

export interface SceneSpec {
  id: SceneId;
  title: string;
  subtitle: string;
  description: string;
  durationSec: number;
}

export const INTERACTION_SCENES: SceneSpec[] = [
  {
    id: 'santa-snowman',
    title: 'Сцена 1. Santa meets Snowman',
    subtitle: 'Встреча и тёплое приветствие',
    description: 'Санта идёт по краю рабочего стола, встречает Снеговика — оба останавливаются, машут друг другу и радостно подпрыгивают.',
    durationSec: 5,
  },
  {
    id: 'tree-celebration',
    title: 'Сцена 2. Christmas Tree Celebration',
    subtitle: 'Сияние ёлочки рядом с друзьями',
    description: 'Скромная Ёлочка зажигает золотые огоньки и звезду, когда рядом появляются Санта-Клаус и Снеговик.',
    durationSec: 5,
  },
  {
    id: 'reindeer-surprise',
    title: 'Сцена 3. Reindeer Surprise',
    subtitle: 'Озорной прорыв оленёнка',
    description: 'Любопытный Оленёнок пробегает мимо Санты с весёлым звоном бубенца — Санта удивляется и машет ему вслед.',
    durationSec: 5,
  },
  {
    id: 'gift-delivery',
    title: 'Сцена 4. Gift Delivery',
    subtitle: 'Доставка рождественского подарка',
    description: 'Санта подходит к Ёлочке и бережно оставляет яркий подарок под ветвями — вокруг вспыхивают золотые искры.',
    durationSec: 5,
  },
];

export function getRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
