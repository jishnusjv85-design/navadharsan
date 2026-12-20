/** Slow-sweeping concert spotlights, pure CSS so they cost nothing on the main thread. */
export function StageLights({ className = '', intensity = 1 }: { className?: string; intensity?: number }) {
  const beams = [
    { left: '6%', beam: `rgba(240,180,67,${0.32 * intensity})`, from: '-24deg', to: '10deg', dur: '11s' },
    { left: '34%', beam: `rgba(232,57,124,${0.26 * intensity})`, from: '14deg', to: '-16deg', dur: '13s' },
    { left: '62%', beam: `rgba(107,77,255,${0.24 * intensity})`, from: '-10deg', to: '20deg', dur: '9s' },
    { left: '82%', beam: `rgba(255,91,35,${0.26 * intensity})`, from: '20deg', to: '-12deg', dur: '12s' },
  ];
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {beams.map((b, i) => (
        <span
          key={i}
          className="beam"
          style={
            {
              left: b.left,
              '--beam': b.beam,
              '--from': b.from,
              '--to': b.to,
              '--dur': b.dur,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
