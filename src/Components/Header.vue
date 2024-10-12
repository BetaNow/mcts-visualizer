<template>
  <header>
    <div>
      <h1>MCTS Visualizer</h1>
      <p>Watch Monte Carlo Tree Search think, one step at a time, on a game of tic-tac-toe.</p>
    </div>
    <!-- Github button from: https://buttons.github.io/ -->
    <GithubButton href="https://github.com/BetaNow/mcts-visualizer" data-color-scheme="no-preference: light; light: light; dark: dark;" data-icon="octicon-star" data-size="large" data-show-count="true" aria-label="Star BetaNow/mcts-visualizer on GitHub">
      Star
    </GithubButton>
  </header>
</template>

<script setup lang="ts">
import GithubButton from 'vue-github-button'
</script>

<style scoped lang="scss">
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  background-color: var(--surface);
  border-bottom: 1px solid var(--line);
}

h1 {
  font-size: 1.25rem;
}

p {
  color: var(--ink-soft);
}
</style>
