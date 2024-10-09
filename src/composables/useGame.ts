import { computed, ref, shallowRef, watch } from 'vue'
import { runSearch } from '@/engine/mcts'
import type { SearchTrace } from '@/engine/mcts'
import { pick } from '@/engine/random'
import { EMPTY_BOARD, legalMoves, outcomeOf, play, playerToMove } from '@/engine/tictactoe'
import type { Board, Player } from '@/engine/tictactoe'

export type Side = 'human' | 'machine'

export function useGame () {
  const board = shallowRef<Board>(EMPTY_BOARD)
  const starter = ref<Side>('machine')
  const iterations = ref(500)
  /** Last search of the machine. It stays available during the human's turn. */
  const trace = shallowRef<SearchTrace | null>(null)

  const outcome = computed(() => outcomeOf(board.value))
  const machinePlayer = computed<Player>(() => (starter.value === 'machine' ? 'X' : 'O'))
  const turn = computed<Side | null>(() => {
    if (outcome.value) return null
    return playerToMove(board.value) === machinePlayer.value ? 'machine' : 'human'
  })

  function search () {
    if (turn.value === 'machine') trace.value = runSearch(board.value, iterations.value)
  }

  function start (side: Side) {
    starter.value = side
    board.value = EMPTY_BOARD
    trace.value = null
    search()
  }

  function playMove (move: number) {
    board.value = play(board.value, move)
    search()
  }

  function playHumanMove (move: number) {
    if (turn.value === 'human' && !board.value[move]) playMove(move)
  }

  function playBestMove () {
    if (turn.value === 'machine' && trace.value) playMove(trace.value.bestMove)
  }

  function playRandomMove () {
    if (turn.value === 'machine') playMove(pick(legalMoves(board.value), Math.random))
  }

  watch(iterations, search)
  start('machine')

  return { board, iterations, trace, outcome, machinePlayer, turn, start, playHumanMove, playBestMove, playRandomMove }
}
