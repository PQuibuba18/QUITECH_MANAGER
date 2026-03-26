// ============================================================
// sales.js — Sales registration + history
// ============================================================

Layout.render('sales', 'Vendas');

const SalesPage = (() => {
  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 0 }).format(val);

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  const getCategoryBadge = (cat) => {
    const map = { 'Computadores': 'badge-blue', 'iPhones': 'badge-purple', 'Acessórios': 'badge-orange', 'Bases de Arrefecimento': 'badge-green' };
    return `<span class="badge ${map[cat] || 'badge-blue'}">${cat}</span>`;
  };

  let sortField = 'date';
  let sortDir = -1;
  let searchQuery = '';

  const render = () => {
    const products = Storage.getProducts().filter(p => p.quantity > 0);

    const productOptions = products.length === 0
      ? '<option value="">Sem produtos em stock</option>'
      : `<option value="">Seleccionar produto…</option>${products.map(p =>
          `<option value="${p.id}" data-price="${p.price}" data-stock="${p.quantity}">${p.name} — ${formatCurrency(p.price)} (Stock: ${p.quantity})</option>`
        ).join('')}`;

    document.getElementById('pageContent').innerHTML = `
      <div style="display:grid;grid-template-columns:420px 1fr;gap:24px;align-items:start;">
        <!-- New Sale Panel -->
        <div class="card" style="position:sticky;top:84px;">
          <div class="card-header">
            <h3>Nova Venda</h3>
            <span class="badge badge-green">Registo</span>
          </div>
          <div class="card-body" style="padding:24px;">
            <div class="form-group" style="margin-bottom:16px;">
              <label class="form-label">Produto *</label>
              <select class="form-control" id="sProduct">${productOptions}</select>
            </div>
            <div id="stockInfo" style="display:none;background:rgba(59,130,246,.08);border:1px solid rgba(59,130,246,.2);border-radius:8px;padding:10px 14px;margin-bottom:16px;font-size:13px;"></div>
            <div class="form-group" style="margin-bottom:16px;">
              <label class="form-label">Quantidade *</label>
              <input type="number" class="form-control" id="sQty" placeholder="1" min="1" value="1" />
            </div>
            <div style="background:var(--bg);border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:20px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <span style="color:var(--muted);font-size:13px;">Preço unitário</span>
                <span id="unitPrice" style="font-weight:600;">—</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--border);padding-top:10px;">
                <span style="font-weight:600;font-size:14px;">Total</span>
                <span id="totalPrice" style="font-size:18px;font-weight:700;color:#4ade80;">—</span>
              </div>
            </div>
            <button class="btn btn-primary" id="confirmSaleBtn" style="width:100%;justify-content:center;">
              <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              Confirmar Venda
            </button>
          </div>
        </div>

        <!-- Sales History -->
        <div class="card">
          <div class="card-header" style="flex-wrap:wrap;gap:10px;">
            <h3>Histórico de Vendas</h3>
            <div class="toolbar">
              <div class="search-box">
                <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input type="text" class="form-control" id="salesSearch" placeholder="Pesquisar…" />
              </div>
            </div>
          </div>
          <div class="card-body">
            <div class="table-wrap" id="salesTableWrap"></div>
          </div>
        </div>
      </div>

      <!-- Confirm Sale Dialog -->
      <div class="confirm-overlay hidden" id="saleConfirmOverlay">
        <div class="confirm-box">
          <div class="confirm-icon">💰</div>
          <h4>Confirmar Venda?</h4>
          <p id="saleConfirmMsg"></p>
          <div class="confirm-btns">
            <button class="btn btn-secondary" id="saleCancelBtn">Cancelar</button>
            <button class="btn btn-success" id="saleOkBtn">Confirmar</button>
          </div>
        </div>
      </div>
    `;

    // Responsive
    if (window.innerWidth <= 900) {
      document.querySelector('.page-content > div[style*="grid-template-columns"]').style.gridTemplateColumns = '1fr';
    }

    bindEvents();
    renderHistory();
  };

  const updateCalc = () => {
    const sel = document.getElementById('sProduct');
    const qty = parseInt(document.getElementById('sQty').value) || 0;
    const opt = sel.options[sel.selectedIndex];
    const price = parseFloat(opt?.dataset.price) || 0;
    const stock = parseInt(opt?.dataset.stock) || 0;
    const unitEl = document.getElementById('unitPrice');
    const totalEl = document.getElementById('totalPrice');
    const stockInfo = document.getElementById('stockInfo');

    if (!opt?.value) {
      unitEl.textContent = '—';
      totalEl.textContent = '—';
      stockInfo.style.display = 'none';
      return;
    }

    stockInfo.style.display = 'block';
    stockInfo.innerHTML = `<strong>Disponível:</strong> ${stock} unidade(s)`;
    unitEl.textContent = formatCurrency(price);
    totalEl.textContent = qty > 0 ? formatCurrency(price * qty) : '—';
  };

  const bindEvents = () => {
    document.getElementById('sProduct').addEventListener('change', updateCalc);
    document.getElementById('sQty').addEventListener('input', updateCalc);

    document.getElementById('confirmSaleBtn').addEventListener('click', () => {
      const sel = document.getElementById('sProduct');
      const qty = parseInt(document.getElementById('sQty').value) || 0;
      const opt = sel.options[sel.selectedIndex];
      const price = parseFloat(opt?.dataset.price) || 0;
      const stock = parseInt(opt?.dataset.stock) || 0;

      if (!opt?.value) { Layout.toast('Seleccione um produto.', 'error'); return; }
      if (qty < 1) { Layout.toast('A quantidade deve ser pelo menos 1.', 'error'); return; }
      if (qty > stock) { Layout.toast(`Stock insuficiente. Disponível: ${stock} unidade(s).`, 'error'); return; }

      const total = price * qty;
      document.getElementById('saleConfirmMsg').textContent =
        `${opt.text.split('—')[0].trim()} × ${qty} = ${formatCurrency(total)}`;
      document.getElementById('saleConfirmOverlay').classList.remove('hidden');
    });

    document.getElementById('saleCancelBtn').addEventListener('click', () => {
      document.getElementById('saleConfirmOverlay').classList.add('hidden');
    });

    document.getElementById('saleOkBtn').addEventListener('click', processSale);

    document.getElementById('salesSearch').addEventListener('input', e => {
      searchQuery = e.target.value;
      renderHistory();
    });
  };

  const processSale = () => {
    const sel = document.getElementById('sProduct');
    const qty = parseInt(document.getElementById('sQty').value) || 0;
    const opt = sel.options[sel.selectedIndex];
    const price = parseFloat(opt?.dataset.price) || 0;
    const productId = parseInt(opt.value);

    // Create sale record
    const sale = {
      id: Storage.generateId(),
      product_id: productId,
      product_name: opt.text.split('—')[0].trim(),
      quantity: qty,
      total: price * qty,
      date: new Date().toISOString(),
    };
    const sales = Storage.getSales();
    sales.push(sale);
    Storage.saveSales(sales);

    // Reduce stock
    const products = Storage.getProducts();
    const idx = products.findIndex(p => p.id === productId);
    if (idx >= 0) {
      products[idx].quantity -= qty;
      Storage.saveProducts(products);
    }

    document.getElementById('saleConfirmOverlay').classList.add('hidden');
    Layout.toast(`Venda registada: ${formatCurrency(price * qty)}`, 'success');

    // Reset form
    sel.value = '';
    document.getElementById('sQty').value = '1';
    updateCalc();

    // Refresh product options (remove out-of-stock)
    const availableProducts = Storage.getProducts().filter(p => p.quantity > 0);
    sel.innerHTML = availableProducts.length === 0
      ? '<option value="">Sem produtos em stock</option>'
      : `<option value="">Seleccionar produto…</option>${availableProducts.map(p =>
          `<option value="${p.id}" data-price="${p.price}" data-stock="${p.quantity}">${p.name} — ${formatCurrency(p.price)} (Stock: ${p.quantity})</option>`
        ).join('')}`;

    renderHistory();
  };

  const renderHistory = () => {
    let sales = Storage.getSales();
    const products = Storage.getProducts();

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      sales = sales.filter(s => s.product_name.toLowerCase().includes(q));
    }

    sales.sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase();
      return va < vb ? -sortDir : va > vb ? sortDir : 0;
    });

    const wrap = document.getElementById('salesTableWrap');
    if (!wrap) return;

    if (sales.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg><p>Nenhuma venda registada.</p></div>`;
      return;
    }

    const th = (f, label) => `<th style="cursor:pointer;" data-sort="${f}">${label} ${sortField === f ? (sortDir === 1 ? '▲' : '▼') : '↕'}</th>`;

    wrap.innerHTML = `
      <table>
        <thead><tr>
          ${th('date','Data')}${th('product_name','Produto')}<th>Categoria</th>${th('quantity','Qtd.')}${th('total','Total')}
        </tr></thead>
        <tbody>
          ${sales.map(s => {
            const prod = products.find(p => p.id === s.product_id);
            return `<tr>
              <td style="color:var(--muted);font-size:12px;">${formatDate(s.date)}</td>
              <td><strong>${s.product_name}</strong></td>
              <td>${getCategoryBadge(prod ? prod.category : '—')}</td>
              <td>${s.quantity}</td>
              <td style="color:#4ade80;font-weight:700;">${formatCurrency(s.total)}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll('th[data-sort]').forEach(th => {
      th.addEventListener('click', () => {
        const f = th.dataset.sort;
        if (sortField === f) sortDir *= -1;
        else { sortField = f; sortDir = 1; }
        renderHistory();
      });
    });
  };

  render();
})();
