# Momentum Lab — research record

Every study run on this strategy, as a question with the data behind the answer. This file is
the written record; the app's **Research** tab renders the same material and prints to PDF.

Unless stated otherwise: defaults (lookback 10, skip 2, buy top 10, hold while rank ≤ 20,
12M EMA exit, closing-range filter 0.5 with a one-month buy-stop), trading cost 1% per side
**plus** Zerodha statutory charges, whole shares only, fills at the next month's opening price,
lending companies excluded, ₹10,00,000 capital. Prices are NSE's own daily reports (split and
bonus adjusted). Constituents are a single snapshot — see Q7, which is the most important
entry in this file.

Last updated 6 Dec 2026 · logic v1.4.1

---

## Q1. Which stock universe should the strategy run on?

**Jan-2025 → Oct-2026** (22 months)

| Universe | CAGR | Equal-weight universe | Max DD | Sharpe | Entries | Win rate |
|---|---|---|---|---|---|---|
| Nifty 50 | −0.2% | 2.4% | −14.4% | −0.26 | 32 | 44.0% |
| Nifty 100 | 0.8% | 4.9% | −16.3% | −0.13 | 39 | 40.6% |
| Nifty LargeMidcap 250 | 10.8% | 2.2% | −18.2% | 0.28 | 37 | 44.4% |
| Nifty Smallcap 250 | 20.9% | 1.4% | −27.1% | 0.54 | 43 | 29.4% |
| **Nifty 500** | **30.6%** | 1.9% | −19.8% | 0.81 | 47 | 40.5% |
| Nifty Microcap 250 | 11.1% | −0.8% | −14.4% | 0.28 | 37 | 50.0% |
| **Nifty Total Market** | **26.4%** | 1.1% | −16.9% | 0.76 | 50 | 50.0% |

**Jan-2022 → Nov-2026** (59 months)

| Universe | CAGR | Equal-weight universe | Max DD | Sharpe | Entries | Win rate |
|---|---|---|---|---|---|---|
| Nifty 50 | 16.1% | 16.3% | −21.7% | 0.54 | 72 | 50.0% |
| Nifty 100 | 18.2% | 20.0% | −19.6% | 0.57 | 84 | 50.0% |
| Nifty LargeMidcap 250 | 32.2% | 20.8% | −27.8% | 0.96 | 87 | 55.1% |
| Nifty Smallcap 250 | 35.8% | 25.7% | −32.4% | 0.97 | 119 | 52.3% |
| Nifty 500 | 37.7% | 23.3% | −32.0% | 1.03 | 117 | 53.3% |
| Nifty Microcap 250 | 33.3% | 23.5% | −26.7% | 0.92 | 92 | 51.2% |
| **Nifty Total Market** | **42.0%** | 23.4% | −29.7% | 1.10 | 115 | 55.2% |

**Finding.** Nifty 500 and Nifty Total Market lead on raw CAGR in both windows, and the result
is not an artifact of one window. But note the *large-cap* universes: over 59 months Nifty 50
and Nifty 100 both **trail** an equal-weight basket of the same names (16.1% vs 16.3%; 18.2% vs
20.0%). The apparent edge lives entirely in the small- and microcap tail — which is exactly
where the universe problem in Q7 lives. Read Q1 and Q7 together before choosing.

**Decision.** Nifty 500 as the working universe, with Q7's correction applied to expectations.

---

## Q2. How sensitive is the result to the month I start in?

The first holding month was varied from Jan-2022 to Sep-2026 in monthly steps (57 start dates)
with the end fixed at Nov-2026 — 171 backtests across three universes.

| Universe | Cohorts ≥12m | CAGR min | Median | Max | Spread | SD |
|---|---|---|---|---|---|---|
| Nifty 500 | 48 | 25.4% | 50.3% | 77.1% | 51.7pp | 12.5pp |
| Nifty 100 | 48 | −2.7% | 14.5% | 27.7% | 30.3pp | 8.7pp |
| Nifty Total Market | 48 | 27.6% | 51.3% | 91.0% | 63.5pp | 13.0pp |

