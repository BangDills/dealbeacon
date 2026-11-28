# dealbeacon

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/BangDills/dealbeacon/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/BangDills/dealbeacon/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Deal Beacon is a deal finder for Black Friday and Cyber Monday. It lists 60 deals, each with the sale
price, the usual price, the store that sells it, a link to the product at that store and the exact
moment the price was read. Every deal carries a verdict computed from how far the price sits below
the usual price: rock bottom, strong, solid, modest or routine. A deal sold at more than one store
shows each store's price, search and filters (category, store, minimum discount) narrow the list, and
a filtered view is a link you can share.

## Run it

```sh
node --experimental-strip-types serve.ts   # open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
