(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');
  const filterIndicator = document.getElementById('filterIndicator');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectsGrid = document.getElementById('projectsGrid');
  const projectCards = document.querySelectorAll('.project-card');
  const projectsEmpty = document.getElementById('projectsEmpty');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const copyEmailText = document.getElementById('copyEmailText');
  const copyStatus = document.getElementById('copyStatus');
  const yearEl = document.getElementById('tahun');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme Toggle ---------- */
  const syncThemeButton = (theme) => {
    if (!themeToggle) return;
    const isDark = theme === 'dark';
    themeToggle.setAttribute('aria-pressed', String(isDark));
    themeToggle.setAttribute('aria-label', isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  };

  syncThemeButton(root.dataset.theme || 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      localStorage.setItem('theme', next);
      syncThemeButton(next);
    });
  }

  /* ---------- Mobile Menu ---------- */
  const setMenuOpen = (open) => {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  };

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.contains('is-open');
      setMenuOpen(!isOpen);
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (!siteNav.classList.contains('is-open')) return;
      if (!siteNav.contains(event.target) && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------- Hero Load Sequence ---------- */
  const heroSection = document.querySelector('.hero');
  if (heroSection) {
    if (reducedMotion) {
      heroSection.classList.add('is-loaded');
    } else {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => heroSection.classList.add('is-loaded'));
      });
    }
  }

  /* ---------- Scroll Spy ---------- */
  const navLinks = siteNav ? Array.from(siteNav.querySelectorAll('a[href^="#"]')) : [];
  const spySections = Array.from(document.querySelectorAll('main section[id]'));

  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const match = link.getAttribute('href') === `#${sectionId}`;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (navLinks.length && spySections.length && 'IntersectionObserver' in window) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          setActiveNav(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    spySections.forEach((section) => spyObserver.observe(section));
  }

  /* ---------- Section Reveal ---------- */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* ---------- Project Filter & Sliding Indicator ---------- */
  const moveFilterIndicator = (activeBtn, instant = false) => {
    if (!filterIndicator || !activeBtn) return;
    if (instant) {
      filterIndicator.style.transition = 'none';
    }
    filterIndicator.style.width = `${activeBtn.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    if (instant) {
      void filterIndicator.offsetWidth;
      filterIndicator.style.transition = '';
    }
  };

  if (filterButtons.length && projectCards.length) {
    let activeFilter = 'all';
    let exitTimer = null;
    let cleanupTimer = null;

    const initialActive = document.querySelector('.filter-btn.is-active') || filterButtons[0];
    moveFilterIndicator(initialActive, true);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const current = document.querySelector('.filter-btn.is-active');
        if (current) moveFilterIndicator(current, true);
      });
    }

    window.addEventListener('resize', () => {
      const current = document.querySelector('.filter-btn.is-active');
      if (current) moveFilterIndicator(current, true);
    });

    const applyFilter = (filter) => {
      const matchingCards = [];

      projectCards.forEach((card) => {
        card.classList.remove('is-leaving', 'is-entering', 'is-filtering');
        card.style.removeProperty('--filter-delay');

        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
        if (match) {
          card.classList.add('is-visible');
          matchingCards.push(card);
        }
      });

      if (projectsEmpty) {
        projectsEmpty.hidden = matchingCards.length > 0;
      }

      if (reducedMotion || !matchingCards.length) return;

      matchingCards.forEach((card, index) => {
        card.classList.add('is-filtering', 'is-entering');
        card.style.setProperty('--filter-delay', `${index * 45}ms`);
      });

      if (projectsGrid) void projectsGrid.offsetWidth;

      requestAnimationFrame(() => {
        matchingCards.forEach((card) => card.classList.remove('is-entering'));
      });

      cleanupTimer = setTimeout(() => {
        matchingCards.forEach((card) => {
          card.classList.remove('is-filtering');
          card.style.removeProperty('--filter-delay');
        });
      }, 460 + matchingCards.length * 45);
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        if (filter === activeFilter) return;
        activeFilter = filter;

        filterButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });

        moveFilterIndicator(btn);
        clearTimeout(exitTimer);
        clearTimeout(cleanupTimer);

        if (reducedMotion) {
          applyFilter(filter);
          return;
        }

        const visibleCards = Array.from(projectCards).filter((card) => !card.hidden);
        if (!visibleCards.length) {
          applyFilter(filter);
          return;
        }

        visibleCards.forEach((card) => {
          card.classList.remove('is-entering', 'is-filtering');
          card.classList.add('is-leaving');
        });

        exitTimer = setTimeout(() => applyFilter(filter), 140);
      });
    });
  }

  /* ---------- Copy Email ---------- */
  if (copyEmailBtn && copyEmailText) {
    let resetTimer = null;

    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email || '';
      if (!email) return;

      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.classList.add('is-copied');
        copyEmailText.textContent = 'Email Tersalin';
        if (copyStatus) copyStatus.textContent = `${email} berhasil disalin.`;
      } catch {
        if (copyStatus) copyStatus.textContent = `Salin secara manual: ${email}`;
      }

      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyEmailBtn.classList.remove('is-copied');
        copyEmailText.textContent = 'Salin Email';
        if (copyStatus) copyStatus.textContent = '';
      }, 2400);
    });
  }

  /* ---------- Footer Year ---------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
