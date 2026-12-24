import React from 'react';
import type { GameState } from '../../types';
import { CAST } from '../../data/cast';
import { VIGNETTES } from '../../data/vignettes';
import { ChatPanel, Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import { speakerFace } from '../../comic/direction';

/** One panel of everyday office life — a different one each week. */
export const OfficeVignette: React.FC<{ game: GameState }> = ({ game }) => {
  const pool = VIGNETTES.filter((v) => !!v.notice === !!game.notice);
  const v = pool[(game.week + Math.floor(game.startedAt / 1000)) % pool.length];
  const who = CAST[v.who];

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-white">This week at Infinite Loop</h3>
        <span className="font-type text-[11px] text-[var(--dim)]">
          {who.name} · {who.role}
        </span>
      </div>
      <div className="comic-page">
        {v.chat ? (
          <ChatPanel
            key={`${v.id}-${game.week}`}
            typing
            app={v.chat}
            title={v.chat === 'whatsapp' ? 'Backend Squad \u{1F680}' : v.chat === 'email' ? 'Timesheets' : who.name}
            subtitle={v.chat === 'email' ? 'Inbox' : undefined}
            messages={[{ who: who.name, look: CAST_LOOKS[v.who], text: v.line, color: who.color }]}
            backdrop={v.scene}
            opts={{ seed: v.id }}
            caption={v.caption}
            ratio="16 / 7"
          />
        ) : (
          <Panel
            key={`${v.id}-${game.week}`}
            typing
            scene={v.scene}
            opts={{ seed: v.id }}
            ratio="16 / 7"
            actors={
              v.scene === 'call'
                ? [{ look: CAST_LOOKS[v.who], expression: v.face ?? speakerFace(v.who, v.line), side: 'tile', name: who.name }]
                : [
                    { look: CAST_LOOKS[v.who], expression: v.face ?? speakerFace(v.who, v.line), side: 'right', size: 0.92 },
                    { look: SACHIN_LOOK, side: 'left', back: true, size: 0.72 },
                  ]
            }
            lettering={[
              { kind: 'caption', text: v.caption, at: 'bottom' },
              { kind: 'balloon', text: v.line, from: v.scene === 'call' ? 'left' : 'right' },
            ]}
          />
        )}
      </div>
    </section>
  );
};
