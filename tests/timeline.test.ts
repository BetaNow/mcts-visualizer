import { describe, expect, it } from 'vitest'
import { iterationPath, runSearch } from '@/engine/mcts'
import { seededRandom } from '@/engine/random'
import { frameAt, lastStep, pathTo, PHASES, statsAfter } from '@/engine/timeline'
import { EMPTY_BOARD } from '@/engine/tictactoe'

const trace = runSearch(EMPTY_BOARD, 300, seededRandom(7))

describe('timeline', () => {
  it('has one step per phase and a final one', () => {
    expect(lastStep(trace)).toBe(1200)
    expect(PHASES.map((_, step) => frameAt(trace, step).phase)).toEqual([...PHASES])
    expect(frameAt(trace, 1200)).toMatchObject({ phase: 'done', iterationIndex: null, nodeCount: trace.nodes.length })
  })

  it('shows the new node from the expansion and counts it from the backpropagation', () => {
    const [selection, expansion, simulation, backpropagation] = PHASES.map((_, phase) => frameAt(trace, 80 + phase))
    const added = trace.iterations[20].expanded!
    expect(selection.nodeCount).toBe(added)
    expect(expansion.nodeCount).toBe(added + 1)
    expect(simulation.stats.visits[added]).toBe(0)
    expect(backpropagation.stats.visits[added]).toBe(1)
    expect(backpropagation.stats.visits[0]).toBe(21)
  })

  it('keeps the visits consistent between a node and its children', () => {
    const { visits, scores } = statsAfter(trace, 300)
    expect(visits[0]).toBe(300)
    for (const node of trace.nodes) {
      const childVisits = node.children.reduce((sum, id) => sum + visits[id], 0)
      if (node.children.length) expect(visits[node.id]).toBe(childVisits + (node.id === 0 ? 0 : 1))
      expect(scores[node.id]).toBeGreaterThanOrEqual(0)
      expect(scores[node.id]).toBeLessThanOrEqual(visits[node.id])
    }
  })

  it('finds the path to a node', () => {
    const path = iterationPath(trace.iterations[250])
    expect(pathTo(trace, path.at(-1)!)).toEqual(path)
  })
})
