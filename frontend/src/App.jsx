import { useEffect, useMemo, useRef, useState } from 'react'
import Summary from './components/Summary'
import TransactionList from './components/TransactionList'
import TransactionModal from './components/TransactionModal'
import AnalysisModal from './components/AnalysisModal'
import { BrandMark } from './components/Icons'
import {
  CATEGORIES,
  STORAGE_KEY,
  getCurrentMonthKey,
  getTodayISO,
  loadStoredTransactions
} from './utils/format'
import './App.css'

function App() {
  const [transactions, setTransactions] = useState(loadStoredTransactions)
  const [modalOpen, setModalOpen] = useState(false)
  const [analysisOpen, setAnalysisOpen] = useState(false)
  const [transactionType, setTransactionType] = useState('expense')
  const [editId, setEditId] = useState('')
  const [toast, setToast] = useState(null)
  const toastTimerRef = useRef(null)

  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    date: getTodayISO(),
    category: CATEGORIES.expense[0]
  })

  // Persist transactions to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [transactions])

  // Close open dialogs on Escape
  useEffect(() => {
    if (!modalOpen && !analysisOpen) return
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        setModalOpen(false)
        setAnalysisOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalOpen, analysisOpen])

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [])

  function showToast(message, undoItem = null) {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ message, undoItem })
    toastTimerRef.current = setTimeout(() => {
      setToast(null)
    }, undoItem ? 5000 : 3000)
  }

  function handleUndoDelete() {
    if (!toast?.undoItem) return
    const { item, index } = toast.undoItem
    setTransactions(prev => {
      if (prev.some(t => t.id === item.id)) return prev
      const next = [...prev]
      next.splice(Math.min(index, next.length), 0, item)
      return next
    })
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ message: 'Entry restored', undoItem: null })
    toastTimerRef.current = setTimeout(() => setToast(null), 2400)
  }

  // Derived summary metrics
  const { income, expense, balance, thisMonthExpense, topCategory } = useMemo(() => {
    const currentMonth = getCurrentMonthKey()
    let inc = 0
    let exp = 0
    let monthExp = 0
    const catTotals = {}

    for (const item of transactions) {
      if (item.type === 'income') {
        inc += item.amount
      } else {
        exp += item.amount
        if (item.date.startsWith(currentMonth)) {
          monthExp += item.amount
        }
        catTotals[item.category] = (catTotals[item.category] || 0) + item.amount
      }
    }

    let top = null
    for (const [name, total] of Object.entries(catTotals)) {
      if (!top || total > top.total) {
        top = { name, total }
      }
    }

    return {
      income: inc,
      expense: exp,
      balance: inc - exp,
      thisMonthExpense: monthExp,
      topCategory: top
    }
  }, [transactions])

  function openModal(type) {
    setTransactionType(type)
    setEditId('')
    setFormData({
      description: '',
      amount: '',
      date: getTodayISO(),
      category: CATEGORIES[type][0]
    })
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
  }

  function handleTypeSwitch(nextType) {
    setTransactionType(nextType)
    setFormData(prev => ({
      ...prev,
      category: CATEGORIES[nextType].includes(prev.category)
        ? prev.category
        : CATEGORIES[nextType][0]
    }))
  }

  function handleChange(e) {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const description = formData.description.trim()
    const amount = parseFloat(formData.amount)
    if (!description || !Number.isFinite(amount) || amount <= 0) return

    const itemData = {
      id: editId || Date.now().toString(),
      type: transactionType,
      description,
      amount,
      date: formData.date || getTodayISO(),
      category: formData.category
    }

    if (editId) {
      setTransactions(prev => prev.map(item => (item.id === editId ? itemData : item)))
      showToast('Changes saved')
    } else {
      setTransactions(prev => [itemData, ...prev])
      showToast(transactionType === 'income' ? 'Income saved' : 'Expense saved')
    }

    closeModal()
  }

  function deleteTransaction(id) {
    const index = transactions.findIndex(item => item.id === id)
    if (index === -1) return
    const item = transactions[index]
    setTransactions(prev => prev.filter(t => t.id !== id))
    showToast(`Deleted "${item.description}"`, { item, index })
  }

  function editTransaction(id) {
    const item = transactions.find(t => t.id === id)
    if (!item) return

    setTransactionType(item.type)
    setEditId(item.id)
    setFormData({
      description: item.description,
      amount: String(item.amount),
      date: item.date,
      category: item.category
    })
    setModalOpen(true)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <BrandMark />
          <h1>Expense Tracker</h1>
        </div>
        <p className="header-note">Saved locally in this browser</p>
      </header>

      <main className="workspace">
        <Summary
          balance={balance}
          income={income}
          expense={expense}
          thisMonthExpense={thisMonthExpense}
          topCategory={topCategory}
          onAddIncome={() => openModal('income')}
          onAddExpense={() => openModal('expense')}
          onOpenAnalysis={() => setAnalysisOpen(true)}
        />

        <TransactionList
          transactions={transactions}
          onEdit={editTransaction}
          onDelete={deleteTransaction}
          onAddIncome={() => openModal('income')}
          onAddExpense={() => openModal('expense')}
        />
      </main>

      <TransactionModal
        isOpen={modalOpen}
        isEditing={Boolean(editId)}
        transactionType={transactionType}
        formData={formData}
        onTypeChange={handleTypeSwitch}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />

      <AnalysisModal
        isOpen={analysisOpen}
        transactions={transactions}
        onClose={() => setAnalysisOpen(false)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span>{toast.message}</span>
          {toast.undoItem && (
            <button type="button" className="toast-undo" onClick={handleUndoDelete}>
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default App
