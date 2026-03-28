const apiBase = window.location.pathname.includes('/public/') ? '/public' : '';

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Server error');
  return await response.json();
}

function getLocalUsers() {
  const raw = localStorage.getItem('codenestUsers');
  if (!raw) return [];
  try {
    return JSON.parse(raw).map(user => ({
      ...user,
      membership: user.membership || false,
      progress: user.progress || 0,
      source: 'local'
    }));
  } catch {
    return [];
  }
}

function renderUsers(users) {
  const container = document.getElementById('usersList');
  if (!container) return;
  if (!users.length) return container.textContent = 'No registered students yet.';
  container.innerHTML = users.map(user => `
    <div class="project-card">
      <strong>${user.email}</strong>
      <p>Progress: ${user.progress || 0}% · Membership: ${user.membership ? 'Active' : 'Pending'}</p>
      <p class="small-text">Source: ${user.source || 'remote'}</p>
    </div>
  `).join('');
}

function renderPayments(payments) {
  const container = document.getElementById('paymentsList');
  if (!container) return;
  if (!payments.length) return container.textContent = 'No pending payment requests.';
  container.innerHTML = payments.map(payment => `
    <div class="project-card">
      <div><strong>${payment.email}</strong> - ${payment.approved ? 'Approved' : 'Pending'}</div>
      <p>Code: ${payment.code}</p>
      <div class="project-actions">
        ${payment.approved ? '<span class="status-pill">Approved</span>' : `<button class="button button-primary" onclick="approvePayment('${payment.email}')">Approve</button>`}
      </div>
    </div>
  `).join('');
}

async function loadUsers() {
  const localUsers = getLocalUsers();
  try {
    const users = await fetchJson(`${apiBase}/users`);
    renderUsers([...users, ...localUsers]);
  } catch (error) {
    renderUsers(localUsers);
  }
}

async function loadPayments() {
  try {
    const payments = await fetchJson(`${apiBase}/payments`);
    renderPayments(payments);
  } catch (error) {
    const container = document.getElementById('paymentsList');
    if (container) container.textContent = 'Backend unavailable. No payment requests to show.';
  }
}

async function approvePayment(email) {
  if (!confirm(`Approve membership for ${email}?`)) return;
  try {
    const response = await fetch(`${apiBase}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || result.msg || 'Approval failed');
    alert(result.msg);
    loadPayments();
    loadUsers();
  } catch (error) {
    alert('Unable to approve through backend: ' + error.message);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const role = localStorage.getItem('codenestRole');
  const adminAccess = localStorage.getItem('codenestAdminAccess');
  if (role !== 'admin' && adminAccess !== 'true') {
    window.location.href = 'login.html';
    return;
  }
  loadPayments();
  loadUsers();
});
