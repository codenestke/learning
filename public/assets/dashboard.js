function updateProgressDisplay(progress) {
  const fill = document.getElementById('progressFill');
  const value = document.getElementById('progressValue');
  if (fill) fill.style.width = `${progress}%`;
  if (value) value.textContent = `${progress}%`;
}

function setMembershipStatus(isMember) {
  const status = document.getElementById('membershipStatus');
  if (!status) return;
  status.textContent = isMember ? 'Premium member unlocked' : 'Membership pending approval';
  status.classList.toggle('status-active', isMember);
}

async function payMembership(email) {
  const code = prompt('Enter the M-Pesa confirmation code after payment to 0740582544');
  if (!code) return;
  try {
    const response = await fetch('/pay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || result.msg || 'Payment request failed');
    alert('Payment request submitted. Wait for admin approval.');
  } catch (error) {
    alert(error.message);
  }
}

async function submitProgress(email, progressValue) {
  try {
    const response = await fetch('/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, progress: progressValue })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || result.msg || 'Update failed');
    document.getElementById('progressMessage').textContent = 'Progress saved successfully.';
    document.getElementById('progressMessage').className = 'message success';
    const user = JSON.parse(localStorage.getItem('codenestUser') || '{}');
    user.progress = progressValue;
    localStorage.setItem('codenestUser', JSON.stringify(user));
    updateProgressDisplay(progressValue);
  } catch (error) {
    document.getElementById('progressMessage').textContent = error.message;
    document.getElementById('progressMessage').className = 'message error';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const userJson = localStorage.getItem('codenestUser');
  const role = localStorage.getItem('codenestRole');
  if (role !== 'user' || !userJson) {
    window.location.href = '/login.html';
    return;
  }

  const user = JSON.parse(userJson);
  document.getElementById('userName').textContent = user.email || 'Learner';
  document.getElementById('dashboardSummary').textContent = `Learning progress: ${user.progress || 0}% and membership status: ${user.membership ? 'active' : 'pending approval'}.`;
  updateProgressDisplay(user.progress || 0);
  setMembershipStatus(user.membership);

  const unlockBtn = document.getElementById('unlockBtn');
  if (unlockBtn) {
    unlockBtn.addEventListener('click', () => payMembership(user.email));
  }

  const saveProgressBtn = document.getElementById('saveProgressBtn');
  if (saveProgressBtn) {
    saveProgressBtn.addEventListener('click', () => {
      const input = document.getElementById('progressInput');
      const value = Number(input.value);
      if (Number.isNaN(value) || value < 0 || value > 100) {
        document.getElementById('progressMessage').textContent = 'Enter a valid progress value between 0 and 100.';
        document.getElementById('progressMessage').className = 'message error';
        return;
      }
      submitProgress(user.email, value);
    });
  }
});
