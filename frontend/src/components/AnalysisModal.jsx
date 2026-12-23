import { useMemo } from 'react'
import { formatCurrency, formatMonthLabel } from '../utils/format'
import { CloseIcon } from './Icons'

function AnalysisModal({ isOpen, transactions, onClose }) {
  const { monthlyRows, maxMonth, categoryRows, totalExpense } = useMemo(() => {
    const expenses = transactions.filter(item => item.type === 'expense')
    const byMonth = {}
    const byCategory = {}
    let sum = 0

    for (const item of expenses) {
      sum += item.amount
      const monthKey = item.date.slice(0, 7)
      byMonth[monthKey] = (byMonth[monthKey] || 0) + item.amount

      if (!byCategory[item.category]) {
        byCategory[item.category] = { name: item.category, total: 0, count: 0 }
      }
      byCategory[item.category].total += item.amount
      byCategory[item.category].count += 1
    }

    const mRows = Object.keys(byMonth)
      .sort()
      .reverse()
      .map(key => ({ key, label: formatMonthLabel(key), total: byMonth[key] }))

    const cRows = Object.values(byCategory).sort((a, b) => b.total - a.total)

    return {
      monthlyRows: mRows,
      maxMonth: mRows.reduce((max, r) => Math.max(max, r.total), 0),
      categoryRows: cRows,
      totalExpense: sum
    }
  }, [transactions])

  if (!isOpen) return null

  return (
    <div
      id="analysis-modal-container"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analysis-heading"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-sheet modal-sheet-wide">
        <div className="modal-head">
          <h2 id="analysis-heading">Expense analysis</h2>
          <button
            type="button"
            id="btn-close-analysis"
            className="modal-close"
            onClick={onClose}
            aria-label="Close analysis"
          >
            <CloseIcon />
          </button>
        </div>

        {monthlyRows.length === 0 ? (
          <div className="analysis-empty">
            <p>
              No expenses recorded yet. Once you add an expense, monthly totals
              and category shares will appear here.
            </p>
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Back to ledger
            </button>
          </div>
        ) : (
          <div className="analysis-body">
            <div className="analysis-section">
              <div className="analysis-section-head">
                <h3>By month</h3>
                <span className="analysis-meta tabular">
                  {formatCurrency(totalExpense)} total
                </span>
              </div>

              <ul id="monthly-list" className="bar-list">
                {monthlyRows.map(row => {
                  const pct = maxMonth > 0 ? Math.max(4, (row.total / maxMonth) * 100) : 0
                  return (
                    <li key={row.key} className="bar-item">
                      <div className="bar-item-head">
                        <span className="bar-item-name">{row.label}</span>
                        <span className="bar-item-value tabular is-expense">
                          -{formatCurrency(row.total)}
                        </span>
                      </div>
                      <div className="bar-track" aria-hidden="true">
                        <span className="bar-fill is-month" style={{ width: `${pct}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="analysis-section">
              <div className="analysis-section-head">
                <h3>By category</h3>
                <span className="analysis-meta">
                  {categoryRows.length} {categoryRows.length === 1 ? 'category' : 'categories'}
                </span>
              </div>

              <ul className="bar-list">
                {categoryRows.map(row => {
                  const share = totalExpense > 0 ? Math.round((row.total / totalExpense) * 100) : 0
                  const barWidth = totalExpense > 0 ? Math.max(4, (row.total / totalExpense) * 100) : 0
                  return (
                    <li key={row.name} className="bar-item">
                      <div className="bar-item-head">
                        <span className="bar-item-name">
                          {row.name}
                          <span className="bar-item-sub">
                            {row.count} {row.count === 1 ? 'entry' : 'entries'}
                          </span>
                        </span>
                        <span className="bar-item-value tabular">
                          {formatCurrency(row.total)}{' '}
                          <span className="bar-item-share">{share}%</span>
                        </span>
                      </div>
                      <div className="bar-track" aria-hidden="true">
                        <span className="bar-fill is-category" style={{ width: `${barWidth}%` }} />
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AnalysisModal
