// ============================================================
// layout.js — Renders sidebar + header shell into the page
// ============================================================

const Layout = (() => {
  const LOGO_SRC = '../assets/logo.jpeg';

  const NAV_ITEMS = [
    { id: 'dashboard', href: 'dashboard.html', label: 'Dashboard', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>` },
    { id: 'products', href: 'products.html', label: 'Produtos', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>` },
    { id: 'sales', href: 'sales.html', label: 'Vendas', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>` },
    { id: 'reports', href: 'reports.html', label: 'Relatórios', icon: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>` },
  ];

  const render = (activeId, pageTitle) => {
    Auth.guard();

    const navHTML = NAV_ITEMS.map(item => `
      <a href="${item.href}" class="nav-item ${item.id === activeId ? 'active' : ''}">
        ${item.icon}
        <span>${item.label}</span>
      </a>
    `).join('');

    document.body.innerHTML = `
      <div class="sidebar-backdrop" id="sidebarBackdrop"></div>
      <div class="app-layout">
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-logo">
            <img src="${LOGO_SRC}" alt="QUITECH" />
            <div class="sidebar-logo-text">
              <strong>QUITECH</strong>
              <span>Manager</span>
            </div>
          </div>
          <nav class="sidebar-nav">
            <p class="nav-label">Menu Principal</p>
            ${navHTML}
          </nav>
          <div class="nav-logout">
            <button class="btn-logout" id="logoutBtn">
              <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Terminar Sessão
            </button>
          </div>
        </aside>
        <div class="main-area">
          <header class="top-header">
            <div class="header-left">
              <button class="menu-toggle" id="menuToggle">
                <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
              </button>
              <span class="page-title">${pageTitle}</span>
            </div>
            <div class="header-right">
              <div class="header-user">
                <div class="avatar">D</div>
                <div class="header-user-info">
                  <span class="name">Dquibuba</span>
                  <span class="role">Administrador</span>
                </div>
              </div>
            </div>
          </header>
          <main class="page-content" id="pageContent"></main>
        </div>
      </div>
      <div class="alert-container" id="alertContainer"></div>
    `;

    // Sidebar toggle (mobile)
    document.getElementById('menuToggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebarBackdrop').classList.toggle('open');
    });
    document.getElementById('sidebarBackdrop').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebarBackdrop').classList.remove('open');
    });

    document.getElementById('logoutBtn').addEventListener('click', Auth.logout);
  };

  // Toast notifications
  const toast = (message, type = 'success') => {
    const icons = {
      success: `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
      error: `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      warning: `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
    };
    const el = document.createElement('div');
    el.className = `alert alert-${type}`;
    el.innerHTML = `${icons[type]}<span>${message}</span>`;
    document.getElementById('alertContainer').appendChild(el);
    setTimeout(() => el.remove(), 3800);
  };

  return { render, toast };
})();
