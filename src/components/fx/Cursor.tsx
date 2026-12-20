import { useEffect, useRef, useState } from 'react';
import { gsap, isFinePointer, prefersReducedMotion } from '../../lib/motion';

/**
 * Two-part custom cursor: a precise dot plus a lagging ring that grows over
 * interactive elements and shows a label for anything marked data-cursor="…".
 * Only on mouse/trackpad devices; touch users keep native behaviour.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion());

  useEffect(() => {
    if (!enabled || !dot.current || !ring.current) return;
    document.documentElement.classList.add('has-cursor');
    const d = dot.current;
    const r = ring.current;
    gsap.set([d, r], { xPercent: -50, yPercent: -50, x: -100, y: -100 });
    const dx = gsap.quickTo(d, 'x', { duration: 0.12, ease: 'power3' });
    const dy = gsap.quickTo(d, 'y', { duration: 0.12, ease: 'power3' });
    const rx = gsap.quickTo(r, 'x', { duration: 0.55, ease: 'power3' });
    const ry = gsap.quickTo(r, 'y', { duration: 0.55, ease: 'power3' });

    let current: Element | null = null;
    const onMove = (e: MouseEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const target = (e.target as Element | null)?.closest?.('[data-cursor], a, button, input, select, textarea, label') ?? null;
      if (target === current) return;
      current = target;
      const text = target?.getAttribute('data-cursor') ?? '';
      const isField = target?.matches('input, select, textarea');
      setLabel(text);
      gsap.to(r, {
        width: text ? 96 : target && !isField ? 56 : 36,
        height: text ? 96 : target && !isField ? 56 : 36,
        backgroundColor: text ? 'rgba(240,180,67,1)' : 'rgba(240,180,67,0)',
        borderColor: target ? 'rgba(240,180,67,0.9)' : 'rgba(244,237,225,0.45)',
        duration: 0.5,
        ease: 'expo.out',
      });
      gsap.to(d, { scale: text ? 0 : 1, duration: 0.3 });
    };
    const onLeave = () => gsap.to([d, r], { autoAlpha: 0, duration: 0.3 });
    const onEnter = () => gsap.to([d, r], { autoAlpha: 1, duration: 0.3 });
    const onDown = () => gsap.to(r, { scale: 0.8, duration: 0.2 });
    const onUp = () => gsap.to(r, { scale: 1, duration: 0.4, ease: 'elastic.out(1,0.5)' });

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ring}
        aria-hidden="true"
        className="fixed left-0 top-0 z-[100] pointer-events-none flex items-center justify-center rounded-full border w-9 h-9 mix-blend-normal"
        style={{ borderColor: 'rgba(244,237,225,0.45)' }}
      >
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-ink">
          {label}
        </span>
      </div>
      <div
        ref={dot}
        aria-hidden="true"
        className="fixed left-0 top-0 z-[100] pointer-events-none w-1.5 h-1.5 rounded-full bg-gold"
      />
    </>
  );
}
