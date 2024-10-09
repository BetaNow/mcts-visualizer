<template>
  <g
    class="node"
    :class="{ 'is-on-path': placed.onPath, 'is-active': active }"
    :style="{ transform: `translate(${placed.x - NODE_WIDTH / 2}px, ${placed.y}px)` }"
    role="button"
    tabindex="0"
    :aria-label="label"
    @click="emit('inspect')"
    @keydown.enter.prevent="emit('inspect')"
  >
    <rect class="node__card" :width="NODE_WIDTH" :height="NODE_HEIGHT" rx="8"/>
    <MiniBoard :board="node.board" :tinted="node.move === null ? [] : [node.move]" x="9" y="8" width="54" height="54"/>
    <text class="node__visits" :x="NODE_WIDTH / 2" y="79">{{ plural(visits, 'visit') }}</text>

    <g v-if="node.move !== null && visits > 0">
      <rect class="node__track" x="9" y="90" width="15" height="5" rx="2.5"/>
      <rect class="node__bar" x="9" y="90" :width="15 * winRate" height="5" rx="2.5"/>
      <text class="node__rate" x="63" y="97">{{ percent(winRate) }}</text>
    </g>
    <text v-else-if="node.move === null" class="node__note" :x="NODE_WIDTH / 2" y="97">root</text>
    <text v-else class="node__note" :x="NODE_WIDTH / 2" y="97">new</text>

    <g v-if="placed.hidden > 0" :transform="`translate(${NODE_WIDTH / 2} ${NODE_HEIGHT})`">
      <rect class="node__more" x="-17" y="-2" width="34" height="17" rx="8.5"/>
      <text class="node__more-text" y="10.5">+{{ placed.hidden }}</text>
    </g>

    <g v-if="credit !== null" :transform="`translate(${NODE_WIDTH - 4} 0)`">
      <rect class="node__credit" x="-15" y="-10" width="30" height="20" rx="10"/>
      <text class="node__credit-text" y="4.5">+{{ score(credit) }}</text>
    </g>
  </g>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MiniBoard from '@/Components/MiniBoard.vue'
import { NODE_HEIGHT, NODE_WIDTH } from '@/engine/layout'
import type { PlacedNode } from '@/engine/layout'
import type { TreeNode } from '@/engine/mcts'
import { CELL_NAMES } from '@/engine/tictactoe'
import { percent, plural, score } from '@/format'

const { node, visits, nodeScore } = defineProps<{
  node: TreeNode
  placed: PlacedNode
  visits: number
  nodeScore: number
  /** Node the current phase is about. */
  active: boolean
  /** Points added by the backpropagation, null outside of that phase. */
  credit: number | null
}>()
const emit = defineEmits<{ inspect: [] }>()

const winRate = computed(() => (visits ? nodeScore / visits : 0))
const label = computed(() => {
  if (node.move === null) return `Root, ${plural(visits, 'visit')}`
  return `${node.mover} plays ${CELL_NAMES[node.move]}, ${plural(visits, 'visit')}, ${percent(winRate.value)} win rate`
})
</script>

<style scoped lang="scss">
.node {
  cursor: pointer;
  outline: none;
  transition: transform var(--motion) ease-out;

  &__card {
    fill: var(--surface);
    stroke: var(--line-strong);
    stroke-width: 1;
  }

  &:hover .node__card {
    stroke: var(--ink);
  }

  // Only the path takes the colour of the phase, so that the rest of the tree stays quiet.
  &:not(.is-on-path) {
    --accent: var(--line-strong);
  }

  &.is-on-path .node__card {
    stroke: var(--accent);
    stroke-width: 2.5;
  }

  &.is-active .node__card {
    fill: color-mix(in srgb, var(--accent) 14%, var(--surface));
  }

  &:focus-visible .node__card {
    stroke: var(--selection);
    stroke-width: 4;
  }

  text {
    fill: var(--ink);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    user-select: none;
  }

  &__visits,
  &__note,
  &__more-text,
  &__credit-text {
    text-anchor: middle;
  }

  &__visits {
    font-weight: 600;
  }

  &__rate {
    text-anchor: end;
  }

  .node__note {
    fill: var(--ink-soft);
  }

  &__track {
    fill: var(--line);
  }

  &__bar {
    fill: var(--bar);
  }

  &__more {
    fill: var(--sunken);
    stroke: var(--line-strong);
  }

  .node__more-text {
    font-size: 10.5px;
  }

  &__credit {
    fill: var(--surface);
    stroke: var(--accent);
    stroke-width: 2;
  }

  .node__credit-text {
    font-weight: 700;
  }
}
</style>
