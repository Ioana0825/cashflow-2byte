// /api/transactions and /api/summary calls
import { request } from './client'

// Newest first
export function getTransactions() {
  return request('/transactions')
}

// `data` = { type, amount, category, date, description }
export function createTransaction(data) {
  return request('/transactions', { method: 'POST', body: data })
}

export function updateTransaction(id, data) {
  return request(`/transactions/${encodeURIComponent(id)}`, { method: 'PUT', body: data })
}

export function deleteTransaction(id) {
  return request(`/transactions/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

// { total_income, total_expenses, balance, transaction_count, by_category }
export function getSummary() {
  return request('/summary')
}

// [{ month: "2026-11", income, expenses, balance }], oldest first, only months with data
export function getMonthlySummary() {
  return request('/summary/monthly')
}