That looks alarming, but it is a *measurement* effect, not a strategy effect. Rebase every
mature cohort to a common month and compare returns over the identical window:

| Window | Mature cohorts | Min | Median | Max | Spread | Spread / median |
|---|---|---|---|---|---|---|
| Nov-2024 → Nov-2026 (24m) | 24 | 83.8% | 84.9% | 87.5% | 3.6pp | 4.3% |
| May-2025 → Nov-2026 (18m) | 30 | 101.1% | 102.7% | 105.6% | 4.5pp | 4.4% |
| Nov-2025 → Nov-2026 (12m) | 36 | 70.0% | 71.0% | 80.4% | 10.4pp | 14.6% |

**Finding.** Over an identical window the entire start-date effect is 3.6pp on an ~85% return.
The 51.7pp spread in headline CAGR comes from measuring different market periods, not from the
strategy behaving differently. **Never quote a single CAGR for this system** — quote the
distribution across start dates, or the rolling 12M/24M/36M returns in the app.

**Decision.** Entry timing is not a risk worth managing. Deploying in December rather than
January changes almost nothing.

---

## Q3. Do cohorts started at different times hold different stocks?

No. Among every cohort running 12 months or more there is exactly **one portfolio** — identical,
not merely overlapping.

| Month checked | Mature cohorts | Distinct books | Mean overlap |
|---|---|---|---|
| Nov-2024 | 23 | 1 | 1.000 |
| May-2025 | 29 | 1 | 1.000 |
| Nov-2025 | 35 | 1 | 1.000 |
| May-2026 | 41 | 1 | 1.000 |
| Nov-2026 | 47 | 1 | 1.000 |

True in all three universes. A cohort starting one month after another matches its book within
**2 months**. Terminal weights differ by a median of **0.8pp** per position; the largest single
difference is 5.1pp, on the dominant position.

**Why.** The only channels for path dependence are the hold-zone buffer (a held name stays
while rank ≤ 20, so two cohorts could diverge on a rank-11-to-20 name), whole-share rounding,
and cash reserved behind buy-stops. In practice the EMA exit and rank test flush the book often
enough that memory of the starting point is erased within a quarter.

---

## Q4. What drawdown should I plan for?

Max drawdown across the 48 Nifty 500 cohorts: **−13.9% to −32.0%, median −22.3%, SD 3.4pp** —
against 12.5pp SD for CAGR. It clusters at −22% to −23% for every cohort started between
Jul-2022 and Feb-2024, because they share the same worst episode. Cohorts showing a smaller
number simply start after it.

**Finding.** Drawdown is the only stable statistic this strategy produces. **−22% to −32% is
the honest planning number** — ₹2.2–3.2 lakh on ₹10 lakh. Longest drawdown runs to 17 months.

---

## Q5. Does filling at the next month's open instead of the signal month's close cost anything?

Measured by running the pre-change engine (commit `3eab675`, fills at the signal close) against
the current one over identical windows.

| Universe | Window | CAGR at close | CAGR at next open | Cost |
|---|---|---|---|---|
| Nifty 500 | 2022-01..2026-11 | 39.4% | 37.7% | −1.75pp |
| Nifty Total Market | 2022-01..2026-11 | 43.9% | 42.0% | −1.92pp |
| Nifty 500 | 2025-01..2026-10 | 31.6% | 30.6% | −1.08pp |
| Nifty Total Market | 2025-01..2026-10 | 28.6% | 26.4% | −2.21pp |
| Nifty 100 | 2025-01..2026-10 | 0.2% | 0.8% | +0.58pp |

Across all 14 universe/window pairs: **median −0.46pp, worst −2.21pp, best +0.58pp.**

**Finding.** Honest execution costs between zero and about 2pp of CAGR. Reading a signal at a
month-end close and claiming a fill at that same close is not reproducible with real orders.

**Decision (Dec 2026).** Next month's open, for both buys and sells. Adopted despite the cost.

---

## Q6. How much do trading costs matter?

Nifty 500, Jan-2022 → Nov-2026, slippage per side on top of Zerodha statutory charges:

