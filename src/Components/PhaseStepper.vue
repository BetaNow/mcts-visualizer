<template>
  <ol class="phases">
    <li v-for="(phase, index) in PHASES" :key="phase">
      <button
        :class="{ 'is-current': phase === current }"
        :style="{ '--accent': `var(--${phase})` }"
        :aria-current="phase === current ? 'step' : undefined"
        :disabled="current === 'done'"
        @click="emit('select', index)"
      >
        <span class="phases__number">{{ index + 1 }}</span>
        <span>{{ PHASE_LABELS[phase] }}</span>
      </button>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { PHASES } from '@/engine/timeline'
import type { Frame } from '@/engine/timeline'
import { PHASE_LABELS } from '@/phases'

defineProps<{ current: Frame['phase'] }>()
const emit = defineEmits<{ select: [phaseIndex: number] }>()
</script>

<style scoped lang="scss">
.phases {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;

  button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    border-color: var(--line);

    &.is-current {
      font-weight: 650;
      border-color: var(--accent);
      background: color-mix(in srgb, var(--accent) 16%, var(--surface));
      box-shadow: inset 0 0 0 1px var(--accent);
    }
  }

  &__number {
    font-variant-numeric: tabular-nums;
    color: var(--ink-soft);

    .is-current & {
      color: inherit;
    }
  }
}

@media (max-width: 640px) {
  .phases {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
