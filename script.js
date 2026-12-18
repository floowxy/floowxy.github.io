(() => {
  'use strict';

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
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.1, 0.4] }
    );

    sectionMap.forEach(({ section }) => observer.observe(section));
  }

  // 3. Copy email helper with live-region feedback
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

  // 4. Real GitHub public statistics (cached in sessionStorage to avoid rate limits)
  const reposEl = document.getElementById('gh-repos');
  const starsEl = document.getElementById('gh-stars');
  const langsEl = document.getElementById('gh-langs');
  const sourceEl = document.getElementById('gh-source');

  const CACHE_KEY = 'flowxy_gh_stats_v1';
  const CACHE_TTL_MS = 30 * 60 * 1000;

  const renderGithubStats = (data) => {
    if (reposEl) reposEl.textContent = String(data.publicRepos);
    if (starsEl) starsEl.textContent = String(data.totalStars);
    if (langsEl) langsEl.textContent = data.topLanguages.join(' · ') || '—';
    if (sourceEl) {
      sourceEl.textContent = `Fuente: API pública de GitHub (actualizado ${data.fetchedAt}).`;
    }
  };

  const loadGithubStats = async () => {
    if (!reposEl || !starsEl || !langsEl || !sourceEl) return;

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
      const [userRes, reposRes] = await Promise.all([
        fetch('https://api.github.com/users/floowxy', {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch('https://api.github.com/users/floowxy/repos?per_page=100&type=owner', {
          headers: { Accept: 'application/vnd.github+json' },
        }),
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error('GitHub API unavailable');
      }

      const user = await userRes.json();
      const repos = await reposRes.json();

      const totalStars = Array.isArray(repos)
        ? repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)
        : 0;

      const langCounts = {};
      if (Array.isArray(repos)) {
        repos.forEach((repo) => {
          if (repo.language) {
            langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
          }
        });
      }

      const topLanguages = Object.entries(langCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([lang]) => lang);

      const fetchedAt = new Date().toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });

      const payload = {
        publicRepos: user.public_repos ?? 0,
        totalStars,
        topLanguages,
        fetchedAt,
      };

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ timestamp: Date.now(), payload })
        );
      } catch {
        // Ignore storage errors
      }

      renderGithubStats(payload);
    } catch {
      sourceEl.textContent =
        'No se pudo consultar la API pública de GitHub en este momento. Revisa el perfil directamente en github.com/floowxy.';
    }
  };

  loadGithubStats();

  // 5. Footer year
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
