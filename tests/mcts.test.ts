import { describe, expect, it } from 'vitest'
import { creditFor, iterationPath, runSearch, ucb1 } from '@/engine/mcts'
import { seededRandom } from '@/engine/random'
import { statsAfter } from '@/engine/timeline'
import { EMPTY_BOARD, legalMoves, outcomeOf, play, playerToMove } from '@/engine/tictactoe'
import type { Board, Outcome, Player } from '@/engine/tictactoe'

const playAll = (...moves: number[]): Board => moves.reduce<Board>(play, EMPTY_BOARD)
const seeds = Array.from({ length: 20 }, (_, seed) => seed)

function minimaxMove (board: Board): number {
  const player = playerToMove(board)
  const valueOf = (next: Board): number => {
    const outcome = outcomeOf(next)
    if (outcome) return creditFor(player, outcome)
    const values = legalMoves(next).map(move => valueOf(play(next, move)))
    return playerToMove(next) === player ? Math.max(...values) : Math.min(...values)
  }
  return legalMoves(board).reduce((best, move) => (valueOf(play(board, move)) > valueOf(play(board, best)) ? move : best))
}

function playGame (machine: Player, seed: number): Outcome {
  const random = seededRandom(seed)
  let board = EMPTY_BOARD
  while (!outcomeOf(board)) {
    const move = playerToMove(board) === machine ? runSearch(board, 2000, random).bestMove : minimaxMove(board)
    board = play(board, move)
  }
  return outcomeOf(board)!
}

describe('ucb1', () => {
  it('adds the win rate and the exploration bonus', () => {
    const { winRate, bonus, total } = ucb1(6, 10, 100)
    expect(winRate).toBeCloseTo(0.6)
    expect(bonus).toBeCloseTo(Math.SQRT2 * Math.sqrt(Math.log(100) / 10))
    expect(total).toBeCloseTo(winRate + bonus)
  })
})

describe('runSearch', () => {
  it('replays the same search for the same seed', () => {
    expect(runSearch(EMPTY_BOARD, 50, seededRandom(1))).toEqual(runSearch(EMPTY_BOARD, 50, seededRandom(1)))
  })

  it('tries every move of the root before going deeper', () => {
    const { iterations } = runSearch(EMPTY_BOARD, 10, seededRandom(1))
    expect(iterations.slice(0, 9).every(({ selected }) => selected.length === 1)).toBe(true)
    expect(iterations[9].selected).toHaveLength(2)
  })

  it('selects the child with the highest UCB1 at every level', () => {
    const trace = runSearch(EMPTY_BOARD, 400, seededRandom(3))
    trace.iterations.forEach(({ selected }, index) => {
      const { visits, scores } = statsAfter(trace, index)
      selected.slice(1).forEach((chosen, level) => {
        const parent = trace.nodes[selected[level]]
        const value = (id: number) => ucb1(scores[id], visits[id], visits[parent.id]).total
        expect(value(chosen)).toBe(Math.max(...parent.children.map(value)))
      })
    })
  })

  it('does not expand a finished game', () => {
    const board = playAll(0, 3, 1, 4)
    const { nodes, iterations } = runSearch(board, 200, seededRandom(1))
    const terminal = iterations.filter(({ expanded }) => expanded === null)
    expect(terminal.length).toBeGreaterThan(0)
    for (const { selected, playout } of terminal) {
      expect(nodes[selected.at(-1)!].outcome).toBe(playout.outcome)
      expect(playout.moves).toEqual([])
    }
  })

  it('plays legal playouts that start from the leaf', () => {
    const { nodes, iterations } = runSearch(EMPTY_BOARD, 100, seededRandom(5))
    for (const iteration of iterations) {
      const leaf = nodes[iterationPath(iteration).at(-1)!]
      expect(iteration.playout.moves.reduce<Board>(play, leaf.board)).toEqual(iteration.playout.board)
      expect(outcomeOf(iteration.playout.board)).toBe(iteration.playout.outcome)
    }
  })

  it.each(seeds)('takes an immediate win (seed %i)', seed => {
    expect(runSearch(playAll(0, 3, 1, 4), 500, seededRandom(seed)).bestMove).toBe(2)
  })

  it.each(seeds)('blocks an immediate threat (seed %i)', seed => {
    expect(runSearch(playAll(0, 4, 1), 500, seededRandom(seed)).bestMove).toBe(2)
  })

  it('never loses against a perfect player', { timeout: 60_000 }, () => {
    for (const seed of seeds.slice(0, 5)) {
      expect(playGame('X', seed)).toBe('draw')
      expect(playGame('O', seed)).toBe('draw')
    }
  })

  it('refuses to search a finished game', () => {
    expect(() => runSearch(playAll(0, 3, 1, 4, 2), 10)).toThrow('already over')
  })
})
