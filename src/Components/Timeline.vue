<template>
  <div class="timeline">
    <div class="timeline__track">
      <input
        type="range"
        min="0"
        :max="timeline.total"
        :value="timeline.step"
        aria-label="Position in the search"
        :aria-valuetext="position"
        @input="timeline.seek(Number(($event.target as HTMLInputElement).value))"
      >
      <output>{{ position }}</output>
      <label>
        Speed
        <select v-model="timeline.speed">
          <option v-for="(_, name) in SPEEDS" :key="name">{{ name }}</option>
        </select>
      </label>
    </div>

    <div class="timeline__controls">
      <button :disabled="timeline.step === 0" @click="timeline.seek(0)">Restart</button>
      <button :disabled="timeline.step === 0" title="Shift + Left arrow" @click="timeline.previousIteration">− Iteration</button>
      <button :disabled="timeline.step === 0" title="Left arrow" @click="timeline.previousStep">− Step</button>
      <button class="primary" title="Space" @click="timeline.togglePlay">{{ timeline.isPlaying ? 'Pause' : 'Play' }}</button>
      <button :disabled="timeline.isAtEnd" title="Right arrow" @click="timeline.nextStep">+ Step</button>
      <button :disabled="timeline.isAtEnd" title="Shift + Right arrow" @click="timeline.nextIteration">+ Iteration</button>
      <button :disabled="timeline.isAtEnd" @click="timeline.seek(timeline.total)">Result</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { UnwrapNestedRefs } from 'vue'
import { SPEEDS } from '@/composables/useTimeline'
import type { useTimeline } from '@/composables/useTimeline'

const { timeline } = defineProps<{ timeline: UnwrapNestedRefs<ReturnType<typeof useTimeline>> }>()

const position = computed(() => {
  const count = timeline.total / 4
  const index = timeline.frame?.iterationIndex
  return typeof index === 'number' ? `Iteration ${index + 1} of ${count}` : `All ${count} iterations`
})
</script>

<style scoped lang="scss">
.timeline {
  display: grid;
  gap: 0.5rem;

  &__track {
    display: flex;
    align-items: center;
    gap: 1rem;
    font-size: 0.875rem;

    output {
      flex: none;
      min-width: 9.5rem;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }

    label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--ink-soft);
    }

    select {
      color: var(--ink);
    }
  }

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.375rem;
    font-size: 0.875rem;

    .primary {
      min-width: 5.5rem;
    }
  }
}

@media (max-width: 719px) {
  .timeline__track {
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.5rem;

    output {
      text-align: left;
    }
  }
}
</style>
