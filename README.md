# MCTS Visualizer
Watch the Monte Carlo Tree Search algorithm think, one step at a time, on a game of tic-tac-toe.

**[Try it online](https://betanow.github.io/mcts-visualizer/)**

![The search tree in the middle, the game on the left and the explanation of the current step on the right](docs/screenshot.png)

## What is MCTS?
MCTS is a heuristic search algorithm that is used in decision processes. It is used in games like Go, Chess, and Shogi.
The algorithm is based on the Monte Carlo method, which is a statistical method that uses random sampling to solve problems.

Each iteration goes through four phases:

1. **Selection**: follow the most promising moves down the tree, using the UCB1 score.
2. **Expansion**: add a move that was never tried.
3. **Simulation**: finish the game with random moves.
4. **Backpropagation**: send the result back up to the root.

After enough iterations, the most visited move is the one to play.
For more information, you can check the [Wikipedia page](https://en.wikipedia.org/wiki/Monte_Carlo_tree_search).

## What is this project?
I used MCTS in one of my school projects, and I wanted to visualize how the algorithm works. So I created this simple visualizer.
The idea comes from [vgarciasc/mcts-viz](https://github.com/vgarciasc/mcts-viz). This version focuses on readability:

- **A tree that stays on screen.** Only the branch being explored is unfolded, and the view follows it.
- **An explanation for every step**, with the real numbers: UCB1 scores, visits and win rates.
- **A timeline** to play, pause, go back or jump to any iteration.
- **A look inside any node**: click on it to see its statistics and its children.
- **A real opponent**: play against the machine and choose how long it thinks.

| Shortcut | Action |
| --- | --- |
| `←` `→` | Previous or next step |
| `Shift` + `←` `→` | Previous or next iteration |
| `Space` | Play or pause |
| `Esc` | Close the node details |

## Run it locally
You need [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

`npm test` runs the tests and `npm run build` creates the production version in `dist`.

## How it is built
The front end is written in VueJS and the algorithm is written in TypeScript, without any library.

- `src/engine`: the game rules, the search, its step-by-step replay and the tree layout. No dependency on Vue.
- `src/composables`: the state of the game and of the timeline.
- `src/Components`: the interface.

Every push on `main` is tested, then deployed to GitHub Pages.

---
Made with ❤️ by [BetaNow](https://github.com/BetaNow)
