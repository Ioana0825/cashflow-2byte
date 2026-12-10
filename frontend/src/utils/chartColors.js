/*
 * Colours used by the charts.
 *
 * Why not the CSS variables from index.css (var(--income) ...)? Recharts
 * writes the colours directly into SVG attributes like fill="..." and
 * stopColor="...", and not every browser understands var() there. So we copy
 * the same hex values here. If you change a colour in index.css, change it
 * here too.
 */
export const CHART_COLORS = {
  income: '#6cc495', // same as --income
  expense: '#e57d72', // same as --expense
  grid: 'rgba(212, 174, 106, 0.12)', // thin gold lines, like --line
  text: '#a89d8b', // same as --text-muted
}

/*
 * One colour per category slice in the donut chart: warm golds and browns
 * that match the theme, plus one red. The first category (the biggest)
 * gets the first colour, the second gets the second, and so on.
 */
export const CATEGORY_COLORS = [
  '#d4ae6a', // gold
  '#ecd39f', // light gold
  '#a07a3a', // deep gold
  '#b5524a', // wine red
  '#8a6a4a', // brown
  '#cbbfa8', // sand
  '#6e5a44', // dark brown
]
