import { useMemo, useState } from 'react'
import {
  CATEGORIES,
  formatDateGroupLabel,
  formatSignedCurrency,
  getCategoryTone
} from '../utils/format'
import { EditIcon, SearchIcon, TrashIcon } from './Icons'

const ALL_CATEGORIES = Array.from(
  new Set([...CATEGORIES.expense, ...CATEGORIES.income])
)

function TransactionList({
  transactions,
  onEdit,
  onDelete,
  onAddIncome,
  onAddExpense
}) {
  const [typeFilter, setTypeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [query, setQuery] = useState('')

  const availableCategories = useMemo(() => {
    if (typeFilter === 'all') return ALL_CATEGORIES
    return CATEGORIES[typeFilter]
  }, [typeFilter])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions
      .filter(item => {
        if (typeFilter !== 'all' && item.type !== typeFilter) return false
        if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
        if (q) {
          const hay = `${item.description} ${item.category} ${item.date}`.toLowerCase()
          if (!hay.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date)
        return String(b.id).localeCompare(String(a.id))
      })
  }, [transactions, typeFilter, categoryFilter, query])

  // Group filtered entries by ISO date so the ledger scans cleanly
  const grouped = useMemo(() => {
    const groups = []
    let current = null
    for (const item of filtered) {
      if (!current || current.date !== item.date) {
        current = { date: item.date, items: [], net: 0 }
        groups.push(current)
      }
      current.items.push(item)
      current.net += item.type === 'income' ? item.amount : -item.amount
    }
    return groups
  }, [filtered])

  function handleTypeChange(nextType) {
    setTypeFilter(nextType)
    if (
      nextType !== 'all' &&
      categoryFilter !== 'all' &&
      !CATEGORIES[nextType].includes(categoryFilter)
    ) {
      setCategoryFilter('all')
    }
  }

  function resetFilters() {
    setTypeFilter('all')
    setCategoryFilter('all')
    setQuery('')
  }

  const hasActiveFilters =
    typeFilter !== 'all' || categoryFilter !== 'all' || query.trim() !== ''

  const countLabel =
    filtered.length === 1 ? '1 entry' : `${filtered.length} entries`

  return (
    <section className="ledger-sheet" aria-labelledby="ledger-heading">
      <div className="ledger-head">
        <div className="ledger-title-group">
          <h2 id="ledger-heading">Transactions</h2>
          {transactions.length > 0 && (
            <span className="ledger-count tabular">{countLabel}</span>
          )}
        </div>

        <div className="segment-group" role="tablist" aria-label="Filter by type">
          {[
            { value: 'all', label: 'All' },
            { value: 'income', label: 'Income' },
            { value: 'expense', label: 'Expenses' }
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={typeFilter === opt.value}
              className={`segment-btn ${typeFilter === opt.value ? 'is-active' : ''}`}
              onClick={() => handleTypeChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {transactions.length > 0 && (
        <div className="ledger-filters">
          <div className="search-field">
            <SearchIcon />
            <label htmlFor="ledger-search" className="sr-only">
              Search transactions
            </label>
            <input
              id="ledger-search"
              type="search"
              placeholder="Search description or category"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>

          <div className="select-wrap">
            <label htmlFor="ledger-category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="ledger-category-filter"
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
            >
              <option value="all">All categories</option>
              {availableCategories.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="ledger-empty">
          <h3>Your ledger is empty</h3>
          <p>
            Record a salary deposit, grocery bill, or rent payment to start
            tracking your balance. Everything saves automatically in this
            browser.
          </p>
          <div className="ledger-empty-actions">
            <button type="button" className="btn btn-income" onClick={onAddIncome}>
              Add income
            </button>
            <button type="button" className="btn btn-outline" onClick={onAddExpense}>
              Add expense
            </button>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="ledger-empty">
          <h3>No matching entries</h3>
          <p>
            Nothing matches your current search or filters. Clear them to see
            all {transactions.length} saved entries.
          </p>
          {hasActiveFilters && (
            <button type="button" className="btn btn-outline" onClick={resetFilters}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div id="transaction-list" className="ledger-groups">
          {grouped.map(group => (
            <div key={group.date} className="ledger-group">
              <div className="ledger-date-row">
                <span className="ledger-date-label">
                  {formatDateGroupLabel(group.date)}
                </span>
                <span
                  className={`ledger-date-net tabular ${
                    group.net > 0 ? 'is-income' : group.net < 0 ? 'is-expense' : ''
                  }`}
                >
                  {group.net === 0
                    ? '₹0.00'
                    : formatSignedCurrency(group.net, group.net >= 0 ? 'income' : 'expense')}
                </span>
              </div>

              <ul className="ledger-rows">
                {group.items.map(item => {
                  const tone = getCategoryTone(item.category, item.type)
                  return (
                    <li
                      key={item.id}
                      className={`ledger-row transaction-item ${item.type}`}
                    >
                      <div className="row-main">
                        <span className="row-description">{item.description}</span>
                        <span className={`category-pill ${tone}`}>
                          {item.category}
                        </span>
                      </div>

                      <div className="row-right">
                        <span
                          className={`row-amount tabular ${
                            item.type === 'income' ? 'is-income' : 'is-expense'
                          }`}
                        >
                          {formatSignedCurrency(item.amount, item.type)}
                        </span>

                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-action"
                            onClick={() => onEdit(item.id)}
                            aria-label={`Edit ${item.description}`}
                            title="Edit"
                          >
                            <EditIcon />
                          </button>
                          <button
                            type="button"
                            className="icon-action is-delete"
                            onClick={() => onDelete(item.id)}
                            aria-label={`Delete ${item.description}`}
                            title="Delete"
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default TransactionList
