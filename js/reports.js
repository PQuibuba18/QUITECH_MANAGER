// ============================================================
// reports.js — Reports page
// ============================================================

Layout.render('reports', 'Relatórios');

const ReportsPage = (() => {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 0 }).format(val);

  const formatDateShort = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const render = () => {
    const products = Storage.getProducts();
    const sales = Storage.getSales();

    // Stats
    const totalRevenue = sales.reduce((s, x) => s + x.total, 0);
    const totalSold = sales.reduce((s, x) => s + x.quantity, 0);
    const totalStock = products.reduce((s, p) => s + p.quantity, 0);
    const avgSale = sales.length > 0 ? totalRevenue / sales.length : 0;

    // Sales per day
    const perDay = {};
    sales.forEach(s => {
      const day = s.date.slice(0, 10);
      perDay[day] = (perDay[day] || 0) + s.total;
    });
    const perDayEntries = Object.entries(perDay).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14);

    // Sales per product
    const perProduct = {};
    const qtyProduct = {};
    sales.forEach(s => {
      perProduct[s.product_name] = (perProduct[s.product_name] || 0) + s.total;
      qtyProduct[s.product_name] = (qtyProduct[s.product_name] || 0) + s.quantity;
    });
    const perProductEntries = Object.entries(perProduct).sort((a, b) => b[1] - a[1]);

    // Sales per category
    const perCat = {};
    sales.forEach(s => {
      const prod = products.find(p => p.id === s.product_id);
      const cat = prod ? prod.category : 'Outro';
      perCat[cat] = (perCat[cat] || 0) + s.total;
    });
    const perCatEntries = Object.entries(perCat).sort((a, b) => b[1] - a[1]);

    // Low stock
    const lowStock = products.filter(p => p.quantity <= 2);

    const dayTableHTML = perDayEntries.length === 0 ? `<div class="empty-state" style="padding:30px;"><p>Sem dados.</p></div>` : `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Data</th><th>Receita</th><th>Contribuição</th></tr></thead>
          <tbody>
            ${perDayEntries.map(([day, rev]) => {
              const pct = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0;
              return `<tr>
                <td>${formatDateShort(day + 'T00:00:00')}</td>
                <td style="color:#4ade80;font-weight:600;">${formatCurrency(rev)}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="flex:1;height:8px;background:var(--bg);border-radius:4px;overflow:hidden;min-width:80px;">
                      <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#3b82f6,#60a5fa);border-radius:4px;"></div>
                    </div>
                    <span style="font-size:12px;color:var(--muted);width:32px;">${pct}%</span>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    const productTableHTML = perProductEntries.length === 0 ? `<div class="empty-state" style="padding:30px;"><p>Sem dados.</p></div>` : `
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Produto</th><th>Unidades Vendidas</th><th>Receita</th></tr></thead>
          <tbody>
            ${perProductEntries.map(([name, rev], i) => `<tr>
              <td style="color:var(--muted);">${i + 1}</td>
              <td><strong>${name}</strong></td>
              <td>${qtyProduct[name] || 0}</td>
              <td style="color:#4ade80;font-weight:600;">${formatCurrency(rev)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;

    const catTableHTML = perCatEntries.length === 0 ? `<div class="empty-state" style="padding:30px;"><p>Sem dados.</p></div>` : `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Categoria</th><th>Receita</th><th>Quota</th></tr></thead>
          <tbody>
            ${perCatEntries.map(([cat, rev]) => {
              const pct = totalRevenue > 0 ? Math.round((rev / totalRevenue) * 100) : 0;
              const map = { 'Computadores': 'badge-blue', 'iPhones': 'badge-purple', 'Acessórios': 'badge-orange', 'Bases de Arrefecimento': 'badge-green' };
              return `<tr>
                <td><span class="badge ${map[cat] || 'badge-blue'}">${cat}</span></td>
                <td style="color:#4ade80;font-weight:600;">${formatCurrency(rev)}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div style="flex:1;height:8px;background:var(--bg);border-radius:4px;overflow:hidden;min-width:80px;">
                      <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#3b82f6,#60a5fa);border-radius:4px;"></div>
                    </div>
                    <span style="font-size:12px;color:var(--muted);width:32px;">${pct}%</span>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    const lowStockHTML = lowStock.length === 0 ? `<div class="empty-state" style="padding:30px;"><p style="color:#4ade80;">✓ Todos os produtos têm stock adequado.</p></div>` : `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Produto</th><th>Categoria</th><th>Stock</th><th>Estado</th></tr></thead>
          <tbody>
            ${lowStock.map(p => `<tr>
              <td><strong>${p.name}</strong></td>
              <td>${p.category}</td>
              <td class="${p.quantity === 0 ? 'stock-low' : 'stock-warn'}">${p.quantity}</td>
              <td><span class="badge ${p.quantity === 0 ? 'badge-red' : 'badge-orange'}">${p.quantity === 0 ? 'Esgotado' : 'Stock Baixo'}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById('pageContent').innerHTML = `
      <div class="page-head"><h2>Relatórios e Análises</h2></div>

      <!-- KPI Cards -->
      <div class="stat-grid" style="margin-bottom:28px;">
        <div class="stat-card">
          <div class="stat-icon green"><svg width="24" height="24" fill="none" stroke="#4ade80" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
          <div class="stat-info"><div class="label">Receita Total</div><div class="value" style="font-size:18px;">${formatCurrency(totalRevenue)}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue"><svg width="24" height="24" fill="none" stroke="#60a5fa" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg></div>
          <div class="stat-info"><div class="label">Unidades Vendidas</div><div class="value">${totalSold}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><svg width="24" height="24" fill="none" stroke="#fbbf24" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg></div>
          <div class="stat-info"><div class="label">Venda Média</div><div class="value" style="font-size:18px;">${formatCurrency(avgSale)}</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon blue"><svg width="24" height="24" fill="none" stroke="#60a5fa" stroke-width="2" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg></div>
          <div class="stat-info"><div class="label">Stock Total</div><div class="value">${totalStock} un.</div></div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;">
        <div class="card">
          <div class="card-header"><h3>Receita por Dia (últimos 14 dias)</h3></div>
          <div class="card-body">${dayTableHTML}</div>
        </div>
        <div class="card">
          <div class="card-header"><h3>Receita por Categoria</h3></div>
          <div class="card-body">${catTableHTML}</div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
        <div class="card">
          <div class="card-header"><h3>Produtos Mais Vendidos</h3></div>
          <div class="card-body">${productTableHTML}</div>
        </div>
        <div class="card">
          <div class="card-header">
            <h3>Alertas de Stock Baixo</h3>
            ${lowStock.length > 0 ? `<span class="badge badge-red">${lowStock.length} alerta(s)</span>` : ''}
          </div>
          <div class="card-body">${lowStockHTML}</div>
        </div>
      </div>
    `;

    // Responsive grid
    if (window.innerWidth <= 900) {
      document.querySelectorAll('.page-content > div[style*="grid-template-columns:1fr 1fr"]').forEach(el => {
        el.style.gridTemplateColumns = '1fr';
      });
    }
  };

  render();
})();
