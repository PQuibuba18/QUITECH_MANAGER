// ============================================================
// dashboard.js — Dashboard page logic
// ============================================================

Layout.render('dashboard', 'Dashboard');

const DashboardPage = (() => {
  const LOW_STOCK_THRESHOLD = 2;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 0 }).format(val);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const getCategoryBadge = (cat) => {
    const map = { 'Computadores': 'badge-blue', 'iPhones': 'badge-purple', 'Acessórios': 'badge-orange', 'Bases de Arrefecimento': 'badge-green' };
    return `<span class="badge ${map[cat] || 'badge-blue'}">${cat}</span>`;
  };

  const render = () => {
    const products = Storage.getProducts();
    const sales = Storage.getSales();
    const totalRevenue = sales.reduce((sum, s) => sum + s.total, 0);
    const lowStock = products.filter(p => p.quantity <= LOW_STOCK_THRESHOLD);
    const recentSales = [...sales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

    const lowStockWarningHTML = lowStock.length > 0 ? `
      <div style="background:rgba(245,158,11,.1);border:1px solid rgba(245,158,11,.25);border-radius:10px;padding:14px 18px;margin-bottom:24px;display:flex;align-items:center;gap:12px;">
        <svg width="20" height="20" fill="none" stroke="#fbbf24" stroke-width="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
        <span style="color:#fbbf24;font-size:13px;font-weight:500;">
          <strong>${lowStock.length} produto(s)</strong> com stock baixo (≤${LOW_STOCK_THRESHOLD} unidades):
          ${lowStock.map(p => `<em>${p.name}</em>`).join(', ')}
        </span>
      </div>
    ` : '';

    const recentSalesHTML = recentSales.length === 0 ? `
      <div class="empty-state">
        <svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
        <p>Nenhuma venda registada ainda.</p>
      </div>
    ` : `
      <div class="table-wrap">
        <table>
          <thead><tr>
            <th>Data</th><th>Produto</th><th>Categoria</th><th>Qtd.</th><th>Total</th>
          </tr></thead>
          <tbody>
            ${recentSales.map(s => {
              const prod = Storage.getProducts().find(p => p.id === s.product_id);
              return `<tr>
                <td>${formatDate(s.date)}</td>
                <td><strong>${s.product_name}</strong></td>
                <td>${getCategoryBadge(prod ? prod.category : '—')}</td>
                <td>${s.quantity}</td>
                <td style="color:#4ade80;font-weight:600;">${formatCurrency(s.total)}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    // Top products by revenue
    const productRevMap = {};
    sales.forEach(s => {
      productRevMap[s.product_name] = (productRevMap[s.product_name] || 0) + s.total;
    });
    const topProducts = Object.entries(productRevMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const topProductsHTML = topProducts.length === 0 ? `<div class="empty-state" style="padding:30px;"><p>Sem dados ainda.</p></div>` : topProducts.map(([name, rev], i) => {
      const maxRev = topProducts[0][1];
      const pct = Math.round((rev / maxRev) * 100);
      return `
        <div style="padding:14px 20px;border-bottom:1px solid rgba(51,65,85,.5);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-size:13px;font-weight:500;">${i + 1}. ${name}</span>
            <span style="font-size:13px;color:#4ade80;font-weight:600;">${formatCurrency(rev)}</span>
          </div>
          <div style="height:6px;background:#1e293b;border-radius:3px;overflow:hidden;">
            <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#3b82f6,#60a5fa);border-radius:3px;transition:width .6s ease;"></div>
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('pageContent').innerHTML = `
      ${lowStockWarningHTML}
      <div class="stat-grid">
        <div class="stat-card">
          <div class="stat-icon blue">
            <svg width="24" height="24" fill="none" stroke="#60a5fa" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
          </div>
          <div class="stat-info">
            <div class="label">Total Produtos</div>
            <div class="value">${products.length}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">
            <svg width="24" height="24" fill="none" stroke="#4ade80" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div class="stat-info">
            <div class="label">Receita Total</div>
            <div class="value" style="font-size:18px;">${formatCurrency(totalRevenue)}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange">
            <svg width="24" height="24" fill="none" stroke="#fbbf24" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
          </div>
          <div class="stat-info">
            <div class="label">Total Vendas</div>
            <div class="value">${sales.length}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon red">
            <svg width="24" height="24" fill="none" stroke="#f87171" stroke-width="2" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          </div>
          <div class="stat-info">
            <div class="label">Stock Baixo</div>
            <div class="value">${lowStock.length}</div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 340px;gap:20px;align-items:start;">
        <div class="card">
          <div class="card-header">
            <h3>Vendas Recentes</h3>
            <a href="sales.html" class="btn btn-secondary btn-sm">Ver tudo</a>
          </div>
          <div class="card-body">${recentSalesHTML}</div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3>Top Produtos</h3>
          </div>
          <div class="card-body">${topProductsHTML}</div>
        </div>
      </div>
    `;

    // Responsive grid tweak
    if (window.innerWidth <= 900) {
      document.querySelector('.page-content > div[style*="grid-template-columns"]').style.gridTemplateColumns = '1fr';
    }
  };

  render();
})();
