import {
  ASPECT_RATIOS,
  PAO_KEYS,
  PAO_FONT_FAMILY,
  STORY_FONTS,
  SOLID_COLORS,
  GRADIENT_PRESETS,
  PATTERN_PRESETS,
  PHOTO_MOODS,
  TEXT_COLOR_SWATCHES,
  STROKE_THICKNESS,
  SHADOW_PRESETS,
  QUICK_TEMPLATES
} from './presets.js?v=15';
import { renderPoster } from './renderer.js?v=15';

const canvas = document.getElementById('posterCanvas');
const canvasStage = document.getElementById('canvasStage');
const canvasWrapper = document.getElementById('canvasWrapper');
const undoBtn = document.getElementById('undoBtn');
const trashZone = document.getElementById('trashZone');

const storyOverlay = document.getElementById('storyTextOverlay');
const overlayTextInput = document.getElementById('overlayTextInput');
const overlaySizeRange = document.getElementById('overlaySizeRange');
const overlayAlignBtn = document.getElementById('overlayAlignBtn');
const overlayBoxBtn = document.getElementById('overlayBoxBtn');
const overlayStrokeBtn = document.getElementById('overlayStrokeBtn');
const overlayShadowBtn = document.getElementById('overlayShadowBtn');
const storyFontPills = document.getElementById('storyFontPills');
const overlayColorSwatches = document.getElementById('overlayColorSwatches');
const strokeBar = document.getElementById('strokeBar');
const strokeSizeGroup = document.getElementById('strokeSizeGroup');
const shadowBar = document.getElementById('shadowBar');
const shadowStyleGroup = document.getElementById('shadowStyleGroup');

let loadedBgImage = null;
let layerBounds = [];
let selectedLayerId = null;
let activeCategory = 'templates';
let activePhotoMood = 'dim';
let activeTemplateId = 'sunset-quote';
let activeColorTarget = 'fill';
let activeToolBar = null;
let exportUrl = null;
let snapGuides = { x: false, y: false };
let editingLayer = null;
let editingIsNew = false;
const undoStack = [];