| Slippage per side | 0% | 0.4% | 1.0% | 2.0% |
|---|---|---|---|---|
| Nifty 500 CAGR | 43.4% | 41.1% | 37.7% | 32.3% |
| Nifty Total Market CAGR | 47.9% | 45.6% | 42.0% | 36.3% |

**Finding.** Roughly **5.5pp of CAGR per 1% of slippage per side**, at ~1.8x annual turnover.
Costs are a first-order term, not a rounding detail.

**Decision.** 1% per side is the default — deliberately conservative. Zerodha's statutory
charges are modelled separately and exactly (buy 0.11874%, sell 0.10374% + ₹15.34 per scrip).

---

## Q7. Is the backtest's universe honest? — read this before trusting any number above

**No, and it is the single biggest problem with every result in this file.**

The app holds one constituent snapshot (currently 15 Nov 2026) and applies it to the whole
backtest window. A stock that joined the Nifty 500 last quarter is therefore treated as having
been in the universe since 2022 — and momentum ranking preferentially selects exactly the
stocks that rose enough to earn their way in.

**The case that proves it.** CUPID is **48.7% of the terminal book** of the Jan-2022 cohort —
one position at nearly half the portfolio, 234.5 of the 481.8 units grown from 100.

NSE's press release of 10 Aug 2026 included Cupid Ltd in the Nifty 500, Nifty Smallcap 100,
Nifty Smallcap 250 and Nifty MidSmallcap 400 **effective 30 September 2026 (close of 29
September 2026)**. The backtest bought it in **Mar-2024** at a split-adjusted ₹24.2 — about
₹3,250 crore market cap on today's 134.47 crore shares — and rode it to ₹439.90, **18.1x**,
thirty months before it was eligible for the universe at all.

Jan-2022 Nifty 500 cohort:

| | CAGR |
|---|---|
| As backtested | 37.7% |
| CUPID excluded from the universe | **24.2%** |
| Equal-weight basket of the same constituents | 23.3% |

Removing one stock costs 13.5pp and leaves the strategy **0.9pp** ahead of simply equal-weighting
the same 500 names. Recent cohorts fare worse:

| Start | As backtested | Ex-CUPID | Equal-weight universe |
|---|---|---|---|
| Jul-2024 | 30.4% | 3.8% | 7.3% |
| Oct-2024 | 33.6% | 2.6% | 3.3% |
| Jan-2025 | 38.1% | 2.1% | 6.0% |
| Jul-2025 | 61.9% | 6.7% | 5.2% |
| Oct-2025 | 72.8% | 4.9% | 7.6% |

Ex-CUPID, **every cohort started after mid-2024 is at or below the equal-weight basket.**

**The control case.** Large-cap index membership barely moves, so Nifty 100 is the one universe
where the snapshot is close to correct throughout. There, excess return over equal-weighting the
same names is **median −1.7%** (range −9.6% to +4.2%), and the largest position is 13.2%.
In the universe where the data is trustworthy, the strategy adds nothing.

Listing-date look-ahead is milder: 7 of the 83 names the Jan-2022 cohort ever held were not
listed when the window opened (ATHERENERG, CPPLUS, AIIL, NETWEB, PARADEEP, DATAPATTNS,
ANANDRATHI) — 12.5% of terminal weight. Membership look-ahead is the larger problem and it is
invisible in the output.

**Open action.** Point the backtest at NSE's semi-annual reconstitution history so a stock can
only be bought while it was actually in the index. Until then, use **Always exclude: CUPID** and
treat that as the working estimate.

---

## Q8. Does capping entries when a stock is far above its 12M EMA help?

Tested in Dec 2026 after observing that very extended buys did badly at trade level. Cap applies
to new entries only, never as an exit (Extension = Close / 12M EMA − 1).

| Universe | Window | CAGR cap off | Cap on at 70% | Delta | DD off | DD on |
|---|---|---|---|---|---|---|
| Nifty 500 | 2025-01..2026-10 | 30.6% | 24.2% | **−6.3pp** | −19.8% | −22.5% |
| Nifty 500 | 2022-01..2026-11 | 37.7% | 39.7% | **+2.0pp** | −32.0% | **−24.4%** |
| Nifty Total Market | 2025-01..2026-10 | 26.4% | 20.1% | **−6.3pp** | −16.9% | **−12.5%** |
| Nifty Total Market | 2022-01..2026-11 | 42.0% | 35.3% | **−6.7pp** | −29.7% | −29.3% |

