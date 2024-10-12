<template>
  <Header/>
  <main>
    <Setup
      v-model:iterations="iterations"
      :board="board"
      :turn="turn"
      :outcome="outcome"
      :machine-player="machinePlayer"
      @play="playHumanMove"
      @play-best="playBestMove"
      @play-random="playRandomMove"
      @start="start"
    />
    <MCTSVisualizer :trace="trace"/>
  </main>
</template>

<script setup lang="ts">
import Header from '@/Components/Header.vue'
import MCTSVisualizer from '@/Components/MCTSVisualizer.vue'
import Setup from '@/Components/Setup.vue'
import { useGame } from '@/composables/useGame'

const { board, iterations, trace, outcome, machinePlayer, turn, start, playHumanMove, playBestMove, playRandomMove } = useGame()
</script>

<style lang="scss">
#app {
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
}

main {
  display: grid;
  gap: 1.25rem;
  padding: 1.25rem;
}

// One screen on desktop: only the side columns scroll. Stacked below that.
@media (min-width: 1080px) {
  #app {
    height: 100dvh;
  }

  main {
    grid-template-columns: 15rem minmax(0, 1fr) 21rem;

    > :first-child,
    > aside {
      min-height: 0;
      overflow-y: auto;
    }
  }
}

@media (min-width: 720px) and (max-width: 1079px) {
  main {
    grid-template-columns: 15rem minmax(0, 1fr);

    > aside {
      grid-column: span 2;
    }
  }
}

@media (max-width: 1079px) {
  .tree {
    height: 56vh;
  }
}
</style>
