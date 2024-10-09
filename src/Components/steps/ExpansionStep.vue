<template>
  <template v-if="added && parent">
    <p>Add one move that was never tried from here, picked at random.</p>
    <div class="boards">
      <MiniBoard :board="parent.board" width="104"/>
      <span aria-hidden="true">→</span>
      <MiniBoard :board="added.board" :tinted="[added.move!]" width="104"/>
    </div>
    <p><strong>{{ added.mover }} plays {{ CELL_NAMES[added.move!] }}.</strong> The new node has no visit yet, so nothing is known about this move.</p>
  </template>
  <p v-else>The game is already over at this node, so there is no move to add. The search goes on with its result.</p>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MiniBoard from '@/Components/MiniBoard.vue'
import type { Iteration, SearchTrace } from '@/engine/mcts'
import { CELL_NAMES } from '@/engine/tictactoe'

const { trace, iteration } = defineProps<{ trace: SearchTrace, iteration: Iteration }>()

const added = computed(() => (iteration.expanded === null ? null : trace.nodes[iteration.expanded]))
const parent = computed(() => (added.value ? trace.nodes[added.value.parentId!] : null))
</script>

<style scoped lang="scss">
.boards {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  font-size: 1.25rem;
}
</style>
