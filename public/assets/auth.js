const apiBase = window.location.pathname.includes('/public/') ? '/public' : '';
const LOCAL_USERS_KEY = 'codenestUsers';
const ADMIN = { email: 'talonsemor@gmail.com', password: '40584043' };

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

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function getStoredUsers() {
  const raw = localStorage.getItem(LOCAL_USERS_KEY);
  try {
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
}

function findStoredUser(email) {
  const normalized = normalizeEmail(email);
  return getStoredUsers().find(user => user.email === normalized);
}

function createLocalUser(email, password) {
  const normalized = normalizeEmail(email);
  const users = getStoredUsers();
  const existing = users.find(user => user.email === normalized);
  if (existing) {
    throw new Error('Email already registered');
  }
  const user = {
    email: normalized,
    password,
    progress: 0,
    membership: false,
    createdAt: new Date().toISOString(),
    source: 'local'
  };
  users.push(user);
  saveStoredUsers(users);
  return user;
}

function updateLocalUser(email, updates) {
  const normalized = normalizeEmail(email);
  const users = getStoredUsers();
  const index = users.findIndex(user => user.email === normalized);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  saveStoredUsers(users);
  return users[index];
}

function setLoginState(user, role = 'user') {
  localStorage.setItem('codenestRole', role);
  localStorage.setItem('codenestUser', JSON.stringify(user));
  if (user.adminAccess) {
    localStorage.setItem('codenestAdminAccess', 'true');
  } else {
    localStorage.removeItem('codenestAdminAccess');
  }
}

function createOwnerUser() {
  return {
    email: ADMIN.email,
    progress: 100,
    membership: true,
    owner: true,
    adminAccess: true,
    source: 'local'
  };
}

function shouldFallbackResponse(result) {
  const errorText = result.error ? result.error.toString().toLowerCase() : '';
  return (
    !result.ok &&
    (!result.status || result.status === 404 || result.status === 405 || errorText.includes('network') || errorText.includes('failed'))
  );
}

async function postJson(url, data) {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const text = await response.text();
    let json = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      return { ok: false, status: response.status, error: 'Invalid server response' };
    }
    return {
      ok: response.ok,
      status: response.status,
      data: json,
      error: json.error || (response.ok ? null : text || response.statusText)
    };
  } catch (error) {
    return { ok: false, error: error.message || 'Network error' };
  }
}

async function handleRegister(event) {
  event.preventDefault();
  const email = document.getElementById('registerEmail').value.trim();
  const password = document.getElementById('registerPassword').value.trim();
  if (!email || !password) {
    return showMessage('#registerMessage', 'Please enter a valid email and password.', 'error');
  }

  const result = await postJson(`${apiBase}/register`, { email, password });
  if (result.ok) {
    try {
      createLocalUser(email, password);
    } catch {
      // already exists locally, ignore
    }
    showMessage('#registerMessage', 'Registration successful. Redirecting to login...', 'success');
    setTimeout(() => window.location.href = 'login.html', 1200);
    return;
  }

  if (shouldFallbackResponse(result)) {
    try {
      createLocalUser(email, password);
      showMessage('#registerMessage', 'Registered locally. You can now login from this browser.', 'success');
      setTimeout(() => window.location.href = 'login.html', 1200);
      return;
    } catch (fallbackError) {
      showMessage('#registerMessage', fallbackError.message, 'error');
      return;
    }
  }

  showMessage('#registerMessage', result.error || 'Registration failed', 'error');
}

function loginLocally(email, password) {
  const normalized = normalizeEmail(email);
  if (normalized === ADMIN.email && password === ADMIN.password) {
    const owner = createOwnerUser();
    setLoginState(owner, 'user');
    return { role: 'user', data: owner };
  }

  const user = findStoredUser(email);
  if (!user) {
    throw new Error('User not found');
  }
  if (user.password !== password) {
    throw new Error('Incorrect credentials');
  }
  setLoginState(user, 'user');
  return { role: 'user', data: user };
}

async function handleLogin(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  if (!email || !password) {
    return showMessage('#loginMessage', 'Enter email and password to continue.', 'error');
  }

  const result = await postJson(`${apiBase}/login`, { email, password });
  if (result.ok) {
    const response = result.data;
    if (response.role === 'admin') {
      localStorage.setItem('codenestRole', 'admin');
      window.location.href = 'admin.html';
      return;
    }
    const user = { email: normalizeEmail(email), ...response.data };
    setLoginState(user);
    window.location.href = 'dashboard.html';
    return;
  }

  if (shouldFallbackResponse(result)) {
    try {
      const response = loginLocally(email, password);
      if (response.role === 'admin') {
        localStorage.setItem('codenestRole', 'admin');
        window.location.href = 'admin.html';
        return;
      }
      window.location.href = 'dashboard.html';
      return;
    } catch (fallbackError) {
      showMessage('#loginMessage', fallbackError.message, 'error');
      return;
    }
  }

  showMessage('#loginMessage', result.error || 'Login failed', 'error');
}

function redirectIfAuthenticated() {
  const role = localStorage.getItem('codenestRole');
  if (role === 'admin') {
    window.location.href = 'admin.html';
  } else if (role === 'user') {
    window.location.href = 'dashboard.html';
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
