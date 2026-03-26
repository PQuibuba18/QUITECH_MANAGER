// ============================================================
// auth.js — Authentication logic for QUITECH Manager
// ============================================================

const Auth = (() => {
  const CREDENTIALS = { username: 'Dquibuba', password: 'Oponente09$' };
  const AUTH_KEY = 'auth';

  const isAuthenticated = () => localStorage.getItem(AUTH_KEY) === 'true';

  const login = (username, password) => {
    if (username === CREDENTIALS.username && password === CREDENTIALS.password) {
      localStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_KEY);
    window.location.href = '../login.html';
  };

  // Guard: redirect to login if not authenticated
  const guard = () => {
    if (!isAuthenticated()) {
      window.location.href = '../login.html';
    }
  };

  // Guard for root-level pages
  const guardRoot = () => {
    if (!isAuthenticated()) {
      window.location.href = 'login.html';
    }
  };

  return { isAuthenticated, login, logout, guard, guardRoot };
})();
