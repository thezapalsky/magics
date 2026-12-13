<script lang="ts">
  import CardImage from './CardImage.svelte';
  import { drawOpeningHand } from '../lib/opening-hand.ts';
  import type { DisplayCard } from '../lib/types.ts';

  let { mainDeck }: { mainDeck: readonly DisplayCard[] } = $props();
  let hand: DisplayCard[] = $state([]);
  let dialog: HTMLDialogElement | undefined = $state();
  let trigger: HTMLButtonElement | undefined = $state();
  let cardList: HTMLDivElement | undefined = $state();

  function draw() {
    hand = drawOpeningHand(mainDeck);
    if (cardList) cardList.scrollTop = 0;
    if (dialog && !dialog.open) dialog.showModal();
  }

  function reset() {
    hand = [];
    trigger?.focus();
  }
</script>

<button type="button" class="draw-trigger" aria-haspopup="dialog" aria-controls="opening-hand"
  bind:this={trigger} onclick={draw}>Draw Hand</button>

<dialog id="opening-hand" aria-labelledby="opening-hand-title" aria-describedby="opening-hand-count"
  bind:this={dialog} onclose={reset}>
  <div class="hand-panel">
    <header>
      <div>
        <h2 id="opening-hand-title">Opening hand</h2>
        <p id="opening-hand-count">{hand.length} {hand.length === 1 ? 'card' : 'cards'}</p>
      </div>
      <button type="button" class="hand-close" aria-label="Close opening hand" onclick={() => dialog?.close()}>×</button>
    </header>

    <div class="hand-scroll" bind:this={cardList}>
      {#if hand.length}
        <ul class="hand-cards" aria-label="Cards in the opening hand">
          {#each hand as card}
            <li>
              <div aria-hidden="true">
                <CardImage src={card.metadata.faces[0].images?.normal} alt={card.name} eager />
              </div>
              <span>{card.name}</span>
            </li>
          {/each}
        </ul>
      {:else}
        <p class="hand-empty">This deck has no cards to draw.</p>
      {/if}
    </div>

    <p class="sr-only" role="status">{hand.map(card => card.name).join(', ')}</p>
    <footer>
      <button type="button" class="draw-again" onclick={draw} disabled={!hand.length}>Draw again</button>
    </footer>
  </div>
</dialog>

<style>
  button { min-height: 44px; padding: .55rem .9rem; border: 1px solid var(--line); border-radius: 6px; font: inherit; font-size: .82rem; cursor: pointer; }
  .draw-trigger, .draw-again { background: var(--accent); border-color: var(--accent); color: var(--bg); font-weight: 600; }
  .draw-trigger { margin-top: .65rem; }
  .draw-trigger:hover, .draw-again:not(:disabled):hover { filter: brightness(1.12); }
  .draw-again:disabled { opacity: .55; cursor: default; }
  dialog {
    width: min(70rem, calc(100% - 2rem)); max-width: none; max-height: calc(100dvh - 2rem);
    margin: auto; padding: 0; overflow: hidden; border: 1px solid var(--line);
    border-radius: 12px; background: var(--panel); color: var(--text); box-shadow: 0 24px 72px #0008;
  }
  dialog::backdrop { background: #10150fce; }
  .hand-panel { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; max-height: calc(100dvh - 2rem - 2px); }
  header, footer { padding: 1rem 1.25rem; }
  header { display: flex; justify-content: space-between; align-items: start; gap: 1rem; }
  h2 { margin: 0; font: 400 clamp(1.7rem, 4vw, 2.4rem) / 1.1 var(--serif); }
  #opening-hand-count { margin: .35rem 0 0; color: var(--muted); font-size: .78rem; }
  .hand-close { min-width: 44px; padding: 0; background: transparent; color: var(--text); font-size: 1.4rem; }
  .hand-close:hover { border-color: var(--accent); }
  .hand-scroll { overflow: auto; overscroll-behavior: contain; }
  .hand-cards { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .9rem; margin: 0; padding: .4rem 1.25rem 1rem; list-style: none; }
  li { display: grid; align-content: start; gap: .5rem; font-size: .82rem; line-height: 1.35; overflow-wrap: anywhere; }
  .hand-empty { margin: .35rem 1.25rem; color: var(--muted); }
  footer { display: flex; justify-content: flex-end; border-top: 1px solid var(--line); }
  @media (max-width: 880px) { .hand-cards { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
  @media (max-width: 520px) {
    header, footer { padding: .75rem 1rem; }
    .hand-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-inline: 1rem; }
  }
</style>
