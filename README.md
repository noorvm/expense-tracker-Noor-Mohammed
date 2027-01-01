# 💰 Expense Tracker

A clean, responsive **Expense Tracker** web application built with **React + Vite** on the frontend. It is currently powered by browser **LocalStorage** for instant offline persistence, with a **FastAPI + PostgreSQL backend** actively in development to evolve this into a full-stack application.

> **Project Status:** Frontend is live and functional using LocalStorage. The **backend (FastAPI + PostgreSQL)** is currently **work in progress** to bring full-stack persistent storage, API integration, and multi-device support.

---

## 📌 Project Overview

The Expense Tracker helps users manage personal finances by recording income and expenses, organizing entries by category and date, searching and filtering history, and analyzing spending by month and category.

### Current Frontend Capabilities

- Add **income** and **expense** entries through a modal form
- Switch entry type (`Expense` / `Income`) and choose category pills inside the modal
- Automatically calculate **Current Balance**, **Total Income**, and **Total Expenses**
- View a **cash-flow ratio bar** showing percentage of income spent vs retained
- View **this month's spending** and **largest expense category** at a glance
- Browse transactions **grouped by date** (`Today`, `Yesterday`, or formatted date) with daily net totals
- **Search** transactions by description, category, or date
- **Filter** by type (`All` / `Income` / `Expenses`) and by category
- **Edit** existing transactions in place
- **Delete** transactions with an **Undo** toast notification
- View **Expense Analysis** broken down by **month** and by **category** (with totals, entry counts, and percentages)
- Automatically save data in browser **LocalStorage** (`transactions` key)
- Close open modals with the **`Escape`** key and auto-focus the description input when opening the form

---

## 🛠️ Tech Stack

### Frontend (Current)
- **React 19** — component-based UI using simple **`useState`** and **`useEffect`** hooks
- **Vite 8** — development server and production bundler
- **CSS3** — custom properties, Grid, Flexbox, responsive layout, and reduced-motion support
- **LocalStorage API** — client-side JSON persistence (key: `transactions`)
- **ESLint** — code quality and React hook rules

### Backend & Database (Work in Progress — Full-Stack Upgrade)
- **FastAPI** (Python) — REST API backend for handling transactions and business logic
- **PostgreSQL** — relational database for durable, multi-device transaction storage

---

## 📁 Project Structure

```text
Expense-Tracker/
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── main.jsx              # React entry point
│       ├── App.jsx               # Main state, LocalStorage sync, summary totals, toast, modals
│       ├── App.css               # Layout, ledger, filters, modals, toast, responsive styles
│       ├── index.css             # Theme tokens, typography, base resets
│       ├── utils/
│       │   └── format.js         # Currency/date formatting, categories, LocalStorage loader
│       └── components/
│           ├── Summary.jsx       # Balance, ratio bar, totals, action buttons, month glance card
│           ├── summary.css       # Styles for the balance rail / summary panel
│           ├── TransactionList.jsx   # Search, type/category filters, date-grouped ledger rows
│           ├── TransactionModal.jsx  # Add / Edit transaction modal form
│           ├── AnalysisModal.jsx     # Monthly & category expense breakdown modal
│           └── Icons.jsx             # Inline SVG icons and brand mark
├── backend/                      # Work in progress (FastAPI + PostgreSQL backend)
└── README.md
```

---

## ⚛️ Simple React Architecture

The frontend intentionally avoids complex hooks like `useMemo` and `useRef`. It relies only on:

- **`useState`** — manages `transactions`, modal visibility, active type (`income` / `expense`), `editId`, form inputs, filters, search query, and toast notifications
- **`useEffect`** — handles three focused side effects in `App.jsx`:
  1. Persisting `transactions` to `localStorage` whenever they change
  2. Closing open modals when the user presses `Escape`
  3. Auto-hiding the toast notification after a timeout (with cleanup)

All derived values — **income**, **expense**, **balance**, **this month's spending**, **top category**, **filtered & date-grouped transactions**, and **monthly / category analysis** — are computed directly with plain JavaScript during render. The description input uses the native HTML `autoFocus` attribute when the modal opens.

---

## ✨ Categories & Transaction Shape

### Available Categories

- **Income:** `Salary`, `Investments`, `Other`
- **Expense:** `Food`, `Transportation`, `Rent & Bills`, `Other`

### Transaction Object

```javascript
{
  id: "1767074400000",
  type: "expense",        // "income" or "expense"
  description: "Lunch",
  amount: 250,
  date: "2026-12-30",     // YYYY-MM-DD
  category: "Food"
}
```

---

## 🔄 How It Works (Current Frontend Flow)

### 1. App Initialization
1. On load, `loadStoredTransactions()` reads `'transactions'` from `localStorage`.
2. Saved JSON is parsed and validated into an array of transaction objects.
3. `App.jsx` calculates totals, this month's expense, and largest category, then renders `Summary` and `TransactionList`.

### 2. Add / Edit / Delete / Undo Flow

```text
User submits form (or clicks Edit / Delete)
        ↓
React state (transactions) is updated
        ↓
useEffect saves updated array to LocalStorage
        ↓
Summary totals, filters, date groups & analysis recalculate automatically
        ↓
Toast notification confirms action (with Undo option after delete)
```

- **Add:** Creates a new transaction with `id = Date.now().toString()` and prepends it to the list.
- **Edit:** Finds the entry by `id`, opens the modal with existing values pre-filled, and replaces the matching entry on submit.
- **Delete:** Removes the entry using `filter()` and displays a 5-second toast with **Undo**, which restores the entry to its original index if clicked.


## 🚧 Full-Stack Backend (Work in Progress)

This project is actively being upgraded into a full-stack application using **FastAPI** and **PostgreSQL** in the `backend/` folder.

### How the Full-Stack Architecture Will Work

```text
React Frontend (Vite)
        │
        │  HTTP / JSON Requests (GET, POST, PUT/PATCH, DELETE)
        ▼
FastAPI Backend (Python)
        │
        │  Validates data, handles business logic & SQL queries
        ▼
PostgreSQL Database
        │
        │  Stores transactions persistently across devices
        ▼
JSON Response ──► FastAPI ──► React updates UI state
```

1. **React Frontend** captures user actions (add, edit, delete, filter, and analysis views) and communicates with the backend over HTTP instead of relying solely on browser LocalStorage.
2. **FastAPI Backend** exposes REST API endpoints, validates incoming transaction payloads (type, description, amount, date, category), and executes database operations.
3. **PostgreSQL Database** acts as the persistent relational store for all transactions, enabling reliable storage beyond a single browser and laying the foundation for user accounts and multi-device sync.
4. **Live UI Sync** — once FastAPI returns the response, React updates its state so balances, grouped history, and expense analysis stay consistent with the database.

---

## ▶️ How to Run the Frontend

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm**

### Setup & Commands

```bash
cd frontend
npm install
npm run dev
```

Other available scripts inside `frontend/`:

```bash
npm run build     # Build for production
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint checks
```

---

## 🔮 Roadmap / Future Improvements

- Complete **FastAPI** backend API integration with the React frontend
- Persist and query transactions using **PostgreSQL**
- User authentication and per-user data isolation
- Export / import transactions as CSV
- Budget limits and overspending alerts
- Interactive charts and dark mode
- Multi-device synchronization

---

## 👨‍💻 Author

**Noor Mohammed**  
GitHub: [@noorvm](https://github.com/noorvm)

