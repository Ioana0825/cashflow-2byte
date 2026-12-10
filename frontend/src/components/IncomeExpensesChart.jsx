/*
 * "Income vs. Expenses" bar chart on the Dashboard (optional feature F17).
 *
 * For every month we draw two bars side by side: green = income, red =
 * expenses. The data comes from GET /api/summary/monthly, where PostgreSQL
 * already added up the amounts per month (see backend/app/routers/summary.py).
 *
 * We use the Recharts library. Recharts gives us React components that
 * draw SVG charts: <BarChart> is the chart, and inside it we place the pieces
 * we want, like LEGO: <XAxis>, <YAxis>, <CartesianGrid>, <Tooltip>, <Bar>.
 *
 * `months` looks like: [{ month: "2026-11", income: 3500, expenses: 1200 }, ...]
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { formatMoney, parseISODate } from '../utils/format'
import { CHART_COLORS } from '../utils/chartColors'
import './Charts.css'

// How many months we show at most (the newest ones), like in the mockup
const MAX_MONTHS = 6

// "2026-11" -> "Nov" (and "Nov '26" if the months are in different years)
const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short' })
function monthLabel(month, withYear) {
  const date = parseISODate(`${month}-01`) // "2026-11" -> 1 November 2026
  const label = shortMonth.format(date)
  return withYear ? `${label} '${month.slice(2, 4)}` : label
}

// Y axis: $4,000 -> "$4k", so the numbers stay short on the left side
function shortMoney(value) {
  if (Math.abs(value) >= 1000) return `$${value / 1000}k`
  return `$${value}`
}

/*
 * The small box that appears when you hover a month.
 * Recharts calls this component and gives it:
 *   active  -> true while the mouse is over a month
 *   payload -> one entry per bar: { name, value, color }
 *   label   -> the text on the X axis ("Nov")
 */
function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-title">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="chart-tooltip-row">
          <span className="legend-dot" style={{ background: entry.color }} />
          {entry.name}
          <strong className="num">{formatMoney(entry.value)}</strong>
        </p>
      ))}
    </div>
  )
}

export default function IncomeExpensesChart({ months }) {
  // Keep only the newest MAX_MONTHS months. slice(-6) = "the last 6 items".
  const lastMonths = months.slice(-MAX_MONTHS)

  // Do the months span two years (e.g. Dec 2025 + Jan 2026)? Then show the year too.
  const years = new Set(lastMonths.map((m) => m.month.slice(0, 4)))
  const withYear = years.size > 1

  // Recharts wants a list of objects; we add the label we want on the X axis
  const data = lastMonths.map((m) => ({
    label: monthLabel(m.month, withYear),
    income: m.income,
    expenses: m.expenses,
  }))

  return (
    <section className="panel panel-section chart-panel" aria-labelledby="income-chart-title">
      <div className="panel-head">
        <h2 id="income-chart-title">Income vs. Expenses</h2>

        {/* Our own legend (simpler to style than the Recharts one) */}
        <ul className="chart-legend">
          <li>
            <span className="legend-dot" style={{ background: CHART_COLORS.income }} />
            Income
          </li>
          <li>
            <span className="legend-dot" style={{ background: CHART_COLORS.expense }} />
            Expenses
          </li>
        </ul>
      </div>

      {data.length === 0 ? (
        <p className="chart-empty">Add a few transactions and your monthly totals will appear here.</p>
      ) : (
        /*
         * ResponsiveContainer makes the chart as wide as its parent box, and
         * redraws it when the window is resized. The parent must have a
         * height, so we give the wrapper a fixed height in Charts.css.
         */
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={6} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              {/*
               * <defs> = SVG definitions. Here we define two colour gradients
               * (lighter at the top, darker at the bottom) and give them an id.
               * The bars then use them with fill="url(#id)".
               */}
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.income} stopOpacity={1} />
                  <stop offset="100%" stopColor={CHART_COLORS.income} stopOpacity={0.45} />
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={CHART_COLORS.expense} stopOpacity={1} />
                  <stop offset="100%" stopColor={CHART_COLORS.expense} stopOpacity={0.45} />
                </linearGradient>
              </defs>

              {/* Horizontal guide lines only (vertical={false}) */}
              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />

              {/* dataKey says which field of each object to read */}
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: CHART_COLORS.grid }}
                tick={{ fill: CHART_COLORS.text, fontSize: 13 }}
              />
              <YAxis
                tickFormatter={shortMoney}
                tickLine={false}
                axisLine={false}
                width={52}
                tick={{ fill: CHART_COLORS.text, fontSize: 12 }}
              />

              {/* cursor = the soft highlight behind the hovered month */}
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(212, 174, 106, 0.06)' }} />

              {/* radius = rounded top corners: [top-left, top-right, bottom-right, bottom-left] */}
              <Bar
                dataKey="income"
                name="Income"
                fill="url(#incomeGradient)"
                radius={[6, 6, 0, 0]}
                maxBarSize={34}
              />
              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="url(#expenseGradient)"
                radius={[6, 6, 0, 0]}
                maxBarSize={34}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}
