# household-budget-planner

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/pinang201/household-budget-planner/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/pinang201/household-budget-planner/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

KasKeluarga is a working household budget planner in Indonesian, preloaded with a realistic November 2026 month for a family in Pontianak: Rp 9.950.000 of income and Rp 5.930.000 of spending across groceries at Pasar Flamboyan, PLN electricity tokens, PDAM water, school fees, fuel and more. It has three linked pages — a dashboard with income/expense/balance/savings-rate cards, a hand-drawn SVG donut of spending by category and budget-vs-actual bars for all eight categories; a Catatan Uang page where every income and expense entry can be added, edited, deleted and filtered; and a Tujuan & Tagihan page with three savings goals you can top up and a bills list with due dates, days-left badges and mark-as-paid. Everything is plain static files with no build step and no network requests, works on desktop and phone widths, and saves changes in the browser.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts && python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 in a browser (or just open `app/index.html` directly).

---

<sub>Entered on [make.fun](https://make.fun/?ref=cgkpfmz6&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
