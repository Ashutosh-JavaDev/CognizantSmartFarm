/* ============================================================
   SmartFarm - dashboard.js
   Role-specific dashboard interactivity, mock data, helpers
   ============================================================ */

/* ---- Session Guard: redirect to login if not logged in ---- */
function guardDashboard() {
  const user = localStorage.getItem('sf_user');
  if (!user) { window.location.href = '../login.html'; }
  return user ? JSON.parse(user) : null;
}

/* ---- Populate User Info in sidebar/topbar ---- */
function populateUserInfo() {
  const user = JSON.parse(localStorage.getItem('sf_user') || 'null');
  if (!user) return;
  document.querySelectorAll('.user-name-placeholder').forEach(el => el.textContent = user.name || 'User');
  document.querySelectorAll('.user-email-placeholder').forEach(el => el.textContent = user.email || '');
  document.querySelectorAll('.user-role-placeholder').forEach(el => {
    el.textContent = (user.role || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  });
}

/* ---- Generic Table Filter ---- */
function initTableFilter(inputId, tableId) {
  const input = document.getElementById(inputId);
  const table = document.getElementById(tableId);
  if (!input || !table) return;
  input.addEventListener('input', function () {
    const q = this.value.toLowerCase();
    table.querySelectorAll('tbody tr').forEach(row => {
      row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

/* ---- Generic confirm-action buttons (approve/reject/delete) ---- */
function initActionButtons() {
  document.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', function () {
      const action = this.dataset.action;
      const target = this.closest('tr') || this.closest('.action-item');
      const name   = target ? target.dataset.name || 'item' : 'item';
      if (action === 'approve') {
        this.closest('tr') && (this.closest('tr').style.opacity = '0.5');
        showToast(`✅ Approved: ${name}`, 'success');
        setTimeout(() => this.closest('tr') && this.closest('tr').remove(), 600);
      } else if (action === 'reject') {
        showToast(`❌ Rejected: ${name}`, 'error');
        setTimeout(() => this.closest('tr') && this.closest('tr').remove(), 600);
      } else if (action === 'delete') {
        if (confirm(`Delete ${name}?`)) {
          showToast(`🗑️ Deleted: ${name}`, 'error');
          setTimeout(() => this.closest('tr') && this.closest('tr').remove(), 600);
        }
      }
    });
  });
}

/* ---- Todo Checkbox Persistence ---- */
function initTodoList() {
  document.querySelectorAll('.todo-check').forEach(cb => {
    const key = 'sf_todo_' + cb.id;
    cb.checked = localStorage.getItem(key) === 'true';
    cb.addEventListener('change', () => localStorage.setItem(key, cb.checked));
  });
}

/* ---- Inspection Report Form (Field Officer) ---- */
function initInspectionForm() {
  const form = document.getElementById('inspectionForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const farmName = document.getElementById('inspFarm')?.value;
    if (!farmName) { showToast('Please select a farm.', 'error'); return; }
    showToast(`✅ Inspection report submitted for ${farmName}`, 'success');
    form.reset();
  });
}

/* ---- Advisory Form (Agronomist) ---- */
function initAdvisoryForm() {
  const form = document.getElementById('advisoryForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const farmer = document.getElementById('advFarmer')?.value;
    showToast(`📋 Advisory sent to ${farmer || 'farmer'}`, 'success');
    form.reset();
  });
}

/* ---- Produce Listing Form (Farmer) ---- */
function initProduceForm() {
  const form = document.getElementById('produceForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const crop = document.getElementById('prodCrop')?.value;
    const qty  = document.getElementById('prodQty')?.value;
    const price= document.getElementById('prodPrice')?.value;
    if (!crop || !qty || !price) { showToast('Please fill all produce fields.', 'error'); return; }
    showToast(`🌾 Listed: ${crop} (${qty}kg @ ₹${price}/kg)`, 'success');

    // Add a new card to the listings section
    const grid = document.getElementById('produceListings');
    if (grid) {
      const card = document.createElement('div');
      card.className = 'col-md-4 col-sm-6';
      card.innerHTML = `<div class="product-card">
        <img src="https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&q=70" alt="${crop}">
        <div class="product-card-body">
          <h6 class="fw-bold mb-1" style="color:var(--text-main)">${crop}</h6>
          <div class="text-muted-sf small">Qty: ${qty} kg &bull; ₹${price}/kg</div>
          <span class="badge bg-success mt-2">Listed</span>
        </div></div>`;
      grid.prepend(card);
    }
    form.reset();
  });
}

/* ---- Cart / Wishlist (Buyer) ---- */
function initBuyerActions() {
  let cart = JSON.parse(localStorage.getItem('sf_cart') || '[]');

  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', function () {
      const name = this.dataset.product || 'Product';
      cart.push({ name, addedAt: new Date().toISOString() });
      localStorage.setItem('sf_cart', JSON.stringify(cart));
      showToast(`🛒 Added to cart: ${name}`, 'success');
      this.textContent = 'Added ✓';
      this.disabled = true;
    });
  });

  document.querySelectorAll('.add-to-wishlist').forEach(btn => {
    btn.addEventListener('click', function () {
      const name = this.dataset.product || 'Product';
      showToast(`❤️ Saved to wishlist: ${name}`, 'success');
    });
  });
}

/* ---- Inquiry Form (Buyer Modal) ---- */
function initInquiryForm() {
  const form = document.getElementById('inquiryForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    showToast('📨 Inquiry sent to farmer!', 'success');
    bootstrap.Modal.getInstance(document.getElementById('inquiryModal'))?.hide();
    form.reset();
  });
}

/* ---- Resource Distribution Form (Coop Manager) ---- */
function initResourceForm() {
  const form = document.getElementById('resourceForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const resource = document.getElementById('resType')?.value;
    showToast(`📦 Resource ${resource} distributed successfully!`, 'success');
    form.reset();
  });
}

/* ---- Announcement Form (Coop Manager) ---- */
function initAnnouncementForm() {
  const form = document.getElementById('announcementForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = document.getElementById('annTitle')?.value;
    showToast(`📢 Announcement posted: ${title}`, 'success');
    const list = document.getElementById('announcementList');
    if (list && title) {
      const now = new Date().toLocaleDateString();
      list.insertAdjacentHTML('afterbegin', `
        <div class="sf-card mb-2 p-3">
          <div class="d-flex justify-content-between">
            <strong style="color:var(--text-main)">${title}</strong>
            <small class="text-muted-sf">${now}</small>
          </div>
          <p class="mb-0 text-muted-sf small mt-1">${document.getElementById('annBody')?.value || ''}</p>
        </div>`);
    }
    form.reset();
  });
}

/* ---- Init all on DOM ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  populateUserInfo();
  initActionButtons();
  initTodoList();
  initInspectionForm();
  initAdvisoryForm();
  initProduceForm();
  initBuyerActions();
  initInquiryForm();
  initResourceForm();
  initAnnouncementForm();

  // Table filters
  initTableFilter('userSearchInput', 'userTable');
  initTableFilter('farmSearchInput', 'farmTable');
  initTableFilter('memberSearchInput', 'memberTable');
  initTableFilter('orderSearchInput', 'orderTable');
});
