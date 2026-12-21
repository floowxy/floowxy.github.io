(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mobile navigation toggle (accessible keyboard & outside click handling)
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');

  if (navToggle && navMenu) {
    const closeMenu = () => {
      navMenu.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        navMenu.classList.contains('is-open') &&
        !navMenu.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // 2. Active section indicator in navigation
  const navLinks = Array.from(document.querySelectorAll('.nav-list a[href^="#"]'));
  const sectionMap = navLinks
    .map((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const section = id ? document.getElementById(id) : null;
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window && sectionMap.length > 0) {
    const setActive = (activeId) => {
      sectionMap.forEach(({ link, section }) => {
        if (section.id === activeId) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-22% 0px -62% 0px', threshold: [0.08, 0.35] }
    );

    sectionMap.forEach(({ section }) => observer.observe(section));
  }

  // 3. Project category filter
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
  const projectCards = Array.from(document.querySelectorAll('.projects-grid .project-card[data-category]'));

  const applyFilter = (category) => {
    filterButtons.forEach((btn) => {
      const active = btn.dataset.filter === category;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    projectCards.forEach((card) => {
      const match = category === 'all' || card.dataset.category === category;
      card.hidden = !match;
    });
  };

  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.dataset.filter || 'all');
      });
    });
  }

  // 4. Deep-link hash support (#mypexchange, #ramar-attendance, #semcomp, projects)
  const openHashTarget = () => {
    const rawHash = window.location.hash;
    if (!rawHash || rawHash.length < 2) return;

    const targetId = decodeURIComponent(rawHash.slice(1));
    const target = document.getElementById(targetId);
    if (!target) return;

    // Ensure filtered project cards are visible when linked directly
    if (target.hidden) {
      applyFilter('all');
    }

    // Auto-expand disclosure details inside the linked card so CV reviewers see full context
    const disclosure = target.querySelector('details.detail-disclosure');
    if (disclosure) {
      disclosure.open = true;
    }

    // Make sure reveal animations never hide a deep-linked section
    const parentSection = target.closest('[data-reveal]');
    if (parentSection) {
      parentSection.classList.add('is-visible');
    }
  };

  openHashTarget();
  window.addEventListener('hashchange', openHashTarget);

  // 5. Subtle scroll-reveal for sections (progressive enhancement)
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
    document.documentElement.classList.add('js-reveal');

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0 }
    );

    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        node.classList.add('is-visible');
      } else {
        revealObserver.observe(node);
      }
    });
  }

  // 6. Native <dialog> lightbox for inspecting real technical screenshots
  const lightbox = document.getElementById('media-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const mediaTriggers = Array.from(document.querySelectorAll('.media-trigger[data-lightbox-src]'));

  if (lightbox && lightboxImg && lightboxCaption && typeof lightbox.showModal === 'function') {
    mediaTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        lightboxImg.src = trigger.dataset.lightboxSrc || '';
        lightboxImg.alt = trigger.dataset.lightboxAlt || '';
        lightboxCaption.textContent = trigger.dataset.lightboxCaption || '';
        lightbox.showModal();
      });
    });

    // Backdrop click fallback for browsers without native closedby="any"
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        lightbox.close();
      }
    });
  }

  // 7. Copy email helper with live-region feedback
  const copyBtn = document.getElementById('copy-email');
  const copyFeedback = document.getElementById('copy-feedback');

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'diego.sotelo@unmsm.edu.pe';
      try {
        await navigator.clipboard.writeText(email);
        copyFeedback.textContent = 'Correo copiado al portapapeles.';
        copyBtn.textContent = 'Copiado';
        window.setTimeout(() => {
          copyBtn.textContent = 'Copiar';
          copyFeedback.textContent = '';
        }, 2500);
      } catch {
        copyFeedback.textContent = `Correo: ${email}`;
      }
    });
  }

  // 8. Real GitHub public statistics (cached in sessionStorage to avoid rate limits)
  const reposEl = document.getElementById('gh-repos');
  const ownReposEl = document.getElementById('gh-own-repos');
  const activityEl = document.getElementById('gh-activity');
  const sourceEl = document.getElementById('gh-source');

  const CACHE_KEY = 'flowxy_gh_stats_v2';
  const CACHE_TTL_MS = 30 * 60 * 1000;

  const renderGithubStats = (data) => {
    if (reposEl) reposEl.textContent = String(data.publicRepos);
    if (ownReposEl) ownReposEl.textContent = String(data.ownRepos);
    if (activityEl) activityEl.textContent = data.activitySummary;
    if (sourceEl) {
      sourceEl.textContent = `Fuente: API pública de GitHub (actualizado ${data.fetchedAt}).`;
    }
  };

  const loadGithubStats = async () => {
    if (!reposEl || !ownReposEl || !activityEl || !sourceEl) return;

    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Date.now() - cached.timestamp < CACHE_TTL_MS) {
          renderGithubStats(cached.payload);
          return;
        }
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const [userRes, reposRes, eventsRes] = await Promise.all([
        fetch('https://api.github.com/users/floowxy', { headers }),
        fetch('https://api.github.com/users/floowxy/repos?per_page=100&type=owner', { headers }),
        fetch('https://api.github.com/users/floowxy/events/public?per_page=30', { headers }),
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error('GitHub API unavailable');
      }

      const user = await userRes.json();
      const repos = await reposRes.json();
      const events = eventsRes.ok ? await eventsRes.json() : [];

      const ownRepos = Array.isArray(repos) ? repos.filter((r) => !r.fork).length : 0;
      const totalStars = Array.isArray(repos)
        ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
        : 0;
      const recentPRs = Array.isArray(events)
        ? events.filter((ev) => ev.type === 'PullRequestEvent').length
        : 0;
      const recentEvents = Array.isArray(events) ? events.length : 0;

      const summaryParts = [];
      if (totalStars > 0) summaryParts.push(`${totalStars} estrellas`);
      if (recentPRs > 0) summaryParts.push(`${recentPRs} PRs recientes`);
      if (recentEvents > 0) summaryParts.push(`${recentEvents} eventos públicos recientes`);
      const activitySummary = summaryParts.join(' · ') || 'Perfil público activo';

      const fetchedAt = new Date().toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const payload = {
        publicRepos: user.public_repos ?? 0,
        ownRepos,
        activitySummary,
        fetchedAt,
      };

      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), payload }));
      } catch {
        // Ignore storage errors
      }

      renderGithubStats(payload);
    } catch {
      if (activityEl) activityEl.textContent = 'Ver actividad en github.com/floowxy';
      sourceEl.textContent =
        'No se pudo consultar la API pública de GitHub en este momento. Revisa el perfil directamente en github.com/floowxy.';
    }
  };

  loadGithubStats();

  // 9. Footer year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
