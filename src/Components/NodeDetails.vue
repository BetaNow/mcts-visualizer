<template>
  <h2>{{ title }}</h2>
  <MiniBoard :board="node.board" :tinted="node.move === null ? [] : [node.move]" width="132"/>
  <dl>
    <div><dt>Visits</dt><dd>{{ visits }}</dd></div>
    <template v-if="node.parentId !== null && visits > 0">
      <div><dt>Win rate for {{ node.mover }}</dt><dd>{{ percent(points / visits) }}</dd></div>
      <div><dt>UCB1 score</dt><dd>{{ ucb1(points, visits, stats.visits[node.parentId]).total.toFixed(2) }}</dd></div>
    </template>
    <div v-if="node.outcome"><dt>Game over</dt><dd>{{ outcomeLabel(node.outcome) }}</dd></div>
    <div v-else><dt>Moves tried</dt><dd>{{ tried }} of {{ legalMoves(node.board).length }}</dd></div>
  </dl>
  <button @click="emit('close')">Back to the current step</button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MiniBoard from '@/Components/MiniBoard.vue'
import { ucb1 } from '@/engine/mcts'
import type { TreeNode } from '@/engine/mcts'
import { CELL_NAMES, legalMoves } from '@/engine/tictactoe'
import type { Stats } from '@/engine/timeline'
import { outcomeLabel, percent } from '@/format'

const { node, stats, nodeCount } = defineProps<{ node: TreeNode, stats: Stats, nodeCount: number }>()
const emit = defineEmits<{ close: [] }>()

const title = computed(() => (node.move === null ? 'Root' : `${node.mover} plays ${CELL_NAMES[node.move]}`))
const visits = computed(() => stats.visits[node.id])
const points = computed(() => stats.scores[node.id])
const tried = computed(() => node.children.filter(id => id < nodeCount).length)
</script>

<style scoped lang="scss">
.mini-board {
  margin-inline: auto;
}

dl div {
  display: flex;
  justify-content: space-between;
  padding: 0.375rem 0;
  border-bottom: 1px solid var(--line);
}

dt {
  color: var(--ink-soft);
}

dd {
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
</style>
