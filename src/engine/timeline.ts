import { creditFor, iterationPath } from './mcts'
import type { Iteration, SearchTrace } from './mcts'

export const PHASES = ['selection', 'expansion', 'simulation', 'backpropagation'] as const
export type Phase = (typeof PHASES)[number]

export interface Stats {
  visits: number[]
  /** Wins plus half of the draws, for the player who moved into the node. */
  scores: number[]
}

export interface Frame {
  /** Index of the iteration being replayed, null once the search is over. */
  iterationIndex: number | null
  iteration: Iteration | null
  phase: Phase | 'done'
  /** Nodes with an id below this count already exist. */
  nodeCount: number
  stats: Stats
}

/** One step per phase, plus a last one for the result. */
export function lastStep (trace: SearchTrace): number {
  return trace.iterations.length * PHASES.length
}

/** Visits and scores once the first iterations are complete. */
export function statsAfter (trace: SearchTrace, completed: number): Stats {
  const visits = trace.nodes.map(() => 0)
  const scores = trace.nodes.map(() => 0)
  for (const iteration of trace.iterations.slice(0, completed)) {
    for (const id of iterationPath(iteration)) {
      visits[id] += 1
      scores[id] += creditFor(trace.nodes[id].mover, iteration.playout.outcome)
    }
  }
  return { visits, scores }
}

/** State of the search at a given step. */
export function frameAt (trace: SearchTrace, step: number): Frame {
  if (step >= lastStep(trace)) {
    return {
      iterationIndex: null,
      iteration: null,
      phase: 'done',
      nodeCount: trace.nodes.length,
      stats: statsAfter(trace, trace.iterations.length),
    }
  }
  const iterationIndex = Math.floor(step / PHASES.length)
  const phaseIndex = step % PHASES.length
  const iteration = trace.iterations[iterationIndex]
  const isAdded = phaseIndex >= PHASES.indexOf('expansion')
  const isCounted = phaseIndex >= PHASES.indexOf('backpropagation')
  const expandedBefore = trace.iterations.slice(0, iterationIndex).filter(({ expanded }) => expanded !== null).length

  return {
    iterationIndex,
    iteration,
    phase: PHASES[phaseIndex],
    nodeCount: 1 + expandedBefore + (isAdded && iteration.expanded !== null ? 1 : 0),
    stats: statsAfter(trace, iterationIndex + (isCounted ? 1 : 0)),
  }
}

/** Ids from the root to the given node. */
export function pathTo (trace: SearchTrace, id: number): number[] {
  const path: number[] = []
  for (let current: number | null = id; current !== null; current = trace.nodes[current].parentId) {
    path.unshift(current)
  }
  return path
}
