<template>
  <p>Send the result (<strong>{{ outcomeLabel(outcome) }}</strong>) back up to the root. Every node on the path gets one more visit.</p>
  <table>
    <thead>
      <tr>
        <th>Node</th>
        <th>Visits</th>
        <th>Points</th>
        <th>Win rate</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id">
        <td>{{ row.name }}</td>
        <td>{{ row.visits - 1 }} → {{ row.visits }}</td>
        <td>{{ row.id === 0 ? '–' : `${score(row.points - row.credit)} → ${score(row.points)}` }}</td>
        <td>{{ row.id === 0 ? '–' : percent(row.points / row.visits) }}</td>
      </tr>
    </tbody>
  </table>
  <p>Points are counted for the player who made the move: 1 for a win, 0.5 for a draw, 0 for a loss. That is why X and O nodes do not gain the same amount.</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { creditFor, iterationPath } from '@/engine/mcts'
import type { Iteration, SearchTrace } from '@/engine/mcts'
import { CELL_NAMES } from '@/engine/tictactoe'
import type { Stats } from '@/engine/timeline'
import { outcomeLabel, percent, score } from '@/format'

const { trace, iteration, stats } = defineProps<{ trace: SearchTrace, iteration: Iteration, stats: Stats }>()

const outcome = computed(() => iteration.playout.outcome)
/** From the leaf to the root, like the result itself. */
const rows = computed(() => [...iterationPath(iteration)].reverse().map(id => {
  const { move, mover } = trace.nodes[id]
  return {
    id,
    name: move === null ? 'Root' : `${mover} ${CELL_NAMES[move]}`,
    visits: stats.visits[id],
    points: stats.scores[id],
    credit: creditFor(mover, outcome.value),
  }
}))
</script>
