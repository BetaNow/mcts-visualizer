import { describe, expect, it } from 'vitest'
import { EMPTY_BOARD, legalMoves, outcomeOf, play, playerToMove, winningLine } from '@/engine/tictactoe'
import type { Board } from '@/engine/tictactoe'

const playAll = (...moves: number[]): Board => moves.reduce<Board>(play, EMPTY_BOARD)

describe('tic-tac-toe', () => {
  it('lets X open and alternates turns', () => {
    expect(playerToMove(EMPTY_BOARD)).toBe('X')
    expect(playerToMove(playAll(4))).toBe('O')
    expect(playAll(4, 0)).toEqual(['O', null, null, null, 'X', null, null, null, null])
  })

  it('does not change the board it is given', () => {
    play(EMPTY_BOARD, 0)
    expect(EMPTY_BOARD.every(cell => cell === null)).toBe(true)
  })

  it.each([
    ['row', [0, 3, 1, 4, 2], [0, 1, 2]],
    ['column', [0, 1, 3, 4, 6], [0, 3, 6]],
    ['diagonal', [0, 1, 4, 2, 8], [0, 4, 8]],
  ])('detects a win on a %s', (_, moves, line) => {
    expect(outcomeOf(playAll(...moves))).toBe('X')
    expect(winningLine(playAll(...moves))).toEqual(line)
  })

  it('detects a draw', () => {
    expect(outcomeOf(playAll(0, 1, 2, 4, 3, 5, 7, 6, 8))).toBe('draw')
  })

  it('has no legal move once the game is over', () => {
    expect(legalMoves(playAll(0, 3, 1, 4, 2))).toEqual([])
  })

  it('rejects an occupied cell', () => {
    expect(() => play(playAll(4), 4)).toThrow('Illegal move')
  })
})
