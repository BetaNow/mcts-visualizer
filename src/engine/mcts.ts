import { legalMoves, opponent, outcomeOf, play, playerToMove } from './tictactoe'
import type { Board, Outcome, Player } from './tictactoe'
import { pick } from './random'
import type { Random } from './random'

export const EXPLORATION = Math.SQRT2

export interface TreeNode {
  id: number
  parentId: number | null
  depth: number
  /** Cell played to reach this node, null for the root. */
  move: number | null
  /** Player who made that move. Scores are counted from their point of view. */
  mover: Player
  board: Board
  /** Set when the game is over at this node. */
  outcome: Outcome | null
  /** Child ids. A child id is always greater than its parent's. */
  children: number[]
}

export interface Playout {
  /** Random moves played after the leaf, in order. */
  moves: number[]
  board: Board
  outcome: Outcome
}

export interface Iteration {
  /** Nodes crossed by the selection, from the root to the selected node. */
  selected: number[]
  /** Node added by the expansion, null when the selected node ends the game. */
  expanded: number | null
  playout: Playout
}

export interface SearchTrace {
  nodes: TreeNode[]
  iterations: Iteration[]
  bestMove: number
}

export interface Ucb1 {
  winRate: number
  bonus: number
  total: number
}

export function ucb1 (score: number, visits: number, parentVisits: number): Ucb1 {
  const winRate = score / visits
  const bonus = EXPLORATION * Math.sqrt(Math.log(parentVisits) / visits)
  return { winRate, bonus, total: winRate + bonus }
}

/** What a finished game is worth for the player: 1 for a win, 0.5 for a draw, 0 for a loss. */
export function creditFor (player: Player, outcome: Outcome): number {
  if (outcome === 'draw') return 0.5
  return outcome === player ? 1 : 0
}

/** Every node touched by an iteration, from the root to the leaf. */
export function iterationPath (iteration: Iteration): number[] {
  return iteration.expanded === null ? iteration.selected : [...iteration.selected, iteration.expanded]
}

/** Runs the whole search and records each iteration, so that it can be replayed step by step. */
export function runSearch (board: Board, iterationCount: number, random: Random = Math.random): SearchTrace {
  if (outcomeOf(board)) throw new Error('The game is already over')
  if (iterationCount < 1) throw new Error('At least one iteration is needed')

  const nodes: TreeNode[] = []
  const visits: number[] = []
  const scores: number[] = []

  const addNode = (parent: TreeNode | null, move: number | null, nodeBoard: Board): TreeNode => {
    const node: TreeNode = {
      id: nodes.length,
      parentId: parent?.id ?? null,
      depth: parent ? parent.depth + 1 : 0,
      move,
      mover: opponent(playerToMove(nodeBoard)),
      board: nodeBoard,
      outcome: outcomeOf(nodeBoard),
      children: [],
    }
    nodes.push(node)
    visits.push(0)
    scores.push(0)
    parent?.children.push(node.id)
    return node
  }

  const untriedMoves = (node: TreeNode): number[] => {
    const tried = node.children.map(id => nodes[id].move)
    return legalMoves(node.board).filter(move => !tried.includes(move))
  }

  const bestChild = (node: TreeNode): TreeNode => {
    const value = (id: number) => ucb1(scores[id], visits[id], visits[node.id]).total
    return nodes[node.children.reduce((best, id) => (value(id) > value(best) ? id : best))]
  }

  const runIteration = (root: TreeNode): Iteration => {
    let node = root
    const selected = [node.id]
    while (!node.outcome && untriedMoves(node).length === 0) {
      node = bestChild(node)
      selected.push(node.id)
    }

    let expanded: number | null = null
    if (!node.outcome) {
      const move = pick(untriedMoves(node), random)
      node = addNode(node, move, play(node.board, move))
      expanded = node.id
    }

    const playout = simulate(node.board, random)
    const iteration = { selected, expanded, playout }
    for (const id of iterationPath(iteration)) {
      visits[id] += 1
      scores[id] += creditFor(nodes[id].mover, playout.outcome)
    }
    return iteration
  }

  const root = addNode(null, null, board)
  const iterations = Array.from({ length: iterationCount }, () => runIteration(root))
  const favourite = rankChildren(root, visits, scores)[0]
  return { nodes, iterations, bestMove: nodes[favourite].move! }
}

/** Child ids from the most to the least visited. The first one is the move MCTS plays. */
export function rankChildren (node: TreeNode, visits: readonly number[], scores: readonly number[]): number[] {
  return node.children
    .filter(id => visits[id] > 0)
    .sort((a, b) => visits[b] - visits[a] || scores[b] / visits[b] - scores[a] / visits[a])
}

function simulate (start: Board, random: Random): Playout {
  const moves: number[] = []
  let board = start
  let outcome = outcomeOf(board)
  while (!outcome) {
    const move = pick(legalMoves(board), random)
    moves.push(move)
    board = play(board, move)
    outcome = outcomeOf(board)
  }
  return { moves, board, outcome }
}
