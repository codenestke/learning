document.addEventListener('DOMContentLoaded', () => {
  const role = localStorage.getItem('codenestRole');
  const isLearner = role === 'user' || role === 'admin';
  const lockBanner = document.getElementById('projectsLock');
  const resourceLock = document.getElementById('resourceLock');
  const docLinks = document.querySelectorAll('.doc-link');
  const downloadLinks = document.querySelectorAll('.project-actions a');

  if (!isLearner) {
    if (lockBanner) lockBanner.style.display = 'block';
    if (resourceLock) resourceLock.style.display = 'block';
    if (docLinks) {
      docLinks.forEach(link => {
        link.classList.add('button-disabled');
        link.setAttribute('href', 'login.html');
        link.textContent = 'Login to access';
      });
    }
    downloadLinks.forEach(link => {
      link.classList.add('button-disabled');
      link.setAttribute('href', 'login.html');
      link.textContent = 'Login to download';
    });
  }
});
