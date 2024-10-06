import type { SearchTrace } from './mcts'

export const NODE_WIDTH = 72
export const NODE_HEIGHT = 108
/** The playout card has no statistics, so it is shorter than a node. */
export const PLAYOUT_HEIGHT = 86
const COLUMN_GAP = 12
const ROW_GAP = 40

export interface Point { x: number, y: number }
export interface PlacedNode extends Point {
  id: number
  onPath: boolean
  /** Descendants that are not displayed. */
  hidden: number
}
export interface Link { from: number, to: number, start: Point, end: Point, onPath: boolean }
export interface TreeLayout { nodes: PlacedNode[], links: Link[], width: number, height: number }
export interface Camera extends Point { scale: number }

const rowWidth = (count: number) => count * NODE_WIDTH + (count - 1) * COLUMN_GAP
export const rowTop = (depth: number) => depth * (NODE_HEIGHT + ROW_GAP)

/**
 * Places the nodes of a path and their children, one row per level.
 * Everything else stays folded, so a row never holds more than nine nodes.
 * Positions are the top centre of each node.
 */
export function layoutPath (trace: SearchTrace, nodeCount: number, path: readonly number[]): TreeLayout {
  const visible = path.filter(id => id < nodeCount)
  const hiddenBelow = countDescendants(trace, nodeCount)
  // The root's moves give the widest row the search can reach, which keeps the tree still while it grows.
  const width = rowWidth(trace.nodes[0].board.filter(cell => !cell).length)

  const nodes: PlacedNode[] = [{ id: visible[0], x: width / 2, y: 0, onPath: true, hidden: 0 }]
  const links: Link[] = []
  let parent = nodes[0]

  for (const [level, parentId] of visible.entries()) {
    const children = trace.nodes[parentId].children
      .filter(id => id < nodeCount)
      .sort((a, b) => trace.nodes[a].move! - trace.nodes[b].move!)
    if (children.length === 0) {
      parent.hidden = 0
      break
    }
    const size = rowWidth(children.length)
    const left = Math.min(Math.max(parent.x - size / 2, 0), width - size)
    const row = children.map((id, index) => {
      const onPath = id === visible[level + 1]
      const x = left + NODE_WIDTH / 2 + index * (NODE_WIDTH + COLUMN_GAP)
      return { id, x, y: rowTop(level + 1), onPath, hidden: onPath ? 0 : hiddenBelow[id] }
    })
    for (const node of row) {
      links.push({
        from: parentId,
        to: node.id,
        start: { x: parent.x, y: parent.y + NODE_HEIGHT },
        end: { x: node.x, y: node.y },
        onPath: node.onPath,
      })
    }
    nodes.push(...row)
    const next = row.find(node => node.onPath)
    if (!next) break
    parent = next
  }

  return { nodes, links, width, height: Math.max(...nodes.map(node => node.y)) + NODE_HEIGHT }
}

/** Children always come after their parent, so one backward pass is enough. */
function countDescendants (trace: SearchTrace, nodeCount: number): number[] {
  const counts = Array<number>(nodeCount).fill(0)
  for (let id = nodeCount - 1; id > 0; id--) counts[trace.nodes[id].parentId!] += counts[id] + 1
  return counts
}

const MIN_SCALE = 0.72
const MAX_SCALE = 1.15
const PADDING = 20

/** Fits the tree in the view. When it cannot fit at a readable size, keeps the target in sight instead. */
export function fitCamera (
  content: { width: number, height: number },
  view: { width: number, height: number },
  target: Point,
): Camera {
  const fit = Math.min(
    (view.width - 2 * PADDING) / content.width,
    (view.height - 2 * PADDING) / content.height,
  )
  const scale = Math.min(Math.max(fit, MIN_SCALE), MAX_SCALE)

  const align = (size: number, viewSize: number, focus: number, centred: boolean) => {
    const slack = viewSize - 2 * PADDING - size * scale
    if (slack >= 0) return PADDING + (centred ? slack / 2 : 0)
    const wanted = viewSize / 2 - focus * scale
    return Math.min(Math.max(wanted, PADDING + slack), PADDING)
  }

  return {
    scale,
    x: align(content.width, view.width, target.x, true),
    y: align(content.height, view.height, target.y + NODE_HEIGHT / 2, false),
  }
}
