(() => {
  const page = document.documentElement.lang;
  const root = document.documentElement.dataset.entry === 'home';
  let saved;
  try { saved = localStorage.getItem('language'); } catch {}
  if (root) {
    const chosen = ['ru', 'en'].includes(saved) ? saved : (/^ru(-|$)/i.test(navigator.language) ? 'ru' : 'en');
    location.replace('/' + chosen + '/' + location.search + location.hash);
    return;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('[data-language]');
    toggle?.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      const next = page === 'ru' ? 'en' : 'ru';
      try { localStorage.setItem('language',next); } catch {}
      toggle.hash = location.hash;
      toggle.search = location.search;
    });
  });
})();
