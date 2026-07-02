/* ============================================================
   SmartFarm - auth.js
   Dummy credentials, login validation, register validation
   ============================================================ */

/* ---- Demo Credentials (hardcoded for front-end demo) ---- */
const SF_CREDENTIALS = {
  'admin@smartfarm.com':       { password: 'Admin@123',    role: 'admin',               name: 'Alex Admin',    redirect: 'dashboards/admin.html' },
  'manager@smartfarm.com':     { password: 'Manager@123',  role: 'cooperative-manager', name: 'Maria Manager', redirect: 'dashboards/cooperative-manager.html' },
  'agronomist@smartfarm.com':  { password: 'Agro@123',     role: 'agronomist',          name: 'Dr. Agro',      redirect: 'dashboards/agronomist.html' },
  'farmer@smartfarm.com':      { password: 'Farmer@123',   role: 'farmer',              name: 'Frank Farmer',  redirect: 'dashboards/farmer.html' },
  'fieldofficer@smartfarm.com':{ password: 'Field@123',    role: 'field-officer',       name: 'Fiona Field',   redirect: 'dashboards/field-officer.html' },
  'buyer@smartfarm.com':       { password: 'Buyer@123',    role: 'buyer',               name: 'Bob Buyer',     redirect: 'dashboards/buyer.html' }
};

/* ---- Validation Helpers ---- */
function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.add('is-invalid');
  let fb = field.parentNode.querySelector('.invalid-feedback');
  if (!fb) { fb = document.createElement('div'); fb.className = 'invalid-feedback'; field.parentNode.appendChild(fb); }
  fb.textContent = message;
}

function clearFieldError(fieldId) {
  const field = document.getElementById(fieldId);
  if (!field) return;
  field.classList.remove('is-invalid');
  field.classList.add('is-valid');
}

function clearAllErrors(formId) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
  form.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  return /^[0-9+\-\s()]{7,15}$/.test(phone);
}

function showFormAlert(containerId, message, type = 'danger') {
  const c = document.getElementById(containerId);
  if (!c) return;
  c.innerHTML = `<div class="alert alert-${type} alert-dismissible fade show" role="alert">
    <i class="bi bi-${type === 'danger' ? 'exclamation-triangle' : 'check-circle'}-fill me-2"></i>${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  </div>`;
}

/* ---- LOGIN ---- */
function handleLogin(e) {
  e.preventDefault();
  clearAllErrors('loginForm');
  const email    = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  let valid = true;

  if (!email) { showFieldError('loginEmail', 'Email is required.'); valid = false; }
  else if (!isValidEmail(email)) { showFieldError('loginEmail', 'Enter a valid email address.'); valid = false; }
  else clearFieldError('loginEmail');

  if (!password) { showFieldError('loginPassword', 'Password is required.'); valid = false; }
  else clearFieldError('loginPassword');

  if (!valid) return;

  const user = SF_CREDENTIALS[email];
  if (!user || user.password !== password) {
    showFormAlert('loginAlertContainer', 'Invalid email or password. Check the Demo Accounts below.');
    return;
  }

  // Store session info
  localStorage.setItem('sf_user', JSON.stringify({ email, name: user.name, role: user.role }));
  localStorage.setItem('sf_role', user.role);

  showFormAlert('loginAlertContainer', `Welcome back, ${user.name}! Redirecting...`, 'success');
  setTimeout(() => { window.location.href = user.redirect; }, 1000);
}

