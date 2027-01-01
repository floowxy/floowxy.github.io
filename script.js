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
      apply(next);
      try { localStorage.setItem('tema', next); } catch { /* sin almacenamiento: vale para esta visita */ }
    });
    system.addEventListener('change', (e) => { if (!stored()) apply(e.matches ? 'dark' : 'light'); });
    addEventListener('storage', (e) => { if (e.key === 'tema' && e.newValue) apply(e.newValue); });
  });

  // 2. Sección actual en la cabecera
  run(() => {
    const links = [...document.querySelectorAll('.top nav a')];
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
    };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(spy); } }, { passive: true });
    addEventListener('resize', spy);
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

  // 4. Entrada suave de bloques, una sola vez
  run(() => {
    if (reduced.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        if (!isIntersecting && boundingClientRect.top > 0) return;
        observer.unobserve(target);
        target.classList.add('reveal-in');
        target.classList.remove('reveal-wait');
        setTimeout(() => target.classList.remove('reveal-in'), 500);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      el.classList.add('reveal-wait');
      observer.observe(el);
    });
  });

  // 5. Overleaf: el paso elegido se explica al lado
  run(() => {
    const steps = [...document.querySelectorAll('.step')];
    const show = (step) => steps.forEach((s) => {
      s.setAttribute('aria-pressed', String(s === step));
      $(s.getAttribute('aria-controls')).hidden = s !== step;
    });
    document.querySelector('.explain').classList.add('is-live');
    steps.forEach((s) => s.addEventListener('click', () => show(s)));
    show(steps[0]);
  });

  // 6. Lotka–Volterra: mismo RK4 y valores por defecto que backend/simulation.py
  run(() => {
    const beta = 0.05, delta = 0.02, h = 0.05, tMax = 50;
    const simulate = (alpha, gamma) => {
      const f = (P, D) => [alpha * P - beta * P * D, delta * P * D - gamma * D];
      let P = 80, D = 20;
      const out = [[P, D]];
      for (let k = 0; k < Math.round(tMax / h); k++) {
        const a = f(P, D);
        const b = f(P + 0.5 * h * a[0], D + 0.5 * h * a[1]);
        const c = f(P + 0.5 * h * b[0], D + 0.5 * h * b[1]);
        const d = f(P + h * c[0], D + h * c[1]);
        P = Math.max(P + (h / 6) * (a[0] + 2 * b[0] + 2 * c[0] + d[0]), 0);
        D = Math.max(D + (h / 6) * (a[1] + 2 * b[1] + 2 * c[1] + d[1]), 0);
        out.push([P, D]);
      }
      return out;
    };
    const alpha = $('lv-alpha'), gamma = $('lv-gamma');
    const ticks = [...document.querySelectorAll('.y-axis span')];
    const decimal = (v) => Number(v).toFixed(2).replace('.', ',');
    const draw = () => {
      const data = simulate(Number(alpha.value), Number(gamma.value));
      const maxP = Math.max(...data.map((p) => p[0]));
      const maxD = Math.max(...data.map((p) => p[1]));
      const top = Math.ceil(Math.max(maxP, maxD) / 20) * 20;
      const path = (i) => 'M' + data.filter((_, k) => k % 4 === 0)
        .map((p, k) => `${(k * 4 / (data.length - 1) * 500).toFixed(1)} ${(300 - p[i] / top * 300).toFixed(1)}`)
        .join(' L');
      $('lv-prey').setAttribute('d', path(0));
      $('lv-pred').setAttribute('d', path(1));
      ticks.forEach((t, j) => { t.textContent = Math.round(top * (4 - j) / 4); });
      $('lv-alpha-out').textContent = decimal(alpha.value);
      $('lv-gamma-out').textContent = decimal(gamma.value);
      $('lv-summary').textContent = `Las presas llegan a ${Math.round(maxP)} como máximo y los depredadores a ${Math.round(maxD)}. Suben y bajan en ciclos: cuando hay más presas, después crecen los depredadores.`;
    };
    alpha.addEventListener('input', draw);
    gamma.addEventListener('input', draw);
    $('lv-controls').hidden = false;
    draw();
  });

  // 7. Tabla hash: réplica de HashTable/src (clave % 10, encadenamiento)
  run(() => {
    const SIZE = 10, MAX_NODES = 40;
    const initial = [[12, 100], [22, 200], [32, 300], [15, 400]];
    const list = $('buckets'), input = $('hash-key'), status = $('hash-status'), controls = $('hash-controls');
    const rows = [...list.children];
    let table, nextValue, job = 0;

    const render = (index, freshKey) => {
      const chain = rows[index].querySelector('.chain');
      chain.replaceChildren(...table[index].map(([key, value]) => {
        const node = document.createElement('span');
        node.className = key === freshKey ? 'node is-new' : 'node';
        node.append(String(key));
        const small = document.createElement('small');
        small.textContent = value;
        node.append(small);
        return node;
      }));
      if (!table[index].length) {
        const empty = document.createElement('span');
        empty.className = 'empty';
        empty.textContent = 'vacía';
        chain.append(empty);
      }
    };
    const clearMarks = () => {
      rows.forEach((r) => r.classList.remove('is-active'));
      list.querySelectorAll('.is-visit, .is-found').forEach((n) => n.classList.remove('is-visit', 'is-found'));
    };
    const reset = () => {
      table = Array.from({ length: SIZE }, () => []);
      initial.forEach(([k, v]) => table[k % SIZE].push([k, v]));
      nextValue = 500;
      rows.forEach((_, i) => render(i));
    };
    const wait = () => new Promise((done) => setTimeout(done, reduced.matches ? 0 : 320));

    const operate = async (op) => {
      const mine = ++job;
      clearMarks();
      if (op === 'reset') { reset(); status.textContent = 'Tabla reiniciada con el ejemplo del repositorio.'; return; }
      const key = Number(input.value);
      if (input.value.trim() === '' || !Number.isInteger(key) || key < 0 || key > 999) {
        status.textContent = 'Escribe un número entero entre 0 y 999.';
        input.focus();
        return;
      }
      const index = key % SIZE;
      const formula = `${key} entre ${SIZE} deja resto ${index}: casilla ${index}.`;
      rows[index].classList.add('is-active');
      status.textContent = formula;
      // Recorre la lista nodo por nodo
      const nodes = [...rows[index].querySelectorAll('.node')];
      let at = -1;
      for (let i = 0; i < table[index].length; i++) {
        await wait();
        if (mine !== job) return;
        nodes.forEach((n) => n.classList.remove('is-visit'));
        nodes[i].classList.add('is-visit');
        if (table[index][i][0] === key) { at = i; break; }
      }
      await wait();
      if (mine !== job) return;

      if (op === 'search') {
        if (at >= 0) nodes[at].classList.add('is-found');
        status.textContent = at >= 0
          ? `${formula} Encontrada: la clave ${key} vale ${table[index][at][1]}.`
          : `${formula} La clave ${key} no está.`;
      } else if (op === 'insert') {
        if (at >= 0) {
          table[index][at][1] = nextValue;
          status.textContent = `${formula} La clave ${key} ya estaba: se actualiza su valor a ${nextValue}.`;
        } else if (table.flat().length >= MAX_NODES) {
          status.textContent = `Esta demostración admite hasta ${MAX_NODES} claves. Elimina alguna o reinicia.`;
          return;
        } else {
          table[index].push([key, nextValue]);
          status.textContent = `${formula} Se agrega al final de la lista con valor ${nextValue}.`;
        }
        nextValue += 100;
        render(index, key);
      } else if (at >= 0) {
        table[index].splice(at, 1);
        render(index);
        status.textContent = `${formula} Clave ${key} eliminada.`;
      } else {
        status.textContent = `${formula} La clave ${key} no está: no se elimina nada.`;
      }
    };

    reset();
    controls.hidden = false;
    controls.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => operate(b.dataset.op)));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') operate('insert'); });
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
