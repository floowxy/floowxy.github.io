(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const run = (fn) => { try { fn(); } catch (error) { console.error(error); } };

  // Reproducción automática: solo si se quiere, está en pantalla y la pestaña es visible.
  const autoplay = (element, onChange) => {
    let wanted = !reduced.matches, visible = false, running = null;
    const update = () => {
      const next = wanted && visible && !document.hidden;
      onChange(wanted, next, next !== running);
      running = next;
    };
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, { threshold: 0.2 }).observe(element);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', () => { if (reduced.matches) { wanted = false; update(); } });
    return { set: (value) => { wanted = value; update(); }, get wanted() { return wanted; } };
  };

  // 1. Portada: dos personas escriben a la vez; el visitante puede tomar el control
  run(() => {
    const code = $('live-code'), own = $('live-own'), input = $('live-input');
    const write = $('live-write'), play = $('live-play');
    const people = ['ana', 'luis'].map((name) => {
      const source = $(`t-${name}`), paper = $(`p-${name}`);
      return { source, paper, text: source.textContent };
    });
    let timer = 0, at = 0, mine = false, started = false;
    const paint = (count) => people.forEach((p, i) => {
      const value = p.text.slice(0, Math.max(0, count - i * 4));
      p.source.textContent = value;
      p.paper.textContent = value;
    });
    const end = Math.max(...people.map((p, i) => p.text.length + i * 4));
    const tick = () => {
      at = at > end + 30 ? 0 : at + 1;
      paint(at);
      timer = setTimeout(tick, 75);
    };
    const control = autoplay($('live'), (wanted, running, changed) => {
      play.textContent = mine ? 'Volver a la demo' : wanted ? 'Pausar' : 'Reproducir';
      if (!changed) return;
      clearTimeout(timer);
      if (running && !mine) { timer = setTimeout(tick, started ? 75 : 900); started = true; }
    });
    const takeOver = () => {
      if (!mine) {
        mine = true;
        control.set(false);
        code.hidden = true;
        own.hidden = false;
        write.hidden = true;
        people[1].source.textContent = people[1].paper.textContent = people[1].text;
        people[0].paper.textContent = input.value;
      }
      input.focus({ preventScroll: true });
    };
    write.addEventListener('click', takeOver);
    code.addEventListener('click', takeOver);
    input.addEventListener('input', () => { people[0].paper.textContent = input.value; });
    play.addEventListener('click', () => {
      if (mine) {
        mine = false;
        at = 0;
        own.hidden = true;
        code.hidden = false;
        write.hidden = false;
        paint(0);
        control.set(false);
        control.set(true);
      } else {
        if (!control.wanted && at === 0) paint(0);
        control.set(!control.wanted);
      }
    });
    $('live-actions').hidden = false;
  });

  // 2. Overleaf: un punto recorre los pasos y regresa
  run(() => {
    const steps = [...document.querySelectorAll('.step')];
    const explain = document.querySelector('.explain');
    const dot = document.querySelector('.tour-dot');
    const play = $('tour-play');
    const order = [0, 1, 2, 3, 2, 1];
    let current = 0, pos = 0, timer = 0;
    const place = () => {
      const step = steps[current];
      dot.style.transform = `translateY(${step.offsetTop + step.offsetHeight / 2}px)`;
    };
    const show = (index) => {
      current = index;
      steps.forEach((s, i) => {
        s.setAttribute('aria-pressed', String(i === index));
        $(s.getAttribute('aria-controls')).classList.toggle('is-off', i !== index);
      });
      place();
    };
    const tick = () => {
      pos = (pos + 1) % order.length;
      show(order[pos]);
      timer = setTimeout(tick, 2600);
    };
    explain.classList.add('is-live');
    dot.hidden = false;
    show(0);
    const control = autoplay(document.querySelector('.flow'), (wanted, running, changed) => {
      play.textContent = wanted ? 'Pausar recorrido' : 'Reproducir recorrido';
      explain.setAttribute('aria-live', wanted ? 'off' : 'polite');
      if (!changed) return;
      clearTimeout(timer);
      if (running) timer = setTimeout(tick, 1600);
    });
    steps.forEach((s, i) => s.addEventListener('click', () => {
      control.set(false);
      pos = i;
      show(i);
    }));
    play.addEventListener('click', () => control.set(!control.wanted));
    new ResizeObserver(place).observe(document.querySelector('.path'));
    $('tour-controls').hidden = false;
  });

  // 3. Lotka–Volterra: mismo RK4 y valores por defecto que backend/simulation.py
  run(() => {
    const beta = 0.05, delta = 0.02, h = 0.05, tMax = 50, N = tMax / h;
    const simulate = (alpha, gamma) => {
      const f = (P, D) => [alpha * P - beta * P * D, delta * P * D - gamma * D];
      let P = 80, D = 20;
      const out = [[P, D]];
      for (let k = 0; k < N; k++) {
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
    const alpha = $('lv-alpha'), gamma = $('lv-gamma'), area = $('lv-area'), tip = $('lv-tip');
    const clip = $('lv-clip-rect'), play = $('lv-play');
    const [prey, pred] = [area.querySelector('.pt-prey'), area.querySelector('.pt-pred')];
    const scan = area.querySelector('.scan');
    const ticks = [...document.querySelectorAll('.y-axis span')];
    const decimal = (v, n = 2) => Number(v).toFixed(n).replace('.', ',');
    const peak = (data, i) => Math.max(...data.map((p) => p[i]));
    const ceil = (data) => Math.ceil(Math.max(peak(data, 0), peak(data, 1)) / 20) * 20;
    const now = { a: 0.8, g: 0.6 };
    let data = simulate(now.a, now.g), top = ceil(data);
    let frame = 0, tweening = 0, k = 0, inspect = null, drawn = true, playing = false, last = 0;

    const path = (i) => 'M' + data.filter((_, n) => n % 4 === 0)
      .map((p, n) => `${(n * 4 / N * 500).toFixed(1)} ${(300 - p[i] / top * 300).toFixed(1)}`).join(' L');
    const points = () => {
      const n = Math.round(inspect ?? k);
      const [P, D] = data[n];
      const x = `${n / N * 100}%`;
      [[prey, P], [pred, D]].forEach(([el, v]) => {
        el.hidden = !drawn;
        el.style.left = x;
        el.style.top = `${(1 - v / top) * 100}%`;
      });
      scan.hidden = tip.hidden = inspect === null;
      const text = `Tiempo ${decimal(n * h, 1)}\nPresas ${Math.round(P)}\nDepredadores ${Math.round(D)}`;
      scan.style.left = x;
      tip.textContent = text;
      tip.style.left = n > N / 2 ? 'auto' : `calc(${x} + 10px)`;
      tip.style.right = n > N / 2 ? `calc(${100 - n / N * 100}% + 10px)` : 'auto';
      area.setAttribute('aria-valuenow', (n * h).toFixed(1));
      area.setAttribute('aria-valuetext', text.replaceAll('\n', ', '));
    };
    const render = () => {
      $('lv-prey').setAttribute('d', path(0));
      $('lv-pred').setAttribute('d', path(1));
      ticks.forEach((t, j) => { t.textContent = Math.round(top * (4 - j) / 4); });
      points();
    };

    // Al mover un control, la curva viaja hasta el nuevo valor en lugar de saltar
    const morph = () => {
      const a = Number(alpha.value), g = Number(gamma.value);
      const ease = reduced.matches ? 1 : 0.2;
      now.a += (a - now.a) * ease;
      now.g += (g - now.g) * ease;
      data = simulate(now.a, now.g);
      top += (ceil(data) - top) * ease;
      const done = Math.abs(a - now.a) + Math.abs(g - now.g) < 0.002 && Math.abs(ceil(data) - top) < 0.5;
      if (done) { now.a = a; now.g = g; data = simulate(a, g); top = ceil(data); }
      render();
      tweening = done ? 0 : requestAnimationFrame(morph);
    };
    const onInput = () => {
      const target = simulate(Number(alpha.value), Number(gamma.value));
      $('lv-alpha-out').textContent = decimal(alpha.value);
      $('lv-gamma-out').textContent = decimal(gamma.value);
      $('lv-summary').textContent = `Las presas llegan a ${Math.round(peak(target, 0))} como máximo y los depredadores a ${Math.round(peak(target, 1))}. Suben y bajan en ciclos: cuando hay más presas, después crecen los depredadores.`;
      if (!tweening) tweening = requestAnimationFrame(morph);
    };
    alpha.addEventListener('input', onInput);
    gamma.addEventListener('input', onInput);

    // Punto que avanza
    const move = (time) => {
      if (drawn && inspect === null) { k = (k + Math.min(time - last, 50) / 14000 * N) % N; points(); }
      last = time;
      frame = requestAnimationFrame(move);
    };
    const control = autoplay(area, (wanted, running) => {
      play.textContent = wanted ? 'Pausar punto' : 'Mover punto';
      if (running === playing) return;
      playing = running;
      cancelAnimationFrame(frame);
      if (running) { last = performance.now(); frame = requestAnimationFrame(move); }
    });
    play.addEventListener('click', () => control.set(!control.wanted));

    // Las curvas se dibujan al entrar en pantalla
    if (!reduced.matches) {
      drawn = false;
      clip.setAttribute('width', '0');
      const draw = () => {
        const start = performance.now();
        const step = (time) => {
          const part = Math.min(1, Math.max(0, (time - start) / 1800));
          clip.setAttribute('width', String(510 * (1 - (1 - part) ** 2)));
          if (part < 1) requestAnimationFrame(step);
          else { drawn = true; points(); }
        };
        requestAnimationFrame(step);
      };
      const check = () => {
        if (area.getBoundingClientRect().top > innerHeight * 0.75) return;
        removeEventListener('scroll', check);
        draw();
      };
      addEventListener('scroll', check, { passive: true });
      check();
      addEventListener('beforeprint', () => clip.setAttribute('width', '510'));
    }

    // Valores con cursor, dedo o teclado
    const look = (n) => { inspect = n === null ? null : Math.max(0, Math.min(N, Math.round(n))); points(); };
    const fromPointer = (e) => {
      const box = area.getBoundingClientRect();
      look((e.clientX - box.left) / box.width * N);
    };
    area.addEventListener('pointermove', fromPointer);
    area.addEventListener('pointerdown', fromPointer);
    area.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') look(null); });
    document.addEventListener('pointerdown', (e) => { if (inspect !== null && !area.contains(e.target)) look(null); });
    area.tabIndex = 0;
    area.setAttribute('role', 'slider');
    area.setAttribute('aria-label', 'Explorar la gráfica en el tiempo');
    area.setAttribute('aria-valuemin', '0');
    area.setAttribute('aria-valuemax', String(tMax));
    area.addEventListener('keydown', (e) => {
      const from = inspect ?? Math.round(k);
      const move1 = e.shiftKey ? 100 : 20;
      const next = { ArrowLeft: from - move1, ArrowRight: from + move1, Home: 0, End: N }[e.key];
      if (next !== undefined) { e.preventDefault(); look(next); } else if (e.key === 'Escape') look(null);
    });
    area.addEventListener('blur', () => look(null));

    $('lv-controls').hidden = false;
    render();
  });

  // 4. Tabla hash paso a paso: réplica de HashTable/src (clave % 10, encadenamiento)
  run(() => {
    const SIZE = 10, MAX_NODES = 40;
    const list = $('buckets'), input = $('hash-key'), status = $('hash-status'), controls = $('hash-controls');
    const rows = [...list.children], probe = $('h-probe'), tray = $('h-tray'), body = tray.parentElement;
    const play = $('h-play'), prev = $('h-prev'), next = $('h-next'), speed = $('h-speed');
    const elements = new Map();
    let uid = 0, nextValue = 500, frames = [], index = 0, timer = 0, playing = false;

    const copy = (table) => table.map((bucket) => bucket.map((node) => ({ ...node })));
    const start = () => {
      const table = Array.from({ length: SIZE }, () => []);
      [[12, 100], [22, 200], [32, 300], [15, 400]].forEach(([k, v]) => table[k % SIZE].push({ id: ++uid, k, v }));
      return table;
    };

    // Cada operación se convierte en una lista de pasos explicados
    const operation = (before, op, key) => {
      const table = copy(before), i = key % SIZE, steps = [];
      const add = (text, extra = {}) => steps.push({ table: copy(table), key, bucket: i, at: 'bucket', text, ...extra });
      const verb = { insert: 'insertar', search: 'buscar', remove: 'eliminar' }[op];
      add(`Queremos ${verb} la clave ${key}.`, { bucket: null, at: 'tray' });
      add(`${key} entre ${SIZE} deja resto ${key % SIZE}: vamos a la casilla ${i}.`);
      const bucket = table[i];
      if (!bucket.length) add(`La casilla ${i} está vacía.`);
      let found = -1;
      for (let n = 0; n < bucket.length; n++) {
        const node = bucket[n], same = node.k === key;
        if (same) found = n;
        add(same
          ? `¿Es ${node.k} la clave ${key}? Sí.`
          : `¿Es ${node.k} la clave ${key}? No: ${n < bucket.length - 1 ? 'seguimos al siguiente' : 'no quedan más'}.`,
        { at: node.id, visit: node.id });
        // Eliminar recorre toda la lista, como el código; insertar y buscar se detienen al encontrarla
        if (same && op !== 'remove') break;
      }
      if (op === 'search') {
        add(found >= 0 ? `Encontrada: la clave ${key} vale ${bucket[found].v}.` : `La clave ${key} no está en la tabla.`,
          { at: found >= 0 ? bucket[found].id : 'bucket', found: found >= 0 ? bucket[found].id : null });
      } else if (op === 'insert') {
        if (found >= 0) {
          bucket[found].v = nextValue;
          add(`La clave ${key} ya estaba: solo se actualiza su valor a ${nextValue}.`, { at: bucket[found].id, found: bucket[found].id });
        } else {
          const node = { id: ++uid, k: key, v: nextValue };
          bucket.push(node);
          add(`La clave ${key} se agrega al final de la lista, con valor ${nextValue}.`, { at: null, found: node.id });
        }
        nextValue += 100;
      } else if (found >= 0) {
        bucket.splice(found, 1);
        add(bucket.length
          ? `Se arma la lista sin la clave ${key}; las demás se juntan.`
          : `Se quita la clave ${key} y la casilla queda vacía.`, { at: null });
      } else add(`La clave ${key} no estaba: la lista queda igual.`);
      return { table, steps };
    };

    const example = () => {
      nextValue = 500;
      let table = start();
      const all = [{ table: copy(table), at: null, text: 'Ejemplo del repositorio: 12, 22 y 32 comparten la casilla 2. Pulsa Reproducir o Siguiente.' }];
      [['insert', 42], ['search', 22], ['remove', 12]].forEach(([op, key]) => {
        const result = operation(table, op, key);
        all.push(...result.steps);
        table = result.table;
      });
      return all;
    };

    const element = (node) => {
      let el = elements.get(node.id);
      if (!el) {
        el = document.createElement('span');
        el.append(String(node.k), document.createElement('small'));
        elements.set(node.id, el);
      }
      el.querySelector('small').textContent = node.v;
      return el;
    };
    const place = (frame) => {
      tray.hidden = false;
      probe.hidden = frame.at === null;
      if (probe.hidden) return;
      probe.textContent = frame.key;
      const origin = body.getBoundingClientRect();
      let x = 148, y = tray.offsetTop + 7;
      if (frame.at === 'bucket') {
        const box = rows[frame.bucket].getBoundingClientRect();
        x = box.right - origin.left - probe.offsetWidth - 8;
        y = box.top - origin.top + (box.height - probe.offsetHeight) / 2;
      } else if (frame.at !== 'tray') {
        const box = elements.get(frame.at).getBoundingClientRect();
        x = box.left - origin.left + (box.width - probe.offsetWidth) / 2;
        y = box.top - origin.top - probe.offsetHeight + 5;
      }
      probe.style.transform = `translate(${x}px, ${y}px)`;
    };
    const render = () => {
      const frame = frames[index];
      const before = new Map([...elements].filter(([, el]) => el.isConnected).map(([id, el]) => [id, el.getBoundingClientRect()]));
      const probeBox = probe.hidden ? null : probe.getBoundingClientRect();
      rows.forEach((row, i) => {
        const chain = row.querySelector('.chain');
        row.classList.toggle('is-active', frame.bucket === i);
        if (!frame.table[i].length) {
          const empty = document.createElement('span');
          empty.className = 'empty';
          empty.textContent = 'vacía';
          chain.replaceChildren(empty);
          return;
        }
        chain.replaceChildren(...frame.table[i].map((node) => {
          const el = element(node);
          el.className = `node${frame.visit === node.id ? ' is-visit' : ''}${frame.found === node.id ? ' is-found' : ''}`;
          return el;
        }));
      });
      place(frame);
      // Los elementos que cambian de sitio se deslizan desde donde estaban
      if (!reduced.matches) elements.forEach((el, id) => {
        if (!el.isConnected) return;
        const after = el.getBoundingClientRect(), old = before.get(id) ?? (frame.found === id ? probeBox : null);
        if (!old) return;
        const dx = old.left - after.left, dy = old.top - after.top;
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 500 / Number(speed.value), easing: 'cubic-bezier(.4,0,.2,1)' });
      });
      status.textContent = frame.text;
      $('h-count').textContent = `Paso ${index + 1} de ${frames.length}`;
      prev.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === frames.length - 1));
    };

    const stop = () => { clearTimeout(timer); playing = false; };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (index >= frames.length - 1) { control.set(false); return; }
        index++;
        render();
        schedule();
      }, 1700 / Number(speed.value));
    };
    let control = null;
    const label = (wanted) => {
      play.textContent = wanted ? 'Pausar' : 'Reproducir';
      status.setAttribute('aria-live', wanted ? 'off' : 'polite');
    };
    const load = (list2, autostart) => {
      stop();
      control.set(false);
      frames = list2;
      index = 0;
      render();
      if (autostart && !reduced.matches) control.set(true);
    };

    controls.hidden = false;
    frames = example();
    render();
    control = autoplay(document.querySelector('.hash'), (wanted, running) => {
      label(wanted);
      if (running === playing) return;
      playing = running;
      if (running) schedule(); else clearTimeout(timer);
    });

    play.addEventListener('click', () => {
      if (!control.wanted && index === frames.length - 1) { index = 0; render(); }
      control.set(!control.wanted);
    });
    const jump = (delta) => {
      control.set(false);
      index = Math.max(0, Math.min(frames.length - 1, index + delta));
      render();
    };
    prev.addEventListener('click', () => jump(-1));
    next.addEventListener('click', () => jump(1));
    speed.addEventListener('change', () => { if (playing) schedule(); });

    const ask = (op) => {
      if (op === 'reset') { load(example(), false); return; }
      const key = Number(input.value);
      if (input.value.trim() === '' || !Number.isInteger(key) || key < 0 || key > 999) {
        control.set(false);
        status.textContent = 'Escribe un número entero entre 0 y 999.';
        input.focus();
        return;
      }
      const table = frames[index].table;
      if (op === 'insert' && table.flat().length >= MAX_NODES && !table[key % SIZE].some((n) => n.k === key)) {
        control.set(false);
        status.textContent = `Esta demostración admite hasta ${MAX_NODES} claves. Elimina alguna o reinicia.`;
        return;
      }
      load(operation(table, op, key).steps, true);
    };
    controls.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => ask(b.dataset.op)));
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') ask('insert'); });
    addEventListener('resize', () => place(frames[index]));
  });
})();
