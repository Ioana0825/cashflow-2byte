/*
 * "Spending by Category" donut chart on the Dashboard (optional feature F17).
 *
 * Left: a ring (a pie chart with a hole in the middle) where every slice is
 * one expense category, and the total in the middle.
 * Right: the list of categories with their colour, percentage and amount.
 *
 * The data comes from GET /api/summary -> `by_category`. That list has BOTH
 * income and expense categories, e.g.:
 *   [{ category: "Salary", type: "income",  total: 3500 },
 *    { category: "Food",   type: "expense", total: 450 }, ...]
 * Here we only want the expenses. The backend already sorts them from the
 * biggest to the smallest amount.
 */
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

import { CATEGORY_COLORS } from '../utils/chartColors'
import { formatMoney } from '../utils/format'
import './Charts.css'

/*
 * We have 7 colours. If someone has more categories than that, we show the
 * 5 biggest ones and add everything else into one "Others" slice, so the
 * chart stays readable.
 */
const MAX_SLICES = 6

function groupSmallCategories(expenses) {
  if (expenses.length <= MAX_SLICES) return expenses

  const biggest = expenses.slice(0, MAX_SLICES - 1) // the first 5
  const rest = expenses.slice(MAX_SLICES - 1) // everything after them
  // reduce() adds up all the totals of `rest`, starting from 0
  const restTotal = rest.reduce((sum, item) => sum + item.total, 0)

  // ("Others", not "Other", because "Other" can already be a real category)
  return [...biggest, { category: 'Others', total: restTotal }]
}

// "12.345" -> "12.3%"
function formatPercent(part, whole) {
  if (whole === 0) return '0%'
  return `${((part / whole) * 100).toFixed(1)}%`
}

export default function CategoryChart({ byCategory, totalExpenses }) {
  // 1. keep only the expense categories
  const expenses = byCategory.filter((item) => item.type === 'expense')

  // 2. group the small ones into "Others" if there are too many
  //    and give every slice its colour (the 1st slice gets the 1st colour...)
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
          {/* ---- The ring, with the total written in its middle */}
          <div className="donut-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                {/*
                 * <Pie> draws the slices.
                 *   dataKey="total"     -> the size of each slice
                 *   nameKey="category"  -> the name shown in the tooltip
                 *   innerRadius         -> the hole in the middle (that's what
                 *                          makes it a "donut")
                 *   paddingAngle        -> a small gap between the slices
                 *   stroke="none"       -> no border around the slices
                 * Percentages like "72%" are relative to the size of the box.
                 */}
                <Pie
                  data={slices}
                  dataKey="total"
                  nameKey="category"
                  innerRadius="72%"
                  outerRadius="100%"
                  paddingAngle={2}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270} /* start at the top and go clockwise */
                >
                  {/* One <Cell> per slice, to give each one its own colour */}
                  {slices.map((slice) => (
                    <Cell key={slice.category} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload || payload.length === 0) return null
                    const slice = payload[0].payload // our own object from `slices`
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

            {/* Placed on top of the chart with CSS (position: absolute) */}
            <div className="donut-center">
              <span className="num">{formatMoney(totalExpenses)}</span>
              <small>Total expenses</small>
            </div>
          </div>

          {/* ---- The list next to the ring */}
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
