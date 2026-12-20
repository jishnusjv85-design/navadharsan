import { useEffect, useRef, useState } from 'react';
import { gsap } from '../../lib/motion';

const PREF_KEY = 'cn-sound';
const TARGET_VOLUME = 0.35;

function readPref(): 'on' | 'off' {
  try {
    return localStorage.getItem(PREF_KEY) === 'off' ? 'off' : 'on';
  } catch {
    return 'on';
  }
}

/**
 * Background theme music. Browsers only allow audio after a real user
 * gesture, so the track fades in on the visitor's first click, tap or key
 * press (scrolling alone doesn't count). The toggle remembers the choice,
 * pauses with the tab, and hides itself if no track file exists.
 */
export function SoundToggle({ src }: { src: string }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef<gsap.core.Tween | null>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [pref, setPref] = useState<'on' | 'off'>(readPref);
  const prefRef = useRef(pref);
  prefRef.current = pref;

  const fadeTo = (vol: number, onDone?: () => void) => {
    const el = audio.current;
    if (!el) return;
    fade.current?.kill();
    fade.current = gsap.to(el, { volume: vol, duration: vol > 0 ? 2.5 : 0.8, ease: 'power1.inOut', onComplete: onDone });
  };

  const start = () => {
    const el = audio.current;
    if (!el || !el.paused) return;
    el.volume = 0;
    el.play()
      .then(() => {
        setPlaying(true);
        fadeTo(TARGET_VOLUME);
      })
      .catch(() => {
        /* still blocked; the next gesture will retry */
      });
  };

  const stop = () => {
    const el = audio.current;
    if (!el || el.paused) return;
    fadeTo(0, () => {
      el.pause();
      setPlaying(false);
    });
  };

  // Create the element once and find out whether a track is actually there.
  useEffect(() => {
    const el = new Audio();
    el.src = src;
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    const ok = () => setAvailable(true);
    const fail = () => setAvailable(false);
    el.addEventListener('canplay', ok, { once: true });
    el.addEventListener('error', fail, { once: true });
    audio.current = el;
    return () => {
      fade.current?.kill();
      el.pause();
      el.removeAttribute('src');
      el.load();
      audio.current = null;
    };
  }, [src]);

  // First real gesture anywhere on the page starts the music (if wanted).
  useEffect(() => {
    if (!available) return;
    const onGesture = (e: Event) => {
      // The toggle handles its own clicks.
      if ((e.target as Element | null)?.closest?.('[data-sound-toggle]')) return;
      if (prefRef.current === 'on') start();
      if (!audio.current?.paused) remove();
    };
    const events = ['pointerdown', 'keydown', 'touchend'] as const;
    const remove = () => events.forEach((ev) => window.removeEventListener(ev, onGesture));
    events.forEach((ev) => window.addEventListener(ev, onGesture, { passive: true }));
    return remove;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [available]);

  // Pause when the tab is hidden, resume when back (only if it was playing).
  useEffect(() => {
    if (!available) return;
    let wasPlaying = false;
    const onVis = () => {
      const el = audio.current;
      if (!el) return;
      if (document.hidden) {
        wasPlaying = !el.paused;
        el.pause();
      } else if (wasPlaying && prefRef.current === 'on') {
        void el.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [available]);

  const toggle = () => {
    const next = playing ? 'off' : 'on';
    setPref(next);
    try {
      localStorage.setItem(PREF_KEY, next);
    } catch {
      /* private mode */
    }
    if (next === 'on') start();
    else stop();
  };

  if (!available) return null;

  return (
    <button
      type="button"
      data-sound-toggle
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      className="group fixed left-5 bottom-5 sm:left-8 sm:bottom-8 z-40 flex items-center gap-3 h-11 pl-4 pr-5 rounded-full border border-cream/15 bg-ink/60 backdrop-blur-md text-cream hover:border-gold/60 transition-colors cursor-pointer"
    >
      <span aria-hidden="true" className="flex items-end gap-[3px] h-4 w-[21px]">
        {[0.6, 1, 0.45, 0.85].map((h, i) => (
          <span
            key={i}
            className="w-[3px] rounded-full bg-gold origin-bottom transition-transform duration-500"
            style={
              playing
                ? { height: '100%', animation: `eq ${0.5 + h * 0.6}s ease-in-out ${i * -0.2}s infinite alternate` }
                : { height: '100%', transform: 'scaleY(0.18)' }
            }
          />
        ))}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.18em]">
        Sound {playing ? 'on' : 'off'}
      </span>
    </button>
  );
}
