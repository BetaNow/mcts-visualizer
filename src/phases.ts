import type { Phase } from '@/engine/timeline'

export const PHASE_LABELS: Record<Phase, string> = {
  selection: 'Selection',
  expansion: 'Expansion',
  simulation: 'Simulation',
  backpropagation: 'Backpropagation',
}
