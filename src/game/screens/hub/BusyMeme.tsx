import React from 'react';
import type { GameState } from '../../types';
import { Panel, type Actor, type Lettering } from '../../comic/Panel';
import { CAST_LOOKS, SACHIN_LOOK } from '../../comic/people';
import type { SceneKind } from '../../comic/scenes';

interface Shot {
  scene: SceneKind;
  actor: Actor;
  line: Lettering;
  rain?: boolean;
}

const me = (expression: Actor['expression'], side: 'left' | 'right'): Actor => ({ look: SACHIN_LOOK, expression, side, size: 0.94 });

/** What the rest of the week looks like after a "no". A different one each week. */
const SHOTS: Shot[] = [
  { scene: 'noodles', actor: me('worried', 'right'), line: { kind: 'caption', text: 'Table for one. The chef is also me.' } },
  { scene: 'busstop', rain: true, actor: me('cold', 'left'), line: { kind: 'caption', text: 'I’m not waiting for her reply. I’m waiting for a bus. That isn’t coming either.' } },
  { scene: 'tapri', actor: { look: CAST_LOOKS.vikram, expression: 'smirk', side: 'right', size: 0.94 }, line: { kind: 'balloon', text: 'Put the phone down, bro. Drink.', from: 'right' } },
  { scene: 'home', actor: me('worried', 'right'), line: { kind: 'caption', text: 'Status: available. Possibly too available.' } },
  { scene: 'gym', actor: me('panic', 'left'), line: { kind: 'caption', text: 'Revenge body, day one. My body has filed a complaint.' } },
];

export const BusyMeme: React.FC<{ game: GameState }> = ({ game }) => {
  const s = SHOTS[game.week % SHOTS.length];
  return (
    <div className="comic-page mt-3">
      <Panel scene={s.scene} actors={[s.actor]} lettering={[s.line]} rain={s.rain} ratio="21 / 9" />
    </div>
  );
};
