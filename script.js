const menu = document.querySelector('.toggle');
const navLinks = [...document.querySelectorAll('nav a')];
const sections = navLinks.map(link => document.querySelector(link.hash));
const header = document.querySelector('header');

function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
header.addEventListener('focusout', event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
});

// La última sección puede ser más corta que la ventana.
function updateNavigation() {
  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const threshold = header.offsetHeight + 80;
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= threshold || atBottom) current = section;
  }
  for (const link of navLinks) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
updateNavigation();

const filters = document.querySelector('.filters');
const cards = document.querySelectorAll('.projects article');
const results = document.querySelector('#resultados');
filters.hidden = false;

function filterProjects(category) {
  let count = 0;
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.dataset.filter === category);
  }
  for (const card of cards) {
    const visible = category === 'todos' || card.dataset.category.split(' ').includes(category);
    if (visible && card.hidden) card.classList.add('appear');
    card.hidden = !visible;
    if (visible) count++;
  }
  results.textContent = count === 1 ? '1 proyecto' : count + ' proyectos';
  updateNavigation();
}
filters.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button) filterProjects(button.dataset.filter);
});

// El enlace del perfil debe funcionar incluso si el filtro actual oculta el juego.
function showLegacy() {
  if (document.querySelector('#legacy').hidden) filterProjects('todos');
}
document.querySelector('a[href="#legacy"]').addEventListener('click', showLegacy);
window.addEventListener('hashchange', () => {
  if (location.hash === '#legacy') {
    showLegacy();
    document.querySelector('#legacy').scrollIntoView();
  }
});

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('appear');
        observer.unobserve(entry.target);
      }
    }
  });
  document.querySelectorAll('.block, article').forEach(item => observer.observe(item));
  document.addEventListener('animationend', event => event.target.classList.remove('appear'));
}
