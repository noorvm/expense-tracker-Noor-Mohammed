import { useEffect, useRef } from 'react'
import { CATEGORIES } from '../utils/format'
import { CloseIcon } from './Icons'

function TransactionModal({
  isOpen,
  isEditing,
  transactionType,
  formData,
  onTypeChange,
  onChange,
  onSubmit,
  onClose
}) {
  const descriptionRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        descriptionRef.current?.focus()
      }, 40)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  if (!isOpen) return null

  const heading = isEditing
    ? 'Edit entry'
    : transactionType === 'income'
      ? 'Add income'
      : 'Add expense'

  const submitLabel = isEditing
    ? 'Save changes'
    : transactionType === 'income'
      ? 'Save income'
      : 'Save expense'

  return (
    <div
      id="modal-container"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-sheet">
        <div className="modal-head">
          <h2 id="modal-heading">{heading}</h2>
          <button
            type="button"
            id="btn-close-modal"
            className="modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </button>
        </div>

        <form id="transaction-form" className="modal-form" onSubmit={onSubmit}>
          <div className="type-switch" role="radiogroup" aria-label="Entry type">
            <button
              type="button"
              role="radio"
              aria-checked={transactionType === 'expense'}
              className={`type-switch-btn ${
                transactionType === 'expense' ? 'is-expense-active' : ''
              }`}
              onClick={() => onTypeChange('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={transactionType === 'income'}
              className={`type-switch-btn ${
                transactionType === 'income' ? 'is-income-active' : ''
              }`}
              onClick={() => onTypeChange('income')}
            >
              Income
            </button>
          </div>

          <div className="field">
            <label htmlFor="description">Description</label>
            <input
              ref={descriptionRef}
              type="text"
              id="description"
              name="description"
              placeholder={
                transactionType === 'income'
                  ? 'e.g. Monthly salary, freelance project'
                  : 'e.g. Groceries, metro card, electricity bill'
              }
              value={formData.description}
              onChange={onChange}
              maxLength={120}
              required
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label htmlFor="amount">Amount</label>
              <div className="amount-input-wrap">
                <span className="currency-prefix" aria-hidden="true">
                  ₹
                </span>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  className="tabular"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="date">Date</label>
              <input
                type="date"
                id="date"
                name="date"
                className="tabular"
                value={formData.date}
                onChange={onChange}
                required
              />
            </div>
          </div>

          <div className="field">
            <span className="field-label-text" id="category-group-label">
              Category
            </span>
            <div
              className="category-choices"
              role="radiogroup"
              aria-labelledby="category-group-label"
            >
              {CATEGORIES[transactionType].map(category => {
                const selected = formData.category === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`category-choice ${
                      selected
                        ? transactionType === 'income'
                          ? 'is-selected-income'
                          : 'is-selected-expense'
                        : ''
                    }`}
                    onClick={() =>
                      onChange({ target: { name: 'category', value: category } })
                    }
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              id="submit-btn"
              className={`btn ${
                transactionType === 'income' ? 'btn-income' : 'btn-expense'
              }`}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default TransactionModal
