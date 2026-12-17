/**
 * Resolve the active colorway visual presentation for a product.
 * Supports multi-angle image switching and calibrated studio colorway grading
 * so every color swatch visibly updates the garment/object preview.
 */
export function resolveColorVisual(product, selectedColorName) {
  const colors = product?.colors || [];
  const images = product?.images || ['/images/mens-editorial.jpg'];
  const idx = Math.max(
    0,
    colors.findIndex((c) => c.name === selectedColorName)
  );
  const activeColor = colors[idx] || { name: selectedColorName || 'Signature', hex: '#141418', tone: 'natural' };

  const mappedImg =
    typeof activeColor.imageIdx === 'number' && images[activeColor.imageIdx]
      ? images[activeColor.imageIdx]
      : images[idx % images.length] || images[0];

  const tone = inferTone(activeColor, idx);

  const toneStyles = {
    natural: {
      filter: 'none',
      tint: 'transparent',
      label: 'Original Studio Edition'
    },
    obsidian: {
      filter: 'contrast(1.16) brightness(0.84) saturate(0.68)',
      tint: 'rgba(13, 13, 18, 0.16)',
      label: 'Obsidian Tone Edition'
    },
    warm: {
      filter: 'sepia(0.24) saturate(1.22) hue-rotate(-10deg) contrast(1.04)',
      tint: 'rgba(181, 107, 84, 0.14)',
      label: 'Warm Atelier Finish'
    },
    cool: {
      filter: 'hue-rotate(188deg) saturate(0.82) contrast(1.06) brightness(0.95)',
      tint: 'rgba(42, 62, 92, 0.15)',
      label: 'Cool Slate Finish'
    },
    ivory: {
      filter: 'brightness(1.11) saturate(0.76) contrast(0.96)',
      tint: 'rgba(244, 238, 224, 0.16)',
      label: 'Luminous Ivory Finish'
    },
    sage: {
      filter: 'hue-rotate(68deg) saturate(0.92) brightness(0.97)',
      tint: 'rgba(99, 113, 101, 0.14)',
      label: 'Botanical Sage Finish'
    }
  };

  const preset = toneStyles[tone] || toneStyles.natural;

  return {
    color: activeColor,
    colorIndex: idx,
    imageSrc: mappedImg,
    filter: preset.filter,
    tint: preset.tint,
    finishLabel: preset.label
  };
}

function inferTone(colorObj, index) {
  if (index === 0 && (!colorObj.tone || colorObj.tone === 'natural')) {
    return 'natural';
  }
  if (colorObj.tone) return colorObj.tone;

  const lower = String(colorObj.name || '').toLowerCase();
  if (/obsidian|noir|black|charcoal|graphite|stealth|smoked/.test(lower)) return 'obsidian';
  if (/terracotta|cognac|camel|amber|gold|bronze|sand|rust|tan|warm/.test(lower)) return 'warm';
  if (/ivory|cream|pearl|alabaster|chalk|ecru|oatmeal|stone/.test(lower)) return 'ivory';
  if (/sage|olive|green|botanical/.test(lower)) return 'sage';
  if (/indigo|navy|slate|blue|steel|gunmetal|cool/.test(lower)) return 'cool';
  return index % 2 === 1 ? 'warm' : 'cool';
}
