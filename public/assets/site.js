document.addEventListener('DOMContentLoaded', () => {
  const shareButton = document.getElementById('shareButton');
  if (shareButton) {
    shareButton.addEventListener('click', async () => {
      const shareData = {
        title: 'CodeNest Academy',
        text: 'Explore modern coding classes, hacking labs, and downloadable projects.',
        url: window.location.href
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
        } catch (error) {
          console.warn('Share canceled');
        }
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Page link copied to clipboard');
      }
    });
  }

  const backgroundVideo = document.querySelector('.section-bg-video');
  if (backgroundVideo) {
    backgroundVideo.addEventListener('ended', () => {
      backgroundVideo.currentTime = 0;
      backgroundVideo.play().catch(() => {
        // Autoplay may be blocked, but loop attribute should handle most cases.
      });
    });
  }
});
