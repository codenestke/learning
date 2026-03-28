async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Server error');
  return await response.json();
}

function renderUsers(users) {
  const container = document.getElementById('usersList');
  if (!container) return;
  if (!users.length) return container.textContent = 'No registered students yet.';
  container.innerHTML = users.map(user => `
    <div class="project-card">
      <strong>${user.email}</strong>
      <p>Progress: ${user.progress || 0}% · Membership: ${user.membership ? 'Active' : 'Pending'}</p>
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
  try {
    const users = await fetchJson('/users');
    renderUsers(users);
  } catch (error) {
    document.getElementById('usersList').textContent = error.message;
  }
}

async function loadPayments() {
  try {
    const payments = await fetchJson('/payments');
    renderPayments(payments);
  } catch (error) {
    document.getElementById('paymentsList').textContent = error.message;
  }
}

async function approvePayment(email) {
  if (!confirm(`Approve membership for ${email}?`)) return;
  try {
    const response = await fetch('/approve', {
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
    alert(error.message);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const role = localStorage.getItem('codenestRole');
  const adminAccess = localStorage.getItem('codenestAdminAccess');
  if (role !== 'admin' && adminAccess !== 'true') {
    window.location.href = '/login.html';
    return;
  }
  loadPayments();
  loadUsers();
});
