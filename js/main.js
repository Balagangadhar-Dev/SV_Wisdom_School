/**
 * ============================================================================
 * SARASWATI VISHWA WISDOM SCHOOL & JUNIOR COLLEGE — INTERACTIVE CONTROLLER
 * Vanilla ES6+ | Zero Dependencies | Accessible Desktop & Mobile UX
 * ============================================================================
 */
'use strict';

(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------------------ */
  const initPreloader = () => {
    const preloader = $('#preloader');
    if (!preloader) return;

    const dismiss = () => {
      if (preloader.classList.contains('fade-out')) return;
      preloader.classList.add('fade-out');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 600);
    };

    if (document.readyState === 'complete') {
      setTimeout(dismiss, 180);
    } else {
      window.addEventListener('load', () => setTimeout(dismiss, 220), { once: true });
    }
    setTimeout(dismiss, 1600);
  };

  /* ------------------------------------------------------------------------
     2. STICKY NAVBAR, SCROLL SPY & MOBILE DRAWER
     ------------------------------------------------------------------------ */
  const initNavigation = () => {
    const navbar = $('#navbar');
    const navToggle = $('#navToggle');
    const navMenu = $('#navMenu');
    const navBackdrop = $('#navBackdrop');
    const navLinks = $$('.nav-link');
    const sections = $$('main section[id]');

    const setMenuOpen = (isOpen) => {
      if (!navMenu || !navToggle) return;
      navMenu.classList.toggle('open', isOpen);
      navToggle.classList.toggle('active', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      if (navBackdrop) navBackdrop.classList.toggle('active', isOpen);
      document.body.classList.toggle('no-scroll', isOpen);
    };

    if (navToggle) {
      navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!navMenu.classList.contains('open'));
      });
    }

    if (navBackdrop) {
      navBackdrop.addEventListener('click', () => setMenuOpen(false));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu && navMenu.classList.contains('open')) {
        setMenuOpen(false);
      }
    });

    // Close drawer on any internal nav click
    $$('a[href^="#"]', navMenu || document).forEach((link) => {
      link.addEventListener('click', () => {
        if (navMenu && navMenu.classList.contains('open')) {
          setMenuOpen(false);
        }
      });
    });

    // Scroll state + Scroll Spy
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || window.pageYOffset;

        if (navbar) {
          navbar.classList.toggle('scrolled', y > 40);
        }

        // Active section highlight
        const scrollProbe = y + 140;
        let currentId = '';
        for (const sec of sections) {
          if (scrollProbe >= sec.offsetTop && scrollProbe < sec.offsetTop + sec.offsetHeight) {
            currentId = sec.id;
            break;
          }
        }
        navLinks.forEach((link) => {
          const hrefId = link.getAttribute('href')?.replace('#', '');
          link.classList.toggle('active', Boolean(currentId && hrefId === currentId));
        });

        ticking = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  /* ------------------------------------------------------------------------
     3. HERO TYPEWRITER & SUBTLE PARALLAX
     ------------------------------------------------------------------------ */
  const initHero = () => {
    // Typewriter cycling through institutional mottos
    const el = $('#typewriter');
    if (el && !prefersReducedMotion) {
      const phrases = [
        'Learn • Build • Compete • Lead • Serve',
        'Education • Character • Success',
        'Rooted in Values • Rising with Knowledge'
      ];
      let pIdx = 0;
      let cIdx = phrases[0].length;
      let deleting = false;

      const step = () => {
        const phrase = phrases[pIdx];
        if (!deleting) {
          cIdx++;
          el.textContent = phrase.slice(0, cIdx);
          if (cIdx === phrase.length) {
            deleting = true;
            setTimeout(step, 2600);
            return;
          }
          setTimeout(step, 62);
        } else {
          cIdx--;
          el.textContent = phrase.slice(0, cIdx);
          if (cIdx === 0) {
            deleting = false;
            pIdx = (pIdx + 1) % phrases.length;
            setTimeout(step, 420);
            return;
          }
          setTimeout(step, 32);
        }
      };

      setTimeout(() => {
        deleting = true;
        step();
      }, 2800);
    }

    // Subtle desktop parallax on hero image
    const heroBg = $('.hero-bg-img');
    if (heroBg && !prefersReducedMotion) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking || window.innerWidth < 768) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            heroBg.style.transform = `scale(1.06) translate3d(0, ${y * 0.18}px, 0)`;
          }
          ticking = false;
        });
      }, { passive: true });
    }
  };

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  const initScrollReveal = () => {
    const items = $$('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('active'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = parseInt(entry.target.dataset.delay || '0', 10);
          setTimeout(() => {
            entry.target.classList.add('active');
          }, delay);
          obs.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -48px 0px', threshold: 0.08 }
    );

    items.forEach((el) => observer.observe(el));
  };

  /* ------------------------------------------------------------------------
     5. ANIMATED COUNTERS
     ------------------------------------------------------------------------ */
  const initCounters = () => {
    const counters = $$('.counter-number');
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.target || '0', 10);
      if (isNaN(target)) return;

      // Keep years like 2011 crisp without comma formatting
      const isYear = target >= 1900 && target <= 2100;
      const format = (n) => (isYear ? String(n) : n.toLocaleString('en-IN'));

      if (prefersReducedMotion) {
        el.textContent = format(target);
        return;
      }

      const startVal = isYear ? target - 16 : 0;
      const duration = 1600;
      const startTime = performance.now();

      const tick = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
        const current = Math.round(startVal + (target - startVal) * eased);
        el.textContent = format(current);
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
      return;
    }

    const obs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((c) => obs.observe(c));
  };

  /* ------------------------------------------------------------------------
     6. SCOPED TABS CONTROLLER (Academics + Junior College)
     ------------------------------------------------------------------------ */
  const initTabs = () => {
    $$('[data-tabs]').forEach((container) => {
      const buttons = $$('.tab-btn[data-tab]', container);
      const panels = $$('.tab-panel[data-panel]', container);
      if (!buttons.length || !panels.length) return;

      const activate = (tabId) => {
        buttons.forEach((btn) => {
          const active = btn.dataset.tab === tabId;
          btn.classList.toggle('active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        panels.forEach((panel) => {
          const active = panel.dataset.panel === tabId;
          panel.classList.toggle('active', active);
        });
      };

      buttons.forEach((btn, index) => {
        btn.addEventListener('click', () => activate(btn.dataset.tab));

        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            const next = buttons[(index + 1) % buttons.length];
            next.focus();
            activate(next.dataset.tab);
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            const prev = buttons[(index - 1 + buttons.length) % buttons.length];
            prev.focus();
            activate(prev.dataset.tab);
          }
        });
      });
    });
  };

  /* ------------------------------------------------------------------------
     7. CAMPUS GALLERY CAROUSEL + THUMBNAILS + SWIPE
     ------------------------------------------------------------------------ */
  const initCampusCarousel = () => {
    const showcase = $('.campus-showcase');
    if (!showcase) return;

    const slides = $$('.carousel-slide', showcase);
    const thumbs = $$('.thumb-btn', showcase);
    const prevBtn = $('.carousel-prev', showcase);
    const nextBtn = $('.carousel-next', showcase);
    const stage = $('#campusCarousel');

    if (slides.length < 2) return;

    let current = 0;
    let timer = null;
    let paused = false;

    const goTo = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
      thumbs.forEach((thumb, i) => thumb.classList.toggle('active', i === current));
    };

    const startAuto = () => {
      stopAuto();
      if (prefersReducedMotion) return;
      timer = setInterval(() => {
        if (!paused) goTo(current + 1);
      }, 5500);
    };

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goTo(current - 1);
        startAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goTo(current + 1);
        startAuto();
      });
    }

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => {
        const idx = parseInt(thumb.dataset.slideTo || '0', 10);
        goTo(idx);
        startAuto();
      });
    });

    showcase.addEventListener('mouseenter', () => { paused = true; });
    showcase.addEventListener('mouseleave', () => { paused = false; });

    // Touch swipe on mobile
    if (stage) {
      let touchStartX = 0;
      let touchStartY = 0;
      stage.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }, { passive: true });

      stage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          goTo(dx < 0 ? current + 1 : current - 1);
          startAuto();
        }
      }, { passive: true });
    }

    startAuto();
  };

  /* ------------------------------------------------------------------------
     8. FULLSCREEN LIGHTBOX (Campus Views & Official Posters)
     ------------------------------------------------------------------------ */
  const initLightbox = () => {
    const lightbox = $('#lightbox');
    const lbImg = $('#lightboxImg');
    const lbCaption = $('#lightboxCaption');
    const lbClose = $('#lightboxClose');
    if (!lightbox || !lbImg) return;

    const open = (src, caption = '') => {
      lbImg.src = src;
      lbImg.alt = caption || 'Preview';
      if (lbCaption) lbCaption.textContent = caption;
      lightbox.classList.add('active');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    };

    const close = () => {
      lightbox.classList.remove('active');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
    };

    $$('[data-lightbox]').forEach((img) => {
      img.addEventListener('click', () => open(img.dataset.lightbox, img.dataset.caption || img.alt));
    });

    $$('[data-lightbox-trigger]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        open(btn.dataset.lightboxTrigger, btn.dataset.caption || '');
      });
    });

    if (lbClose) lbClose.addEventListener('click', close);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('active')) close();
    });
  };

  /* ------------------------------------------------------------------------
     9. GOOGLE FORM LOADING INDICATOR
     ------------------------------------------------------------------------ */
  const initGoogleFormLoader = () => {
    const iframe = $('#googleEnquiryForm');
    const loader = $('#gformLoader');
    if (!iframe || !loader) return;

    const hideLoader = () => loader.classList.add('hidden');
    iframe.addEventListener('load', hideLoader, { once: true });
    setTimeout(hideLoader, 4000);
  };

  /* ------------------------------------------------------------------------
     10. BACK TO TOP & COPYRIGHT YEAR
     ------------------------------------------------------------------------ */
  const initUtilities = () => {
    const backBtn = $('#backToTop');
    if (backBtn) {
      window.addEventListener('scroll', () => {
        backBtn.classList.toggle('visible', window.scrollY > 480);
      }, { passive: true });

      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    const yearEl = $('#currentYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  };

  /* ------------------------------------------------------------------------
     BOOTSTRAP
     ------------------------------------------------------------------------ */
  const boot = () => {
    initPreloader();
    initNavigation();
    initHero();
    initScrollReveal();
    initCounters();
    initTabs();
    initCampusCarousel();
    initLightbox();
    initGoogleFormLoader();
    initUtilities();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