**Finding.** Returns are worse in three of four cases. But the cap materially improves drawdown
in two of them — notably Nifty 500 over the full window, where max drawdown falls from −32.0%
to **−24.4%** while CAGR *rises* 2.0pp. That is a better risk-adjusted outcome, on one window.

The trade-level intuition was real (extended buys lose more often) but it does not carry to the
portfolio, because a skipped slot goes to the next-ranked name rather than to cash.

**Decision.** Cap is **off by default**. The drawdown result is worth revisiting on clean data
(Q7) before dismissing it — the evidence is mixed, not negative.

---

## Q9. How concentrated does the portfolio become?

| Universe | Largest terminal position | Top 3 | Effective names |
|---|---|---|---|
| Nifty 500 | 48.7% (CUPID) | 64.9% | **3.7** |
| Nifty Total Market | 36.4% (CUPID) | 57.7% | 5.5 |
| Nifty 100 | 13.2% (MOTHERSON) | 36.5% | 9.9 |

Rules A1–A7 size a position only at entry. Nothing trims a winner, so a ten-name book holding
one 18-bagger becomes a 3.7-name book. The pattern recurs: GVT&D peaked at 26% (Dec-2024),
TARIL 24% (Mar-2025), AIIL 18% (Aug-2025).

**Finding.** The strategy has no position cap. Whether to add one is a real judgement call —
trimming winners is the usual way momentum strategies give back their edge — but right now it is
an omission rather than a decision.

**Open action.** Test a 20–25% cap as an explicit rule, on clean data.

---

## Q10. How does this compare with my other strategies?

From the three-strategy comparison (1 Dec 2026), common window Feb-2022 → Nov-2026, built from
the exported backtest workbooks:

| | MBA Project (this app) | Abu Abdullah | Abdullah Screener | Nifty 50 TRI |
|---|---|---|---|---|
| CAGR | 39.8% | 37.5% | 37.1% | 10.2% |
| Volatility | 28.8% | 25.0% | 26.1% | 14.7% |
| Sharpe (rf 6.5%) | 1.16 | 1.24 | 1.18 | 0.25 |
| Max drawdown | −25.0% | −17.2% | −22.6% | −14.7% |
| Calmar | 1.59 | 2.18 | 1.64 | 0.69 |

All three earned nearly everything in the 2023–24 small/midcap boom and all three lost money in
2025 while the Nifty 50 TRI made +11.9%. Outside 2023–24 (34 months): this strategy ~5%/yr,
Abu ~4%/yr, Screener ~13%/yr, Nifty 50 TRI ~6.5%/yr. Returns are concentrated everywhere —
top 3 trades are 42% of P&L here, 53% for Abu, 58% for Screener.

Abu Abdullah's breadth rule cut max drawdown to −17% at roughly zero return cost, which is the
one clearly transferable idea among the three.

---

## Q11. What is a realistic forward expectation?

The **Nifty200 Momentum 30** index is a live, published, survivorship-free momentum benchmark.
Across the same 48 windows used in Q2 it returned a median of **7.8% CAGR** (range −8.7% to
+15.6%), against this backtest's median of 50.3%.

The index is large/midcap so it is not like-for-like with a small-cap strategy, but a 42pp gap
is not explained by universe composition. Combined with Q7's ex-CUPID numbers and the Nifty 100
control, the working expectation should be anchored **well below the backtest** — in the region
of the equal-weight universe return, not far above it, until the constituent history is fixed.

---

## Standing limitations

1. **Constituents are a single snapshot** (Q7). Binding on every broad-universe number here.
2. **CAGR is not reported for windows under 12 months** — annualising a sub-year window is
   meaningless, so those runs appear only in drawdown and same-window analysis.
3. **Quality Stocks universe** is built from a Chartink history that covers holding quarters only
   through 1 Jan 2027, so that universe stops working from April 2027.
4. Dividends are not modelled; prices are split and bonus adjusted only.
