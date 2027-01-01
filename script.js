(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Cada función es independiente: si una falla, las demás siguen.
  const run = (fn) => { try { fn(); } catch (error) { console.error(error); } };

  // 1. Tema claro / oscuro
  run(() => {
    const button = $('theme-toggle');
    const meta = document.querySelector('meta[name="theme-color"]');
    const system = matchMedia('(prefers-color-scheme: dark)');
    const stored = () => { try { return localStorage.getItem('tema'); } catch { return null; } };
    const apply = (theme) => {
      root.setAttribute('data-theme', theme);
      meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
    };
    apply(root.getAttribute('data-theme') || (system.matches ? 'dark' : 'light'));
    button.hidden = false;
    button.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('tema', next); } catch { /* sin almacenamiento: vale para esta visita */ }
      if (!document.startViewTransition || reduced.matches) { apply(next); return; }
      const b = button.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      root.style.setProperty('--vx', `${x}px`);
      root.style.setProperty('--vy', `${y}px`);
      root.style.setProperty('--vr', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
      document.startViewTransition(() => apply(next));
    });
    system.addEventListener('change', (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light'); });
    addEventListener('storage', (e) => { if (e.key === 'tema' && e.newValue) apply(e.newValue); });
  });

  // 2. Sección actual en la cabecera, con un indicador que se desliza
  run(() => {
    const list = document.querySelector('.top nav ul');
    const links = [...list.querySelectorAll('a')];
    const ink = document.createElement('li');
    ink.className = 'nav-ink';
    ink.setAttribute('aria-hidden', 'true');
    list.append(ink);
    const marks = [
      [$('proyectos'), 0], [$('experiencia'), 1], [$('otros-proyectos'), 0],
      [$('conocimientos'), null], [$('perfil'), 2], [$('contacto'), 3]
    ];
    let queued = false;
    const spy = () => {
      queued = false;
      let active = null;
      marks.forEach(([el, i]) => { if (el.getBoundingClientRect().top < innerHeight * 0.4) active = i; });
      if (innerHeight + scrollY >= root.scrollHeight - 2) active = 3;
      links.forEach((a, i) => (i === active ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      const link = links[active];
      ink.style.opacity = link ? '1' : '0';
      if (link) {
        const a = link.getBoundingClientRect(), b = list.getBoundingClientRect();
        ink.style.width = `${a.width - 16}px`;
        ink.style.transform = `translate(${a.left - b.left + 8}px, ${a.bottom - b.top - 5}px)`;
      }
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(spy); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    document.fonts?.ready.then(queue);
    spy();
  });

  // 3. Enlaces directos: #mypexchange, #ramar-attendance, etc. abren su desplegable
  run(() => {
    const open = () => {
      const target = $(decodeURIComponent(location.hash.slice(1)));
      if (!target || !target.matches('.job, .other')) return;
      const details = target.querySelector('details');
      if (details) details.open = true;
      requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }));
    };
    addEventListener('hashchange', open);
    open();
  });

  // 4. Entradas al bajar, una sola vez. Se decide con la posición, así que un salto rápido no deja nada oculto.
  run(() => {
    if (reduced.matches) return;
    const plan = [
      ['.block-head h2', 'rv-mask'], ['.block-head p', ''], ['.feature', ''], ['.demo-box, .other .shot', 'rv-open'],
      ['.points > div', ''], ['.job', ''], ['.other', ''], ['.tech-row', ''], ['.tech h3', 'rv-mask'],
      ['.fundamentals', ''], ['.about > *', ''], ['.contact', '']
    ];
    let pending = [];
    plan.forEach(([selector, kind]) => document.querySelectorAll(selector).forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('rv-wait');
      if (kind) el.classList.add(kind);
      pending.push(el);
    }));
    const show = (el, delay) => {
      el.style.setProperty('--d', `${delay}ms`);
      el.classList.add('rv-in');
      el.classList.remove('rv-wait');
      setTimeout(() => el.classList.remove('rv-in', 'rv-mask', 'rv-open'), 800 + delay);
    };
    let queued = false;
    const check = () => {
      queued = false;
      const end = innerHeight + scrollY >= root.scrollHeight - 2;
      let order = 0;
      pending = pending.filter((el) => {
        const { top, bottom } = el.getBoundingClientRect();
        if (!end && top > innerHeight * 0.9) return true;
        show(el, bottom < 0 ? 0 : Math.min(order++ * 90, 540));
        return false;
      });
    };
    const queue = () => { if (!queued && pending.length) { queued = true; requestAnimationFrame(check); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    addEventListener('beforeprint', () => { pending.forEach((el) => el.classList.remove('rv-wait')); pending = []; });
    document.addEventListener('focusin', (e) => {
      pending = pending.filter((el) => { if (!el.contains(e.target)) return true; show(el, 0); return false; });
    });
    check();
  });

  // 5. Tecnologías: al elegir una, se resaltan los proyectos donde la usé
  run(() => {
    const box = document.createElement('div');
    box.className = 'trace';
    box.hidden = true;
    box.innerHTML = '<p role="status"></p><ul></ul><button type="button" class="btn">Quitar</button>';
    document.body.append(box);
    const message = box.querySelector('p'), list = box.querySelector('ul'), clear = box.querySelector('button');
    let selected = null;
    const select = (pick) => {
      selected = pick;
      document.querySelectorAll('.tech-pick').forEach((b) => b.setAttribute('aria-pressed', String(b === pick)));
      document.querySelectorAll('.is-traced').forEach((el) => { el.classList.remove('is-traced'); delete el.dataset.trace; });
      list.replaceChildren();
      box.hidden = !pick;
      root.classList.toggle('has-trace', Boolean(pick));
      if (!pick) return;
      const links = [...pick.closest('.tech-row').querySelectorAll('a')];
      links.forEach((link) => {
        const target = $(link.hash.slice(1));
        target.classList.add('is-traced');
        target.dataset.trace = `Aquí usé ${pick.dataset.name}`;
        const li = document.createElement('li');
        li.append(link.cloneNode(true));
        list.append(li);
      });
      message.textContent = links.length
        ? `${pick.dataset.name}: ${links.length === 1 ? '1 proyecto resaltado' : `${links.length} proyectos resaltados`}.`
        : `${pick.dataset.name}: lo vi en los cursos de la carrera; no hay un proyecto en esta página.`;
    };
    document.querySelectorAll('.tech-name').forEach((name) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tech-pick';
      button.dataset.name = name.firstChild.textContent.trim();
      button.setAttribute('aria-pressed', 'false');
      button.append(...name.childNodes);
      name.append(button);
      button.addEventListener('click', () => select(selected === button ? null : button));
    });
    const drop = () => { const back = selected; select(null); back?.focus({ preventScroll: true }); };
    clear.addEventListener('click', drop);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && selected && !document.querySelector('dialog[open]')) drop(); });
  });

  // 8. Visor de capturas
  run(() => {
    const box = $('media-lightbox'), img = $('lightbox-img'), caption = $('lightbox-caption');
    document.querySelectorAll('.zoom').forEach((button) => {
      button.addEventListener('click', () => {
        img.src = button.dataset.lightboxSrc;
        img.alt = button.dataset.lightboxAlt;
        caption.textContent = button.dataset.lightboxCaption;
        box.showModal();
      });
    });
    box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  });

  // 9. Copiar correo
  run(() => {
    const button = $('copy-email'), feedback = $('copy-feedback');
    button.hidden = false;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.email);
        feedback.textContent = 'Correo copiado al portapapeles.';
      } catch {
        feedback.textContent = `No se pudo copiar. Correo: ${button.dataset.email}`;
      }
    });
  });

  $('current-year').textContent = String(new Date().getFullYear());
})();
