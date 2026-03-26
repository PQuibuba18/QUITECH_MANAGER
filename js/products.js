// ============================================================
// products.js — Products CRUD page
// ============================================================

Layout.render('products', 'Gestão de Produtos');

const ProductsPage = (() => {
  const LOW = 2;
  const CATEGORIES = ['Computadores', 'iPhones', 'Acessórios', 'Bases de Arrefecimento'];

  let editingId = null;
  let searchQuery = '';
  let filterCat = '';
  let sortField = 'name';
  let sortDir = 1;

  const formatCurrency = (val) =>
    new Intl.NumberFormat('pt-AO', { style: 'currency', currency: 'AOA', minimumFractionDigits: 0 }).format(val);

  const getCategoryBadge = (cat) => {
    const map = { 'Computadores': 'badge-blue', 'iPhones': 'badge-purple', 'Acessórios': 'badge-orange', 'Bases de Arrefecimento': 'badge-green' };
    return `<span class="badge ${map[cat] || 'badge-blue'}">${cat}</span>`;
  };

  const stockClass = (qty) => qty === 0 ? 'stock-low' : qty <= LOW ? 'stock-warn' : 'stock-ok';
  const stockLabel = (qty) => qty === 0 ? '⚠ Esgotado' : qty <= LOW ? `⚠ ${qty} un.` : `${qty} un.`;

  // ── Render ──────────────────────────────────────────────────
  const render = () => {
    const catOptions = ['', ...CATEGORIES].map(c =>
      `<option value="${c}" ${c === filterCat ? 'selected' : ''}>${c || 'Todas as Categorias'}</option>`
    ).join('');

    document.getElementById('pageContent').innerHTML = `
      <div class="page-head">
        <h2>Produtos</h2>
        <button class="btn btn-primary" id="addProductBtn">
          <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Adicionar Produto
        </button>
      </div>

      <div class="card">
        <div class="card-header" style="flex-wrap:wrap;gap:12px;">
          <div class="toolbar" style="flex:1;">
            <div class="search-box">
              <svg width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input type="text" class="form-control" id="searchInput" placeholder="Pesquisar produto…" value="${searchQuery}" />
            </div>
            <select class="form-control" id="catFilter" style="width:auto;min-width:180px;">${catOptions}</select>
          </div>
          <span id="productCount" style="color:var(--muted);font-size:13px;white-space:nowrap;"></span>
        </div>
        <div class="card-body">
          <div class="table-wrap" id="productTableWrap"></div>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal-overlay hidden" id="productModal">
        <div class="modal">
          <div class="modal-header">
            <h3 id="modalTitle">Adicionar Produto</h3>
            <button class="modal-close" id="modalClose">
              <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-group">
                <label class="form-label">Nome *</label>
                <input type="text" class="form-control" id="fName" placeholder="Nome do produto" />
              </div>
              <div class="form-group">
                <label class="form-label">Categoria *</label>
                <select class="form-control" id="fCategory">
                  <option value="">Seleccionar…</option>
                  ${CATEGORIES.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Preço (Kz) *</label>
                <input type="number" class="form-control" id="fPrice" placeholder="0" min="0" step="0.01" />
              </div>
              <div class="form-group">
                <label class="form-label">Quantidade *</label>
                <input type="number" class="form-control" id="fQuantity" placeholder="0" min="0" />
              </div>
              <div class="form-group full">
                <label class="form-label">Descrição</label>
                <textarea class="form-control" id="fDescription" placeholder="Descrição opcional…"></textarea>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" id="cancelBtn">Cancelar</button>
            <button class="btn btn-primary" id="saveProductBtn">Guardar</button>
          </div>
        </div>
      </div>

      <!-- Confirm -->
      <div class="confirm-overlay hidden" id="confirmOverlay">
        <div class="confirm-box">
          <div class="confirm-icon">🗑️</div>
          <h4>Eliminar Produto?</h4>
          <p>Esta acção é irreversível. O produto e os seus dados serão removidos.</p>
          <div class="confirm-btns">
            <button class="btn btn-secondary" id="confirmNo">Cancelar</button>
            <button class="btn btn-danger" id="confirmYes">Eliminar</button>
          </div>
        </div>
      </div>
    `;

    bindTopEvents();
    renderTable();
  };

  // ── Table ────────────────────────────────────────────────────
  const renderTable = () => {
    let products = Storage.getProducts();

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    if (filterCat) products = products.filter(p => p.category === filterCat);

    // Sort
    products.sort((a, b) => {
      let va = a[sortField], vb = b[sortField];
      if (typeof va === 'string') va = va.toLowerCase(), vb = vb.toLowerCase();
      return va < vb ? -sortDir : va > vb ? sortDir : 0;
    });

    const countEl = document.getElementById('productCount');
    if (countEl) countEl.textContent = `${products.length} produto(s)`;

    const wrap = document.getElementById('productTableWrap');
    if (!wrap) return;

    if (products.length === 0) {
      wrap.innerHTML = `<div class="empty-state"><svg width="48" height="48" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg><p>Nenhum produto encontrado.</p></div>`;
      return;
    }

    const th = (f, label) => `<th style="cursor:pointer;" data-sort="${f}">${label} ${sortField === f ? (sortDir === 1 ? '▲' : '▼') : '↕'}</th>`;

    wrap.innerHTML = `
      <table>
        <thead><tr>
          ${th('name', 'Nome')}${th('category', 'Categoria')}${th('price', 'Preço')}${th('quantity', 'Stock')}<th>Descrição</th><th>Ações</th>
        </tr></thead>
        <tbody>
          ${products.map(p => `
            <tr>
              <td><strong>${p.name}</strong></td>
              <td>${getCategoryBadge(p.category)}</td>
              <td style="font-weight:600;">${formatCurrency(p.price)}</td>
              <td class="${stockClass(p.quantity)}">${stockLabel(p.quantity)}</td>
              <td style="color:var(--muted);max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.description || '—'}</td>
              <td>
                <div style="display:flex;gap:6px;">
                  <button class="btn btn-secondary btn-sm btn-icon" data-edit="${p.id}" title="Editar">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-sm btn-icon" data-del="${p.id}" title="Eliminar">
                    <svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;

    // Sort headers
    wrap.querySelectorAll('th[data-sort]').forEach(th => {
      th.addEventListener('click', () => {
        const f = th.dataset.sort;
        if (sortField === f) sortDir *= -1;
        else { sortField = f; sortDir = 1; }
        renderTable();
      });
    });

    // Edit buttons
    wrap.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => openEdit(parseInt(btn.dataset.edit)));
    });

    // Delete buttons
    wrap.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => openConfirm(parseInt(btn.dataset.del)));
    });
  };

  // ── Modal ────────────────────────────────────────────────────
  const openModal = () => {
    document.getElementById('productModal').classList.remove('hidden');
  };
  const closeModal = () => {
    document.getElementById('productModal').classList.add('hidden');
    editingId = null;
    clearForm();
  };

  const clearForm = () => {
    ['fName','fCategory','fPrice','fQuantity','fDescription'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  };

  const openEdit = (id) => {
    const p = Storage.getProducts().find(p => p.id === id);
    if (!p) return;
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Editar Produto';
    document.getElementById('fName').value = p.name;
    document.getElementById('fCategory').value = p.category;
    document.getElementById('fPrice').value = p.price;
    document.getElementById('fQuantity').value = p.quantity;
    document.getElementById('fDescription').value = p.description || '';
    openModal();
  };

  const saveProduct = () => {
    const name = document.getElementById('fName').value.trim();
    const category = document.getElementById('fCategory').value;
    const price = parseFloat(document.getElementById('fPrice').value);
    const quantity = parseInt(document.getElementById('fQuantity').value);
    const description = document.getElementById('fDescription').value.trim();

    if (!name || !category || isNaN(price) || isNaN(quantity)) {
      Layout.toast('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    if (price < 0 || quantity < 0) {
      Layout.toast('Preço e quantidade devem ser positivos.', 'error');
      return;
    }

    const products = Storage.getProducts();
    if (editingId) {
      const idx = products.findIndex(p => p.id === editingId);
      if (idx >= 0) {
        products[idx] = { ...products[idx], name, category, price, quantity, description };
        Storage.saveProducts(products);
        Layout.toast('Produto actualizado com sucesso!', 'success');
      }
    } else {
      const newProduct = {
        id: Storage.generateId(),
        name, category, price, quantity, description,
        created_at: new Date().toISOString()
      };
      products.push(newProduct);
      Storage.saveProducts(products);
      Layout.toast('Produto adicionado com sucesso!', 'success');
    }
    closeModal();
    renderTable();
  };

  // ── Confirm Delete ───────────────────────────────────────────
  let deleteId = null;
  const openConfirm = (id) => {
    deleteId = id;
    document.getElementById('confirmOverlay').classList.remove('hidden');
  };
  const closeConfirm = () => {
    deleteId = null;
    document.getElementById('confirmOverlay').classList.add('hidden');
  };
  const confirmDelete = () => {
    if (!deleteId) return;
    const products = Storage.getProducts().filter(p => p.id !== deleteId);
    Storage.saveProducts(products);
    Layout.toast('Produto eliminado.', 'warning');
    closeConfirm();
    renderTable();
  };

  // ── Events ───────────────────────────────────────────────────
  const bindTopEvents = () => {
    document.getElementById('addProductBtn').addEventListener('click', () => {
      editingId = null;
      document.getElementById('modalTitle').textContent = 'Adicionar Produto';
      clearForm();
      openModal();
    });
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('saveProductBtn').addEventListener('click', saveProduct);
    document.getElementById('confirmNo').addEventListener('click', closeConfirm);
    document.getElementById('confirmYes').addEventListener('click', confirmDelete);
    document.getElementById('productModal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

    document.getElementById('searchInput').addEventListener('input', e => {
      searchQuery = e.target.value;
      renderTable();
    });
    document.getElementById('catFilter').addEventListener('change', e => {
      filterCat = e.target.value;
      renderTable();
    });
  };

  render();
})();
