/* ==========================================================================
   SMART PERSONAL FINANCE MANAGEMENT SYSTEM - CHARTS MODULE (CHART.JS)
   ========================================================================== */

let categoryChartInstance = null;
let trendChartInstance = null;

class FinancialCharts {
  static renderExpenseCategoryChart(canvasId, transactions) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Filter expenses only
    const expenses = transactions.filter(t => t.type === 'expense');
    
    // Group by category
    const categoryTotals = {};
    expenses.forEach(t => {
      categoryTotals[t.category] = (categoryTotals[t.category] || 0) + parseFloat(t.amount);
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);

    // Dynamic Colors
    const palette = [
      '#6366f1', '#10b981', '#f59e0b', '#ec4899', 
      '#3b82f6', '#8b5cf6', '#14b8a6', '#f43f5e'
    ];

    if (categoryChartInstance) {
      categoryChartInstance.destroy();
    }

    if (labels.length === 0) {
      ctx.getContext('2d').clearRect(0, 0, ctx.width, ctx.height);
      return;
    }

    categoryChartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: labels,
        datasets: [{
          data: data,
          backgroundColor: palette.slice(0, labels.length),
          borderWidth: 2,
          borderColor: 'rgba(17, 24, 39, 0.8)'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: getComputedStyle(document.body).getPropertyValue('--text-main').trim(),
              font: { family: 'Inter', size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const settings = DataStore.getSettings();
                return `${context.label}: ${formatCurrency(context.raw, settings.currencySymbol)}`;
              }
            }
          }
        },
        cutout: '70%'
      }
    });
  }

  static renderCashflowTrendChart(canvasId, transactions) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;

    // Group transactions by month
    const monthlyData = {};

    transactions.forEach(t => {
      if (!t.date) return;
      const monthYear = t.date.substring(0, 7); // YYYY-MM
      if (!monthlyData[monthYear]) {
        monthlyData[monthYear] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        monthlyData[monthYear].income += parseFloat(t.amount);
      } else {
        monthlyData[monthYear].expense += parseFloat(t.amount);
      }
    });

    const sortedMonths = Object.keys(monthlyData).sort();
    const incomeData = sortedMonths.map(m => monthlyData[m].income);
    const expenseData = sortedMonths.map(m => monthlyData[m].expense);
    const displayLabels = sortedMonths.map(m => {
      const [year, month] = m.split('-');
      const date = new Date(year, month - 1);
      return date.toLocaleString('default', { month: 'short', year: '2-digit' });
    });

    if (trendChartInstance) {
      trendChartInstance.destroy();
    }

    trendChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: displayLabels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            backgroundColor: 'rgba(16, 185, 129, 0.8)',
            borderRadius: 6
          },
          {
            label: 'Expense',
            data: expenseData,
            backgroundColor: 'rgba(244, 63, 94, 0.8)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              color: getComputedStyle(document.body).getPropertyValue('--text-main').trim(),
              font: { family: 'Inter', size: 12 }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() },
            grid: { display: false }
          },
          y: {
            ticks: { color: getComputedStyle(document.body).getPropertyValue('--text-muted').trim() },
            grid: { color: getComputedStyle(document.body).getPropertyValue('--border-color').trim() }
          }
        }
      }
    });
  }

  static updateAllCharts(transactions) {
    this.renderExpenseCategoryChart('expenseCategoryChart', transactions);
    this.renderCashflowTrendChart('cashflowTrendChart', transactions);
  }
}
