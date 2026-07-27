/* ==========================================================================
   SMART PERSONAL FINANCE MANAGEMENT SYSTEM - LOCAL STORAGE & DATA LAYER
   ========================================================================== */

const STORAGE_KEYS = {
  USERS: 'pfms_users',
  CURRENT_USER: 'pfms_session_user',
  SETTINGS: 'pfms_settings'
};

// Default Demo Data for the initial demo user
const DEFAULT_BUDGETS = {
  'Food & Dining': 500,
  'Housing & Utilities': 1200,
  'Transportation': 300,
  'Entertainment': 200,
  'Shopping': 250,
  'Health & Medical': 150
};

const DEFAULT_TRANSACTIONS = [
  {
    id: 'tx-101',
    title: 'Monthly Salary',
    amount: 4500,
    type: 'income',
    category: 'Salary',
    date: '2026-07-01',
    notes: 'Direct deposit from Tech Corp'
  },
  {
    id: 'tx-102',
    title: 'Apartment Rent',
    amount: 1100,
    type: 'expense',
    category: 'Housing & Utilities',
    date: '2026-07-03',
    notes: 'July rent payment'
  },
  {
    id: 'tx-103',
    title: 'Supermarket Grocery',
    amount: 145.50,
    type: 'expense',
    category: 'Food & Dining',
    date: '2026-07-05',
    notes: 'Weekly fresh groceries'
  },
  {
    id: 'tx-104',
    title: 'Freelance Design Work',
    amount: 750,
    type: 'income',
    category: 'Freelance',
    date: '2026-07-10',
    notes: 'UI Design project for Client'
  },
  {
    id: 'tx-105',
    title: 'Electric & Power Bill',
    amount: 85.20,
    type: 'expense',
    category: 'Housing & Utilities',
    date: '2026-07-12',
    notes: 'Electricity bill'
  },
  {
    id: 'tx-106',
    title: 'Dinner with Friends',
    amount: 65.00,
    type: 'expense',
    category: 'Food & Dining',
    date: '2026-07-15',
    notes: 'Bistro restaurant'
  },
  {
    id: 'tx-107',
    title: 'Gas / Fuel refill',
    amount: 55.00,
    type: 'expense',
    category: 'Transportation',
    date: '2026-07-18',
    notes: 'Car tank refill'
  },
  {
    id: 'tx-108',
    title: 'Movie Tickets & Snacks',
    amount: 38.00,
    type: 'expense',
    category: 'Entertainment',
    date: '2026-07-22',
    notes: 'IMAX movie night'
  }
];

const DEFAULT_SETTINGS = {
  currency: 'USD',
  currencySymbol: '$',
  theme: 'dark'
};

const CURRENCIES = {
  USD: { symbol: '$', name: 'US Dollar (USD)' },
  EUR: { symbol: '€', name: 'Euro (EUR)' },
  GBP: { symbol: '£', name: 'British Pound (GBP)' },
  INR: { symbol: '₹', name: 'Indian Rupee (INR)' },
  CAD: { symbol: 'C$', name: 'Canadian Dollar (CAD)' },
  AUD: { symbol: 'A$', name: 'Australian Dollar (AUD)' }
};

const CATEGORY_ICONS = {
  'Salary': 'fa-briefcase',
  'Freelance': 'fa-laptop-code',
  'Investments': 'fa-chart-line',
  'Gift / Bonus': 'fa-gift',
  'Food & Dining': 'fa-utensils',
  'Housing & Utilities': 'fa-house',
  'Transportation': 'fa-car',
  'Entertainment': 'fa-film',
  'Shopping': 'fa-bag-shopping',
  'Health & Medical': 'fa-heart-pulse',
  'Other': 'fa-circle-nodes'
};

// Data Helper Functions - User Scoped
class DataStore {
  static getUserTxKey() {
    const user = Auth.getCurrentUser();
    return user ? `pfms_tx_${user.id}` : 'pfms_transactions_guest';
  }

  static getUserBudgetKey() {
    const user = Auth.getCurrentUser();
    return user ? `pfms_budgets_${user.id}` : 'pfms_budgets_guest';
  }

  static init() {
    const user = Auth.getCurrentUser();
    const txKey = this.getUserTxKey();
    const budgetKey = this.getUserBudgetKey();

    // If initial demo user (alex@example.com / u-1), populate demo data
    if (user && user.id === 'u-1') {
      if (!localStorage.getItem(txKey)) {
        localStorage.setItem(txKey, JSON.stringify(DEFAULT_TRANSACTIONS));
      }
      if (!localStorage.getItem(budgetKey)) {
        localStorage.setItem(budgetKey, JSON.stringify(DEFAULT_BUDGETS));
      }
    } else {
      // New users start with fresh state if not initialized
      if (!localStorage.getItem(txKey)) {
        localStorage.setItem(txKey, JSON.stringify([]));
      }
      if (!localStorage.getItem(budgetKey)) {
        localStorage.setItem(budgetKey, JSON.stringify(DEFAULT_BUDGETS));
      }
    }

    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
  }

  // Transactions CRUD
  static getTransactions() {
    this.init();
    const txKey = this.getUserTxKey();
    return JSON.parse(localStorage.getItem(txKey)) || [];
  }

  static saveTransactions(transactions) {
    const txKey = this.getUserTxKey();
    localStorage.setItem(txKey, JSON.stringify(transactions));
  }

  static addTransaction(tx) {
    const transactions = this.getTransactions();
    transactions.unshift(tx);
    this.saveTransactions(transactions);
    return tx;
  }

  static updateTransaction(updatedTx) {
    let transactions = this.getTransactions();
    transactions = transactions.map(t => t.id === updatedTx.id ? updatedTx : t);
    this.saveTransactions(transactions);
  }

  static deleteTransaction(id) {
    let transactions = this.getTransactions();
    transactions = transactions.filter(t => t.id !== id);
    this.saveTransactions(transactions);
  }

  // Budgets CRUD
  static getBudgets() {
    this.init();
    const budgetKey = this.getUserBudgetKey();
    return JSON.parse(localStorage.getItem(budgetKey)) || DEFAULT_BUDGETS;
  }

  static saveBudgets(budgets) {
    const budgetKey = this.getUserBudgetKey();
    localStorage.setItem(budgetKey, JSON.stringify(budgets));
  }

  static updateBudgetCategory(category, newLimit) {
    const budgets = this.getBudgets();
    budgets[category] = parseFloat(newLimit) || 0;
    this.saveBudgets(budgets);
  }

  // Settings
  static getSettings() {
    this.init();
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)) || DEFAULT_SETTINGS;
  }

  static saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  // Reset or Load Sample Data
  static resetData() {
    const txKey = this.getUserTxKey();
    const budgetKey = this.getUserBudgetKey();
    localStorage.setItem(txKey, JSON.stringify([]));
    localStorage.setItem(budgetKey, JSON.stringify(DEFAULT_BUDGETS));
  }

  static loadSampleData() {
    const txKey = this.getUserTxKey();
    const budgetKey = this.getUserBudgetKey();
    localStorage.setItem(txKey, JSON.stringify(DEFAULT_TRANSACTIONS));
    localStorage.setItem(budgetKey, JSON.stringify(DEFAULT_BUDGETS));
  }
}

// Utility Formatter Functions
function formatCurrency(amount, symbol = '$') {
  const num = parseFloat(amount) || 0;
  return `${symbol}${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatDate(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
