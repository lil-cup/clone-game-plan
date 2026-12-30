(() => {
  const header = document.getElementById('project-header');
  if (!header) return;
  const pages = [
    ['index', 'Доска', '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M15 4v16M5.5 8h1m5 0h1m5 0h1"/>'],
    ['difficulty','Целевая сложность','<path d="M3 3v18h18M6 15l4-5 4 3 6-8"/><path d="M16 5h4v4"/>'],
    ['bot', 'Как работает бот', '<rect x="3" y="7" width="18" height="13" rx="4"/><path d="M12 7V3M10 3h4M8 12v1m8-1v1m-6 3h4"/>'],
    ['level-design', 'Как строится уровень', '<path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5M3 9h6V3m-6 12h6v6"/><path d="m12 12 8-9 2 2-8 9-3 1z"/>'],
    ['levels', 'Уровни', '<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>'],
    ['obstacles', 'Препятствия', '<rect x="2" y="6" width="20" height="9" rx="2"/><path d="M5 15v5m14-5v5M9 6l-5 9m11-9-5 9m11-9-5 9"/>'],
    ['economy', 'Экономика', '<ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v10c0 1.7 2.7 3 6 3M3 11c0 1.7 2.7 3 6 3m6-8v3"/><circle cx="16.5" cy="15.5" r="5"/>'],
    ['analytics', 'Я.Метрика', '<path d="M4 20v-6h3v6zm7 0V4h3v16zm7 0V9h3v11z"/>'],
    ['music','Музыка и звуки','<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="15" rx="3" ry="3"/>'],
    ['animations','Анимации игры','<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M10 9l5 3-5 3zM3 8h18"/>']
  ];
  const current = header.dataset.page === 'board' ? 'index' : header.dataset.page;
  header.innerHTML = `
    <div class="project-wrap">
      <div class="project-top">
        <a class="project-brand" href="index.html">
          <svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges">
            <path fill="#252641" d="M1 2h4v2h6V2h4v5h-1v6h-2v2H4v-2H2V7H1z"/>
            <path fill="white" d="M5 4h6v1h2v2h1v5h-2v2H4v-2H2V7h1V5h2z"/>
            <path fill="#252641" d="M4 7h3v3H6v1H4zM9 7h3v4h-2v-1H9zM7 11h2v1H7z"/>
            <path fill="white" d="M5 8h1v1H5zM10 8h1v1h-1z"/>
          </svg>
          <span>Clone Game <span class="project-caption">· Кампания</span></span>
        </a>
        <div id="project-actions"></div>
        <button type="button" class="project-menu" aria-expanded="false" aria-controls="project-links">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg>Разделы
        </button>
      </div>
      <nav id="project-links" class="project-nav" aria-label="Разделы проекта">
        ${pages.map(([slug, name, icon]) => `<a href="${slug}.html"${slug === current ? ' aria-current="page"' : ''}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>
          <span>${name}</span></a>`).join('')}
      </nav>
    </div>`;
  const menu = header.querySelector('.project-menu');
  function showMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    header.classList.toggle('expanded', open);
  }
  menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', event => {
    if (event.key === 'Escape' && header.classList.contains('expanded')) {
      showMenu(false);
      menu.focus();
    }
  });
  const actions = document.querySelector('[data-project-actions]');
  if (actions) document.getElementById('project-actions').append(actions.content);
})();
