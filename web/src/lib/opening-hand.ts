import type { DeckEntry } from './types.ts';

export function drawOpeningHand<T extends Pick<DeckEntry, 'quantity'>>(
  mainDeck: readonly T[],
  random = Math.random,
): T[] {
  const copies = mainDeck.flatMap(card => Array<T>(card.quantity).fill(card));
  const handSize = Math.min(7, copies.length);

  // Shuffle only the part of the library we are going to draw.
  for (let index = 0; index < handSize; index++) {
    const selected = index + Math.floor(random() * (copies.length - index));
    [copies[index], copies[selected]] = [copies[selected], copies[index]];
  }
  return copies.slice(0, handSize);
}
