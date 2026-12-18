(() => {
  const navLinks = document.querySelectorAll('[data-nav]');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setActiveNav(href) {
    navLinks.forEach((link) => {
      if (link.classList.contains('nav-link')) {
        link.classList.toggle('is-active', link.getAttribute('href') === href);
      }
    });
    mobileLinks.forEach((link) => {
      if (link.classList.contains('mobile-link')) {
        link.classList.toggle('is-active', link.getAttribute('href') === href);
      }
    });
  }

  // Mobile menu toggle
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileOverlay = document.getElementById('mobileOverlay');

  function openMenu() {
    if (!burgerBtn || !mobileOverlay) return;
    mobileOverlay.hidden = false;
    document.body.classList.add('menu-open');
    burgerBtn.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    if (!burgerBtn || !mobileOverlay) return;
    mobileOverlay.hidden = true;
    document.body.classList.remove('menu-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
  }

  if (burgerBtn && mobileOverlay) {
    burgerBtn.addEventListener('click', () => {
      const isExpanded = burgerBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileOverlay.addEventListener('click', (e) => {
      if (e.target === mobileOverlay) {
        closeMenu();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 720 && !mobileOverlay.hidden) {
        closeMenu();
      }
    });
  }

  // Interactive Modal System (Product, Case Studies, Contact, Sign In, Get Started, Command Palette)
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  const MODALS = {
    product: {
      title: 'Modular AI Platform',
      html: `
        <p>Production-ready building blocks engineered for deterministic reasoning, multi-agent coordination, and sub-120ms global inference.</p>
        <div class="modal-list">
          <div class="modal-card">
            <div class="modal-card-title">Adaptive Reasoning Core</div>
            <div class="modal-card-desc">Dynamic chain-of-thought routing with 2.4M token context windows and verifiable citations.</div>
          </div>
          <div class="modal-card">
            <div class="modal-card-title">Multi-Agent Orchestration</div>
            <div class="modal-card-desc">Stateful handoffs, tool-use sandboxing, and 24/7 autonomous runtime supervision.</div>
          </div>
          <div class="modal-card">
            <div class="modal-card-title">Zero-Downtime Edge Mesh</div>
            <div class="modal-card-desc">99.99% platform uptime backed by active-active failover across global regions.</div>
          </div>
        </div>
      `,
    },
    'case-studies': {
      title: 'Enterprise Case Studies',
      html: `
        <p>How 2000+ enterprises deploy adaptive intelligence into mission-critical production workflows.</p>
        <div class="modal-list">
          <div class="modal-card">
            <div class="modal-card-title">Global FinTech · Fraud & Risk Triage</div>
            <div class="modal-card-desc">Reduced false-positive escalations by 41% with 94ms median inference latency.</div>
          </div>
          <div class="modal-card">
            <div class="modal-card-title">Cloud Logistics · Autonomous Dispatch</div>
            <div class="modal-card-desc">Coordinated 18,000+ daily route adjustments across 2.4M context window telemetry streams.</div>
          </div>
          <div class="modal-card">
            <div class="modal-card-title">Enterprise SaaS · Support Intelligence</div>
            <div class="modal-card-desc">Resolved 76% of Tier-1 technical diagnostics autonomously with full audit trails.</div>
          </div>
        </div>
      `,
    },
    contact: {
      title: 'Contact Enterprise Team',
      html: `
        <p>Connect with our solutions architects for dedicated cluster provisioning and custom SLAs.</p>
        <form class="modal-form" id="contactModalForm">
          <input class="modal-input" type="text" required placeholder="Full Name" />
          <input class="modal-input" type="email" required placeholder="Work Email" />
          <input class="modal-input" type="text" required placeholder="Company & Use Case" />
          <button type="submit" class="modal-submit">Request Architecture Briefing</button>
        </form>
        <div class="modal-feedback" id="modalFeedback" hidden></div>
      `,
    },
    'sign-in': {
      title: 'Sign in to Workspace',
      html: `
        <p>Access your production clusters, agent pipelines, and telemetry.</p>
        <form class="modal-form" id="signInModalForm">
          <input class="modal-input" type="email" required placeholder="Work Email" />
          <input class="modal-input" type="password" required placeholder="Password" />
          <button type="submit" class="modal-submit">Sign in</button>
        </form>
        <div class="modal-feedback" id="modalFeedback" hidden></div>
      `,
    },
    'get-started': {
      title: 'Start Building',
      html: `
        <p>Provision your modular AI workspace in under 60 seconds.</p>
        <form class="modal-form" id="getStartedModalForm">
          <input class="modal-input" type="text" required placeholder="Workspace / Organization Name" />
          <input class="modal-input" type="email" required placeholder="Developer Email" />
          <button type="submit" class="modal-submit">Create Production Workspace</button>
        </form>
        <div class="modal-feedback" id="modalFeedback" hidden></div>
      `,
    },
    command: {
      title: 'Quick Actions',
      html: `
        <p>Jump directly to platform modules or controls.</p>
        <div class="cmd-list">
          <button type="button" class="cmd-item" data-cmd-modal="product">
            <span>Explore Modular AI Platform</span><span class="cmd-hint">Product</span>
          </button>
          <button type="button" class="cmd-item" data-cmd-modal="case-studies">
            <span>View Enterprise Case Studies</span><span class="cmd-hint">Deployments</span>
          </button>
          <button type="button" class="cmd-item" data-cmd-modal="get-started">
            <span>Create Production Workspace</span><span class="cmd-hint">Get Started</span>
          </button>
          <button type="button" class="cmd-item" data-cmd-modal="contact">
            <span>Contact Solutions Architects</span><span class="cmd-hint">Contact</span>
          </button>
        </div>
      `,
    },
  };

  function openModal(key) {
    const spec = MODALS[key];
    if (!spec || !modalBackdrop || !modalTitle || !modalBody) return;
    modalTitle.textContent = spec.title;
    modalBody.innerHTML = spec.html;
    modalBackdrop.hidden = false;

    const form = modalBody.querySelector('form');
    const feedback = modalBody.querySelector('#modalFeedback');
    if (form && feedback) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        feedback.hidden = false;
        feedback.textContent =
          key === 'sign-in'
            ? 'Credentials verified. Redirecting to workspace...'
            : 'Request received. Our team has logged your workspace inquiry.';
        form.reset();
      });
    }

    modalBody.querySelectorAll('[data-cmd-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openModal(btn.getAttribute('data-cmd-modal'));
      });
    });
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.hidden = true;
  }

  document.querySelectorAll('[data-nav], [data-mobile-link], [data-modal]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const href = el.getAttribute('href');
      const modalKey = el.getAttribute('data-modal');
      if (href && href.startsWith('#')) {
        e.preventDefault();
      }
      if (el.hasAttribute('data-nav') || el.classList.contains('mobile-link')) {
        setActiveNav(href || '#home');
      }
      if (modalKey) {
        openModal(modalKey);
      } else {
        closeModal();
      }
      closeMenu();
    });
  });

  if (modalCloseBtn && modalBackdrop) {
    modalCloseBtn.addEventListener('click', closeModal);
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) closeModal();
    });
  }

  // Ambient video play/pause & Cmd+K command palette
  const bgVideo = document.getElementById('bgVideo');
  const videoToggleBtn = document.getElementById('videoToggleBtn');
  const videoToggleIcon = document.getElementById('videoToggleIcon');
  const cmdTriggerBtn = document.getElementById('cmdTriggerBtn');

  if (bgVideo && videoToggleBtn && videoToggleIcon) {
    videoToggleBtn.addEventListener('click', () => {
      if (bgVideo.paused) {
        bgVideo.play();
        videoToggleIcon.className = 'fa-solid fa-pause';
        videoToggleBtn.setAttribute('aria-label', 'Pause background video');
      } else {
        bgVideo.pause();
        videoToggleIcon.className = 'fa-solid fa-play';
        videoToggleBtn.setAttribute('aria-label', 'Play background video');
      }
    });
  }

  if (cmdTriggerBtn) {
    cmdTriggerBtn.addEventListener('click', () => openModal('command'));
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openModal('command');
    } else if (e.key === 'Escape') {
      if (modalBackdrop && !modalBackdrop.hidden) closeModal();
      if (mobileOverlay && !mobileOverlay.hidden) closeMenu();
    }
  });

  // Stats count-up animation (easeOutCubic, once via IntersectionObserver threshold 0.25)
  const statValues = Array.from(document.querySelectorAll('.stat-value'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function formatStat(val, decimals, suffix) {
    return `${val.toFixed(decimals)}${suffix}`;
  }

  function animateStats() {
    statValues.forEach((el, i) => {
      const target = parseFloat(el.dataset.target || '0');
      const suffix = el.dataset.suffix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);

      if (prefersReducedMotion) {
        el.textContent = formatStat(target, decimals, suffix);
        return;
      }

      const duration = 1500 + i * 80;
      const delay = 480 + i * 90;

      setTimeout(() => {
        const start = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;
          el.textContent = formatStat(current, decimals, suffix);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = formatStat(target, decimals, suffix);
          }
        }

        requestAnimationFrame(tick);
      }, delay);
    });
  }

  const statsFooter = document.querySelector('.stats-footer');
  if (statsFooter && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateStats();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(statsFooter);
  } else {
    animateStats();
  }
})();
