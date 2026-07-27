# 💰 Smart Personal Finance Management System

A modern, responsive, feature-rich web application built with HTML5, Vanilla CSS3, and JavaScript with `localStorage` offline data persistence.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

---

## ✨ Features

- 🔐 **User Authentication**: Login & Registration portal with real-time input validation and user session management.
- 📊 **Financial Dashboard Overview**: Total Balance, Income, Expense, and Savings Rate (%) metric cards.
- 💼 **Salary Hike & Income Tracker**: Record and update your monthly salary or income easily whenever a salary hike occurs.
- 💳 **Transactions Tracker**: Full searchable table with category & type filtering (Income vs Expense).
- 🎯 **Category Budget Management**: Custom spending caps per category (`Food & Dining`, `Housing`, `Transportation`, etc.) with progress indicators and warning alerts (>80% & >100%).
- 📈 **Reports & Visual Analytics**: Interactive doughnut and bar charts powered by **Chart.js**.
- 📊 **Excel Statement Export**: Download full transaction statements as Microsoft Excel (`.xlsx`) files using SheetJS.
- ⚙️ **Multi-Currency & Theme Support**: Switch between USD ($), EUR (€), GBP (£), INR (₹), CAD (C$), AUD (A$), and Dark/Light themes.
- 🔒 **100% Client-Side Privacy**: All data is saved safely in browser `localStorage`.

---

## 📁 Project Structure

```
.
├── index.html            # Landing & Login/Register Portal
├── dashboard.html        # Main Application Hub & Views
├── css/
│   └── styles.css        # Design System & Theme Styles
├── js/
│   ├── data.js           # LocalStorage Data Store
│   ├── auth.js           # Authentication & Session Handler
│   ├── charts.js         # Chart.js Visualizations Controller
│   └── app.js            # Main Application Logic
└── README.md             # Documentation
```

---

## 🚀 How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/smart-finance-management-system.git
   ```
2. Open `index.html` directly in any web browser!

---

## 🔑 Demo Account Credentials

- **Email**: `alex@example.com`
- **Password**: `password123`

*(New users can also register a fresh account to start with clean state!)*

---

## 📜 License

This project is licensed under the MIT License.
