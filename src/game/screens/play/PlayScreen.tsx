import React from 'react';
import type { GameState, MiniGame } from '../../types';
import { getOpportunity } from '../../data/opportunities';
import type { GameActions } from '../../useGame';
import type { ConfirmOptions } from '../../ConfirmDialog';
import { MentorTanmay } from './MentorTanmay';
import { MockInterview } from './MockInterview';
import { OpenSource } from './OpenSource';
import type { PlayProps } from './Shell';

const GAMES: Record<MiniGame, React.FC<PlayProps & { askConfirm: (o: ConfirmOptions) => void }>> = {
  mock: MockInterview,
  oss: OpenSource,
  mentor: MentorTanmay,
};

/** Runs the mini-game behind a weekly chance and takes the chance when it's over. */
export const PlayScreen: React.FC<{ id: string; game: GameState; actions: GameActions; askConfirm: (o: ConfirmOptions) => void; onClose: () => void }> = ({ id, game, actions, askConfirm, onClose }) => {
  const opp = getOpportunity(id);
  if (!opp?.play) return null;
  const Game = GAMES[opp.play];
  return (
    <Game
      opp={opp}
      game={game}
      askConfirm={askConfirm}
      onLeave={onClose}
      onCollect={(stars, played) => {
        actions.takeOpportunity(id, stars, played);
        onClose();
      }}
    />
  );
};
