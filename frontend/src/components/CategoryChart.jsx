// "Spending by Category" donut (F17): expense slices from /api/summary by_category,
// already sorted biggest first
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

import { CATEGORY_COLORS } from '../utils/chartColors'
import { formatMoney } from '../utils/format'
import './Charts.css'

// Beyond this, the smallest categories merge into one "Others" slice
const MAX_SLICES = 6

function groupSmallCategories(expenses) {
  if (expenses.length <= MAX_SLICES) return expenses

  const biggest = expenses.slice(0, MAX_SLICES - 1)
  const rest = expenses.slice(MAX_SLICES - 1)
  const restTotal = rest.reduce((sum, item) => sum + item.total, 0)

  // "Others": "Other" may already be a real category
  return [...biggest, { category: 'Others', total: restTotal }]
}

function formatPercent(part, whole) {
  if (whole === 0) return '0%'
  return `${((part / whole) * 100).toFixed(1)}%`
}

export default function CategoryChart({ byCategory, totalExpenses }) {
  const expenses = byCategory.filter((item) => item.type === 'expense')

  const slices = groupSmallCategories(expenses).map((item, index) => ({
    ...item,
    color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
  }))

  return (
    <section className="panel panel-section chart-panel" aria-labelledby="category-chart-title">
      <div className="panel-head">
        <h2 id="category-chart-title">Spending by Category</h2>
      </div>

      {slices.length === 0 ? (
        <p className="chart-empty">No expenses yet, so there is nothing to split by category.</p>
      ) : (
        <div className="category-chart">
          <div className="donut-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="total"
                  nameKey="category"
                  innerRadius="72%"
                  outerRadius="100%"
                  paddingAngle={2}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270} /* clockwise from the top */
                >
                  {slices.map((slice) => (
                    <Cell key={slice.category} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null
                    const slice = payload[0].payload
                    return (
                      <div className="chart-tooltip">
                        <p className="chart-tooltip-row">
                          <span className="legend-dot" style={{ background: slice.color }} />
                          {slice.category}
                          <strong className="num">{formatMoney(slice.total)}</strong>
                        </p>
                      </div>
                    )
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="donut-center">
              <span className="num">{formatMoney(totalExpenses)}</span>
              <small>Total expenses</small>
            </div>
          </div>

          <ul className="category-list">
            {slices.map((slice) => (
              <li key={slice.category}>
                <span className="legend-dot" style={{ background: slice.color }} />
                <span className="category-name">{slice.category}</span>
                <span className="category-percent">
                  {formatPercent(slice.total, totalExpenses)}
                </span>
                <span className="category-amount num">{formatMoney(slice.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
