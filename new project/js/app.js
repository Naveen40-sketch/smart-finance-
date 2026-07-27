/* ==========================================================================
   SMART PERSONAL FINANCE MANAGEMENT SYSTEM - MAIN APP CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize DataStore
  DataStore.init();

  // Page Routing & Auth Check
  if (document.body.classList.contains('page-dashboard')) {
    Auth.checkAuthAndRedirect('dashboard');
    App.initDashboard();
  } else if (document.body.classList.contains('page-auth')) {
    Auth.checkAuthAndRedirect('auth');
    App.initAuth();
  }
});

class App {
  static currentTab = 'overview';
  static editingTxId = null;

  /* ------------------------------------------------------------------------
     1. AUTH PAGE INITIALIZATION (INDEX.HTML)
     ------------------------------------------------------------------------ */
  static initAuth() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabBtns = document.querySelectorAll('.auth-tab-btn');

    // Tab Switcher between Login & Register
    tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        tabBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');

        const targetForm = e.target.dataset.form;
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        document.getElementById(targetForm + 'Form').classList.add('active');
      });
    });

    // Login Form Submit
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim();
      const password = document.getElementById('loginPassword').value.trim();

      if (!email || !password) {
        App.showToast('Please enter both email and password.', 'error');
        return;
      }

      const res = Auth.login(email, password);
      if (res.success) {
        App.showToast('Login successful! Redirecting...', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } else {
        App.showToast(res.message, 'error');
      }
    });

    // Register Form Submit
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const password = document.getElementById('regPassword').value.trim();
      const confirmPassword = document.getElementById('regConfirmPassword').value.trim();

      if (!name || !email || !password) {
        App.showToast('Please fill out all required fields.', 'error');
        return;
      }

      if (password.length < 6) {
        App.showToast('Password must be at least 6 characters.', 'warning');
        return;
      }

      if (password !== confirmPassword) {
        App.showToast('Passwords do not match.', 'error');
        return;
      }

      const res = Auth.register(name, email, password);
      if (res.success) {
        App.showToast('Account created successfully! Redirecting...', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } else {
        App.showToast(res.message, 'error');
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. DASHBOARD INITIALIZATION (DASHBOARD.HTML)
     ------------------------------------------------------------------------ */
  static initDashboard() {
    this.applySettingsTheme();
    this.loadUserProfileHeader();
    this.setupNavigation();
    this.setupEventListeners();
    this.refreshAllViews();
  }

  static applySettingsTheme() {
    const settings = DataStore.getSettings();
    document.documentElement.setAttribute('data-theme', settings.theme || 'dark');
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.innerHTML = settings.theme === 'light' ? '<i class="fa-solid fa-moon"></i>' : '<i class="fa-solid fa-sun"></i>';
    }
  }

  static loadUserProfileHeader() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const userNameEls = document.querySelectorAll('.user-name-display');
    const userEmailEls = document.querySelectorAll('.user-email-display');
    const avatarEls = document.querySelectorAll('.user-avatar-initials');

    const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) : 'U';

    userNameEls.forEach(el => el.textContent = user.name);
    userEmailEls.forEach(el => el.textContent = user.email);
    avatarEls.forEach(el => el.textContent = initials);

    // Fill profile settings form
    const pName = document.getElementById('profName');
    const pEmail = document.getElementById('profEmail');
    if (pName && pEmail) {
      pName.value = user.name;
      pEmail.value = user.email;
    }
  }

  static setupNavigation() {
    const navItems = document.querySelectorAll('.sidebar .nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        const tabKey = item.dataset.tab;
        if (!tabKey) return;

        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');

        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
        const targetPane = document.getElementById(`tab-${tabKey}`);
        if (targetPane) targetPane.classList.add('active');

        this.currentTab = tabKey;
        
        // Mobile sidebar close on nav
        document.querySelector('.sidebar').classList.remove('active');

        // Refresh charts if opening reports tab
        if (tabKey === 'reports') {
          FinancialCharts.updateAllCharts(DataStore.getTransactions());
        }
      });
    });

    // Mobile Sidebar Toggle
    const mobileToggle = document.getElementById('mobileToggleBtn');
    if (mobileToggle) {
      mobileToggle.addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('active');
      });
    }

    // Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        Auth.logout();
      });
    }
  }

  static setupEventListeners() {
    // Theme Toggle
    const themeBtn = document.getElementById('themeToggleBtn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const settings = DataStore.getSettings();
        settings.theme = settings.theme === 'dark' ? 'light' : 'dark';
        DataStore.saveSettings(settings);
        this.applySettingsTheme();
        FinancialCharts.updateAllCharts(DataStore.getTransactions());
      });
    }

    // Modal Trigger Buttons
    document.querySelectorAll('.open-add-tx-modal').forEach(btn => {
      btn.addEventListener('click', () => {
        this.openTransactionModal();
      });
    });

    const closeModalBtn = document.getElementById('closeTxModal');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => this.closeTransactionModal());
    }

    const closeBudgetModalBtn = document.getElementById('closeBudgetModal');
    if (closeBudgetModalBtn) {
      closeBudgetModalBtn.addEventListener('click', () => this.closeBudgetModal());
    }

    // Transaction Form Submit (Add / Edit)
    const txForm = document.getElementById('transactionForm');
    if (txForm) {
      txForm.addEventListener('submit', (e) => this.handleTransactionSubmit(e));
    }

    // Budget Form Submit (Edit Budget Limit)
    const budgetForm = document.getElementById('budgetForm');
    if (budgetForm) {
      budgetForm.addEventListener('submit', (e) => this.handleBudgetSubmit(e));
    }

    // Search and Filters
    const searchInput = document.getElementById('txSearchInput');
    const typeFilter = document.getElementById('txTypeFilter');
    const categoryFilter = document.getElementById('txCategoryFilter');

    if (searchInput) searchInput.addEventListener('input', () => this.renderTransactionsTable());
    if (typeFilter) typeFilter.addEventListener('change', () => this.renderTransactionsTable());
    if (categoryFilter) categoryFilter.addEventListener('change', () => this.renderTransactionsTable());

    // Currency Switcher
    const currencySelect = document.getElementById('currencySelect');
    if (currencySelect) {
      const settings = DataStore.getSettings();
      currencySelect.value = settings.currency || 'USD';
      currencySelect.addEventListener('change', (e) => {
        const selected = e.target.value;
        const symbol = CURRENCIES[selected] ? CURRENCIES[selected].symbol : '$';
        const newSettings = { ...DataStore.getSettings(), currency: selected, currencySymbol: symbol };
        DataStore.saveSettings(newSettings);
        this.refreshAllViews();
        App.showToast(`Currency updated to ${selected} (${symbol})`, 'success');
      });
    }

    // Profile Settings Form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('profName').value.trim();
        const email = document.getElementById('profEmail').value.trim();
        const currentPass = document.getElementById('profCurrentPass').value;
        const newPass = document.getElementById('profNewPass').value;

        if (!currentPass) {
          App.showToast('Please enter your current password to save changes.', 'warning');
          return;
        }

        const res = Auth.updateProfile(name, email, currentPass, newPass || null);
        if (res.success) {
          App.showToast('Profile updated successfully!', 'success');
          this.loadUserProfileHeader();
          document.getElementById('profCurrentPass').value = '';
          document.getElementById('profNewPass').value = '';
        } else {
          App.showToast(res.message, 'error');
        }
      });
    }

    // Load Sample Data Button
    const loadSampleBtn = document.getElementById('loadSampleBtn');
    if (loadSampleBtn) {
      loadSampleBtn.addEventListener('click', () => {
        if (confirm('Load sample transactions and budgets for demonstration?')) {
          DataStore.loadSampleData();
          this.refreshAllViews();
          App.showToast('Sample data loaded successfully!', 'success');
        }
      });
    }

    // Export Excel Buttons
    const exportExcelBtn = document.getElementById('exportExcelBtn');
    const exportExcelBtnTable = document.getElementById('exportExcelBtnTable');

    if (exportExcelBtn) {
      exportExcelBtn.addEventListener('click', () => this.exportTransactionsExcel());
    }
    if (exportExcelBtnTable) {
      exportExcelBtnTable.addEventListener('click', () => this.exportTransactionsExcel());
    }

    // Reset / Clear Data Button
    const resetDataBtn = document.getElementById('resetDataBtn');
    if (resetDataBtn) {
      resetDataBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all your transactions and reset your state?')) {
          DataStore.resetData();
          this.refreshAllViews();
          App.showToast('All your data has been cleared.', 'info');
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. DATA & VIEW REFRESHING LOGIC
     ------------------------------------------------------------------------ */
  static refreshAllViews() {
    const transactions = DataStore.getTransactions();
    const settings = DataStore.getSettings();

    this.renderFinancialMetrics(transactions, settings.currencySymbol);
    this.renderRecentTransactions(transactions, settings.currencySymbol);
    this.renderTransactionsTable();
    this.renderBudgets(transactions, settings.currencySymbol);
    FinancialCharts.updateAllCharts(transactions);
  }

  static renderFinancialMetrics(transactions, symbol) {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
      const amt = parseFloat(t.amount) || 0;
      if (t.type === 'income') totalIncome += amt;
      else if (t.type === 'expense') totalExpense += amt;
    });

    const totalBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1) : '0';

    const balEl = document.getElementById('metricBalance');
    const incEl = document.getElementById('metricIncome');
    const expEl = document.getElementById('metricExpense');
    const savEl = document.getElementById('metricSavingsRate');

    if (balEl) balEl.textContent = formatCurrency(totalBalance, symbol);
    if (incEl) incEl.textContent = formatCurrency(totalIncome, symbol);
    if (expEl) expEl.textContent = formatCurrency(totalExpense, symbol);
    if (savEl) savEl.textContent = `${savingsRate}%`;
  }

  static renderRecentTransactions(transactions, symbol) {
    const container = document.getElementById('recentTxList');
    if (!container) return;

    const recent = transactions.slice(0, 5);
    if (recent.length === 0) {
      container.innerHTML = `
        <div class="empty-state" style="padding: 2.5rem 1rem;">
          <i class="fa-solid fa-hand-holding-dollar" style="font-size: 2.5rem; color: var(--primary);"></i>
          <h4 style="margin: 0.5rem 0 0.25rem;">No transactions added yet</h4>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 1rem;">Start by entering your Salary or Income details.</p>
          <button class="btn btn-primary btn-sm" onclick="App.openQuickSalaryModal()">
            <i class="fa-solid fa-plus"></i> Add Monthly Salary
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = recent.map(t => {
      const icon = CATEGORY_ICONS[t.category] || 'fa-circle-nodes';
      const isIncome = t.type === 'income';
      const sign = isIncome ? '+' : '-';
      const amtClass = isIncome ? 'amount-income' : 'amount-expense';

      return `
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 0; border-bottom: var(--glass-border);">
          <div style="display: flex; align-items: center; gap: 0.85rem;">
            <div style="width: 40px; height: 40px; border-radius: var(--radius-sm); background: var(--bg-input); display: flex; align-items: center; justify-content: center; font-size: 1.1rem; color: var(--primary);">
              <i class="fa-solid ${icon}"></i>
            </div>
            <div>
              <div style="font-weight: 600; font-size: 0.95rem;">${t.title}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">${formatDate(t.date)} &bull; ${t.category}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 1rem;">
            <div class="${amtClass}" style="font-size: 1rem;">
              ${sign}${formatCurrency(t.amount, symbol)}
            </div>
            <div class="action-btns">
              <button class="btn-icon" onclick="App.editTransaction('${t.id}')" title="Edit Entry"><i class="fa-solid fa-pen"></i></button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  static renderTransactionsTable() {
    const tableBody = document.getElementById('txTableBody');
    if (!tableBody) return;

    let transactions = DataStore.getTransactions();
    const settings = DataStore.getSettings();
    const symbol = settings.currencySymbol;

    // Filters
    const searchQuery = document.getElementById('txSearchInput')?.value.toLowerCase() || '';
    const typeFilter = document.getElementById('txTypeFilter')?.value || 'all';
    const categoryFilter = document.getElementById('txCategoryFilter')?.value || 'all';

    transactions = transactions.filter(t => {
      const matchesSearch = t.title.toLowerCase().includes(searchQuery) || (t.notes && t.notes.toLowerCase().includes(searchQuery));
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchesSearch && matchesType && matchesCategory;
    });

    if (transactions.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="6">
            <div class="empty-state">
              <i class="fa-solid fa-magnifying-glass"></i>
              <p>No matching transactions found.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = transactions.map(t => {
      const isIncome = t.type === 'income';
      const badgeClass = isIncome ? 'badge-income' : 'badge-expense';
      const amtClass = isIncome ? 'amount-income' : 'amount-expense';

      return `
        <tr>
          <td>
            <div style="font-weight: 600;">${t.title}</div>
            ${t.notes ? `<div style="font-size: 0.8rem; color: var(--text-sub);">${t.notes}</div>` : ''}
          </td>
          <td><span class="badge ${badgeClass}">${t.type}</span></td>
          <td>${t.category}</td>
          <td>${formatDate(t.date)}</td>
          <td class="${amtClass}">${isIncome ? '+' : '-'}${formatCurrency(t.amount, symbol)}</td>
          <td>
            <div class="action-btns">
              <button class="btn-icon" onclick="App.editTransaction('${t.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="btn-icon delete" onclick="App.deleteTransaction('${t.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  static renderBudgets(transactions, symbol) {
    const container = document.getElementById('budgetGridContainer');
    if (!container) return;

    const budgets = DataStore.getBudgets();
    
    // Calculate current spending per category for expense
    const spendingMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      spendingMap[t.category] = (spendingMap[t.category] || 0) + parseFloat(t.amount);
    });

    const categoryKeys = Object.keys(budgets);

    container.innerHTML = categoryKeys.map(cat => {
      const limit = budgets[cat];
      const spent = spendingMap[cat] || 0;
      const percentage = Math.min(Math.round((spent / limit) * 100), 100);
      const remaining = limit - spent;
      const icon = CATEGORY_ICONS[cat] || 'fa-tag';

      let progressClass = 'progress-safe';
      let statusBadge = '<span class="badge badge-income">On Track</span>';
      if (spent >= limit) {
        progressClass = 'progress-danger';
        statusBadge = '<span class="badge badge-expense">Exceeded!</span>';
      } else if (percentage >= 80) {
        progressClass = 'progress-warn';
        statusBadge = '<span class="badge badge-warning">Near Limit</span>';
      }

      return `
        <div class="glass-card budget-card">
          <div class="budget-top">
            <div class="budget-category">
              <div class="budget-category-icon"><i class="fa-solid ${icon}"></i></div>
              <div>
                <div>${cat}</div>
                <div style="font-size: 0.775rem; color: var(--text-sub);">Monthly Goal</div>
              </div>
            </div>
            ${statusBadge}
          </div>

          <div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem; font-weight: 600; font-size: 0.9rem;">
              <span>Spent: ${formatCurrency(spent, symbol)}</span>
              <span>Limit: ${formatCurrency(limit, symbol)}</span>
            </div>
            <div class="progress-bar-bg">
              <div class="progress-bar-fill ${progressClass}" style="width: ${percentage}%;"></div>
            </div>
          </div>

          <div class="budget-meta" style="display: flex; align-items: center; justify-content: space-between;">
            <span>Progress: ${percentage}% &bull; ${remaining >= 0 ? 'Remaining: ' + formatCurrency(remaining, symbol) : 'Over: ' + formatCurrency(Math.abs(remaining), symbol)}</span>
            <button class="btn btn-secondary btn-sm" onclick="App.openBudgetModal('${cat}')" title="Edit Budget Limit">
              <i class="fa-solid fa-pen"></i> Edit
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     4. TRANSACTION MODAL & SALARY HIKE QUICK ACTION
     ------------------------------------------------------------------------ */
  static openTransactionModal(txToEdit = null) {
    const modal = document.getElementById('txModal');
    const form = document.getElementById('transactionForm');
    const titleEl = document.getElementById('txModalTitle');

    form.reset();

    if (txToEdit) {
      this.editingTxId = txToEdit.id;
      titleEl.textContent = 'Edit Transaction';
      document.getElementById('txTitle').value = txToEdit.title;
      document.getElementById('txAmount').value = txToEdit.amount;
      document.getElementById('txType').value = txToEdit.type;
      document.getElementById('txCategory').value = txToEdit.category;
      document.getElementById('txDate').value = txToEdit.date;
      document.getElementById('txNotes').value = txToEdit.notes || '';
    } else {
      this.editingTxId = null;
      titleEl.textContent = 'Add New Transaction';
      document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
    }

    modal.classList.add('active');
  }

  static openQuickSalaryModal() {
    // Check if user already has a Salary transaction
    const transactions = DataStore.getTransactions();
    const existingSalary = transactions.find(t => t.category === 'Salary' || t.title.toLowerCase().includes('salary'));

    if (existingSalary) {
      // Pre-fill existing salary entry for easy edit/hike
      this.openTransactionModal(existingSalary);
    } else {
      // Pre-fill new salary entry
      const modal = document.getElementById('txModal');
      const form = document.getElementById('transactionForm');
      form.reset();

      this.editingTxId = null;
      document.getElementById('txModalTitle').textContent = 'Record / Edit Monthly Salary';
      document.getElementById('txTitle').value = 'Monthly Salary';
      document.getElementById('txType').value = 'income';
      document.getElementById('txCategory').value = 'Salary';
      document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
      document.getElementById('txNotes').value = 'Primary Income';

      modal.classList.add('active');
    }
  }

  static closeTransactionModal() {
    const modal = document.getElementById('txModal');
    modal.classList.remove('active');
    this.editingTxId = null;
  }

  static handleTransactionSubmit(e) {
    e.preventDefault();
    const title = document.getElementById('txTitle').value.trim();
    const amount = parseFloat(document.getElementById('txAmount').value);
    const type = document.getElementById('txType').value;
    const category = document.getElementById('txCategory').value;
    const date = document.getElementById('txDate').value;
    const notes = document.getElementById('txNotes').value.trim();

    if (!title || isNaN(amount) || amount <= 0 || !date) {
      App.showToast('Please enter valid transaction details.', 'warning');
      return;
    }

    if (this.editingTxId) {
      // Edit existing
      const updatedTx = { id: this.editingTxId, title, amount, type, category, date, notes };
      DataStore.updateTransaction(updatedTx);
      App.showToast('Transaction updated successfully!', 'success');
    } else {
      // Create new
      const newTx = {
        id: 'tx-' + Date.now(),
        title,
        amount,
        type,
        category,
        date,
        notes
      };
      DataStore.addTransaction(newTx);
      App.showToast('New transaction saved!', 'success');
    }

    this.closeTransactionModal();
    this.refreshAllViews();
  }

  static editTransaction(id) {
    const transactions = DataStore.getTransactions();
    const tx = transactions.find(t => t.id === id);
    if (tx) {
      this.openTransactionModal(tx);
    }
  }

  static deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
      DataStore.deleteTransaction(id);
      this.refreshAllViews();
      App.showToast('Transaction deleted.', 'error');
    }
  }

  /* ------------------------------------------------------------------------
     5. BUDGET LIMIT EDIT HANDLERS
     ------------------------------------------------------------------------ */
  static openBudgetModal(categoryName) {
    const budgets = DataStore.getBudgets();
    const currentLimit = budgets[categoryName] || 500;

    document.getElementById('budgetCategoryName').value = categoryName;
    document.getElementById('budgetCategoryDisplay').value = categoryName;
    document.getElementById('budgetLimitInput').value = currentLimit;

    document.getElementById('budgetModal').classList.add('active');
  }

  static closeBudgetModal() {
    document.getElementById('budgetModal').classList.remove('active');
  }

  static handleBudgetSubmit(e) {
    e.preventDefault();
    const cat = document.getElementById('budgetCategoryName').value;
    const newLimit = parseFloat(document.getElementById('budgetLimitInput').value);

    if (isNaN(newLimit) || newLimit <= 0) {
      App.showToast('Please enter a valid positive budget amount.', 'warning');
      return;
    }

    DataStore.updateBudgetCategory(cat, newLimit);
    this.closeBudgetModal();
    this.refreshAllViews();
    App.showToast(`Budget for "${cat}" updated to ${newLimit}!`, 'success');
  }

  /* ------------------------------------------------------------------------
     6. EXCEL EXPORT UTILITY (.XLSX)
     ------------------------------------------------------------------------ */
  static exportTransactionsExcel() {
    const transactions = DataStore.getTransactions();
    if (transactions.length === 0) {
      App.showToast('No transactions available to export to Excel.', 'warning');
      return;
    }

    const settings = DataStore.getSettings();
    const symbol = settings.currencySymbol;
    const user = Auth.getCurrentUser();
    const userName = user ? user.name : 'User';

    if (typeof XLSX !== 'undefined') {
      const excelData = transactions.map((t, idx) => ({
        'S.No': idx + 1,
        'Transaction ID': t.id,
        'Date': t.date,
        'Title / Description': t.title,
        'Type': t.type.toUpperCase(),
        'Category': t.category,
        'Amount': t.amount,
        'Notes': t.notes || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(excelData);
      
      // Column width formatting
      worksheet['!cols'] = [
        { wch: 6 },
        { wch: 15 },
        { wch: 12 },
        { wch: 28 },
        { wch: 10 },
        { wch: 22 },
        { wch: 14 },
        { wch: 30 }
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Financial Transactions");
      
      const fileName = `FinancePulse_Transactions_${userName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
      App.showToast('Excel statement (.xlsx) downloaded successfully!', 'success');
    } else {
      this.exportExcelXML(transactions, symbol, userName);
    }
  }

  static exportExcelXML(transactions, symbol, userName) {
    let xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Worksheet ss:Name="Transactions">
<Table>
<Row>
<Cell><Data ss:Type="String">ID</Data></Cell>
<Cell><Data ss:Type="String">Title</Data></Cell>
<Cell><Data ss:Type="String">Type</Data></Cell>
<Cell><Data ss:Type="String">Category</Data></Cell>
<Cell><Data ss:Type="String">Date</Data></Cell>
<Cell><Data ss:Type="String">Amount (${symbol})</Data></Cell>
<Cell><Data ss:Type="String">Notes</Data></Cell>
</Row>`;

    transactions.forEach(t => {
      xml += `<Row>
<Cell><Data ss:Type="String">${t.id}</Data></Cell>
<Cell><Data ss:Type="String">${t.title.replace(/&/g, '&amp;')}</Data></Cell>
<Cell><Data ss:Type="String">${t.type}</Data></Cell>
<Cell><Data ss:Type="String">${t.category}</Data></Cell>
<Cell><Data ss:Type="String">${t.date}</Data></Cell>
<Cell><Data ss:Type="Number">${t.amount}</Data></Cell>
<Cell><Data ss:Type="String">${(t.notes || '').replace(/&/g, '&amp;')}</Data></Cell>
</Row>`;
    });

    xml += `</Table></Worksheet></Workbook>`;

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `FinancePulse_Transactions_${userName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    App.showToast('Excel statement (.xls) downloaded successfully!', 'success');
  }

  /* ------------------------------------------------------------------------
     7. TOAST NOTIFICATIONS
     ------------------------------------------------------------------------ */
  static showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-circle-check';
    if (type === 'error') icon = 'fa-circle-xmark';
    if (type === 'warning') icon = 'fa-triangle-exclamation';

    toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
}
