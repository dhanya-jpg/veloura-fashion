import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [cursorState, setCursorState] = useState({
    mode: 'default', // 'default' | 'pointer' | 'badge' | 'swatch' | 'text'
    label: '',
    swatchColor: '#C8A96A',
    scrolling: false,
    visible: false
  });

  useEffect(() => {
    const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced || window.innerWidth < 768) return;

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-active');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId;
    let scrollTimer;

    const updateCursorTarget = (target) => {
      if (!target || !(target instanceof Element)) return;

      const swatchEl = target.closest('[data-swatch-hex]');
      if (swatchEl) {
        const hex = swatchEl.getAttribute('data-swatch-hex') || '#C8A96A';
        setCursorState((prev) =>
          prev.mode === 'swatch' && prev.swatchColor === hex
            ? prev
            : { ...prev, mode: 'swatch', label: '', swatchColor: hex, visible: true }
        );
        return;
      }

      const badgeEl = target.closest('[data-cursor-label]');
      if (badgeEl) {
        const label = badgeEl.getAttribute('data-cursor-label') || 'VIEW';
        setCursorState((prev) =>
          prev.mode === 'badge' && prev.label === label
            ? prev
            : { ...prev, mode: 'badge', label, visible: true }
        );
        return;
      }

      if (target.closest('input[type="text"], input[type="email"], input[type="password"], input[type="tel"], input[type="number"], textarea')) {
        setCursorState((prev) => (prev.mode === 'text' ? prev : { ...prev, mode: 'text', label: '', visible: true }));
        return;
      }

      if (target.closest('a, button, select, label, [role="button"]')) {
        setCursorState((prev) => (prev.mode === 'pointer' ? prev : { ...prev, mode: 'pointer', label: '', visible: true }));
        return;
      }

      setCursorState((prev) => (prev.mode === 'default' && prev.visible ? prev : { ...prev, mode: 'default', label: '', visible: true }));
    };

    const onMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      updateCursorTarget(e.target);
    };

    const onScrollOrWheel = () => {
      setCursorState((prev) => (prev.scrolling ? prev : { ...prev, scrolling: true }));
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        setCursorState((prev) => (prev.scrolling ? { ...prev, scrolling: false } : prev));
      }, 220);
    };

    const onMouseLeave = () => {
      setCursorState((prev) => ({ ...prev, visible: false }));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('wheel', onScrollOrWheel, { passive: true });
    window.addEventListener('scroll', onScrollOrWheel, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    const tick = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;

      if (outerRef.current) {
        outerRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      }
      if (innerRef.current) {
        innerRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(scrollTimer);
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onScrollOrWheel);
      window.removeEventListener('scroll', onScrollOrWheel);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  const { mode, label, swatchColor, scrolling, visible } = cursorState;
  const opacityClass = visible ? 'opacity-100' : 'opacity-0';

  return (
    <>
      <div
        ref={outerRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[120] transition-[width,height,background-color,border-color,opacity,border-radius] duration-200 ease-out flex items-center justify-center ${opacityClass} ${
          mode === 'badge'
            ? 'w-16 h-8 rounded-full bg-[#0D0D10]/90 dark:bg-[#FAF9F6]/95 text-[#FAF9F6] dark:text-[#0D0D10] border border-[#C8A96A] shadow-lg'
            : mode === 'swatch'
            ? 'w-10 h-10 rounded-full border-2 bg-transparent'
            : mode === 'pointer'
            ? 'w-11 h-11 rounded-full border border-[#C8A96A] bg-[#C8A96A]/15'
            : mode === 'text'
            ? 'w-1 h-6 rounded-full bg-[#C8A96A] border-transparent'
            : scrolling
            ? 'w-9 h-11 rounded-full border-2 border-[#C8A96A] bg-[#C8A96A]/10'
            : 'w-8 h-8 rounded-full border border-[#0D0D10]/45 dark:border-[#FAF9F6]/55 bg-transparent'
        }`}
        style={mode === 'swatch' ? { borderColor: swatchColor, boxShadow: `0 0 14px ${swatchColor}55` } : undefined}
      >
        {mode === 'badge' && (
          <span className="text-[9px] font-bold uppercase tracking-[0.18em]">{label}</span>
        )}
      </div>

      {mode !== 'badge' && mode !== 'text' && (
        <div
          ref={innerRef}
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-[121] rounded-full transition-opacity duration-150 ${opacityClass} ${
            mode === 'pointer' || scrolling
              ? 'w-2 h-2 bg-[#C8A96A]'
              : 'w-1.5 h-1.5 bg-[#0D0D10] dark:bg-[#FAF9F6]'
          }`}
        />
      )}
    </>
  );
}
