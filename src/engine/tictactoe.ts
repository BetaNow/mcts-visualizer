export type Player = 'X' | 'O'
export type Cell = Player | null
/** Nine cells, read left to right and top to bottom. */
export type Board = readonly Cell[]
export type Outcome = Player | 'draw'

export const EMPTY_BOARD: Board = Array<Cell>(9).fill(null)

export const CELL_NAMES = [
  'top left', 'top', 'top right',
  'left', 'center', 'right',
  'bottom left', 'bottom', 'bottom right',
] as const

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
] as const

export function opponent (player: Player): Player {
  return player === 'X' ? 'O' : 'X'
}

/** X always opens, so the number of marks tells whose turn it is. */
export function playerToMove (board: Board): Player {
  return board.filter(Boolean).length % 2 === 0 ? 'X' : 'O'
}

export function winningLine (board: Board): readonly number[] | null {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null
}

/** The result of the game, or null while it is still being played. */
export function outcomeOf (board: Board): Outcome | null {
  const line = winningLine(board)
  if (line) return board[line[0]]
  return board.every(Boolean) ? 'draw' : null
}

export function legalMoves (board: Board): number[] {
  if (outcomeOf(board)) return []
  return board.flatMap((cell, index) => (cell ? [] : [index]))
}

export function play (board: Board, move: number): Board {
  if (!legalMoves(board).includes(move)) throw new Error(`Illegal move: ${move}`)
  const next = [...board]
  next[move] = playerToMove(board)
  return next
}
