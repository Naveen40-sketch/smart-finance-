/* ==========================================================================
   SMART PERSONAL FINANCE MANAGEMENT SYSTEM - AUTHENTICATION MODULE
   ========================================================================== */

class Auth {
  static getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [
      {
        id: 'u-1',
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password: 'password123', // Demo user
        joinedDate: '2026-01-15'
      }
    ];
  }

  static getCurrentUser() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) || null;
  }

  static register(name, email, password) {
    const users = this.getUsers();
    
    // Check if email already registered
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return { success: false, message: 'Email is already registered!' };
    }

    const newUser = {
      id: 'u-' + Date.now(),
      name,
      email,
      password,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Auto login after signup
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(newUser));
    return { success: true, user: newUser };
  }

  static login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

    if (!user) {
      return { success: false, message: 'Invalid email or password.' };
    }

    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    return { success: true, user };
  }

  static updateProfile(name, email, currentPassword, newPassword = null) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return { success: false, message: 'Not logged in.' };

    if (currentUser.password !== currentPassword) {
      return { success: false, message: 'Current password is incorrect.' };
    }

    const users = this.getUsers();
    const userIndex = users.findIndex(u => u.id === currentUser.id);

    if (userIndex === -1) return { success: false, message: 'User not found.' };

    users[userIndex].name = name;
    users[userIndex].email = email;
    if (newPassword) {
      users[userIndex].password = newPassword;
    }

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(users[userIndex]));

    return { success: true, user: users[userIndex] };
  }

  static logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.location.href = 'index.html';
  }

  static checkAuthAndRedirect(pageType) {
    const currentUser = this.getCurrentUser();
    
    if (pageType === 'auth' && currentUser) {
      // If user is already logged in and visiting index.html, redirect to dashboard
      window.location.href = 'dashboard.html';
    } else if (pageType === 'dashboard' && !currentUser) {
      // If user is NOT logged in and visiting dashboard.html, redirect to index.html
      window.location.href = 'index.html';
    }
  }
}
