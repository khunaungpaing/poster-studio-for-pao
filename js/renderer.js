function hexToRgba(hex, opacity) {
  const clean = (hex || '#000000').replace('#', '');
  let r = 0, g = 0, b = 0;
  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function createPatternTile(patternCfg) {
  const { type, patternColor, scale, opacity } = patternCfg;
  const size = Math.max(16, Number(scale) || 48);
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  tctx.strokeStyle = hexToRgba(patternColor, opacity);
  tctx.fillStyle = hexToRgba(patternColor, opacity);
  tctx.lineWidth = Math.max(1.5, size * 0.08);
  tctx.lineCap = 'round';

  switch (type) {
    case 'dots': {
      const r = Math.max(2, size * 0.14);
      tctx.beginPath();
      tctx.arc(size * 0.25, size * 0.25, r, 0, Math.PI * 2);
      tctx.arc(size * 0.75, size * 0.75, r, 0, Math.PI * 2);
      tctx.fill();
      break;
    }
    case 'stripes': {
      tctx.lineWidth = Math.max(2, size * 0.18);
      tctx.beginPath();
      tctx.moveTo(-size * 0.25, size * 0.25);
      tctx.lineTo(size * 0.25, -size * 0.25);
      tctx.moveTo(0, size);
      tctx.lineTo(size, 0);
      tctx.moveTo(size * 0.75, size * 1.25);
      tctx.lineTo(size * 1.25, size * 0.75);
      tctx.stroke();
      break;
    }
    case 'grid': {
      tctx.lineWidth = Math.max(1, size * 0.05);
      tctx.beginPath();
      tctx.moveTo(size, 0);
      tctx.lineTo(0, 0);
      tctx.lineTo(0, size);
      tctx.stroke();
      break;
    }
    case 'checker': {
      const half = size / 2;
      tctx.fillRect(0, 0, half, half);
      tctx.fillRect(half, half, half, half);
      break;
    }
    case 'waves': {
      tctx.lineWidth = Math.max(2, size * 0.09);
      tctx.beginPath();
      tctx.moveTo(0, size * 0.5);
      tctx.quadraticCurveTo(size * 0.25, size * 0.2, size * 0.5, size * 0.5);
      tctx.quadraticCurveTo(size * 0.75, size * 0.8, size, size * 0.5);
      tctx.stroke();
      break;
    }
    case 'crosshatch': {
      tctx.lineWidth = Math.max(1, size * 0.06);
      tctx.beginPath();
      tctx.moveTo(0, 0);
      tctx.lineTo(size, size);
      tctx.moveTo(size, 0);
      tctx.lineTo(0, size);
      tctx.stroke();
      break;
    }
    case 'diamonds': {
      tctx.beginPath();
      tctx.moveTo(size * 0.5, size * 0.12);
      tctx.lineTo(size * 0.88, size * 0.5);
      tctx.lineTo(size * 0.5, size * 0.88);
      tctx.lineTo(size * 0.12, size * 0.5);
      tctx.closePath();
      tctx.stroke();
      break;
    }
    case 'confetti': {
      const r = Math.max(1.8, size * 0.09);
      tctx.beginPath();
      tctx.arc(size * 0.2, size * 0.28, r, 0, Math.PI * 2);
      tctx.fill();
      tctx.beginPath();
      tctx.arc(size * 0.78, size * 0.22, r * 0.75, 0, Math.PI * 2);
      tctx.fill();
      tctx.fillRect(size * 0.45, size * 0.65, r * 2.2, r * 1.1);
      tctx.beginPath();
      tctx.moveTo(size * 0.75, size * 0.72);
      tctx.lineTo(size * 0.82, size * 0.85);
      tctx.lineTo(size * 0.68, size * 0.85);
      tctx.closePath();
      tctx.fill();
      break;
    }
    default:
      break;
  }
  return tile;
}

function drawBackground(ctx, width, height, bg, loadedImage) {
  if (bg.mode === 'solid') {
    ctx.fillStyle = bg.solid.color || '#111827';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bg.mode === 'gradient') {
    const g = bg.gradient;
    let grad;
    if (g.type === 'radial') {
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.hypot(width, height) / 2;
      grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    } else {
      const rad = ((g.angle || 135) * Math.PI) / 180;
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      const halfLen = (Math.abs(width * dx) + Math.abs(height * dy)) / 2;
      const cx = width / 2;
      const cy = height / 2;
      grad = ctx.createLinearGradient(
        cx - dx * halfLen,
        cy - dy * halfLen,
        cx + dx * halfLen,
        cy + dy * halfLen
      );
    }
    grad.addColorStop(0, g.start || '#f97316');
    grad.addColorStop(1, g.end || '#ec4899');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (bg.mode === 'pattern') {
    const p = bg.pattern;
    ctx.fillStyle = p.baseColor || '#f8fafc';
    ctx.fillRect(0, 0, width, height);
    const tile = createPatternTile(p);
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat) {
      ctx.fillStyle = pat;
      ctx.fillRect(0, 0, width, height);
    }
    return;
  }

  if (bg.mode === 'image') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, width, height);
    if (loadedImage) {
      const imgCfg = bg.image;
      const iw = loadedImage.naturalWidth || loadedImage.width;
      const ih = loadedImage.naturalHeight || loadedImage.height;
      if (iw > 0 && ih > 0) {
        const scale =
          imgCfg.fit === 'contain'
            ? Math.min(width / iw, height / ih)
            : Math.max(width / iw, height / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = (width - dw) / 2;
        const dy = (height - dh) / 2;

        ctx.save();
        if (imgCfg.blur > 0) {
          ctx.filter = `blur(${imgCfg.blur}px)`;
        }
        ctx.drawImage(loadedImage, dx, dy, dw, dh);
        ctx.restore();
      }
      if (imgCfg.overlayOpacity > 0) {
        ctx.fillStyle = hexToRgba(imgCfg.overlayColor || '#000000', imgCfg.overlayOpacity);
        ctx.fillRect(0, 0, width, height);
      }
    }
  }
}