/* ---- REGISTER ---- */
function handleRegister(e) {
  e.preventDefault();
  clearAllErrors('registerForm');
  const name     = document.getElementById('regName').value.trim();
  const email    = document.getElementById('regEmail').value.trim();
  const phone    = document.getElementById('regPhone').value.trim();
  const role     = document.getElementById('regRole').value;
  const password = document.getElementById('regPassword').value;
  const confirm  = document.getElementById('regConfirm').value;
  let valid = true;

  if (!name || name.length < 2)      { showFieldError('regName', 'Full name must be at least 2 characters.'); valid = false; }
  else clearFieldError('regName');

  if (!isValidEmail(email))           { showFieldError('regEmail', 'Enter a valid email address.'); valid = false; }
  else clearFieldError('regEmail');

  if (!isValidPhone(phone))           { showFieldError('regPhone', 'Enter a valid phone number.'); valid = false; }
  else clearFieldError('regPhone');

  if (!role)                          { showFieldError('regRole', 'Please select a role.'); valid = false; }
  else clearFieldError('regRole');

  if (password.length < 8)            { showFieldError('regPassword', 'Password must be at least 8 characters.'); valid = false; }
  else if (!/[A-Z]/.test(password))  { showFieldError('regPassword', 'Password must contain at least one uppercase letter.'); valid = false; }
  else if (!/[0-9]/.test(password))  { showFieldError('regPassword', 'Password must contain at least one number.'); valid = false; }
  else clearFieldError('regPassword');

  if (password !== confirm)           { showFieldError('regConfirm', 'Passwords do not match.'); valid = false; }
  else if (confirm)                    clearFieldError('regConfirm');

  if (!valid) return;

  // Save to localStorage (demo only)
  const users = JSON.parse(localStorage.getItem('sf_registered_users') || '[]');
  users.push({ name, email, phone, role, createdAt: new Date().toISOString() });
  localStorage.setItem('sf_registered_users', JSON.stringify(users));

  showFormAlert('registerAlertContainer',
    `Registration successful! Welcome, ${name}. You can now log in with your credentials.`, 'success');
  document.getElementById('registerForm').reset();
  clearAllErrors('registerForm');
}

/* ---- Auto-fill credentials on role select (Login page helper) ---- */
function autofillCredentials(role) {
  const credMap = {
    'admin':               { email: 'admin@smartfarm.com',        pass: 'Admin@123' },
    'cooperative-manager': { email: 'manager@smartfarm.com',      pass: 'Manager@123' },
    'agronomist':          { email: 'agronomist@smartfarm.com',   pass: 'Agro@123' },
    'farmer':              { email: 'farmer@smartfarm.com',       pass: 'Farmer@123' },
    'field-officer':       { email: 'fieldofficer@smartfarm.com', pass: 'Field@123' },
    'buyer':               { email: 'buyer@smartfarm.com',        pass: 'Buyer@123' }
  };
  if (credMap[role]) {
    const ef = document.getElementById('loginEmail');
    const pf = document.getElementById('loginPassword');
    if (ef) ef.value = credMap[role].email;
    if (pf) pf.value = credMap[role].pass;
  }
}

/* ---- Bind events on DOM ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) loginForm.addEventListener('submit', handleLogin);

  const registerForm = document.getElementById('registerForm');
  if (registerForm) registerForm.addEventListener('submit', handleRegister);

  const roleQuickSelect = document.getElementById('roleQuickSelect');
  if (roleQuickSelect) roleQuickSelect.addEventListener('change', e => autofillCredentials(e.target.value));
});

/* ============================================================
   STAFF AUTH CODES — hardcoded per-role (demo)
   Used in staff-register.html validation
   ============================================================ */
const SF_STAFF_AUTH_CODES = {
  'admin':               'ADM-2025-ALPHA',
  'cooperative-manager': 'MGR-2025-BRAVO',
  'agronomist':          'AGR-2025-DELTA',
  'field-officer':       'FLD-2025-ECHO'
};

/* Helper: load pending staff registrations into the admin approvals table */
function loadPendingStaffIntoAdmin() {
  const tbody = document.getElementById('pendingStaffTbody');
  if (!tbody) return;
  const pending = JSON.parse(localStorage.getItem('sf_pending_staff') || '[]');
  if (!pending.length) return;
  pending.forEach((u, i) => {
    const roleBadge = {
      'admin': 'danger', 'cooperative-manager': 'primary',
      'agronomist': 'success', 'field-officer': 'info'
    }[u.role] || 'secondary';
    const row = document.createElement('tr');
    row.dataset.name = u.name;
    row.innerHTML = `
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td><span class="badge bg-${roleBadge}">${u.role.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())}</span></td>
      <td>${u.dept || '—'}</td>
      <td><small>${new Date(u.submittedAt).toLocaleDateString('en-IN')}</small></td>
      <td>
        <button class="btn btn-xs btn-success me-1" data-action="approve" style="font-size:.72rem;padding:2px 8px">✓ Approve</button>
        <button class="btn btn-xs btn-danger" data-action="reject" style="font-size:.72rem;padding:2px 8px">✗ Reject</button>
      </td>`;
    tbody.prepend(row);
  });
}

document.addEventListener('DOMContentLoaded', loadPendingStaffIntoAdmin);
