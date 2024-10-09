<template>
  <svg class="mini-board" viewBox="0 0 60 60" aria-hidden="true">
    <rect
      v-for="cell in tinted"
      :key="`tint-${cell}`"
      class="tint"
      :x="column(cell) * 20"
      :y="row(cell) * 20"
      width="20"
      height="20"
    />
    <path class="grid" d="M20 1V59M40 1V59M1 20H59M1 40H59"/>
    <g
      v-for="(mark, cell) in board"
      :key="cell"
      :transform="`translate(${column(cell) * 20 + 10} ${row(cell) * 20 + 10})`"
      :class="{ 'is-faded': playedAt(cell) }"
    >
      <path v-if="mark === 'X'" class="mark" d="M-5 -5L5 5M5 -5L-5 5"/>
      <circle v-else-if="mark === 'O'" class="mark" r="5.4"/>
      <text v-if="playedAt(cell)" class="order" x="8.5" y="-4.5">{{ playedAt(cell) }}</text>
    </g>
  </svg>
</template>

<script setup lang="ts">
import type { Board } from '@/engine/tictactoe'

const { order = [] } = defineProps<{
  board: Board
  /** Cells to tint, such as the last move. */
  tinted?: readonly number[]
  /** Moves of a playout, numbered in the order they were played. */
  order?: readonly number[]
}>()

const column = (cell: number) => cell % 3
const row = (cell: number) => Math.floor(cell / 3)
const playedAt = (cell: number) => order.indexOf(cell) + 1
</script>

<style scoped lang="scss">
.mini-board {
  display: block;
}

.tint {
  fill: color-mix(in srgb, var(--accent, var(--ink)) 26%, transparent);
}

.grid {
  stroke: var(--line-strong);
  stroke-width: 1;
}

.mark {
  fill: none;
  stroke: var(--ink);
  stroke-width: 2.4;
  stroke-linecap: round;
}

.is-faded .mark {
  stroke: var(--ink-soft);
  stroke-width: 1.8;
}

.order {
  font-size: 6px;
  font-weight: 700;
  text-anchor: end;
  fill: var(--ink);
}
</style>