function createDefaultLayer(overrides = {}) {
  return {
    id: `layer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    text: '',
    x: 0.5,
    y: 0.5,
    fontSize: 62,
    fontId: STORY_FONTS[1].id,
    fontFamily: PAO_FONT_FAMILY,
    color: '#ffffff',
    align: 'center',
    bold: true,
    italic: false,
    lineHeight: 1.45,
    letterSpacing: 0,
    shadow: true,
    shadowStyle: 'soft',
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowBlur: 14,
    shadowOffsetX: 0,
    shadowOffsetY: 5,
    strokeEnabled: false,
    strokeStyle: 'none',
    strokeColor: '#111827',
    strokeWidth: 10,
    boxStyle: 'none',
    bgEnabled: false,
    bgColor: '#000000',
    bgOpacity: 0.55,
    bgPadding: 22,
    bgRadius: 22,
    maxWidth: 0.84,
    ...overrides
  };
}

let state = {
  ratioId: '1:1',
  width: 1080,
  height: 1080,
  background: {
    mode: 'gradient',
    solid: { color: '#111827' },
    gradient: { ...GRADIENT_PRESETS[0] },
    pattern: { ...PATTERN_PRESETS[0] },
    image: { fit: 'cover', blur: 0, overlayColor: '#000000', overlayOpacity: 0.45 }
  },
  layers: QUICK_TEMPLATES[0].layers.map((l, idx) =>
    createDefaultLayer({ ...l, id: `layer_init_${idx}` })
  )
};

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add('hidden'), 2000);
}

function pushUndo() {
  undoStack.push(JSON.stringify(state));
  if (undoStack.length > 25) undoStack.shift();
  undoBtn.disabled = undoStack.length === 0;
}

function undo() {
  if (!undoStack.length) return;
  state = JSON.parse(undoStack.pop());
  undoBtn.disabled = undoStack.length === 0;
  buildRatioPills();
  fitCanvasToStage();
  renderCarousel();
  draw();
}

function fitCanvasToStage() {
  const rect = canvasStage.getBoundingClientRect();
  const availW = Math.max(120, rect.width - 32);
  const availH = Math.max(120, rect.height - 34);
  const aspect = state.width / state.height;

  let displayW = availW;
  let displayH = displayW / aspect;
  if (displayH > availH) {
    displayH = availH;
    displayW = displayH * aspect;
  }

  canvasWrapper.style.width = `${Math.floor(displayW)}px`;
  canvasWrapper.style.height = `${Math.floor(displayH)}px`;
}

function draw(showSelection = false) {
  layerBounds = renderPoster(canvas, state, {
    loadedImage: loadedBgImage,
    selectedLayerId: showSelection ? selectedLayerId : null,
    showSelection: showSelection || snapGuides.x || snapGuides.y,
    snapGuides
  });
}

function buildRatioPills() {
  const container = document.getElementById('ratioPills');
  container.innerHTML = '';
  for (const r of ASPECT_RATIOS) {
    const btn = document.createElement('button');
    btn.className = `ratio-pill ${state.ratioId === r.id ? 'active' : ''}`;
    btn.textContent = r.label;
    btn.title = r.name;
    btn.addEventListener('click', () => {
      pushUndo();
      state.ratioId = r.id;
      state.width = r.width;
      state.height = r.height;
      buildRatioPills();
      fitCanvasToStage();
      draw();
    });
    container.appendChild(btn);
  }
}

function renderCarousel() {
  const carousel = document.getElementById('presetCarousel');
  carousel.innerHTML = '';

  if (activeCategory === 'templates') {
    QUICK_TEMPLATES.forEach((tpl) => {
      const btn = document.createElement('button');
      btn.className = `tpl-pill ${activeTemplateId === tpl.id ? 'active' : ''}`;
      if (tpl.background.mode === 'gradient') {
        const g = tpl.background.gradient;
        btn.style.background =
          g.type === 'radial'
            ? `radial-gradient(circle, ${g.start}, ${g.end})`
            : `linear-gradient(${g.angle}deg, ${g.start}, ${g.end})`;
      } else if (tpl.background.mode === 'pattern') {
        btn.style.background = tpl.background.pattern.baseColor;
        btn.style.color = '#0f172a';
        btn.style.textShadow = 'none';
      } else if (tpl.background.mode === 'solid') {
        btn.style.background = tpl.background.solid.color;
        btn.style.color = '#78350f';
        btn.style.textShadow = 'none';
      }
      btn.textContent = tpl.name;
      btn.addEventListener('click', () => {
        pushUndo();
        activeTemplateId = tpl.id;
        const ratioObj = ASPECT_RATIOS.find((r) => r.id === tpl.ratio) || ASPECT_RATIOS[0];
        state.ratioId = ratioObj.id;
        state.width = ratioObj.width;
        state.height = ratioObj.height;
        state.background = {
          ...state.background,
          mode: tpl.background.mode,
          solid: tpl.background.solid ? { ...tpl.background.solid } : state.background.solid,
          gradient: tpl.background.gradient ? { ...tpl.background.gradient } : state.background.gradient,
          pattern: tpl.background.pattern ? { ...tpl.background.pattern } : state.background.pattern
        };
        state.layers = tpl.layers.map((l) => createDefaultLayer(l));
        buildRatioPills();
        fitCanvasToStage();
        renderCarousel();
        draw();
      });
      carousel.appendChild(btn);
    });
    return;
  }

  if (activeCategory === 'gradient') {
    GRADIENT_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      const isCurrent =
        state.background.mode === 'gradient' &&
        state.background.gradient.start === p.start &&
        state.background.gradient.end === p.end;
      btn.className = `bubble-swatch ${isCurrent ? 'active' : ''}`;
      btn.title = p.name;
      btn.style.background =
        p.type === 'radial'
          ? `radial-gradient(circle, ${p.start}, ${p.end})`
          : `linear-gradient(${p.angle}deg, ${p.start}, ${p.end})`;
      btn.addEventListener('click', () => {
        pushUndo();
        state.background.mode = 'gradient';
        state.background.gradient = { ...p };
        renderCarousel();
        draw();
      });
      carousel.appendChild(btn);
    });
    return;
  }

  if (activeCategory === 'solid') {
    SOLID_COLORS.forEach((hex) => {
      const btn = document.createElement('button');
      const isCurrent = state.background.mode === 'solid' && state.background.solid.color === hex;
      btn.className = `bubble-swatch ${isCurrent ? 'active' : ''}`;
      btn.style.background = hex;
      btn.addEventListener('click', () => {
        pushUndo();
        state.background.mode = 'solid';
        state.background.solid.color = hex;
        renderCarousel();
        draw();
      });
      carousel.appendChild(btn);
    });
    return;
  }

  if (activeCategory === 'pattern') {
    PATTERN_PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      const isCurrent =
        state.background.mode === 'pattern' && state.background.pattern.name === preset.name;
      btn.className = `pat-pill ${isCurrent ? 'active' : ''}`;
      btn.textContent = preset.name;
      btn.addEventListener('click', () => {
        pushUndo();
        state.background.mode = 'pattern';
        state.background.pattern = { ...preset };
        renderCarousel();
        draw();
      });
      carousel.appendChild(btn);
    });
    return;
  }

  if (activeCategory === 'photo') {
    const splitRow = document.createElement('div');
    splitRow.className = 'photo-split-row';

    const leftGroup = document.createElement('div');
    leftGroup.className = 'photo-moods-left';

    PHOTO_MOODS.forEach((m) => {
      const btn = document.createElement('button');
      btn.className = `pat-pill ${state.background.mode === 'image' && activePhotoMood === m.id ? 'active' : ''}`;
      btn.textContent = m.name;
      btn.addEventListener('click', () => {
        if (!loadedBgImage) {
          document.getElementById('bgImageInput').click();
          return;
        }
        pushUndo();
        activePhotoMood = m.id;
        state.background.mode = 'image';
        state.background.image.blur = m.blur;
        state.background.image.overlayOpacity = m.overlayOpacity;
        renderCarousel();
        draw();
      });
      leftGroup.appendChild(btn);
    });

    const pickBtn = document.createElement('button');
    pickBtn.className = 'photo-pick-pill';
    pickBtn.textContent = loadedBgImage ? 'Change Photo' : '+ Choose Photo';
    pickBtn.addEventListener('click', () => {
      document.getElementById('bgImageInput').click();
    });

    splitRow.appendChild(leftGroup);
    splitRow.appendChild(pickBtn);
    carousel.appendChild(splitRow);
  }
}

function getContrastStrokeColor(textColor) {
  return textColor === '#111827' ? '#ffffff' : '#111827';
}

function toRgbaString(color, opacity = 0.6) {
  if (!color || !color.startsWith('#')) return color || `rgba(0,0,0,${opacity})`;
  const clean = color.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function applyShadowPreset(layer, presetId) {
  const preset = SHADOW_PRESETS.find((p) => p.id === presetId) || SHADOW_PRESETS[0];
  layer.shadow = true;
  layer.shadowStyle = preset.id;
  layer.shadowBlur = preset.blur;
  layer.shadowOffsetX = preset.offsetX;
  layer.shadowOffsetY = preset.offsetY;
  layer.shadowOpacity = preset.opacity;
  if (!layer.shadowColor || !layer.shadowColor.startsWith('#')) {
    layer.shadowColor = preset.id === 'glow' ? '#ec4899' : '#111827';
  }
}

function buildDropShadowCss(layer) {
  if (!layer.shadow) return '';
  const color = toRgbaString(layer.shadowColor || '#111827', layer.shadowOpacity ?? 0.55);
  const style = layer.shadowStyle || 'soft';
  if (style === 'hard') {
    return '4px 4px 0 ' + color;
  }
  if (style === 'glow') {
    return `0 0 10px ${color}, 0 0 22px ${color}`;
  }
  return '0 3px 12px ' + color;
}

function buildStrokeTextShadow(color, radiusPx, extraShadow) {
  const shadows = [];
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const angle = (i * 2 * Math.PI) / steps;
    const dx = (Math.cos(angle) * radiusPx).toFixed(2);
    const dy = (Math.sin(angle) * radiusPx).toFixed(2);
    shadows.push(`${dx}px ${dy}px 0 ${color}`);
  }
  if (extraShadow) shadows.push(extraShadow);
  return shadows.join(', ');
}

function applyBoxStyleToLayer(layer) {
  if (layer.boxStyle === 'solid') {
    layer.bgEnabled = true;
    layer.bgColor = layer.color === '#ffffff' || layer.color === '#fef08a' ? '#000000' : '#ffffff';
    layer.bgOpacity = 0.88;
    layer.bgPadding = 24;
    layer.bgRadius = 22;
    layer.shadow = false;
  } else if (layer.boxStyle === 'soft') {
    layer.bgEnabled = true;
    layer.bgColor = layer.color === '#111827' ? '#ffffff' : '#000000';
    layer.bgOpacity = 0.45;
    layer.bgPadding = 24;
    layer.bgRadius = 22;
    layer.shadow = false;
  } else {
    layer.bgEnabled = false;
    layer.shadow = true;
  }
}

function updateOverlayPreview() {
  if (!editingLayer) return;

  overlayTextInput.style.fontFamily = editingLayer.fontFamily;
  overlayTextInput.style.fontWeight = editingLayer.bold ? '700' : '400';
  overlayTextInput.style.textAlign = editingLayer.align;

  const previewPx = Math.round(16 + ((editingLayer.fontSize - 24) / (140 - 24)) * 32);
  overlayTextInput.style.fontSize = `${previewPx}px`;

  if (editingLayer.bgEnabled) {
    const bgHex = editingLayer.bgColor;
    const op = editingLayer.bgOpacity;
    const r = parseInt(bgHex.slice(1, 3), 16);
    const g = parseInt(bgHex.slice(3, 5), 16);
    const b = parseInt(bgHex.slice(5, 7), 16);
    overlayTextInput.style.background = `rgba(${r}, ${g}, ${b}, ${op})`;
  } else {
    overlayTextInput.style.background = 'transparent';
  }

  const hasStroke = Boolean(editingLayer.strokeEnabled && (editingLayer.strokeWidth || 0) > 0);
  const strokeColor = editingLayer.strokeColor || '#111827';
  const thicknessObj =
    STROKE_THICKNESS.find((t) => t.id === editingLayer.strokeStyle) ||
    STROKE_THICKNESS[1];

  const hasShadow = Boolean(editingLayer.shadow);
  const dropShadowCss = buildDropShadowCss(editingLayer);

  if (editingLayer.color === 'transparent' && hasStroke) {
    overlayTextInput.style.color = 'transparent';
    overlayTextInput.style.webkitTextStroke = `${Math.max(1.5, thicknessObj.previewPx * 0.75)}px ${strokeColor}`;
    overlayTextInput.style.textShadow = dropShadowCss || 'none';
  } else {
    overlayTextInput.style.color = editingLayer.color === 'transparent' ? '#ffffff' : editingLayer.color;
    overlayTextInput.style.webkitTextStroke = '0px transparent';
    if (hasStroke) {
      overlayTextInput.style.textShadow = buildStrokeTextShadow(strokeColor, thicknessObj.previewPx, dropShadowCss);
    } else if (hasShadow) {
      overlayTextInput.style.textShadow = dropShadowCss;
    } else {
      overlayTextInput.style.textShadow = 'none';
    }
  }

  overlayBoxBtn.classList.remove('box-solid', 'box-soft');
  if (editingLayer.boxStyle === 'solid') overlayBoxBtn.classList.add('box-solid');
  else if (editingLayer.boxStyle === 'soft') overlayBoxBtn.classList.add('box-soft');

  overlayStrokeBtn.classList.toggle('active', hasStroke);
  overlayShadowBtn.classList.toggle('active', hasShadow);

  if (activeToolBar === 'stroke' && !hasStroke) activeToolBar = null;
  if (activeToolBar === 'shadow' && !hasShadow) activeToolBar = null;

  strokeBar.classList.toggle('hidden', !(hasStroke && activeToolBar === 'stroke'));
  shadowBar.classList.toggle('hidden', !(hasShadow && activeToolBar === 'shadow'));

  if (!activeToolBar) {
    activeColorTarget = 'fill';
  }

  document.querySelectorAll('#strokeTargetGroup .stroke-mini-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.colorTarget === activeColorTarget);
  });

  document.querySelectorAll('#shadowTargetGroup .stroke-mini-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shadowTarget === activeColorTarget);
  });

  const activeThickness =
    editingLayer.strokeStyle ||
    ((editingLayer.strokeWidth || 0) >= 18 ? 'bold' : (editingLayer.strokeWidth || 0) <= 10 ? 'thin' : 'medium');
  strokeSizeGroup.querySelectorAll('.stroke-mini-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.strokeSize === activeThickness);
  });

  const activeShadowStyle = editingLayer.shadowStyle || 'soft';
  shadowStyleGroup.querySelectorAll('.stroke-mini-pill').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shadowStyle === activeShadowStyle);
  });

  const hollowDot = overlayColorSwatches.querySelector('.hollow-dot');
  if (hollowDot) {
    hollowDot.classList.toggle('hidden', !(hasStroke && activeColorTarget === 'fill'));
  }

  overlaySizeRange.value = editingLayer.fontSize;
  const sizePct = Math.max(0, Math.min(100, ((editingLayer.fontSize - 24) / (140 - 24)) * 100));
  overlaySizeRange.style.setProperty('--pct', `${sizePct.toFixed(1)}%`);

  storyFontPills.querySelectorAll('.story-font-pill').forEach((pill) => {
    pill.classList.toggle('active', pill.dataset.fontId === editingLayer.fontId);
  });

  let targetColor = editingLayer.color;
  if (activeColorTarget === 'stroke') targetColor = strokeColor;
  else if (activeColorTarget === 'shadow') targetColor = editingLayer.shadowColor || '#111827';

  overlayColorSwatches.querySelectorAll('.color-dot').forEach((dot) => {
    dot.classList.toggle('active', dot.dataset.color === targetColor);
  });
}

function syncOverlayViewport() {
  if (storyOverlay.classList.contains('hidden')) return;
  if (window.visualViewport) {
    const vv = window.visualViewport;
    storyOverlay.style.height = `${vv.height}px`;
    storyOverlay.style.top = `${vv.offsetTop}px`;
  } else {
    storyOverlay.style.height = '100dvh';
    storyOverlay.style.top = '0px';
  }
}

function normalizePaoText(text) {
  return (text || '').replace(/\u22EE/g, '\u108F');
}

function syncOverlayInputNormalization() {
  const val = overlayTextInput.value;
  if (!val.includes('\u22EE')) return;
  const start = overlayTextInput.selectionStart;
  const end = overlayTextInput.selectionEnd;
  overlayTextInput.value = normalizePaoText(val);
  if (start !== null && end !== null) {
    overlayTextInput.setSelectionRange(start, end);
  }
}

function openStoryTextEditor(layer = null) {
  if (layer) {
    editingIsNew = false;
    editingLayer = { ...layer };
  } else {
    editingIsNew = true;
    editingLayer = createDefaultLayer({ y: 0.5 });
  }
  activeColorTarget = 'fill';
  activeToolBar = null;

  overlayTextInput.value = normalizePaoText(editingLayer.text);
  updateOverlayPreview();
  storyOverlay.classList.remove('hidden');
  syncOverlayViewport();

  requestAnimationFrame(() => {
    overlayTextInput.focus();
    const len = overlayTextInput.value.length;
    overlayTextInput.setSelectionRange(len, len);
    syncOverlayViewport();
  });
}

function closeStoryTextEditor() {
  if (!editingLayer) return;
  overlayTextInput.value = normalizePaoText(overlayTextInput.value);
  const trimmed = overlayTextInput.value.trim();

  pushUndo();
  if (editingIsNew) {
    if (trimmed !== '') {
      editingLayer.text = overlayTextInput.value;
      state.layers.push(editingLayer);
      selectedLayerId = editingLayer.id;
    } else {
      undoStack.pop();
      undoBtn.disabled = undoStack.length === 0;
    }
  } else {
    if (trimmed === '') {
      state.layers = state.layers.filter((l) => l.id !== editingLayer.id);
      selectedLayerId = null;
    } else {
      editingLayer.text = overlayTextInput.value;
      state.layers = state.layers.map((l) => (l.id === editingLayer.id ? editingLayer : l));
      selectedLayerId = editingLayer.id;
    }
  }

  editingLayer = null;
  storyOverlay.classList.add('hidden');
  draw();
}

function buildOverlayControls() {

  storyFontPills.innerHTML = '';
  STORY_FONTS.forEach((f) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'story-font-pill';
    pill.dataset.fontId = f.id;
    pill.style.fontFamily = f.family;
    pill.style.fontWeight = f.bold ? '700' : '400';
    pill.textContent = f.name;
    pill.addEventListener('mousedown', (e) => e.preventDefault());
    pill.addEventListener('click', () => {
      if (!editingLayer) return;
      editingLayer.fontId = f.id;
      editingLayer.fontFamily = f.family;
      editingLayer.bold = f.bold;
      updateOverlayPreview();
    });
    storyFontPills.appendChild(pill);
  });

  const bar = document.getElementById('paoKeyBar');
  bar.innerHTML = '<span class="pao-keybar-label">Pa-O:</span>';
  PAO_KEYS.forEach((char) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pao-key-btn';
    btn.textContent = char;
    btn.setAttribute('aria-label', `Insert ${char}`);
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      btn.click();
    }, { passive: false });
    btn.addEventListener('click', () => {
      const val = overlayTextInput.value;
      const start = overlayTextInput.selectionStart ?? val.length;
      const end = overlayTextInput.selectionEnd ?? val.length;
      overlayTextInput.value = val.slice(0, start) + char + val.slice(end);
      requestAnimationFrame(() => {
        overlayTextInput.focus();
        const pos = start + char.length;
        overlayTextInput.setSelectionRange(pos, pos);
      });
    });
    bar.appendChild(btn);
  });

  strokeSizeGroup.innerHTML = '';
  STROKE_THICKNESS.forEach((t) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'stroke-mini-pill';
    pill.dataset.strokeSize = t.id;
    pill.textContent = t.label;
    pill.addEventListener('mousedown', (e) => e.preventDefault());
    pill.addEventListener('click', () => {
      if (!editingLayer) return;
      editingLayer.strokeEnabled = true;
      editingLayer.strokeStyle = t.id;
      editingLayer.strokeWidth = t.width;
      updateOverlayPreview();
    });
    strokeSizeGroup.appendChild(pill);
  });

  document.querySelectorAll('#strokeTargetGroup .stroke-mini-pill').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      btn.click();
    }, { passive: false });
    btn.addEventListener('click', () => {
      activeColorTarget = btn.dataset.colorTarget;
      updateOverlayPreview();
    });
  });

  shadowStyleGroup.innerHTML = '';
  SHADOW_PRESETS.forEach((p) => {
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.className = 'stroke-mini-pill';
    pill.dataset.shadowStyle = p.id;
    pill.textContent = p.label;
    pill.addEventListener('mousedown', (e) => e.preventDefault());
    pill.addEventListener('touchstart', (e) => {
      e.preventDefault();
      pill.click();
    }, { passive: false });
    pill.addEventListener('click', () => {
      if (!editingLayer) return;
      applyShadowPreset(editingLayer, p.id);
      updateOverlayPreview();
    });
    shadowStyleGroup.appendChild(pill);
  });

  document.querySelectorAll('#shadowTargetGroup .stroke-mini-pill').forEach((btn) => {
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('touchstart', (e) => {
      e.preventDefault();
      btn.click();
    }, { passive: false });
    btn.addEventListener('click', () => {
      activeColorTarget = btn.dataset.shadowTarget;
      updateOverlayPreview();
    });
  });

  overlayColorSwatches.innerHTML = '';
  TEXT_COLOR_SWATCHES.forEach((hex) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'color-dot';
    dot.dataset.color = hex;
    dot.style.background = hex;
    dot.addEventListener('mousedown', (e) => e.preventDefault());
    dot.addEventListener('click', () => {
      if (!editingLayer) return;
      if (activeColorTarget === 'stroke') {
        editingLayer.strokeColor = hex;
      } else if (activeColorTarget === 'shadow') {
        editingLayer.shadowColor = hex;
      } else {
        editingLayer.color = hex;
        if (editingLayer.boxStyle !== 'none') {
          applyBoxStyleToLayer(editingLayer);
        }
      }
      updateOverlayPreview();
    });
    overlayColorSwatches.appendChild(dot);
  });

  const hollowDot = document.createElement('button');
  hollowDot.type = 'button';
  hollowDot.className = 'color-dot hollow-dot hidden';
  hollowDot.dataset.color = 'transparent';
  hollowDot.title = 'Hollow (Outline only)';
  hollowDot.addEventListener('mousedown', (e) => e.preventDefault());
  hollowDot.addEventListener('click', () => {
    if (!editingLayer || activeColorTarget !== 'fill') return;
    editingLayer.color = 'transparent';
    updateOverlayPreview();
  });
  overlayColorSwatches.appendChild(hollowDot);
}

function bindEvents() {
  undoBtn.addEventListener('click', undo);

  document.getElementById('addTextBtn').addEventListener('click', () => {
    openStoryTextEditor(null);
  });

  document.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      document.querySelectorAll('.cat-pill').forEach((b) => {
        b.classList.toggle('active', b.dataset.cat === activeCategory);
      });
      renderCarousel();
    });
  });

  document.getElementById('bgImageInput').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        pushUndo();
        loadedBgImage = img;
        state.background.mode = 'image';
        const mood = PHOTO_MOODS.find((m) => m.id === activePhotoMood) || PHOTO_MOODS[1];
        state.background.image.blur = mood.blur;
        state.background.image.overlayOpacity = mood.overlayOpacity;
        renderCarousel();
        draw();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('overlayDoneBtn').addEventListener('click', closeStoryTextEditor);

  overlayAlignBtn.addEventListener('mousedown', (e) => e.preventDefault());
  overlayAlignBtn.addEventListener('click', () => {
    if (!editingLayer) return;
    const order = ['center', 'left', 'right'];
    editingLayer.align = order[(order.indexOf(editingLayer.align) + 1) % order.length];
    updateOverlayPreview();
  });

  overlayBoxBtn.addEventListener('mousedown', (e) => e.preventDefault());
  overlayBoxBtn.addEventListener('click', () => {
    if (!editingLayer) return;
    const order = ['none', 'solid', 'soft'];
    editingLayer.boxStyle = order[(order.indexOf(editingLayer.boxStyle || 'none') + 1) % order.length];
    applyBoxStyleToLayer(editingLayer);
    updateOverlayPreview();
  });

  overlayStrokeBtn.addEventListener('mousedown', (e) => e.preventDefault());
  overlayStrokeBtn.addEventListener('click', () => {
    if (!editingLayer) return;
    if (!editingLayer.strokeEnabled) {
      editingLayer.strokeEnabled = true;
      if (!editingLayer.strokeStyle || editingLayer.strokeStyle === 'none') {
        editingLayer.strokeStyle = 'medium';
        editingLayer.strokeWidth = 18;
      }
      if (!editingLayer.strokeColor) {
        editingLayer.strokeColor = getContrastStrokeColor(editingLayer.color);
      }
      activeToolBar = 'stroke';
      activeColorTarget = 'stroke';
    } else if (activeToolBar !== 'stroke') {
      activeToolBar = 'stroke';
      activeColorTarget = 'stroke';
    } else {
      editingLayer.strokeEnabled = false;
      activeToolBar = null;
      activeColorTarget = 'fill';
      if (editingLayer.color === 'transparent') {
        editingLayer.color = '#ffffff';
      }
    }
    updateOverlayPreview();
  });

  overlayShadowBtn.addEventListener('mousedown', (e) => e.preventDefault());
  overlayShadowBtn.addEventListener('click', () => {
    if (!editingLayer) return;
    if (!editingLayer.shadow) {
      applyShadowPreset(editingLayer, editingLayer.shadowStyle || 'soft');
      activeToolBar = 'shadow';
      activeColorTarget = 'shadow';
    } else if (activeToolBar !== 'shadow') {
      activeToolBar = 'shadow';
      activeColorTarget = 'shadow';
    } else {
      editingLayer.shadow = false;
      activeToolBar = null;
      activeColorTarget = 'fill';
    }
    updateOverlayPreview();
  });

  overlayTextInput.addEventListener('input', (e) => {
    if (e.isComposing) return;
    syncOverlayInputNormalization();
  });

  overlayTextInput.addEventListener('compositionend', () => {
    syncOverlayInputNormalization();
  });

  overlaySizeRange.addEventListener('input', (e) => {
    if (!editingLayer) return;
    editingLayer.fontSize = Number(e.target.value);
    updateOverlayPreview();
  });

  let dragState = null;
  let pinchState = null;
  const activePointers = new Map();

  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * state.width,
      y: ((clientY - rect.top) / rect.height) * state.height
    };
  }

  function isOverTrash(clientX, clientY) {
    const tr = trashZone.getBoundingClientRect();
    const cx = tr.left + tr.width / 2;
    const cy = tr.top + tr.height / 2;
    return Math.hypot(clientX - cx, clientY - cy) < 54;
  }

  canvas.addEventListener('pointerdown', (e) => {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);

    if (activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const targetLayer =
        state.layers.find((l) => l.id === selectedLayerId) || state.layers[0] || null;
      if (targetLayer && dist > 10) {
        if (dragState) dragState = null;
        trashZone.classList.add('hidden');
        pushUndo();
        pinchState = {
          layer: targetLayer,
          startDist: dist,
          startSize: targetLayer.fontSize
        };
      }
      return;
    }

    const pt = toCanvasCoords(e.clientX, e.clientY);
    let hit = null;
    for (let i = layerBounds.length - 1; i >= 0; i--) {
      const b = layerBounds[i];
      if (pt.x >= b.x && pt.x <= b.x + b.w && pt.y >= b.y && pt.y <= b.y + b.h) {
        hit = state.layers.find((l) => l.id === b.id);
        break;
      }
    }

    if (hit) {
      selectedLayerId = hit.id;
      pushUndo();
      dragState = {
        layer: hit,
        startPt: pt,
        origX: hit.x,
        origY: hit.y,
        moved: false,
        overTrash: false
      };
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (activePointers.has(e.pointerId)) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pinchState && activePointers.size === 2) {
      const pts = Array.from(activePointers.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const scale = dist / pinchState.startDist;
      pinchState.layer.fontSize = Math.max(24, Math.min(160, Math.round(pinchState.startSize * scale)));
      draw(true);
      return;
    }

    if (!dragState) return;
    const pt = toCanvasCoords(e.clientX, e.clientY);
    const dx = (pt.x - dragState.startPt.x) / state.width;
    const dy = (pt.y - dragState.startPt.y) / state.height;
    if (Math.abs(dx) > 0.006 || Math.abs(dy) > 0.006) {
      dragState.moved = true;
      trashZone.classList.remove('hidden');
    }

    let nx = Math.max(0.05, Math.min(0.95, dragState.origX + dx));
    let ny = Math.max(0.05, Math.min(0.95, dragState.origY + dy));

    const snapThreshold = 0.022;
    snapGuides.x = Math.abs(nx - 0.5) < snapThreshold;
    snapGuides.y = Math.abs(ny - 0.5) < snapThreshold;
    if (snapGuides.x) nx = 0.5;
    if (snapGuides.y) ny = 0.5;

    dragState.layer.x = nx;
    dragState.layer.y = ny;

    if (dragState.moved) {
      dragState.overTrash = isOverTrash(e.clientX, e.clientY);
      trashZone.classList.toggle('active', dragState.overTrash);
    }

    draw(true);
  });

  const endPointer = (e) => {
    activePointers.delete(e.pointerId);

    if (pinchState && activePointers.size < 2) {
      pinchState = null;
      draw(false);
      return;
    }

    if (!dragState) return;
    const wasTap = !dragState.moved;
    const tappedLayer = dragState.layer;
    const shouldDelete = dragState.moved && dragState.overTrash;

    trashZone.classList.add('hidden');
    trashZone.classList.remove('active');
    dragState = null;
    snapGuides = { x: false, y: false };

    if (wasTap) {
      undoStack.pop();
      undoBtn.disabled = undoStack.length === 0;
      openStoryTextEditor(tappedLayer);
    } else if (shouldDelete) {
      state.layers = state.layers.filter((l) => l.id !== tappedLayer.id);
      selectedLayerId = null;
      showToast('Deleted');
    }

    draw(false);
  };

  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  const saveBtn = document.getElementById('saveBtn');
  const saveSpinner = document.getElementById('saveSpinner');
  const saveLabel = document.getElementById('saveLabel');

  saveBtn.addEventListener('click', async () => {
    if (saveBtn.disabled) return;
    saveBtn.disabled = true;
    saveSpinner.classList.remove('hidden');
    saveLabel.classList.add('hidden');

    try {
      await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 16)));

      const offscreen = document.createElement('canvas');
      renderPoster(offscreen, state, {
        loadedImage: loadedBgImage,
        showSelection: false
      });

      const blob = await new Promise((resolve) => offscreen.toBlob(resolve, 'image/png', 1.0));
      if (!blob) return;

      if (exportUrl) URL.revokeObjectURL(exportUrl);
      exportUrl = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = exportUrl;
      a.download = `poster-${state.ratioId.replace(':', 'x')}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } finally {
      saveSpinner.classList.add('hidden');
      saveLabel.classList.remove('hidden');
      saveBtn.disabled = false;
    }
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncOverlayViewport);
    window.visualViewport.addEventListener('scroll', syncOverlayViewport);
  }
}

function init() {
  buildRatioPills();
  renderCarousel();
  buildOverlayControls();
  bindEvents();

  const ro = new ResizeObserver(() => {
    fitCanvasToStage();
    draw();
  });
  ro.observe(canvasStage);

  fitCanvasToStage();
  draw();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => draw());
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
