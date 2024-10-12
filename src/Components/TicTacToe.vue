<template>
  <ul class="game" :class="{ 'is-playable': playable }">
    <li v-for="(mark, cell) in board" :key="cell">
      <button
        class="game__cell"
        :class="{ 'is-winning': line.includes(cell) }"
        :disabled="!playable || mark !== null"
        :aria-label="`${CELL_NAMES[cell]}: ${mark ?? 'empty'}`"
        @click="emit('play', cell)"
      >
        <svg v-if="mark" viewBox="-10 -10 20 20" aria-hidden="true">
          <path v-if="mark === 'X'" d="M-6 -6L6 6M6 -6L-6 6"/>
          <circle v-else r="6.5"/>
        </svg>
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { CELL_NAMES, winningLine } from '@/engine/tictactoe'
import type { Board } from '@/engine/tictactoe'

const { board } = defineProps<{ board: Board, playable: boolean }>()
const emit = defineEmits<{ play: [cell: number] }>()

const line = computed(() => winningLine(board) ?? [])
</script>

<style scoped lang="scss">
.game {
  width: 100%;
  max-width: 15rem;
  aspect-ratio: 1 / 1;
  display: grid;
  grid-template: repeat(3, minmax(0, 1fr)) / repeat(3, minmax(0, 1fr));
  gap: 2px;
  background: var(--line-strong);

  &__cell {
    width: 100%;
    height: 100%;
    padding: 18%;
    border: none;
    border-radius: 0;
    background: var(--surface);

    &:disabled {
      opacity: 1;
    }

    &.is-winning {
      background: color-mix(in srgb, var(--expansion) 30%, var(--surface));
    }
  }

  svg {
    display: block;
    fill: none;
    stroke: var(--ink);
    stroke-width: 2.4;
    stroke-linecap: round;
  }
}
</style>
