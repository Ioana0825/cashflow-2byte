// Dashboard totals (F08, F09); the backend does the maths
import { formatMoney } from '../utils/format'
import GoldLines from './GoldLines'
import { ArrowDownRightIcon, ArrowUpRightIcon, WalletIcon } from './Icons'
import './SummaryCards.css'

export default function SummaryCards({ summary }) {
  const { total_income, total_expenses, balance, transaction_count } = summary
  const negative = balance < 0

  return (
    <section className="summary-cards" aria-label="Totals">
      <article className="summary-card balance">
        <GoldLines className="balance-lines" />
        <span className="summary-icon">
          <WalletIcon />
        </span>
        <div>
          <h2 className="summary-label">Current balance</h2>
          <p className={`summary-value num ${negative ? 'expense' : ''}`}>
            {formatMoney(balance)}
          </p>
          <p className="summary-note">
            Income minus expenses · {transaction_count}{' '}
            {transaction_count === 1 ? 'transaction' : 'transactions'}
          </p>
        </div>
      </article>

      <article className="summary-card income-card">
        <span className="summary-icon">
          <ArrowUpRightIcon />
        </span>
        <div>
          <h2 className="summary-label">Total income</h2>
          <p className="summary-value num">{formatMoney(total_income)}</p>
        </div>
      </article>

      <article className="summary-card expense-card">
        <span className="summary-icon">
          <ArrowDownRightIcon />
        </span>
        <div>
          <h2 className="summary-label">Total expenses</h2>
          <p className="summary-value num">{formatMoney(total_expenses)}</p>
        </div>
      </article>
    </section>
  )
}
