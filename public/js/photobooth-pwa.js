(() => {
  'use strict';

  const updateNetworkStatus = () => {
    const badge = document.getElementById('networkStatus');
    const label = document.getElementById('networkStatusText');
    if (!badge || !label) return;
    const online = navigator.onLine;
    badge.dataset.state = online ? 'online' : 'offline';
    label.textContent = online ? 'Online' : 'Offline · local capture only';
    badge.setAttribute('aria-label', online ? 'Server connection available' : 'Offline. Local capture remains available if the booth is cached. Saving and sharing are unavailable.');
  };

  window.addEventListener('online', updateNetworkStatus);
  window.addEventListener('offline', updateNetworkStatus);
  updateNetworkStatus();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Progressive enhancement only; the booth remains usable without a service worker.
      });
    }, { once: true });
  }
})();
