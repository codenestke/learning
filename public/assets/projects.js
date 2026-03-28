document.addEventListener('DOMContentLoaded', () => {
  const role = localStorage.getItem('codenestRole');
  const isLearner = role === 'user' || role === 'admin';
  const lockBanner = document.getElementById('projectsLock');
  const downloadLinks = document.querySelectorAll('.project-actions a');

  if (!isLearner) {
    if (lockBanner) lockBanner.style.display = 'block';
    downloadLinks.forEach(link => {
      link.classList.add('button-disabled');
      link.setAttribute('href', 'login.html');
      link.textContent = 'Login to download';
    });
  }
});
