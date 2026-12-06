# rubiks-cube-solver-01-run-20261206

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/plengers1222-source/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/plengers1222-source/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/reward?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

An original two-phase (Kociemba) Rubik's Cube solver in TypeScript: runtime-generated move and pruning tables, IDA* search in both phases, and a deterministic node-budgeted improvement loop that enumerates phase-1 solutions to shorten the total. Node standard library only; no clock or randomness anywhere, so runs are byte-for-byte reproducible.

## Run it

```sh
node main.ts
```

It reads cube.txt facelet strings from /input/<id>/ (or $MAKEFUN_INPUT_DIR) and writes solution.txt files to /output/<id>/ (or $MAKEFUN_OUTPUT_DIR).

---

<sub>Entered on [make.fun](https://make.fun/?ref=d5ttfqve&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>
