const BARS = [0.55, 0.9, 0.4, 1, 0.65, 0.8, 0.35];

export function Equalizer({ className = '', bars = 5 }: { className?: string; bars?: number }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-end gap-[3px] h-4 ${className}`}>
      {BARS.slice(0, bars).map((h, i) => (
        <span
          key={i}
          className="eq-bar h-full"
          style={{ animationDelay: `${i * -0.23}s`, animationDuration: `${0.6 + h * 0.6}s` }}
        />
      ))}
    </span>
  );
}
