// "Income vs. Expenses" bar chart (F17) from /api/summary/monthly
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

const MAX_MONTHS = 6

// "2026-11" -> "Nov", or "Nov '26" when the range spans two years
const shortMonth = new Intl.DateTimeFormat('en-US', { month: 'short' })
function monthLabel(month, withYear) {
  const date = parseISODate(`${month}-01`)
  const label = shortMonth.format(date)
  return withYear ? `${label} '${month.slice(2, 4)}` : label
}

// Y axis: 4000 -> "$4k"
function shortMoney(value) {
  if (Math.abs(value) >= 1000) return `$${value / 1000}k`
  return `$${value}`
}

// Hover box; Recharts passes active, payload (one entry per bar) and label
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
  const lastMonths = months.slice(-MAX_MONTHS)

  const years = new Set(lastMonths.map((m) => m.month.slice(0, 4)))
  const withYear = years.size > 1

  const data = lastMonths.map((m) => ({
    label: monthLabel(m.month, withYear),
    income: m.income,
    expenses: m.expenses,
  }))

  return (
    <section className="panel panel-section chart-panel" aria-labelledby="income-chart-title">
      <div className="panel-head">
        <h2 id="income-chart-title">Income vs. Expenses</h2>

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
        // ResponsiveContainer needs the fixed height of .chart-box
        <div className="chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={6} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
              {/* Bar fills, fading towards the bottom */}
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

              <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />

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

              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(212, 174, 106, 0.06)' }} />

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
