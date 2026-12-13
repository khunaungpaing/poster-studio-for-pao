export const ASPECT_RATIOS = [
  { id: '1:1', label: '1:1', name: 'Square', width: 1080, height: 1080 },
  { id: '4:5', label: '4:5', name: 'Portrait', width: 1080, height: 1350 },
  { id: '9:16', label: '9:16', name: 'Story', width: 1080, height: 1920 },
  { id: '16:9', label: '16:9', name: 'Wide', width: 1200, height: 675 }
];

export const PAO_KEYS = [
  'ှ', 'ၞ', 'ႏ', 'ႋ',
  '\u{116D0}', '\u{116D1}', '\u{116D2}', '\u{116D3}', '\u{116D4}',
  '\u{116D5}', '\u{116D6}', '\u{116D7}', '\u{116D8}', '\u{116D9}'
];

export const PAO_FONT_FAMILY = '"KhamThaton", "Noto Sans Myanmar", sans-serif';

export const STORY_FONTS = [
  { id: 'pao-classic', name: 'ပအိုႏ', family: '"KhamThaton", sans-serif', bold: false },
  { id: 'pao-bold', name: 'ပအိုႏ Bold', family: '"KhamThaton", sans-serif', bold: true }
];

export const SOLID_COLORS = [
  '#111827', '#1e293b', '#312e81', '#064e3b',
  '#7f1d1d', '#f8fafc', '#fef3c7', '#fce7f3',
  '#ef4444', '#f97316', '#f59e0b', '#10b981',
  '#06b6d4', '#3b82f6', '#6366f1', '#ec4899'
];

export const GRADIENT_PRESETS = [
  { name: 'Sunset', type: 'linear', angle: 135, start: '#f97316', end: '#ec4899' },
  { name: 'Ocean', type: 'linear', angle: 135, start: '#06b6d4', end: '#3b82f6' },
  { name: 'Royal', type: 'linear', angle: 135, start: '#6366f1', end: '#a855f7' },
  { name: 'Forest', type: 'linear', angle: 135, start: '#10b981', end: '#047857' },
  { name: 'Midnight', type: 'linear', angle: 160, start: '#0f172a', end: '#312e81' },
  { name: 'Peach', type: 'linear', angle: 120, start: '#ffedd5', end: '#fda4af' },
  { name: 'Gold', type: 'linear', angle: 135, start: '#fbbf24', end: '#d97706' },
  { name: 'Aurora', type: 'radial', angle: 0, start: '#22d3ee', end: '#4f46e5' },
  { name: 'Berry', type: 'linear', angle: 145, start: '#be185d', end: '#4c1d95' },
  { name: 'Mint', type: 'linear', angle: 135, start: '#a7f3d0', end: '#38bdf8' },
  { name: 'Charcoal', type: 'radial', angle: 0, start: '#374151', end: '#111827' },
  { name: 'Crimson', type: 'linear', angle: 135, start: '#dc2626', end: '#7f1d1d' }
];

export const PATTERN_PRESETS = [
  { name: 'Grid', type: 'grid', baseColor: '#f8fafc', patternColor: '#cbd5e1', scale: 48, opacity: 0.6 },
  { name: 'Pink Dots', type: 'dots', baseColor: '#fdf2f8', patternColor: '#f472b6', scale: 52, opacity: 0.35 },
  { name: 'Night Dots', type: 'dots', baseColor: '#0f172a', patternColor: '#38bdf8', scale: 48, opacity: 0.28 },
  { name: 'Stripes', type: 'stripes', baseColor: '#fffbeb', patternColor: '#f59e0b', scale: 44, opacity: 0.25 },
  { name: 'Waves', type: 'waves', baseColor: '#ecfeff', patternColor: '#06b6d4', scale: 56, opacity: 0.35 },
  { name: 'Diamonds', type: 'diamonds', baseColor: '#18181b', patternColor: '#eab308', scale: 54, opacity: 0.28 },
  { name: 'Sparkles', type: 'confetti', baseColor: '#eef2ff', patternColor: '#6366f1', scale: 60, opacity: 0.45 },
  { name: 'Cross', type: 'crosshatch', baseColor: '#1e1b4b', patternColor: '#a5b4fc', scale: 42, opacity: 0.22 }
];

