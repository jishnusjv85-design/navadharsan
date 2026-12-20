import type { ReactNode } from 'react';
import { SplitHeading } from './fx/SplitHeading';
import { Reveal } from './fx/Reveal';

interface SectionIntroProps {
  eyebrow: string;
  title: string;
  aside?: ReactNode;
  className?: string;
  titleClassName?: string;
}

export function SectionIntro({ eyebrow, title, aside, className = '', titleClassName = '' }: SectionIntroProps) {
  return (
    <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-8 ${className}`}>
      <div className="max-w-4xl">
        <Reveal y={16}>
          <p className="eyebrow mb-6">{eyebrow}</p>
        </Reveal>
        <SplitHeading
          className={`font-display font-bold tracking-[-0.03em] leading-[0.95] text-cream text-balance text-[clamp(2.4rem,6vw,5.5rem)] ${titleClassName}`}
        >
          {title}
        </SplitHeading>
      </div>
      {aside && <Reveal delay={0.2} className="shrink-0">{aside}</Reveal>}
    </div>
  );
}
