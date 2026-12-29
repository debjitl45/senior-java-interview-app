import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Avatar } from '../../game/comic/Panel';
import { CAST_LOOKS } from '../../game/comic/people';
import { Tappable } from '../ui';

/** The way in to a mock interview with Ananya. */
export const AnanyaCard: React.FC<{ onOpen: () => void; /** Set on a company’s page. */ company?: string }> = ({ onOpen, company }) => (
  <Tappable onClick={onOpen} data-accent="amber" className="card card-accent card-hover flex w-full items-center gap-4 p-4 text-left md:p-5">
    <Avatar look={CAST_LOOKS.ananya} size={72} expression="smirk" />
    <span className="min-w-0 flex-1">
      <span className="font-display block text-[19px] leading-tight font-bold text-white md:text-[22px]">
        {company ? `${company} mock with Ananya` : 'Mock interview with Ananya'}
      </span>
      <span className="mt-1 block text-[12.5px] leading-relaxed text-[var(--muted)] md:text-[13px]">
        {company
          ? 'She asks what their candidates report: quick questions first, then situations you answer aloud, and she pushes back.'
          : 'Pick a company or a topic. Quick questions first, then situations you answer aloud, and she pushes back. No clock, no mercy.'}
      </span>
    </span>
    <ArrowRight className="h-5 w-5 shrink-0 text-[var(--a)]" />
  </Tappable>
);
