<template>
  <p>MCTS plays the move it visited the most: <strong>{{ moves[0].name }}</strong>.</p>
  <table>
    <thead>
      <tr>
        <th>Move</th>
        <th aria-hidden="true"/>
        <th>Visits</th>
        <th>Win rate</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(move, index) in moves" :key="move.id" :class="{ 'is-chosen': index === 0 }">
        <td>{{ move.name }}</td>
        <td class="bar" aria-hidden="true"><span :style="{ width: `${move.visits / moves[0].visits * 100}%` }"/></td>
        <td>{{ move.visits }}</td>
        <td>{{ percent(move.winRate) }}</td>
      </tr>
    </tbody>
  </table>
  <p>Visits are safer than the win rate: a high win rate over a few games can be luck, while a move is only visited often if it keeps doing well.</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { rankChildren } from '@/engine/mcts'
import type { SearchTrace } from '@/engine/mcts'
import { CELL_NAMES } from '@/engine/tictactoe'
import type { Stats } from '@/engine/timeline'
import { percent } from '@/format'

const { trace, stats } = defineProps<{ trace: SearchTrace, stats: Stats }>()

const moves = computed(() => rankChildren(trace.nodes[0], stats.visits, stats.scores).map(id => ({
  id,
  name: CELL_NAMES[trace.nodes[id].move!],
  visits: stats.visits[id],
  winRate: stats.scores[id] / stats.visits[id],
})))
</script>

<style scoped lang="scss">
.bar {
  width: 38%;

  span {
    display: block;
    height: 8px;
    border-radius: 0 4px 4px 0;
    background: var(--bar);
  }
}
</style>
