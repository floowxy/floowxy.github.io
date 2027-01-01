(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  // 1. Índice (menú en móvil y sección actual)
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('nav-menu');
  const current = document.getElementById('nav-current');
  const links = [...menu.querySelectorAll('a')];
  const sections = links.map((a) => document.getElementById(a.hash.slice(1)));

  const setMenu = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.index nav')) setMenu(false); });
  toggle.closest('nav').addEventListener('focusout', (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });

  let queued = false;
  const spy = () => {
    queued = false;
    const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    let active = 0;
    sections.forEach((s, i) => { if (s.getBoundingClientRect().top < window.innerHeight * 0.35) active = i; });
    if (atEnd) active = sections.length - 1;
    links.forEach((a, i) => (i === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
    current.textContent = links[active].lastChild.textContent;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
  addEventListener('resize', spy);
  spy();

  // 2. Enlaces directos (#mypexchange, #ramar-attendance, #semcomp, ...): abre sus detalles
  const openHashTarget = () => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target || target.tagName !== 'ARTICLE') return;
    const details = target.querySelector('details');
    if (details) details.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
  };
  addEventListener('hashchange', openHashTarget);
  openHashTarget();

  // 3. Pinout: resalta los proyectos donde se usó cada tecnología
  const pins = [...document.querySelectorAll('.pin')];
  const trace = document.getElementById('trace');
  const traceText = document.getElementById('trace-text');
  const traceLinks = document.getElementById('trace-links');
  let selected = null;

  const select = (pin) => {
    selected = pin;
    pins.forEach((p) => p.setAttribute('aria-pressed', String(p === pin)));
    document.querySelectorAll('.is-traced').forEach((el) => el.classList.remove('is-traced'));
    traceLinks.replaceChildren();
    trace.hidden = !pin;
    if (!pin) return;

    const targets = pin.dataset.projects.split(' ').filter(Boolean).map((id) => document.getElementById(id));
    targets.forEach((el) => {
      el.classList.add('is-traced');
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = `#${el.id}`;
      a.textContent = el.querySelector('h3, h4').textContent;
      li.append(a);
      traceLinks.append(li);
    });
    traceText.textContent = targets.length
      ? `${pin.dataset.name}: ${targets.length === 1 ? '1 proyecto resaltado' : `${targets.length} proyectos resaltados`}.`
      : `${pin.dataset.name}: parte de mi formación; no está ligada a un proyecto de esta página.`;
  };

  pins.forEach((pin) => pin.addEventListener('click', () => select(pin === selected ? null : pin)));
  document.getElementById('trace-clear').addEventListener('click', () => {
    const pin = selected;
    select(null);
    pin?.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
    else if (selected) { const pin = selected; select(null); pin.focus(); }
  });

  // 4. Visor de capturas
  const box = document.getElementById('media-lightbox');
  const boxImg = document.getElementById('lightbox-img');
  const boxCaption = document.getElementById('lightbox-caption');
  document.querySelectorAll('.zoom').forEach((button) => {
    button.addEventListener('click', () => {
      boxImg.src = button.dataset.lightboxSrc;
      boxImg.alt = button.dataset.lightboxAlt;
      boxCaption.textContent = button.dataset.lightboxCaption;
      box.showModal();
    });
  });
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });

  // 5. Copiar correo
  const copy = document.getElementById('copy-email');
  const feedback = document.getElementById('copy-feedback');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      feedback.textContent = 'Correo copiado al portapapeles.';
    } catch {
      feedback.textContent = `No se pudo copiar. Correo: ${copy.dataset.email}`;
    }
  });

  document.getElementById('current-year').textContent = String(new Date().getFullYear());
})();
