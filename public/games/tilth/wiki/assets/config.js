(function configureGuide() {
  window.TILTH_GAME = '../play/index.html';
  if (parent !== window) {
    for (const link of document.querySelectorAll('[data-play]')) {
      link.addEventListener('click', event => {
        event.preventDefault();
        parent.postMessage({ type: 'workstation:practice', mode: link.dataset.play }, location.origin);
      });
    }
  }
  for (const input of document.querySelectorAll('.address')) {
    input.addEventListener('click', () => input.select());
  }
  for (const link of document.querySelectorAll('figure a[href^="assets/shot-"]')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      const dialog = document.createElement('dialog');
      dialog.className = 'screenshot';
      dialog.setAttribute('aria-label', 'Full screenshot');
      const close = document.createElement('button');
      close.className = 'button primary';
      close.textContent = 'Back to article';
      close.onclick = () => dialog.close();
      dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
      dialog.onclose = () => dialog.remove();
      dialog.append(close, link.querySelector('img').cloneNode());
      document.body.append(dialog);
      dialog.showModal();
    });
  }
})();
