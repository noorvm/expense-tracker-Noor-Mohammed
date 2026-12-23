import {
  formatCurrency,
  formatMonthLabel,
  getCurrentMonthKey
} from '../utils/format'
import { PlusIcon, MinusIcon, ChartIcon } from './Icons'
import './summary.css'

function Summary({
  balance,
  income,
  expense,
  thisMonthExpense,
  topCategory,
  onAddIncome,
  onAddExpense,
  onOpenAnalysis
}) {
  const isNegative = balance < 0
  const hasCashflow = income > 0 || expense > 0

  // Proportion of income spent vs retained (capped smoothly at 100%)
  const spentPct = income > 0 ? Math.min(100, Math.round((expense / income) * 100)) : expense > 0 ? 100 : 0
  const leftPct = income > 0 ? Math.max(0, 100 - spentPct) : 0

  let ratioCaption = 'Add an entry to see your cash flow'
  if (income > 0 && expense === 0) {
    ratioCaption = '100% of income retained so far'
  } else if (income > 0 && expense <= income) {
    ratioCaption = `${spentPct}% of income spent, ${leftPct}% remaining`
  } else if (income > 0 && expense > income) {
    ratioCaption = `Spending exceeds income by ${formatCurrency(expense - income)}`
  } else if (income === 0 && expense > 0) {
    ratioCaption = 'Expenses recorded without income yet'
  }

  const currentMonthName = formatMonthLabel(getCurrentMonthKey())

  return (
    <aside className="balance-rail" aria-label="Balance summary">
      <div className="balance-block">
        <p className="balance-label">Current balance</p>
        <p
          id="total-balance"
          className={`balance-amount tabular ${isNegative ? 'is-negative' : ''}`}
        >
          {formatCurrency(balance)}
        </p>

        <div className="ratio-wrap" aria-hidden="true">
          <div className="ratio-track">
            {hasCashflow && (
              <>
                <span
                  className="ratio-spent"
                  style={{ width: `${spentPct}%` }}
                />
                {income > 0 && spentPct < 100 && (
                  <span
                    className="ratio-left"
                    style={{ width: `${100 - spentPct}%` }}
                  />
                )}
              </>
            )}
          </div>
        </div>
        <p className="ratio-caption">{ratioCaption}</p>
      </div>

      <dl className="totals-list">
        <div className="totals-row">
          <dt>
            <span className="dot dot-income" aria-hidden="true" />
            Income
          </dt>
          <dd id="total-income" className="tabular is-income">
            {formatCurrency(income)}
          </dd>
        </div>
        <div className="totals-row">
          <dt>
            <span className="dot dot-expense" aria-hidden="true" />
            Expenses
          </dt>
          <dd id="total-expense" className="tabular is-expense">
            {formatCurrency(expense)}
          </dd>
        </div>
      </dl>

      <div className="rail-actions">
        <button
          id="btn-add-income"
          type="button"
          className="btn btn-income"
          onClick={onAddIncome}
        >
          <PlusIcon />
          <span>Add income</span>
        </button>

        <button
          id="btn-add-expense"
          type="button"
          className="btn btn-expense"
          onClick={onAddExpense}
        >
          <MinusIcon />
          <span>Add expense</span>
        </button>
      </div>

      <button
        id="analysis-btn"
        type="button"
        className="month-glance"
        onClick={onOpenAnalysis}
      >
        <div className="month-glance-head">
          <span className="month-glance-title">
            <ChartIcon />
            Monthly analysis
          </span>
          <span className="month-glance-action">Open</span>
        </div>
        <div className="month-glance-body">
          <span className="month-glance-label">{currentMonthName} spend</span>
          <span className="month-glance-value tabular">
            {formatCurrency(thisMonthExpense)}
          </span>
        </div>
        {topCategory && (
          <p className="month-glance-note">
            Largest category: {topCategory.name} ({formatCurrency(topCategory.total)})
          </p>
        )}
      </button>
    </aside>
  )
}

export default Summary
