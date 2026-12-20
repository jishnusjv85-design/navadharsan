import { Play } from 'lucide-react';

/** Circular rotating-text badge with a play glyph in the middle. */
export function RotatingBadge({ text, className = '' }: { text: string; className?: string }) {
  const id = 'badge-circle';
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 200 200" className="absolute inset-0 w-full h-full animate-[spin-slow_14s_linear_infinite]" aria-hidden="true">
        <defs>
          <path id={id} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <text className="fill-current font-mono uppercase" style={{ fontSize: 15, letterSpacing: '0.32em' }}>
          <textPath href={`#${id}`}>{text}</textPath>
        </text>
      </svg>
      <span className="relative w-[42%] h-[42%] rounded-full bg-gold text-ink flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
        <Play className="w-1/3 h-1/3 fill-current translate-x-[6%]" />
      </span>
    </span>
  );
}
