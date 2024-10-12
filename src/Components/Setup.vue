<template>
  <section class="setup" aria-label="Game">
    <div class="setup__status" aria-live="polite">
      <h2>{{ status.title }}</h2>
      <p>{{ status.detail }}</p>
    </div>

    <TicTacToe :board="board" :playable="turn === 'human'" @play="emit('play', $event)"/>

    <div class="setup__controls">
      <div v-if="turn === 'machine'" class="setup__machine">
        <button class="primary" @click="emit('playBest')">Play the best move</button>
        <button @click="emit('playRandom')">Play a random move</button>
      </div>

      <div class="setup__iterations">
        <label for="iterations">Iterations <output>{{ iterations }}</output></label>
        <input id="iterations" v-model.number="iterations" type="range" min="50" max="2000" step="50">
        <p>More iterations make the machine stronger.</p>
      </div>

      <div class="setup__start">
        <h3>New game</h3>
        <div>
          <button @click="emit('start', 'human')">You start</button>
          <button @click="emit('start', 'machine')">Machine starts</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import TicTacToe from '@/Components/TicTacToe.vue'
import type { Side } from '@/composables/useGame'
import { opponent } from '@/engine/tictactoe'
import type { Board, Outcome, Player } from '@/engine/tictactoe'

const { turn, outcome, machinePlayer } = defineProps<{
  board: Board
  turn: Side | null
  outcome: Outcome | null
  machinePlayer: Player
}>()
const iterations = defineModel<number>('iterations', { required: true })
const emit = defineEmits<{
  play: [cell: number]
  playBest: []
  playRandom: []
  start: [side: Side]
}>()

const status = computed(() => {
  if (outcome === 'draw') return { title: 'Draw', detail: 'Nobody found a winning line.' }
  if (outcome === machinePlayer) return { title: 'The machine wins', detail: 'Start a new game to try again.' }
  if (outcome) return { title: 'You win!', detail: 'Give the machine more iterations and try again.' }
  if (turn === 'human') return { title: 'Your turn', detail: `You play ${opponent(machinePlayer)}. Pick a cell.` }
  return { title: 'Machine\'s turn', detail: `It plays ${machinePlayer}. Follow its search, then let it move.` }
})
</script>

<style scoped lang="scss">
.setup {
  display: grid;
  align-content: start;
  gap: 1.25rem;

  p {
    color: var(--ink-soft);
  }

  &__controls {
    display: grid;
    align-content: start;
    gap: 1.25rem;
  }

  &__machine {
    display: grid;
    gap: 0.5rem;
  }

  &__iterations {
    font-size: 0.875rem;

    label {
      display: flex;
      justify-content: space-between;
      font-weight: 600;
    }

    output {
      font-weight: 400;
      font-variant-numeric: tabular-nums;
    }
  }

  &__start div {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.5rem;
    margin-top: 0.5rem;

    button {
      padding-inline: 0.25rem;
      font-size: 0.875rem;
    }
  }
}

// On phones, the board and its controls sit side by side to leave room for the tree.
@media (max-width: 719px) {
  .setup {
    grid-template-columns: 8.5rem 1fr;

    &__status {
      grid-column: span 2;
    }

    &__iterations p {
      display: none;
    }

    &__start div {
      grid-template-columns: 1fr;
    }
  }
}
</style>
