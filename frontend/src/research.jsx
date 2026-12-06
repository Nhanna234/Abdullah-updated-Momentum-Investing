import React from 'react'
import { printSheet } from './manual.jsx'

// The research record: every study run on the strategy, as a question with the data behind
// the answer. RESEARCH.md in the repo root carries the same material as written text; this
// file is the rendered version and prints through the manual's shared print path.

export const printResearch = ({ index, version, latest }) =>
  printSheet({ index, version, latest, selector: '.research',
               heading: 'Research record', name: 'research' })

function Section({ id, title, hint, children }) {
  return <section className="panel"><div className="panel-head"><div>
    <h2>{id ? id + '. ' + title : title}</h2>{hint && <p>{hint}</p>}
  </div></div>{children}</section>
}

function Note({ kind = 'finding', children }) {
  const label = { finding: 'Finding', decision: 'Decision', action: 'Open action',
                  warning: 'Warning' }[kind]
  return <div className={'callout ' + kind}><strong>{label}.</strong> {children}</div>
}

function DataTable({ head, rows, caption }) {
  return <div className="research-table">
    {caption && <p className="hint">{caption}</p>}
    <table><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>
        {r.map((c, j) => <td key={j} className={j ? 'num' : ''}>
          {typeof c === 'object' && c !== null ? <strong>{c.v}</strong> : c}</td>)}
      </tr>)}</tbody></table>
  </div>
}
const B = v => ({ v })                       // mark a cell to render bold

