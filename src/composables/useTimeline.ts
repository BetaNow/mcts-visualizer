import { computed, onScopeDispose, ref, watch } from 'vue'
import type { Ref } from 'vue'
import type { SearchTrace } from '@/engine/mcts'
import { frameAt, lastStep, PHASES } from '@/engine/timeline'

const STEPS_PER_ITERATION = PHASES.length

/** Below one iteration per tick, playback goes phase by phase. */
export const SPEEDS = {
  Slow: { delay: 1800, iterations: 0 },
  Normal: { delay: 900, iterations: 0 },
  Fast: { delay: 250, iterations: 1 },
  Turbo: { delay: 80, iterations: 5 },
} as const
export type Speed = keyof typeof SPEEDS

export function useTimeline (trace: Ref<SearchTrace | null>) {
  const step = ref(0)
  const isPlaying = ref(false)
  const speed = ref<Speed>('Normal')

  const total = computed(() => (trace.value ? lastStep(trace.value) : 0))
  const frame = computed(() => (trace.value ? frameAt(trace.value, step.value) : null))
  const isAtEnd = computed(() => step.value >= total.value)

  const currentIteration = () => Math.floor(step.value / STEPS_PER_ITERATION)

  function goTo (target: number) {
    step.value = Math.min(Math.max(target, 0), total.value)
  }

  /** Manual moves stop the playback, so that it never fights with the user. */
  function seek (target: number) {
    isPlaying.value = false
    goTo(target)
  }

  const previousStep = () => seek(step.value - 1)
  const nextStep = () => seek(step.value + 1)
  const nextIteration = () => seek((currentIteration() + 1) * STEPS_PER_ITERATION)
  const previousIteration = () => seek((Math.ceil(step.value / STEPS_PER_ITERATION) - 1) * STEPS_PER_ITERATION)

  function togglePlay () {
    if (!isPlaying.value && isAtEnd.value) goTo(0)
    isPlaying.value = !isPlaying.value
  }

  function tick () {
    const { iterations } = SPEEDS[speed.value]
    // Fast speeds stop on the last phase of an iteration, where its result is visible.
    goTo(iterations ? (currentIteration() + iterations + 1) * STEPS_PER_ITERATION - 1 : step.value + 1)
    if (isAtEnd.value) isPlaying.value = false
  }

  let timer: ReturnType<typeof setInterval> | undefined
  watch([isPlaying, speed], () => {
    clearInterval(timer)
    if (isPlaying.value) timer = setInterval(tick, SPEEDS[speed.value].delay)
  })
  onScopeDispose(() => clearInterval(timer))

  watch(trace, () => {
    isPlaying.value = false
    step.value = 0
  })

  return {
    step, total, frame, isAtEnd, isPlaying, speed,
    seek, previousStep, nextStep, previousIteration, nextIteration, togglePlay,
  }
}