function wrapTextLines(ctx, text, maxWidthPx, letterSpacing) {
  const paragraphs = (text || '').split('\n');
  const lines = [];

  const measure = (str) => {
    if (!str) return 0;
    const base = ctx.measureText(str).width;
    const extra = letterSpacing ? Math.max(0, Array.from(str).length - 1) * letterSpacing : 0;
    return base + extra;
  };

  for (const para of paragraphs) {
    if (para === '') {
      lines.push('');
      continue;
    }

    const tokens = para.split(/(\s+)/);
    let currentLine = '';

    for (const token of tokens) {
      if (!token) continue;
      const candidate = currentLine + token;
      if (measure(candidate) <= maxWidthPx || currentLine === '') {
        if (measure(candidate) > maxWidthPx && currentLine === '') {

          const segmenter =
            typeof Intl !== 'undefined' && Intl.Segmenter
              ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
              : null;
          const graphemes = segmenter
            ? Array.from(segmenter.segment(token), (s) => s.segment)
            : Array.from(token);

          let chunk = '';
          for (const g of graphemes) {
            if (measure(chunk + g) > maxWidthPx && chunk !== '') {
              lines.push(chunk);
              chunk = g;
            } else {
              chunk += g;
            }
          }
          currentLine = chunk;
        } else {
          currentLine = candidate;
        }
      } else {
        lines.push(currentLine.trimEnd());
        currentLine = token.trimStart();
      }
    }
    if (currentLine !== '') {
      lines.push(currentLine.trimEnd());
    }
  }

  return lines.length ? lines : [' '];
}

let strokeScratchCanvas = null;

function getStrokeScratchCanvas(width, height) {
  if (!strokeScratchCanvas) {
    strokeScratchCanvas = document.createElement('canvas');
  }
  if (strokeScratchCanvas.width !== width || strokeScratchCanvas.height !== height) {
    strokeScratchCanvas.width = width;
    strokeScratchCanvas.height = height;
  }
  return strokeScratchCanvas;
}

function drawTextWithSpacing(ctx, text, x, y, letterSpacing) {
  if (!letterSpacing) {
    ctx.fillText(text, x, y);
    return;
  }
  const segmenter =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null;
  const graphemes = segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);

  let cursorX = x;
  const align = ctx.textAlign;
  const totalWidth =
    ctx.measureText(text).width + Math.max(0, graphemes.length - 1) * letterSpacing;

  if (align === 'center') cursorX = x - totalWidth / 2;
  else if (align === 'right') cursorX = x - totalWidth;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const g of graphemes) {
    ctx.fillText(g, cursorX, y);
    cursorX += ctx.measureText(g).width + letterSpacing;
  }
  ctx.textAlign = prevAlign;
}

function drawRadialOutlineStamps(ctx, lines, anchorX, startY, lineHeightPx, letterSpacing, radius) {
  const rings = radius > 6 ? [radius * 0.5, radius] : [radius];
  for (const r of rings) {
    const steps = r > 8 ? 20 : 14;
    for (let i = 0; i < steps; i++) {
      const angle = (i * 2 * Math.PI) / steps;
      const dx = Math.cos(angle) * r;
      const dy = Math.sin(angle) * r;
      lines.forEach((line, idx) => {
        const ly = startY + idx * lineHeightPx;
        drawTextWithSpacing(ctx, line, anchorX + dx, ly + dy, letterSpacing);
      });
    }
  }
}

