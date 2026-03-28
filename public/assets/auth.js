const apiBase = '';

function showMessage(selector, message, type = 'success') {
  const container = document.querySelector(selector);
  if (!container) return;
  container.textContent = message;
  container.className = `message ${type}`;
}

function logout() {
  localStorage.removeItem('codenestRole');
  localStorage.removeItem('codenestUser');
  localStorage.removeItem('codenestAdminAccess');
  window.location.href = '/';
}

async function handleRegister(event) {
  event.preventDefault();
  const email = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value.trim();
  if (!email || !password) {
    return showMessage('#registerMessage', 'Please enter a valid email and password.', 'error');
  }
  try {
    const response = await fetch(`${apiBase}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Registration failed');
    showMessage('#registerMessage', 'Registration successful. Redirecting to login...', 'success');
    setTimeout(() => window.location.href = '/login.html', 1200);
  } catch (error) {
    showMessage('#registerMessage', error.message, 'error');
  }
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!email || !password) {
    return showMessage('#loginMessage', 'Enter email and password to continue.', 'error');
  }
  try {
    const response = await fetch(`${apiBase}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Login failed');
    if (result.role === 'admin') {
      localStorage.setItem('codenestRole', 'admin');
      window.location.href = '/admin.html';
      return;
    }
    localStorage.setItem('codenestRole', 'user');
    localStorage.setItem('codenestUser', JSON.stringify({ email, ...result.data }));
    if (result.data && result.data.adminAccess) {
      localStorage.setItem('codenestAdminAccess', 'true');
    } else {
      localStorage.removeItem('codenestAdminAccess');
    }
    window.location.href = '/dashboard.html';
  } catch (error) {
    showMessage('#loginMessage', error.message, 'error');
  }
}

function redirectIfAuthenticated() {
  const role = localStorage.getItem('codenestRole');
  if (role === 'admin') {
    window.location.href = '/admin.html';
  } else if (role === 'user') {
    window.location.href = '/dashboard.html';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);

  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    const role = localStorage.getItem('codenestRole');
    if (role) redirectIfAuthenticated();
    loginForm.addEventListener('submit', handleLogin);
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    const role = localStorage.getItem('codenestRole');
    if (role) redirectIfAuthenticated();
    registerForm.addEventListener('submit', handleRegister);
  }

  function setupPasswordToggle(toggleId, inputId) {
    const toggle = document.getElementById(toggleId);
    const input = document.getElementById(inputId);
    if (!toggle || !input) return;
    toggle.addEventListener('change', () => {
      input.type = toggle.checked ? 'text' : 'password';
    });
  }

  setupPasswordToggle('loginShowPassword', 'loginPassword');
  setupPasswordToggle('registerShowPassword', 'registerPassword');
});
