<template>
  <section class="panel" aria-label="Explanation" :style="{ '--accent': accent }">
    <NodeDetails
      v-if="inspectedId !== null"
      :node="trace.nodes[inspectedId]"
      :stats="frame.stats"
      :node-count="frame.nodeCount"
      @close="emit('close')"
    />
    <template v-else>
      <h2 class="panel__title">{{ frame.phase === 'done' ? 'Result' : PHASE_LABELS[frame.phase] }}</h2>
      <ResultStep v-if="!frame.iteration" :trace="trace" :stats="frame.stats"/>
      <SelectionStep
        v-else-if="frame.phase === 'selection'"
        :trace="trace"
        :iteration="frame.iteration"
        :stats="frame.stats"
        :node-count="frame.nodeCount"
      />
      <ExpansionStep v-else-if="frame.phase === 'expansion'" :trace="trace" :iteration="frame.iteration"/>
      <SimulationStep v-else-if="frame.phase === 'simulation'" :playout="frame.iteration.playout"/>
      <BackpropagationStep v-else :trace="trace" :iteration="frame.iteration" :stats="frame.stats"/>
    </template>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import NodeDetails from '@/Components/NodeDetails.vue'
import BackpropagationStep from '@/Components/steps/BackpropagationStep.vue'
import ExpansionStep from '@/Components/steps/ExpansionStep.vue'
import ResultStep from '@/Components/steps/ResultStep.vue'
import SelectionStep from '@/Components/steps/SelectionStep.vue'
import SimulationStep from '@/Components/steps/SimulationStep.vue'
import type { SearchTrace } from '@/engine/mcts'
import type { Frame } from '@/engine/timeline'
import { PHASE_LABELS } from '@/phases'

const { frame, inspectedId } = defineProps<{ trace: SearchTrace, frame: Frame, inspectedId: number | null }>()
const emit = defineEmits<{ close: [] }>()

const accent = computed(() => (inspectedId === null ? `var(--${frame.phase})` : 'var(--ink)'))
</script>

<style scoped lang="scss">
.panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__title {
    padding-bottom: 0.5rem;
    border-bottom: 3px solid var(--accent);
  }
}
</style>