export function renderPoster(canvas, state, options = {}) {
  const { width, height, background, layers } = state;
  const {
    loadedImage = null,
    selectedLayerId = null,
    showSelection = false,
    snapGuides = { x: false, y: false }
  } = options;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  drawBackground(ctx, width, height, background, loadedImage);

  const layerBounds = [];

  for (const layer of layers) {
    const fontWeight = layer.bold ? '700' : '400';
    const fontStyle = layer.italic ? 'italic' : 'normal';
    const fontSize = Math.max(12, Number(layer.fontSize) || 48);
    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${layer.fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = layer.align || 'center';

    const maxWidthPx = Math.max(160, width * (layer.maxWidth || 0.84));
    const letterSpacing = Number(layer.letterSpacing) || 0;
    const lines = wrapTextLines(ctx, layer.text, maxWidthPx, letterSpacing);
    const lineHeightPx = fontSize * (Number(layer.lineHeight) || 1.35);

    let maxLineW = 0;
    for (const line of lines) {
      const w =
        ctx.measureText(line).width +
        (letterSpacing ? Math.max(0, Array.from(line).length - 1) * letterSpacing : 0);
      if (w > maxLineW) maxLineW = w;
    }

    const totalTextH = lines.length * lineHeightPx;
    const anchorX = (layer.x ?? 0.5) * width;
    const anchorY = (layer.y ?? 0.5) * height;

    let boxLeft = anchorX - maxLineW / 2;
    if (layer.align === 'left') boxLeft = anchorX;
    else if (layer.align === 'right') boxLeft = anchorX - maxLineW;
    const boxTop = anchorY - totalTextH / 2;

    const pad = layer.bgEnabled ? Number(layer.bgPadding) || 20 : 12;
    const outerX = boxLeft - pad;
    const outerY = boxTop - pad * 0.7;
    const outerW = Math.max(40, maxLineW + pad * 2);
    const outerH = Math.max(30, totalTextH + pad * 1.4);

    if (layer.bgEnabled) {
      ctx.save();
      ctx.fillStyle = hexToRgba(layer.bgColor || '#000000', layer.bgOpacity ?? 0.5);
      drawRoundedRect(ctx, outerX, outerY, outerW, outerH, Number(layer.bgRadius) || 16);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    if (layer.shadow) {
      const rawShadowColor = layer.shadowColor || '#000000';
      const resolvedShadow = rawShadowColor.startsWith('#')
        ? hexToRgba(rawShadowColor, layer.shadowOpacity ?? 0.55)
        : rawShadowColor;
      ctx.shadowColor = resolvedShadow;
      ctx.shadowBlur = layer.shadowBlur !== undefined ? Number(layer.shadowBlur) : 14;
      ctx.shadowOffsetX = layer.shadowOffsetX !== undefined ? Number(layer.shadowOffsetX) : 0;
      ctx.shadowOffsetY = layer.shadowOffsetY !== undefined ? Number(layer.shadowOffsetY) : 5;
    }

    const startY = anchorY - ((lines.length - 1) * lineHeightPx) / 2;
    const rawStrokeWidth = layer.strokeEnabled ? Math.max(0, Number(layer.strokeWidth) || 0) : 0;
    const strokeRadius = rawStrokeWidth > 0 ? Math.max(2, rawStrokeWidth * 0.55) : 0;

    if (strokeRadius > 0) {
      const scratch = getStrokeScratchCanvas(width, height);
      const sctx = scratch.getContext('2d');
      sctx.clearRect(0, 0, width, height);
      sctx.font = ctx.font;
      sctx.textBaseline = 'middle';
      sctx.textAlign = layer.align || 'center';

      sctx.globalCompositeOperation = 'source-over';
      sctx.fillStyle = layer.strokeColor || '#111827';
      drawRadialOutlineStamps(sctx, lines, anchorX, startY, lineHeightPx, letterSpacing, strokeRadius);

      if (layer.color === 'transparent') {
        sctx.globalCompositeOperation = 'destination-out';
        sctx.fillStyle = '#000000';
      } else {
        sctx.globalCompositeOperation = 'source-over';
        sctx.fillStyle = layer.color || '#ffffff';
      }
      lines.forEach((line, idx) => {
        const ly = startY + idx * lineHeightPx;
        drawTextWithSpacing(sctx, line, anchorX, ly, letterSpacing);
      });
      sctx.globalCompositeOperation = 'source-over';

      ctx.drawImage(scratch, 0, 0);
      if (layer.shadow && layer.shadowStyle === 'glow') {
        ctx.drawImage(scratch, 0, 0);
      }
    } else if (layer.color !== 'transparent') {
      ctx.fillStyle = layer.color || '#ffffff';
      lines.forEach((line, idx) => {
        const ly = startY + idx * lineHeightPx;
        drawTextWithSpacing(ctx, line, anchorX, ly, letterSpacing);
      });
      if (layer.shadow && layer.shadowStyle === 'glow') {
        lines.forEach((line, idx) => {
          const ly = startY + idx * lineHeightPx;
          drawTextWithSpacing(ctx, line, anchorX, ly, letterSpacing);
        });
      }
    }
    ctx.restore();

    layerBounds.push({
      id: layer.id,
      x: outerX,
      y: outerY,
      w: outerW,
      h: outerH
    });

    if (showSelection && layer.id === selectedLayerId) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = Math.max(3, width * 0.003);
      ctx.setLineDash([12, 8]);
      drawRoundedRect(ctx, outerX - 6, outerY - 6, outerW + 12, outerH + 12, 12);
      ctx.stroke();
      ctx.restore();
    }
  }

  if (showSelection && (snapGuides.x || snapGuides.y)) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.lineWidth = Math.max(2, width * 0.002);
    ctx.setLineDash([10, 8]);
    if (snapGuides.x) {
      ctx.beginPath();
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();
    }
    if (snapGuides.y) {
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  return layerBounds;
}
