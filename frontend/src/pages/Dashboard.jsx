// Dashboard (F08): totals, charts and recent transactions; reloads on dataVersion (F09)
import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'

import { getMonthlySummary, getSummary, getTransactions } from '../api/transactions'
import CategoryChart from '../components/CategoryChart'
import { FormAlert } from '../components/FormFields'
import IncomeExpensesChart from '../components/IncomeExpensesChart'
import { AlertIcon, ArrowRightIcon, InboxIcon, PlusIcon } from '../components/Icons'
import SummaryCards from '../components/SummaryCards'
import TransactionList from '../components/TransactionList'
import { useAuth } from '../context/AuthContext'
import { greeting, nameFromEmail } from '../utils/format'
import './pages.css'

const RECENT_COUNT = 5

// "Thursday, November 26"
const todayLabel = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())

export default function Dashboard() {
  const { user } = useAuth()
  const { openEditor, confirmDelete, dataVersion } = useOutletContext()

  const [summary, setSummary] = useState(null)
  const [monthly, setMonthly] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0) // bump to reload

  useEffect(() => {
    let cancelled = false
    Promise.all([getSummary(), getMonthlySummary(), getTransactions()])
      .then(([summaryData, monthlyData, transactions]) => {
        if (cancelled) return
        setSummary(summaryData)
        setMonthly(monthlyData)
        setRecent(transactions.slice(0, RECENT_COUNT))
      })
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false))

    // Ignore late answers after unmount
    return () => {
      cancelled = true
    }
  }, [dataVersion, retry])

  const name = nameFromEmail(user.email)

  return (
    <>
      <header className="page-head">
        <div>
          <span className="eyebrow">{todayLabel}</span>
          <h1>
            {greeting()}
            {name && `, ${name}`}
          </h1>
          <p className="page-sub">Here&apos;s where your money stands.</p>
        </div>
      </header>

      {loading && (
        <div className="loading-box">
          <div className="spinner" role="status" aria-label="Loading" />
        </div>
      )}

      {!loading && error && (
        <div className="load-error">
          <FormAlert icon={AlertIcon}>{error}</FormAlert>
          <button type="button" className="btn btn-outline" onClick={() => {
              setLoading(true)
              setError('')
              setRetry((n) => n + 1)
            }}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && summary && (
        <>
          <SummaryCards summary={summary} />

          <div className="charts-row">
            <IncomeExpensesChart months={monthly} />
            <CategoryChart
              byCategory={summary.by_category}
              totalExpenses={summary.total_expenses}
            />
          </div>

          <section className="panel panel-section" aria-labelledby="recent-title">
            <div className="panel-head">
              <h2 id="recent-title">Recent transactions</h2>
              {recent.length > 0 && (
                <Link to="/transactions" className="link-arrow">
                  View all <ArrowRightIcon />
                </Link>
              )}
            </div>

            {recent.length === 0 ? (
              <div className="empty-state">
                <InboxIcon />
                <h3>No transactions yet</h3>
                <p>Add your first income or expense to see your balance here.</p>
                <button type="button" className="btn btn-gold" onClick={() => openEditor()}>
                  <PlusIcon /> Add a transaction
                </button>
              </div>
            ) : (
              <TransactionList transactions={recent} onEdit={openEditor} onDelete={confirmDelete} />
            )}
          </section>
        </>
      )}
    </>
  )
}
