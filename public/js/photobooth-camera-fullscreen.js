(() => {
  const stage = document.getElementById('cameraStage');
  const button = document.getElementById('cameraFullscreenButton');
  if (!stage || !button) return;

  const label = button.querySelector('.camera-fullscreen-label');
  const setActive = (active) => {
    stage.classList.toggle('camera-fullscreen-transparent', active);
    document.body.classList.toggle('camera-fullscreen-active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? 'Exit full-screen camera' : 'View camera full screen');
    button.title = active ? 'Exit full-screen camera' : 'View camera full screen';
    if (label) label.textContent = active ? 'Exit full screen' : 'Full screen';
  };

  button.addEventListener('click', async () => {
    const active = stage.classList.contains('camera-fullscreen-transparent');
    if (active) {
      setActive(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        try { await document.exitFullscreen(); } catch (_) { /* CSS mode has already exited. */ }
      }
      return;
    }

    setActive(true);
    /* Prefer native browser fullscreen; the CSS mode still fills the viewport if unavailable. */
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      try { await document.documentElement.requestFullscreen(); } catch (_) { /* Keep the viewport-filling fallback. */ }
    }
  });

  document.addEventListener('fullscreenchange', () => {
    /* Escape exits native fullscreen; keep the camera UI state in sync. */
    if (!document.fullscreenElement && stage.classList.contains('camera-fullscreen-transparent')) {
      setActive(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && stage.classList.contains('camera-fullscreen-transparent') && !document.fullscreenElement) {
      setActive(false);
    }
  });
})();
