import type { Game } from '@/shared/types';

export function gameRoute(id: Game['id']) {
  return { name: 'game', params: { id } };
}
export function findGame(games: Game[], id: string | number) {
  return games.find((game) => String(game.id) === String(id));
}
