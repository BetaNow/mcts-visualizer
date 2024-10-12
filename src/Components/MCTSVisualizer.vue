<template>
  <section v-if="trace && timeline.frame" class="visualizer" aria-label="Search">
    <PhaseStepper :current="timeline.frame.phase" @select="selectPhase"/>
    <TreeView
      :trace="trace"
      :frame="timeline.frame"
      :inspected-id="inspectedId"
      :motion="motion"
      @inspect="inspect"
    />
    <Timeline :timeline="timeline"/>
  </section>
  <section v-else class="visualizer visualizer--empty">
    <p>Play your first move. The machine's search will appear here.</p>
  </section>

  <aside v-if="trace && timeline.frame">
    <StepPanel :trace="trace" :frame="timeline.frame" :inspected-id="inspectedId" @close="inspectedId = null"/>
  </aside>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, toRef, watch } from 'vue'
import PhaseStepper from '@/Components/PhaseStepper.vue'
import StepPanel from '@/Components/StepPanel.vue'
import Timeline from '@/Components/Timeline.vue'
import TreeView from '@/Components/TreeView.vue'
import { SPEEDS, useTimeline } from '@/composables/useTimeline'
import type { SearchTrace } from '@/engine/mcts'
import { PHASES } from '@/engine/timeline'

const props = defineProps<{ trace: SearchTrace | null }>()

const timeline = reactive(useTimeline(toRef(props, 'trace')))
const inspectedId = ref<number | null>(null)
watch(() => [props.trace, timeline.step], () => { inspectedId.value = null })

const motion = computed(() => (timeline.isPlaying ? `${Math.min(SPEEDS[timeline.speed].delay / 2, 350)}ms` : '350ms'))

function inspect (id: number) {
  timeline.isPlaying = false
  inspectedId.value = id
}

function selectPhase (phaseIndex: number) {
  inspectedId.value = null
  timeline.seek(timeline.step - timeline.step % PHASES.length + phaseIndex)
}

function onKeydown (event: KeyboardEvent) {
  const target = event.target as Element
  // Sliders and lists already use the arrows, and Space presses the focused button.
  const isTaken = target.closest('input, select') || (event.key === ' ' && target.closest('button'))
  if (!props.trace || isTaken || event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === 'ArrowRight') event.shiftKey ? timeline.nextIteration() : timeline.nextStep()
  else if (event.key === 'ArrowLeft') event.shiftKey ? timeline.previousIteration() : timeline.previousStep()
  else if (event.key === ' ') timeline.togglePlay()
  else if (event.key === 'Escape') inspectedId.value = null
  else return
  event.preventDefault()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped lang="scss">
.visualizer {
  min-width: 0;
  min-height: 0;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 0.75rem;

  &--empty {
    grid-column-end: -1;
    grid-template-rows: 1fr;
    place-items: center;
    padding: 2rem;
    color: var(--ink-soft);
    border: 1px dashed var(--line-strong);
    border-radius: 12px;

    @media (min-width: 720px) {
      grid-column-start: 2;
    }
  }
}
</style>
