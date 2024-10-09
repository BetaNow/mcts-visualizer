<template>
  <p>Start from the root, the position to play, and keep following the child with the highest <strong>UCB1</strong> score.</p>

  <template v-if="decision">
    <div v-if="decisions.length > 1" class="levels" role="group" aria-label="Level">
      <button
        v-for="(_, index) in decisions"
        :key="index"
        :aria-pressed="index === level"
        @click="pickedLevel = index"
      >
        Level {{ index + 1 }}
      </button>
    </div>

    <table>
      <thead>
        <tr>
          <th>{{ decision.mover }} plays</th>
          <th aria-hidden="true"/>
          <th>Win rate</th>
          <th>Bonus</th>
          <th>UCB1</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="child in decision.children" :key="child.id" :class="{ 'is-chosen': child.id === decision.chosen.id }">
          <td>{{ child.name }}</td>
          <td class="bar" aria-hidden="true">
            <span :style="{ width: `${child.winRate / decision.chosen.total * 100}%` }"/>
            <span :style="{ width: `${child.bonus / decision.chosen.total * 100}%` }"/>
          </td>
          <td>{{ child.winRate.toFixed(2) }}</td>
          <td>{{ child.bonus.toFixed(2) }}</td>
          <td>{{ child.total.toFixed(2) }}</td>
        </tr>
      </tbody>
    </table>

    <div class="formula">
      <p>For <strong>{{ decision.chosen.name }}</strong>, won {{ score(decision.chosen.score) }} out of {{ decision.chosen.visits }}:</p>
      <p class="formula__math">
        {{ score(decision.chosen.score) }}/{{ decision.chosen.visits }}
        + √2 × √(ln {{ decision.parentVisits }} / {{ decision.chosen.visits }})
        = {{ decision.chosen.total.toFixed(2) }}
      </p>
      <p>The win rate favours good moves. The bonus favours moves that were rarely tried.</p>
    </div>
  </template>

  <p>{{ stopReason }}</p>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ucb1 } from '@/engine/mcts'
import type { Iteration, SearchTrace } from '@/engine/mcts'
import type { Stats } from '@/engine/timeline'
import { CELL_NAMES, legalMoves } from '@/engine/tictactoe'
import { outcomeLabel, plural, score } from '@/format'

const { trace, iteration, stats, nodeCount } = defineProps<{
  trace: SearchTrace
  iteration: Iteration
  stats: Stats
  nodeCount: number
}>()

const decisions = computed(() => iteration.selected.slice(1).map((chosenId, index) => {
  const parent = trace.nodes[iteration.selected[index]]
  const parentVisits = stats.visits[parent.id]
  const children = parent.children
    .map(id => ({
      id,
      name: CELL_NAMES[trace.nodes[id].move!],
      visits: stats.visits[id],
      score: stats.scores[id],
      ...ucb1(stats.scores[id], stats.visits[id], parentVisits),
    }))
    .sort((a, b) => b.total - a.total)
  return { parentVisits, children, mover: trace.nodes[chosenId].mover, chosen: children.find(({ id }) => id === chosenId)! }
}))

const pickedLevel = ref(0)
watch(() => iteration, () => { pickedLevel.value = 0 })
const level = computed(() => Math.min(pickedLevel.value, decisions.value.length - 1))
const decision = computed(() => decisions.value[level.value])

const stopReason = computed(() => {
  const node = trace.nodes[iteration.selected.at(-1)!]
  if (node.outcome) return `The path stops at a finished game (${outcomeLabel(node.outcome)}).`
  const untried = plural(legalMoves(node.board).length - node.children.filter(id => id < nodeCount).length, 'untried move')
  return node.id === 0
    ? `The root still has ${untried}, so there is nothing to compare yet.`
    : `The path stops here, because this node still has ${untried}.`
})
</script>

<style scoped lang="scss">
.levels {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;

  button {
    min-height: 1.875rem;
    padding: 0 0.5rem;
    font-size: 0.8125rem;

    &[aria-pressed='true'] {
      font-weight: 650;
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 16%, var(--surface));
    }
  }
}

.bar {
  width: 30%;
  text-align: left;

  span {
    display: inline-block;
    height: 8px;
    vertical-align: middle;
    background: var(--bar);

    &:last-child {
      border-radius: 0 4px 4px 0;
      background: var(--bar-soft);
    }
  }
}

.formula {
  display: grid;
  gap: 0.375rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: var(--sunken);
  font-size: 0.875rem;

  &__math {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
}
</style>