export default function Research({ version }) {
  return <div className="research">
    <Section title="About this record"
      hint="Every study run on the strategy, with the data behind each answer">
      <p>Unless stated otherwise every number here comes from this app's own engine run against
        NSE's daily reports (split and bonus adjusted), with the defaults: lookback 10, skip 2,
        buy the top 10, hold while rank stays within 20, 12-month EMA exit, closing-range filter
        0.5 with a one-month buy-stop, trading cost 1% per side <em>plus</em> Zerodha statutory
        charges, whole shares only, fills at the next month's opening price, lending companies
        excluded, ₹10,00,000 capital.</p>
      <p>Measured 6 December 2026 on logic {version || 'v1.4.1'}. <strong>Q7 is the most
        important entry in this record</strong> — read it before trusting any return figure
        above it.</p>
    </Section>

    <Section id="Q1" title="Which stock universe should the strategy run on?"
      hint="All seven index universes, two independent windows">
      <DataTable caption="January 2025 to October 2026 (22 months)"
        head={['Universe', 'CAGR', 'Equal-weight universe', 'Max DD', 'Sharpe', 'Entries', 'Win rate']}
        rows={[
          ['Nifty 50', '−0.2%', '2.4%', '−14.4%', '−0.26', '32', '44.0%'],
          ['Nifty 100', '0.8%', '4.9%', '−16.3%', '−0.13', '39', '40.6%'],
          ['Nifty LargeMidcap 250', '10.8%', '2.2%', '−18.2%', '0.28', '37', '44.4%'],
          ['Nifty Smallcap 250', '20.9%', '1.4%', '−27.1%', '0.54', '43', '29.4%'],
          ['Nifty 500', B('30.6%'), '1.9%', '−19.8%', '0.81', '47', '40.5%'],
          ['Nifty Microcap 250', '11.1%', '−0.8%', '−14.4%', '0.28', '37', '50.0%'],
          ['Nifty Total Market', B('26.4%'), '1.1%', '−16.9%', '0.76', '50', '50.0%'],
        ]}/>
      <DataTable caption="January 2022 to November 2026 (59 months)"
        head={['Universe', 'CAGR', 'Equal-weight universe', 'Max DD', 'Sharpe', 'Entries', 'Win rate']}
        rows={[
          ['Nifty 50', '16.1%', '16.3%', '−21.7%', '0.54', '72', '50.0%'],
          ['Nifty 100', '18.2%', '20.0%', '−19.6%', '0.57', '84', '50.0%'],
          ['Nifty LargeMidcap 250', '32.2%', '20.8%', '−27.8%', '0.96', '87', '55.1%'],
          ['Nifty Smallcap 250', '35.8%', '25.7%', '−32.4%', '0.97', '119', '52.3%'],
          ['Nifty 500', '37.7%', '23.3%', '−32.0%', '1.03', '117', '53.3%'],
          ['Nifty Microcap 250', '33.3%', '23.5%', '−26.7%', '0.92', '92', '51.2%'],
          ['Nifty Total Market', B('42.0%'), '23.4%', '−29.7%', '1.10', '115', '55.2%'],
        ]}/>
      <Note>Nifty 500 and Nifty Total Market lead on raw CAGR in both windows, so the result is
        not an artifact of one period. But over 59 months the large-cap universes{' '}
        <em>trail</em> an equal-weight basket of the same names — 16.1% against 16.3%, and 18.2% against 20.0%.
        The apparent edge lives entirely in the small- and microcap tail, which is exactly where
        the universe problem in Q7 lives.</Note>
      <Note kind="decision">Nifty 500 as the working universe, with Q7's correction applied to
        expectations.</Note>
    </Section>

    <Section id="Q2" title="How sensitive is the result to the month I start in?"
      hint="171 backtests: every start month Jan-2022 to Sep-2026, end fixed at Nov-2026">
      <DataTable caption="Full-window CAGR across start dates, cohorts held 12 months or more"
        head={['Universe', 'Cohorts', 'Min', 'Median', 'Max', 'Spread', 'SD']}
        rows={[
          ['Nifty 500', '48', '25.4%', '50.3%', '77.1%', B('51.7pp'), '12.5pp'],
          ['Nifty 100', '48', '−2.7%', '14.5%', '27.7%', B('30.3pp'), '8.7pp'],
          ['Nifty Total Market', '48', '27.6%', '51.3%', '91.0%', B('63.5pp'), '13.0pp'],
        ]}/>
      <p>That spread looks alarming, but it measures different market periods rather than
        different behaviour. Rebase every mature cohort to a common month and compare returns
        over the identical window:</p>
      <DataTable
        head={['Window', 'Cohorts', 'Min', 'Median', 'Max', 'Spread', 'Spread / median']}
        rows={[
          ['Nov-2024 → Nov-2026 (24m)', '24', '83.8%', '84.9%', '87.5%', B('3.6pp'), '4.3%'],
          ['May-2025 → Nov-2026 (18m)', '30', '101.1%', '102.7%', '105.6%', B('4.5pp'), '4.4%'],
          ['Nov-2025 → Nov-2026 (12m)', '36', '70.0%', '71.0%', '80.4%', B('10.4pp'), '14.6%'],
        ]}/>
      <Note>Over an identical window the entire start-date effect is 3.6pp on an ~85% return.
        The 51.7pp spread in headline CAGR is a measurement artifact. <strong>Never quote a
        single CAGR for this system</strong> — quote the distribution across start dates, or the
        rolling 12M/24M/36M returns in the Backtest tab.</Note>
      <Note kind="decision">Entry timing is not a risk worth managing. Starting in December
        rather than January changes almost nothing.</Note>
    </Section>

    <Section id="Q3" title="Do cohorts started at different times hold different stocks?"
      hint="Month-by-month holdings compared across all 57 start dates">
      <p>No. Among every cohort running 12 months or more there is exactly <strong>one
        portfolio</strong> — identical, not merely overlapping.</p>
      <DataTable head={['Month checked', 'Mature cohorts', 'Distinct books', 'Mean overlap']}
        rows={[
          ['Nov-2024', '23', B('1'), '1.000'],
          ['May-2025', '29', B('1'), '1.000'],
          ['Nov-2025', '35', B('1'), '1.000'],
          ['May-2026', '41', B('1'), '1.000'],
          ['Nov-2026', '47', B('1'), '1.000'],
        ]}/>
      <p>True in all three universes. A cohort starting one month after another matches its book
        within two months. Terminal weights differ by a median of 0.8pp per position; the largest
        single difference is 5.1pp, on the dominant position.</p>
      <p>The only channels for path dependence are the hold-zone buffer (a held name stays while
        its rank is within 20, so two cohorts could diverge on a rank-11-to-20 name), whole-share
        rounding, and cash reserved behind buy-stops. In practice the EMA exit and the rank test
        flush the book often enough that memory of the starting point is erased within a
        quarter.</p>
    </Section>

    <Section id="Q4" title="What drawdown should I plan for?"
      hint="Across all 48 Nifty 500 cohorts held 12 months or more">
      <DataTable head={['Statistic', 'Min', 'Median', 'Max', 'SD across start dates']}
        rows={[
          ['Max drawdown', '−13.9%', B('−22.3%'), '−32.0%', B('3.4pp')],
          ['CAGR, for comparison', '25.4%', '50.3%', '77.1%', '12.5pp'],
        ]}/>
      <p>Drawdown clusters at −22% to −23% for every cohort started between Jul-2022 and
        Feb-2024, because they all share the same worst episode. Cohorts showing a smaller
        number simply start after it. Longest drawdown runs to 17 months.</p>
      <Note>Drawdown is the only stable statistic this strategy produces — a 3.4pp spread against
        12.5pp for CAGR. <strong>−22% to −32% is the honest planning number</strong>, which is
        ₹2.2–3.2 lakh on ₹10 lakh.</Note>
    </Section>

    <Section id="Q5" title="Does filling at the next month's open cost anything?"
      hint="Pre-change engine (fills at the signal close) run against the current one">
      <DataTable head={['Universe', 'Window', 'Fill at close', 'Fill at next open', 'Cost']}
        rows={[
          ['Nifty 500', '2022-01..2026-11', '39.4%', '37.7%', B('−1.75pp')],
          ['Nifty Total Market', '2022-01..2026-11', '43.9%', '42.0%', B('−1.92pp')],
          ['Nifty 500', '2025-01..2026-10', '31.6%', '30.6%', B('−1.08pp')],
          ['Nifty Total Market', '2025-01..2026-10', '28.6%', '26.4%', B('−2.21pp')],
          ['Nifty 100', '2025-01..2026-10', '0.2%', '0.8%', B('+0.58pp')],
        ]}/>
      <p>Across all fourteen universe and window pairs: median −0.46pp, worst −2.21pp, best
        +0.58pp.</p>
      <Note>Honest execution costs between zero and about 2pp of CAGR. Reading a signal at a
        month-end close and claiming a fill at that same close is not reproducible with real
        orders.</Note>
      <Note kind="decision">December 2026: fills move to the next month's open, for both buys and
        sells. Adopted despite the cost.</Note>
    </Section>

    <Section id="Q6" title="How much do trading costs matter?"
      hint="Slippage per side, on top of the Zerodha statutory charges">
      <DataTable caption="January 2022 to November 2026"
        head={['Universe', '0% slippage', '0.4%', '1.0% (default)', '2.0%']}
        rows={[
          ['Nifty 500', '43.4%', '41.1%', B('37.7%'), '32.3%'],
          ['Nifty Total Market', '47.9%', '45.6%', B('42.0%'), '36.3%'],
        ]}/>
      <Note>Roughly <strong>5.5pp of CAGR per 1% of slippage per side</strong>, at about 1.8x
        annual turnover. Costs are a first-order term, not a rounding detail.</Note>
      <Note kind="decision">1% per side is the default, deliberately conservative. Zerodha's
        statutory charges are modelled separately and exactly: buy 0.11874%, sell 0.10374% plus
        ₹15.34 per scrip.</Note>
    </Section>

    <Section id="Q7" title="Is the backtest's universe honest?"
      hint="Read this before trusting any return figure in this record">
      <Note kind="warning">No, and it is the single biggest problem with every result here.</Note>
      <p>The app holds one constituent snapshot and applies it to the whole backtest window. A
        stock that joined the Nifty 500 last quarter is therefore treated as having been in the
        universe since 2022 — and momentum ranking preferentially selects exactly the stocks that
        rose enough to earn their way in.</p>
      <h3>The case that proves it</h3>
      <p>CUPID is <strong>48.7% of the terminal book</strong> of the Jan-2022 cohort — one
        position at nearly half the portfolio, 234.5 of the 481.8 units grown from 100.</p>
      <p>NSE's press release of 10 August 2026 included Cupid Ltd in the Nifty 500, Nifty
        Smallcap 100, Nifty Smallcap 250 and Nifty MidSmallcap 400 <strong>effective 30 September
        2026</strong> (close of 29 September 2026). The backtest bought it in <strong>March
        2024</strong> at a split-adjusted ₹24.2 — about ₹3,250 crore market cap on today's 134.47
        crore shares — and rode it to ₹439.90, <strong>18.1x</strong>, thirty months before it was
        eligible for the universe at all.</p>
      <DataTable caption="January 2022 Nifty 500 cohort"
        head={['Basis', 'CAGR']}
        rows={[
          ['As backtested', '37.7%'],
          ['CUPID excluded from the universe', B('24.2%')],
          ['Equal-weight basket of the same constituents', '23.3%'],
        ]}/>
      <p>Removing one stock costs 13.5pp and leaves the strategy 0.9pp ahead of simply
        equal-weighting the same 500 names. Recent cohorts fare worse:</p>
      <DataTable head={['Start month', 'As backtested', 'Ex-CUPID', 'Equal-weight universe']}
        rows={[
          ['Jul-2024', '30.4%', B('3.8%'), '7.3%'],
          ['Oct-2024', '33.6%', B('2.6%'), '3.3%'],
          ['Jan-2025', '38.1%', B('2.1%'), '6.0%'],
          ['Jul-2025', '61.9%', B('6.7%'), '5.2%'],
          ['Oct-2025', '72.8%', B('4.9%'), '7.6%'],
        ]}/>
      <p>Ex-CUPID, every cohort started after mid-2024 is at or below the equal-weight basket.</p>
      <h3>The control case</h3>
      <p>Large-cap index membership barely moves, so Nifty 100 is the one universe where the
        snapshot is close to correct throughout. There, excess return over equal-weighting the
        same names is <strong>median −1.7%</strong> (range −9.6% to +4.2%), and the largest
        position is 13.2%. In the universe where the data is trustworthy, the strategy adds
        nothing.</p>
      <p>Listing-date look-ahead is milder: 7 of the 83 names the Jan-2022 cohort ever held were
        not listed when the window opened (ATHERENERG, CPPLUS, AIIL, NETWEB, PARADEEP, DATAPATTNS,
        ANANDRATHI), accounting for 12.5% of terminal weight. Membership look-ahead is the larger
        problem and it is invisible in the output.</p>
      <Note kind="action">Point the backtest at NSE's semi-annual reconstitution history so a
        stock can only be bought while it was actually in the index. Until then, set
        <strong> Always exclude: CUPID</strong> and treat that as the working estimate.</Note>
    </Section>

    <Section id="Q8" title="Does capping entries far above the 12M EMA help?"
      hint="Extension = Close / 12M EMA − 1, applied to new entries only, never as an exit">
      <DataTable head={['Universe', 'Window', 'Cap off', 'Cap on at 70%', 'Delta', 'DD off', 'DD on']}
        rows={[
          ['Nifty 500', '2025-01..2026-10', '30.6%', '24.2%', B('−6.3pp'), '−19.8%', '−22.5%'],
          ['Nifty 500', '2022-01..2026-11', '37.7%', '39.7%', B('+2.0pp'), '−32.0%', B('−24.4%')],
          ['Nifty Total Market', '2025-01..2026-10', '26.4%', '20.1%', B('−6.3pp'), '−16.9%', B('−12.5%')],
          ['Nifty Total Market', '2022-01..2026-11', '42.0%', '35.3%', B('−6.7pp'), '−29.7%', '−29.3%'],
        ]}/>
      <p>Returns are worse in three of four cases. But the cap materially improves drawdown in
        two of them — notably Nifty 500 over the full window, where max drawdown falls from
        −32.0% to −24.4% while CAGR <em>rises</em> 2.0pp.</p>
      <Note>The trade-level intuition was real — extended buys lose more often — but it does not
        carry to the portfolio, because a skipped slot goes to the next-ranked name rather than
        to cash.</Note>
      <Note kind="decision">Cap is off by default. The drawdown result is worth revisiting on
        clean data before dismissing it: the evidence is mixed, not negative.</Note>
    </Section>

    <Section id="Q9" title="How concentrated does the portfolio become?"
      hint="Terminal book, January 2022 cohort">
      <DataTable head={['Universe', 'Largest position', 'Top 3', 'Effective names']}
        rows={[
          ['Nifty 500', '48.7% (CUPID)', '64.9%', B('3.7')],
          ['Nifty Total Market', '36.4% (CUPID)', '57.7%', '5.5'],
          ['Nifty 100', '13.2% (MOTHERSON)', '36.5%', '9.9'],
        ]}/>
      <p>Rules A1 to A7 size a position only at entry. Nothing trims a winner, so a ten-name book
        holding one 18-bagger becomes a 3.7-name book. The pattern recurs: GVT&D peaked at 26% in
        Dec-2024, TARIL at 24% in Mar-2025, AIIL at 18% in Aug-2025.</p>
      <Note>The strategy has no position cap. Whether to add one is a real judgement call —
        trimming winners is the usual way momentum strategies give back their edge — but right
        now it is an omission rather than a decision.</Note>
      <Note kind="action">Test a 20–25% position cap as an explicit rule, on clean data.</Note>
    </Section>

    <Section id="Q10" title="How does this compare with my other strategies?"
      hint="Common window February 2022 to November 2026, from the exported backtest workbooks">
      <DataTable head={['', 'This app', 'Abu Abdullah', 'Abdullah Screener', 'Nifty 50 TRI']}
        rows={[
          ['CAGR', B('39.8%'), '37.5%', '37.1%', '10.2%'],
          ['Volatility', '28.8%', '25.0%', '26.1%', '14.7%'],
          ['Sharpe (rf 6.5%)', '1.16', B('1.24'), '1.18', '0.25'],
          ['Max drawdown', '−25.0%', B('−17.2%'), '−22.6%', '−14.7%'],
          ['Calmar', '1.59', B('2.18'), '1.64', '0.69'],
        ]}/>
      <p>All three earned nearly everything in the 2023–24 small and midcap boom, and all three
        lost money in 2025 while the Nifty 50 TRI made +11.9%. Outside 2023–24 (34 months): this
        strategy about 5% a year, Abu about 4%, Screener about 13%, Nifty 50 TRI about 6.5%.
        Returns are concentrated everywhere — the top 3 trades are 42% of P&L here, 53% for Abu,
        58% for Screener.</p>
      <Note>Abu Abdullah's breadth rule cut max drawdown to −17% at roughly zero return cost,
        which is the one clearly transferable idea among the three.</Note>
    </Section>

    <Section id="Q11" title="What is a realistic forward expectation?"
      hint="Against a live, published, survivorship-free momentum benchmark">
      <DataTable caption="Across the same 48 windows used in Q2"
        head={['Series', 'Min', 'Median', 'Max']}
        rows={[
          ['Nifty200 Momentum 30 (live index)', '−8.7%', B('7.8%'), '15.6%'],
          ['This backtest, Nifty 500', '25.4%', B('50.3%'), '77.1%'],
        ]}/>
      <p>The index is large and midcap so it is not like-for-like with a small-cap strategy, but a
        42pp gap is not explained by universe composition.</p>
      <Note>Combined with Q7's ex-CUPID numbers and the Nifty 100 control, the working expectation
        should sit <strong>well below the backtest</strong> — near the equal-weight universe
        return rather than far above it, until the constituent history is fixed.</Note>
    </Section>

    <Section title="Standing limitations"
      hint="What every number in this record is conditional on">
      <ol>
        <li><strong>Constituents are a single snapshot</strong> (Q7). Binding on every
          broad-universe number here.</li>
        <li><strong>CAGR is not reported for windows under 12 months</strong>, because
          annualising a sub-year window is meaningless. Those runs appear only in the drawdown
          and same-window analysis.</li>
        <li>The <strong>Quality Stocks</strong> universe is built from a Chartink history that
          covers holding quarters only through 1 January 2027, so that universe stops working
          from April 2027.</li>
        <li>Dividends are not modelled. Prices are split and bonus adjusted only.</li>
      </ol>
    </Section>
  </div>
}