export const PHOTO_MOODS = [
  { id: 'natural', name: 'Natural', blur: 0, overlayOpacity: 0.15 },
  { id: 'dim', name: 'Soft Dim', blur: 0, overlayOpacity: 0.45 },
  { id: 'blur', name: 'Blur', blur: 10, overlayOpacity: 0.35 }
];

export const TEXT_COLOR_SWATCHES = [
  '#ffffff', '#111827', '#fef08a', '#fda4af',
  '#93c5fd', '#86efac', '#f97316', '#ec4899', '#a855f7'
];

export const STROKE_THICKNESS = [
  { id: 'thin', label: 'Thin', width: 10, previewPx: 1.5 },
  { id: 'medium', label: 'Med', width: 18, previewPx: 2.5 },
  { id: 'bold', label: 'Bold', width: 28, previewPx: 3.5 }
];

export const SHADOW_PRESETS = [
  { id: 'soft', label: 'Soft', blur: 18, offsetX: 0, offsetY: 6, opacity: 0.55 },
  { id: 'hard', label: 'Hard', blur: 0, offsetX: 7, offsetY: 7, opacity: 0.85 },
  { id: 'glow', label: 'Glow', blur: 28, offsetX: 0, offsetY: 0, opacity: 0.95 }
];

export const QUICK_TEMPLATES = [
  {
    id: 'sunset-quote',
    name: 'Sunset',
    ratio: '1:1',
    background: {
      mode: 'gradient',
      gradient: { type: 'linear', angle: 135, start: '#f97316', end: '#ec4899' }
    },
    layers: [
      {
        text: 'တောမ်ႏထာႋယူႏဟာ်တဗာႏယိုနာ်\nထွာဒျာႏ မှူးနီႋတသာ အစ',
        x: 0.5,
        y: 0.46,
        fontSize: 72,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#ffffff',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: true,
        boxStyle: 'none'
      },
      {
        text: '@နာႋမိန်ႋ',
        x: 0.5,
        y: 0.82,
        fontSize: 34,
        fontId: 'pao-classic',
        fontFamily: PAO_FONT_FAMILY,
        color: '#fef08a',
        align: 'center',
        bold: false,
        lineHeight: 1.3,
        shadow: true,
        boxStyle: 'none'
      }
    ]
  },
  {
    id: 'minimal-note',
    name: 'Minimal',
    ratio: '4:5',
    background: {
      mode: 'pattern',
      pattern: { type: 'grid', baseColor: '#f8fafc', patternColor: '#cbd5e1', scale: 48, opacity: 0.6 }
    },
    layers: [
      {
        text: 'မှူးနီႋဟာ်',
        x: 0.5,
        y: 0.25,
        fontSize: 38,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#4f46e5',
        align: 'center',
        bold: true,
        lineHeight: 1.3,
        shadow: false,
        boxStyle: 'soft',
        bgEnabled: true,
        bgColor: '#e0e7ff',
        bgOpacity: 0.9,
        bgPadding: 18,
        bgRadius: 24
      },
      {
        text: 'ယံဖေႏကထွာဒျာႏ\nမှူးနီႋဟာ်နေား ✨',
        x: 0.5,
        y: 0.52,
        fontSize: 80,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#0f172a',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: false,
        boxStyle: 'none'
      }
    ]
  },
  {
    id: 'night-glow',
    name: 'Night',
    ratio: '9:16',
    background: {
      mode: 'gradient',
      gradient: { type: 'radial', angle: 0, start: '#312e81', end: '#0f172a' }
    },
    layers: [
      {
        text: 'မိန်ဒေါ့ႋနဲဖေႏ\nသတင်ႋဟာ်ပေႏတဗာႏ',
        x: 0.5,
        y: 0.5,
        fontSize: 78,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#ffffff',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: true,
        boxStyle: 'none'
      }
    ]
  },
  {
    id: 'pastel-dots',
    name: 'Pastel',
    ratio: '1:1',
    background: {
      mode: 'pattern',
      pattern: { type: 'dots', baseColor: '#fdf2f8', patternColor: '#f472b6', scale: 52, opacity: 0.35 }
    },
    layers: [
      {
        text: 'ယံဖေႏကထွာ\nပျောႏသွင်ႏခရာႏမှူးနီႋနေား',
        x: 0.5,
        y: 0.5,
        fontSize: 60,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#831843',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: false,
        boxStyle: 'solid',
        bgEnabled: true,
        bgColor: '#ffffff',
        bgOpacity: 0.9,
        bgPadding: 26,
        bgRadius: 24
      }
    ]
  },
  {
    id: 'warm-cream',
    name: 'Cream',
    ratio: '4:5',
    background: {
      mode: 'solid',
      solid: { color: '#fef3c7' }
    },
    layers: [
      {
        text: 'ဘာႏသာႏပအိုႏ ပစိုႏအာအာ\nမာႋငါငါယို ဗႋထိုအီတာႏ\nမူႏမူႏခိုခို မာႋကိုဗာႏ\nလိုႋရိုႏ နီနာႋမာႋထူႏအာႏ။',
        x: 0.5,
        y: 0.5,
        fontSize: 68,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#78350f',
        align: 'center',
        bold: true,
        lineHeight: 1.6,
        shadow: false,
        boxStyle: 'none'
      }
    ]
  },
  {
    id: 'emerald-card',
    name: 'Emerald',
    ratio: '1:1',
    background: {
      mode: 'gradient',
      gradient: { type: 'linear', angle: 135, start: '#10b981', end: '#047857' }
    },
    layers: [
      {
        text: 'အခြွီဆႋမႋ အမှူးဟာ်\nမီႏဖြွေႏမႋ ခြွေဒါႏ',
        x: 0.5,
        y: 0.5,
        fontSize: 80,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#ffffff',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: true,
        boxStyle: 'none'
      }
    ]
  },
  {
    id: 'outline-pop',
    name: 'Outline',
    ratio: '1:1',
    background: {
      mode: 'gradient',
      gradient: { type: 'linear', angle: 135, start: '#fbbf24', end: '#f97316' }
    },
    layers: [
      {
        text: 'ထာႋမာႋနာ်ႋ ဟဲ့ႋဗာႏကံႏ\nထာႋမာႋမီႏယံ ကံႏလဲ့ယံ',
        x: 0.5,
        y: 0.5,
        fontSize: 76,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#ffffff',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: true,
        boxStyle: 'none',
        strokeEnabled: true,
        strokeStyle: 'medium',
        strokeColor: '#111827',
        strokeWidth: 14
      }
    ]
  },
  {
    id: 'sticker-dark',
    name: 'Sticker',
    ratio: '4:5',
    background: {
      mode: 'pattern',
      pattern: { type: 'dots', baseColor: '#0f172a', patternColor: '#38bdf8', scale: 48, opacity: 0.28 }
    },
    layers: [
      {
        text: 'အှိုးရီးစခါ နဂါႋမူႏမႋ\nနဂါႋဒီႏပႋ လႋလိုႋစှိုး',
        x: 0.5,
        y: 0.5,
        fontSize: 84,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#fef08a',
        align: 'center',
        bold: true,
        lineHeight: 1.45,
        shadow: true,
        boxStyle: 'none',
        strokeEnabled: true,
        strokeStyle: 'bold',
        strokeColor: '#be185d',
        strokeWidth: 20
      }
    ]
  },
  {
    id: 'neon-glow',
    name: 'Glow',
    ratio: '1:1',
    background: {
      mode: 'gradient',
      gradient: { type: 'radial', angle: 0, start: '#1e1b4b', end: '#090a0d' }
    },
    layers: [
      {
        text: 'မှူးနီႋဟာ်\nမင်္ဂလာႏဒျာႏဩ',
        x: 0.5,
        y: 0.5,
        fontSize: 76,
        fontId: 'pao-bold',
        fontFamily: PAO_FONT_FAMILY,
        color: '#ffffff',
        align: 'center',
        bold: true,
        lineHeight: 1.5,
        shadow: true,
        shadowStyle: 'glow',
        shadowColor: '#ec4899',
        shadowBlur: 30,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowOpacity: 0.95,
        boxStyle: 'none'
      }
    ]
  }
];
