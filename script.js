(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Progressive Scroll Reveal */
  const revealItems = document.querySelectorAll('.reveal');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && revealItems.length) {
    document.documentElement.classList.add('js-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  /* 2. Mobile Navigation Drawer */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-menu-link');

  function setMenuOpen(isOpen) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileMenu.classList.toggle('is-open', isOpen);
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });
  }

  /* 3. Scroll-Spy Active Navigation */
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const desktopNavLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileNavLinks = Array.from(document.querySelectorAll('.mobile-menu-link'));

  function setActiveSection(id) {
    const updateList = (list) => {
      list.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };
    updateList(desktopNavLinks);
    updateList(mobileNavLinks);
  }

  if ('IntersectionObserver' in window && sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-30% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    sections.forEach((section) => spyObserver.observe(section));
  }

  /* 4. Interactive Skill Category Filter */
  const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
  const skillCards = Array.from(document.querySelectorAll('.skill-card'));

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter || 'all';
      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });

      skillCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.category === selected;
        card.classList.toggle('is-dimmed', !matches);
      });
    });
  });

  /* 5. Copy Email with Accessible Toast */
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(message) {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = 'ezarbn@gmail.com';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        showToast('Email ezarbn@gmail.com disalin!');
      } catch {
        showToast('Silakan salin manual: ezarbn@gmail.com');
      }
    });
  }

  /* 6. Accessible Portrait Lightbox Modal */
  const portraitTrigger = document.getElementById('portraitTrigger');
  const portraitModal = document.getElementById('portraitModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function openModal() {
    if (!portraitModal) return;
    portraitModal.classList.add('is-open');
    portraitModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!portraitModal) return;
    portraitModal.classList.remove('is-open');
    portraitModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (portraitTrigger) portraitTrigger.focus();
  }

  if (portraitTrigger && portraitModal) {
    portraitTrigger.addEventListener('click', openModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);

    portraitModal.addEventListener('click', (event) => {
      if (event.target === portraitModal) {
        closeModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && portraitModal.classList.contains('is-open')) {
        closeModal();
      }
    });
  }

  /* 7. Looping Background Music
     Browsers block audible autoplay until the visitor interacts with the page.
     Strategy: try autoplay immediately; if blocked, start on the first
     click / tap / key press / scroll. A floating button lets visitors mute. */
  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');

  if (bgMusic && musicToggle) {
    bgMusic.loop = true;
    bgMusic.volume = 0.5;

    let userMuted = false;
    const unlockEvents = ['pointerdown', 'pointerup', 'click', 'keydown', 'touchend', 'touchstart', 'wheel', 'scroll'];

    const updateUI = () => {
      const playing = !bgMusic.paused;
      musicToggle.setAttribute('aria-pressed', String(playing));
      musicToggle.setAttribute('aria-label', playing ? 'Matikan musik latar' : 'Putar musik latar');
      musicToggle.classList.toggle('is-waiting', !playing && !userMuted);
    };

    const removeUnlock = () => {
      unlockEvents.forEach((evt) => window.removeEventListener(evt, unlockHandler, true));
    };

    const tryPlay = () => {
      const result = bgMusic.play();
      if (result && typeof result.then === 'function') {
        return result.then(() => { removeUnlock(); updateUI(); return true; })
                     .catch(() => { updateUI(); return false; });
      }
      removeUnlock();
      updateUI();
      return Promise.resolve(true);
    };

    function unlockHandler(event) {
      if (userMuted) return;
      // Let the toggle button handle its own click
      if (event.target && event.target.closest && event.target.closest('#musicToggle')) return;
      tryPlay();
    }

    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, unlockHandler, { capture: true, passive: true })
    );

    musicToggle.addEventListener('click', () => {
      if (bgMusic.paused) {
        userMuted = false;
        tryPlay();
      } else {
        userMuted = true;
        bgMusic.pause();
        removeUnlock();
        updateUI();
      }
    });

    // Safety net: restart if loop is ever interrupted
    bgMusic.addEventListener('ended', () => {
      if (!userMuted) {
        bgMusic.currentTime = 0;
        tryPlay();
      }
    });

    bgMusic.addEventListener('play', updateUI);
    bgMusic.addEventListener('pause', updateUI);

    // Attempt autoplay right away (works if browser allows it)
    tryPlay();
  }
})();
