import { describe, expect, it } from 'vitest'
import { fitCamera, layoutPath, NODE_HEIGHT, NODE_WIDTH } from '@/engine/layout'
import { iterationPath, runSearch } from '@/engine/mcts'
import { seededRandom } from '@/engine/random'
import { EMPTY_BOARD } from '@/engine/tictactoe'

const trace = runSearch(EMPTY_BOARD, 800, seededRandom(2))
const paths = trace.iterations.map(iterationPath)

describe('layoutPath', () => {
  it('only shows the path and its direct children', () => {
    const path = paths[600]
    const { nodes, links } = layoutPath(trace, trace.nodes.length, path)
    const expected = new Set([0, ...path.flatMap(id => trace.nodes[id].children)])
    expect(new Set(nodes.map(({ id }) => id))).toEqual(expected)
    expect(nodes.filter(({ onPath }) => onPath).map(({ id }) => id)).toEqual(path)
    expect(links).toHaveLength(nodes.length - 1)
  })

  it('never overlaps nodes nor leaves the width of the tree', () => {
    for (const path of paths) {
      const { nodes, width } = layoutPath(trace, trace.nodes.length, path)
      for (const a of nodes) {
        expect(a.x - NODE_WIDTH / 2).toBeGreaterThanOrEqual(0)
        expect(a.x + NODE_WIDTH / 2).toBeLessThanOrEqual(width)
        for (const b of nodes) {
          if (a.id >= b.id || a.y !== b.y) continue
          expect(Math.abs(a.x - b.x)).toBeGreaterThan(NODE_WIDTH)
        }
      }
    }
  })

  it('accounts for every node, shown or hidden', () => {
    const { nodes } = layoutPath(trace, 500, paths[400])
    const hidden = nodes.reduce((sum, node) => sum + node.hidden, 0)
    expect(nodes.length + hidden).toBe(500)
  })

  it('ignores the nodes that do not exist yet', () => {
    expect(layoutPath(trace, 1, paths[0]).nodes.map(({ id }) => id)).toEqual([0])
  })
})

describe('fitCamera', () => {
  const view = { width: 800, height: 600 }

  it('centres a tree that fits', () => {
    const { scale, x, y } = fitCamera({ width: 744, height: 264 }, view, { x: 372, y: 0 })
    expect(x).toBeGreaterThan(0)
    expect(x * 2 + 744 * scale).toBeCloseTo(view.width)
    expect(y + 264 * scale).toBeLessThan(view.height)
  })

  it('keeps the target visible when the tree is too tall', () => {
    const target = { x: 372, y: 1248 }
    const { scale, y } = fitCamera({ width: 744, height: 1248 + NODE_HEIGHT }, view, target)
    expect(y + target.y * scale).toBeGreaterThan(0)
    expect(y + (target.y + NODE_HEIGHT) * scale).toBeLessThanOrEqual(600)
  })
})
