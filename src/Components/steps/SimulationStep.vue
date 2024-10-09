<template>
  <p v-if="playout.moves.length">Finish the game with random moves on both sides. It is a quick and rough way to estimate the position.</p>
  <p v-else>The game is already over at this node, so its result is used directly.</p>
  <MiniBoard :board="playout.board" :order="playout.moves" :tinted="winningLine(playout.board) ?? []" width="168"/>
  <p>
    <strong>{{ outcomeLabel(playout.outcome) }}.</strong>
    <template v-if="playout.moves.length"> The small numbers give the order of the random moves. They are not added to the tree.</template>
  </p>
</template>

<script setup lang="ts">
import MiniBoard from '@/Components/MiniBoard.vue'
import type { Playout } from '@/engine/mcts'
import { winningLine } from '@/engine/tictactoe'
import { outcomeLabel } from '@/format'

defineProps<{ playout: Playout }>()
</script>

<style scoped lang="scss">
.mini-board {
  margin-inline: auto;
}
</style>
