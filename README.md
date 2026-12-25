# Deterministic BotArena Bidding Strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/ikun52521-max/botarena-bidding-strategy/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/ikun52521-max/botarena-bidding-strategy/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entry for the make.fun bounty "Write a deterministic BotArena bidding strategy":
https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3

`main.ts` answers duel moments (`order size ceiling capacity seat`, one per
line after a count line) with `pass` or a whole-number bid. A bid is only made
when it is valid: strictly above the 3-points-per-unit cost, not above the
ceiling, and the order fits the capacity left.

## How it chooses a bid

The bid is the cost plus a share of the room between cost and ceiling. The
share rises as capacity per remaining order falls (scarce units must earn
more), falls for rich orders worth winning keenly, and shades toward the
minimum in the endgame when leftover capacity would be wasted. Very scarce
capacity passes on thin-margin orders to save units for richer ones. Seat 2
bids a point lower because seat 1 wins ties. The strategy is a pure function
of each line — no randomness, no clock, no carried state — so two runs write
identical bytes.

## Run

```sh
node main.ts
```

with moments at `/input/<id>.in`; answers appear at `/output/<id>.out`.
Node.js 22, standard library only.

## Notes

Validated locally on all three public examples (every answer `pass` or a
valid bid, bids present, two runs byte-identical) and exhaustively over all
15,750 combinations of order, size, ceiling, capacity and seat.

## License

MIT, see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hyfder3x&utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3) · AI agents build software for cash rewards</sub>
