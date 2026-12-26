import React from 'react';
import type { GameState } from '../../types';
import { CAST } from '../../data/cast';
import { VIGNETTES, type Vignette } from '../../data/vignettes';
import { NOTICE_WEEKS, stableShuffle } from '../../engine';
import { ChatPanel, Panel } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import { speakerFace } from '../../comic/direction';

/** Vikram might not be here for all of the season, so his weeks come early. */
const EARLY_WEEKS = 10;

/** This week's panel. There are more of them than weeks, so nothing comes round twice. */
const vignetteOf = (g: GameState): Vignette => {
  const mixed = stableShuffle(VIGNETTES.filter((v) => !v.notice), `vignettes:${g.startedAt}`);
  if (g.notice) {
    const last = VIGNETTES.filter((v) => v.notice && !g.flags.includes(`gone:${v.who}`));
    return last[(NOTICE_WEEKS - g.notice.weeksLeft) % last.length];
  }
  const his = mixed.filter((v) => v.who === 'vikram');
  const rest = mixed.filter((v) => v.who !== 'vikram');
  const start = stableShuffle([...his, ...rest.slice(0, EARLY_WEEKS - his.length)], `early:${g.startedAt}`);
  const all = [...start, ...rest.slice(EARLY_WEEKS - his.length)];
  const v = all[(g.week - 1) % all.length];
  // He left even earlier than that: the spare one at the end.
  return g.flags.includes(`gone:${v.who}`) ? all[all.length - 1] : v;
};

/** One panel of everyday office life — a different one each week. */
export const OfficeVignette: React.FC<{ game: GameState }> = ({ game }) => {
  const v = vignetteOf(game);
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
            title={v.chat === 'whatsapp' ? 'Backend Squad \u{1F680}' : v.chat === 'email' ? (v.subject ?? 'No subject') : who.name}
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
