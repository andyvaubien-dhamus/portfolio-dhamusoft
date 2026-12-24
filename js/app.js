document.addEventListener('DOMContentLoaded', () => {
  const CALENDLY_LINK = 'https://cal.com/andy-vaubien-4rxyqe';
  const MAKE_MANDAT_WEBHOOK = 'https://hook.eu2.make.com/tkdorzxtj3vyuafqa5cbvjccifmnexu7';

  if (window.lucide) {
    try { lucide.createIcons(); } catch (e) {}
  }

  /* 1. HORLOGE, TOAST & BARRE DE PROGRESSION */
  window.showToast = function (msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 3200);
  };
  
  
  let connectorsScrubTimeline = null;

  function stopConnectorsMedia() {
    const vSource = document.getElementById('connectors-source-video');
    if (vSource) vSource.pause();
    const vReal = document.getElementById('connectors-real-video') || document.getElementById('connectors-commentary-video');
    if (vReal) vReal.pause();
  }

  function initConnectorsCanvasScrub() {
    if (connectorsScrubTimeline) {
      if (connectorsScrubTimeline.scrollTrigger) {
        connectorsScrubTimeline.scrollTrigger.kill(true);
      }
      connectorsScrubTimeline.kill();
      connectorsScrubTimeline = null;
    }
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const pinStage = document.getElementById('connectors-hero-pin');
    const canvas = document.getElementById('connectors-canvas');
    const video = document.getElementById('connectors-source-video');
    if (!pinStage || !canvas || !video) return;

    // Sur mobile : aucun épinglage ni scrub vidéo, affichage direct et fluide
    if (window.innerWidth < 900 || window.matchMedia('(max-width: 900px)').matches) {
      stopConnectorsMedia();
      const zoomTarget = document.getElementById('connectors-theater-zoom-target');
      if (zoomTarget) {
        gsap.set(zoomTarget, { clearProps: 'all' });
        zoomTarget.classList.add('is-ready');
      }
      return;
    }

    const ctx = canvas.getContext('2d');

    const drawCover = () => {
      if (!ctx || !video || video.readyState < 2) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const vw = video.videoWidth || 1920;
      const vh = video.videoHeight || 1080;
      if (!vw || !vh || !cw || !ch) return;
      const ratio = Math.max(cw / vw, ch / vh);
      const nw = vw * ratio;
      const nh = vh * ratio;
      const ox = (cw - nw) / 2;
      const oy = (ch - nh) / 2;
      ctx.drawImage(video, 0, 0, vw, vh, ox, oy, nw, nh);
    };

    const resizeCanvas = () => {
      canvas.width = pinStage.clientWidth || window.innerWidth;
      canvas.height = pinStage.clientHeight || window.innerHeight;
      drawCover();
    };

    window.removeEventListener('resize', resizeCanvas);
    window.addEventListener('resize', resizeCanvas);
    video.removeEventListener('seeked', drawCover);
    video.addEventListener('seeked', drawCover);
    video.removeEventListener('timeupdate', drawCover);
    video.addEventListener('timeupdate', drawCover);

    video.pause();

    const startAnimation = () => {
      const duration = video.duration || 12.0;
      resizeCanvas();
      drawCover();

      const veil = document.getElementById('connectors-cream-veil');
      const zoomTarget = document.getElementById('connectors-theater-zoom-target');

      if (zoomTarget) {
        gsap.set(zoomTarget, {
          xPercent: -50,
          yPercent: -50,
          scale: 0.95,
          opacity: 0,
          transformOrigin: '50% 50%'
        });
      }

      const realVideo = document.getElementById('connectors-real-video');
      if (realVideo) {
        realVideo.muted = false;
        realVideo.preload = 'auto';
        const loadFirstFrame = () => {
          try { realVideo.currentTime = 0.05; } catch (e) {}
        };
        if (realVideo.readyState >= 1) {
          loadFirstFrame();
        } else {
          realVideo.addEventListener('loadedmetadata', loadFirstFrame, { once: true });
        }
      }

      connectorsScrubTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: pinStage,
          start: 'top top',
          end: '+=700%',
          pin: true,
          pinSpacing: true,
          scrub: 1.0,
          anticipatePin: 1,
          onUpdate: (self) => {
            const targetTime = self.progress * duration;
            if (!isNaN(targetTime) && isFinite(targetTime)) {
              video.currentTime = targetTime;
            }
            const guideText = document.getElementById('connectors-guide-text');
            if (guideText) {
              if (self.progress >= 0.85) {
                guideText.innerHTML = '<span class="kbd">→</span> Flèche droite pour page suivante';
              } else {
                guideText.textContent = "Faites défiler pour faire circuler l'information";
              }
            }
          }
        }
      });

      // 1. DÉFILEMENT DES PANNEAUX HUD LATÉRAUX
      connectorsScrubTimeline
        .fromTo('.hud-panel-1', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' }, 0.04)
        .to('.hud-panel-1', { opacity: 0, y: -20, duration: 0.06, ease: 'power2.in' }, 0.16)
        .fromTo('.hud-panel-2', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' }, 0.20)
        .to('.hud-panel-2', { opacity: 0, y: -20, duration: 0.06, ease: 'power2.in' }, 0.32)
        .fromTo('.hud-panel-3', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' }, 0.36)
        .to('.hud-panel-3', { opacity: 0, y: -20, duration: 0.06, ease: 'power2.in' }, 0.48)
        .fromTo('.hud-panel-4', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.10, ease: 'power2.out' }, 0.52)
        .to('.hud-panel-4', { opacity: 0, y: -20, duration: 0.06, ease: 'power2.in' }, 0.60);

      // 2. APPARITION NETTE ET OPAQUE DU MONITEUR EN FIN DE ZOOM (0.82 -> 0.94)
      connectorsScrubTimeline
        .fromTo(veil,
          { opacity: 0 },
          { opacity: 1, duration: 0.10, ease: 'power1.inOut' },
          0.82
        )
        .fromTo(zoomTarget,
          {
            opacity: 0,
            scale: 0.96
          },
          {
            opacity: 1,
            scale: 1.0,
            duration: 0.08,
            ease: 'power2.out',
            onUpdate: function() {
              if (zoomTarget) {
                if (this.progress() > 0.15) zoomTarget.classList.add('is-ready');
                else zoomTarget.classList.remove('is-ready');
              }
            }
          },
          0.84
        );

      if (lenis) lenis.resize();
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
    };

    if (video.readyState >= 2) {
      startAnimation();
    } else {
      video.addEventListener('loadeddata', startAnimation, { once: true });
    }
  }
  let ticKineticTriggers = [];

  function initTicKineticExperience() {
    ticKineticTriggers.forEach((t) => t.kill());
    ticKineticTriggers = [];

    if (typeof gsap === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const panel1 = document.getElementById('panel-1');
    if (!panel1 || !panel1.classList.contains('active')) return;

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }

    const sec1 = document.getElementById('tic-card-1');
    if (sec1) {
      const num1 = sec1.querySelector('.tic-watermark-num');
      const text1 = sec1.querySelectorAll('.panel-kicker, h2, .tic-cadre-lead-lg, .tic-pilier-item, .tic-actions-row, .tic-institutional-trust-bar, .tic-video-bar');
      const tl1 = gsap.timeline({ delay: 0.08 });
      if (num1) {
        tl1.fromTo(num1, { opacity: 0, scale: 0.5, y: 24 }, { opacity: 0.35, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.5)' });
      }
      if (text1.length) {
        tl1.fromTo(text1, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.07, ease: 'power3.out' }, '-=0.28');
      }
    }

    ['tic-card-2', 'tic-card-3', 'tic-card-4'].forEach((secId) => {
      const sec = document.getElementById(secId);
      if (!sec) return;
      const num = sec.querySelector('.tic-watermark-num');
      const texts = sec.querySelectorAll('.panel-kicker, h3, h4, p, .tic-eligibility-box, .tic-inputs-grid, .chrono-choice-row, .chrono-grid, .tic-chrono-box, #themis-mode-row, .seal-preview, .tic-faq-item, .tic-final-cta-clean');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sec,
          start: 'top 84%',
          toggleActions: 'play none none none',
        },
      });
      if (num) {
        tl.fromTo(num, { opacity: 0, scale: 0.5, y: 24 }, { opacity: 0.35, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.5)' });
      }
      if (texts.length) {
        tl.fromTo(texts, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.65, stagger: 0.06, ease: 'power3.out' }, '-=0.28');
      }
      if (tl.scrollTrigger) ticKineticTriggers.push(tl.scrollTrigger);
    });

    if (typeof ScrollTrigger !== 'undefined' && window.innerWidth >= 900) {
      const simLeft = document.querySelector('#tic-card-2 .tic-layout > div:first-child');
      const simRight = document.querySelector('#tic-card-2 .tic-summary-panel');
      if (simLeft && simRight) {
        const tw1 = gsap.to(simLeft, {
          y: 30,
          ease: 'none',
          scrollTrigger: { trigger: '#tic-card-2', start: 'top bottom', end: 'bottom top', scrub: 1.2 },
        });
        const tw2 = gsap.to(simRight, {
          y: -30,
          ease: 'none',
          scrollTrigger: { trigger: '#tic-card-2', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
        });
        ticKineticTriggers.push(tw1.scrollTrigger, tw2.scrollTrigger);
      }

      const chronoLeft = document.querySelector('#tic-card-3 .tic-card3-grid > div:first-child');
      const chronoRight = document.querySelector('#tic-card-3 .tic-card3-grid > div:last-child');
      if (chronoLeft && chronoRight) {
        const tw3 = gsap.to(chronoLeft, {
          y: -24,
          ease: 'none',
          scrollTrigger: { trigger: '#tic-card-3', start: 'top bottom', end: 'bottom top', scrub: 1 },
        });
        const tw4 = gsap.to(chronoRight, {
          y: 26,
          ease: 'none',
          scrollTrigger: { trigger: '#tic-card-3', start: 'top bottom', end: 'bottom top', scrub: 1.4 },
        });
        ticKineticTriggers.push(tw3.scrollTrigger, tw4.scrollTrigger);
      }
    }
  }

  let lenis = null;
  const scrollBar = document.getElementById('scroll-progress');
  if (typeof Lenis === 'function' && typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ({ progress }) => {
      if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.update();
      if (scrollBar) scrollBar.style.width = (progress * 100).toFixed(2) + '%';
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);

    gsap.to('#map-stage', {
      y: -36,
      ease: 'none',
      scrollTrigger: {
        trigger: '#orbital-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
    gsap.to('.approach-ghost', {
      y: -14,
      ease: 'none',
      scrollTrigger: {
        trigger: '#orbital-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: true
      }
    });
  } else {
    window.addEventListener('scroll', () => {
      const top = document.body.scrollTop || document.documentElement.scrollTop;
      const h = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (scrollBar && h > 0) scrollBar.style.width = ((top / h) * 100) + '%';
    });
  }

  function updateClock() {
    const el = document.getElementById('utc4-clock');
    if (!el) return;
    try {
      el.textContent = new Intl.DateTimeFormat('fr-FR', {
        timeZone: 'America/Guadeloupe', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
      }).format(new Date()) + ' UTC-4';
    } catch (e) {
      el.textContent = new Date().toLocaleTimeString('fr-FR') + ' UTC-4';
    }
  }
  setInterval(updateClock, 1000);
  updateClock();

  const sealBtn = document.getElementById('rigor-seal-btn');
  const sealPopover = document.getElementById('seal-popover');
  if (sealBtn && sealPopover) {
    sealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sealPopover.classList.toggle('active');
    });
    document.addEventListener('click', (e) => {
      if (!sealBtn.contains(e.target)) sealPopover.classList.remove('active');
    });
  }

  /* SCÈNE MOTS-CLÉS MÉTIER (01 -> 03) */
  const spotlight = document.getElementById('craft-spotlight');
  if (spotlight) {
    const craftSlides = Array.from(spotlight.querySelectorAll('.craft-slide'));
    let craftIdx = 0;
    let craftPaused = false;

    const showCraft = (nextIdx) => {
      if (craftSlides.length < 2) return;
      const prevSlide = craftSlides[craftIdx];
      craftIdx = (nextIdx + craftSlides.length) % craftSlides.length;

      if (prevSlide && prevSlide !== craftSlides[craftIdx]) {
        prevSlide.classList.add('is-exiting');
        setTimeout(() => {
          if (!prevSlide.classList.contains('active')) prevSlide.classList.remove('is-exiting');
        }, 560);
      }

      craftSlides.forEach((slide, i) => {
        if (i === craftIdx) slide.classList.remove('is-exiting');
        slide.classList.toggle('active', i === craftIdx);
      });
    };

    spotlight.addEventListener('mouseenter', () => { craftPaused = true; });
    spotlight.addEventListener('mouseleave', () => { craftPaused = false; });
    setInterval(() => {
      if (!craftPaused && !document.hidden && !document.body.classList.contains('is-open')) {
        showCraft(craftIdx + 1);
      }
    }, 5200);
  }

  /* RÉVÉLATION AU CLIC DES MÉTIERS CIBLES */
  const audiencePills = Array.from(document.querySelectorAll('.audience-pill'));
  audiencePills.forEach((pill) => {
    pill.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !pill.classList.contains('is-revealed');
      audiencePills.forEach((p) => {
        p.classList.remove('is-revealed');
        p.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        pill.classList.add('is-revealed');
        pill.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.audience-band')) {
      audiencePills.forEach((p) => {
        p.classList.remove('is-revealed');
        p.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /* PARALLAX DOUCE SUR LA CARTE 3D AU REPOS */
  const mapRig = document.getElementById('map-rig');
  document.addEventListener('mousemove', (e) => {
    if (document.body.classList.contains('is-open') || !mapRig) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    mapRig.style.transform = `translate(${x}px, ${y}px)`;
  });

  /* 2. NAVIGATION DES PAGES (OUVERTURE EN HAUT DE PAGE & BARRAGE PAGE 02) */
  let currentOpen = -1;
  let transitionTimer = null;

  function syncTicHeaderMetrics() {
    if (!document.body.classList.contains('is-tic-page')) return;
    const tb = document.querySelector('.topbar');
    const nv = document.querySelector('.top-pages-nav');
    if (tb && nv) {
      const tbH = Math.ceil(tb.getBoundingClientRect().height);
      const nvH = Math.ceil(nv.getBoundingClientRect().height);
      document.documentElement.style.setProperty('--topbar-h', tbH + 'px');
      document.documentElement.style.setProperty('--tic-header-h', (tbH + nvH) + 'px');
    }
  }

  window.addEventListener('resize', syncTicHeaderMetrics);

  window.openItem = function (idx, scrollTarget) {
    if (currentOpen === idx && !scrollTarget) {
      window.closeContent();
      return;
    }

    if (transitionTimer) clearTimeout(transitionTimer);
    const wasOpen = document.body.classList.contains('is-open');
    const drawerStage = document.querySelector('.content-drawer-stage');

    const applyOpen = () => {
      currentOpen = idx;
      document.body.classList.remove('is-returning');
      document.body.classList.add('is-open');
      document.querySelectorAll('.page-nav-btn').forEach((el, i) => el.classList.toggle('active', i === idx));
      document.body.classList.toggle('is-page-tic', idx === 1);
      document.querySelectorAll('.panel').forEach((el, i) => el.classList.toggle('active', i === idx));
      document.body.classList.toggle('is-tic-page', idx === 1);

      if (idx === 1) {
        calculateTic();
        syncTicHeaderMetrics();
        setTimeout(initTicKineticExperience, 120);
      } else {
        ticKineticTriggers.forEach((t) => t.kill());
        ticKineticTriggers = [];
        document.documentElement.style.removeProperty('--topbar-h');
        document.documentElement.style.removeProperty('--tic-header-h');
        const vTic = document.getElementById('tic-real-video');
        if (vTic) vTic.pause();
      }

      document.body.classList.toggle('is-connectors-page', idx === 2);

        if (idx === 2) {
          setTimeout(initConnectorsCanvasScrub, 100);
        } else {
          stopConnectorsMedia();
          if (connectorsScrubTimeline) {
            if (connectorsScrubTimeline.scrollTrigger) {
              connectorsScrubTimeline.scrollTrigger.kill(true);
            }
            connectorsScrubTimeline.kill();
            connectorsScrubTimeline = null;
          }
          if (typeof ScrollTrigger !== 'undefined') {
            ScrollTrigger.getAll().forEach((st) => {
              if (st.trigger && st.trigger.id === 'connectors-hero-pin') {
                st.kill(true);
              }
            });
          }
          const pinStage = document.getElementById('connectors-hero-pin');
          if (pinStage) gsap.set(pinStage, { clearProps: 'all' });
          const zoomT = document.getElementById('connectors-theater-zoom-target');
          if (zoomT) gsap.set(zoomT, { clearProps: 'all' });
        }

      if (idx === 5) {
        setTimeout(initTurntableScrub, 120);
      } else {
        if (turntableTimeline) {
          if (turntableTimeline.scrollTrigger) {
            turntableTimeline.scrollTrigger.kill(true);
          }
          turntableTimeline.kill();
          turntableTimeline = null;
        }
        const ring = document.getElementById('turntable-ring');
        if (ring) gsap.set(ring, { clearProps: 'all' });
        [0, 1, 2, 3, 4].forEach((i) => {
          const c = document.getElementById(`tt-card-${i}`);
          if (c) gsap.set(c, { clearProps: 'all' });
        });
      }

      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });

      requestAnimationFrame(() => {
        document.body.classList.remove('is-transitioning');
        if (drawerStage) drawerStage.classList.remove('is-leaving');
        if (idx === 1) syncTicHeaderMetrics();
        if (lenis) {
          lenis.resize();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }
      });

      setTimeout(() => {
        if (idx === 1) syncTicHeaderMetrics();
        if (lenis) {
          lenis.resize();
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        }
      }, 350);

      if (scrollTarget) {
        setTimeout(() => {
          const target = document.querySelector(scrollTarget);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 260);
      }
    };

    if (!wasOpen) {
      document.body.classList.add('is-transitioning');
      transitionTimer = setTimeout(applyOpen, 160);
    } else {
      if (drawerStage) drawerStage.classList.add('is-leaving');
      transitionTimer = setTimeout(applyOpen, 140);
    }
  };

  window.closeContent = function () {
    if (currentOpen === -1 && !document.body.classList.contains('is-open')) return;
    if (transitionTimer) clearTimeout(transitionTimer);
    document.body.classList.add('is-transitioning');

    transitionTimer = setTimeout(() => {
      currentOpen = -1;
      stopConnectorsMedia();
      const vTicClose = document.getElementById('tic-real-video');
      if (vTicClose) vTicClose.pause();
      if (connectorsScrubTimeline) {
        if (connectorsScrubTimeline.scrollTrigger) {
          connectorsScrubTimeline.scrollTrigger.kill(true);
        }
        connectorsScrubTimeline.kill();
        connectorsScrubTimeline = null;
      }
      const pinStage = document.getElementById('connectors-hero-pin');
      if (pinStage) gsap.set(pinStage, { clearProps: 'all' });

      if (turntableTimeline) {
        if (turntableTimeline.scrollTrigger) {
          turntableTimeline.scrollTrigger.kill(true);
        }
        turntableTimeline.kill();
        turntableTimeline = null;
      }
      const ring = document.getElementById('turntable-ring');
      if (ring) gsap.set(ring, { clearProps: 'all' });
      [0, 1, 2, 3, 4].forEach((i) => {
        const c = document.getElementById(`tt-card-${i}`);
        if (c) gsap.set(c, { clearProps: 'all' });
      });

      document.body.classList.remove('is-connectors-page');
      document.body.classList.remove('is-open', 'is-transitioning', 'is-tic-page', 'is-page-tic');
      document.documentElement.style.removeProperty('--topbar-h');
      document.documentElement.style.removeProperty('--tic-header-h');
      document.body.classList.add('is-returning');
      document.querySelectorAll('.page-nav-btn').forEach((el) => el.classList.remove('active'));
      document.querySelectorAll('.panel').forEach((el) => el.classList.remove('active'));
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, behavior: 'auto' });
      setTimeout(() => document.body.classList.remove('is-returning'), 580);
    }, 200);
  };

  document.querySelectorAll('.page-nav-btn').forEach((btn) => {
    const idx = parseInt(btn.dataset.arc, 10);
    btn.addEventListener('click', () => window.openItem(idx));
  });

  /* 3. MODALES UNIVERSELLES (CAL.COM, PLAQUETTE, MANDAT) */
  const modal = document.getElementById('modal');
  const modalBody = document.getElementById('modal-body');

  window.closeModal = function () {
    if (modal) modal.classList.add('hidden');
    document.body.style.overflow = 'auto';
    if (lenis) lenis.start();
    if (modalBody) modalBody.innerHTML = '';
  };

  function openModalHtml(html) {
    if (!modal || !modalBody) return;
    modalBody.innerHTML = html;
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
  }

  document.addEventListener('click', (e) => {
    if (e.target && (e.target.id === 'modal-close-btn' || e.target.id === 'modal-overlay')) {
      window.closeModal();
    }
  });

  window.openCalendlyModal = function () {
    if (!modal || !modalBody) { window.open(CALENDLY_LINK, '_blank'); return; }
    openModalHtml(
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:1rem;">' +
      '<div>' +
      '<span style="font-size:0.75rem;font-weight:800;color:#007D6B;text-transform:uppercase;">Prise de Contact Directe</span>' +
      '<h2 style="font-size:1.55rem;font-weight:800;color:#231610;margin-top:0.25rem;">📅 Réserver un appel flash (15 min offert)</h2>' +
      '<p style="font-size:0.92rem;color:#6E5346;margin-top:0.3rem;">Choisissez directement votre créneau avec Andy Vaubien.</p>' +
      '</div>' +
      '<a href="' + CALENDLY_LINK + '" target="_blank" style="background:#00C2A8;color:#061A17;padding:0.65rem 1.1rem;border-radius:999px;text-decoration:none;font-weight:800;font-size:0.85rem;">Ouvrir dans un onglet ↗</a>' +
      '</div>' +
      '<div style="height:540px;width:100%;border-radius:8px;overflow:hidden;border:1px solid #E8DFD1;"><iframe src="' + CALENDLY_LINK + '" style="width:100%;height:100%;border:none;"></iframe></div>'
    );
  };

  window.openPlaquetteModal = function () {
    let qrSiteHtml = '<img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&margin=4&color=231610&data=https%3A%2F%2Fwww.dhamusoft.fr" alt="QR Code www.dhamusoft.fr" style="width:72px;height:72px;display:block;border-radius:5px;background:#fff;" />';
    try {
      if (typeof window.qrcode === 'function') {
        const qr = window.qrcode(0, 'M');
        qr.addData('https://www.dhamusoft.fr');
        qr.make();
        qrSiteHtml = qr.createSvgTag({ cellSize: 3, margin: 1, scalable: true })
          .replace('<svg ', '<svg style="width:72px;height:72px;display:block;border-radius:5px;background:#fff;padding:3px;" ');
      }
    } catch (e) {}

    const getPlaquetteHtml = () => `
      <div class="triptyque-sheet" style="background:#EFE2D0; color:#231610; font-family:'Plus Jakarta Sans',-apple-system,sans-serif; min-height:192mm; height:192mm; display:grid; grid-template-columns:1fr 1fr 1fr; gap:6mm; padding:5mm 6mm; box-sizing:border-box; border:1px solid rgba(35,22,16,0.22); border-radius:8px; page-break-after:always; margin-bottom:1.5rem;">

        <!-- VOLET 1 : CIRCUIT CHÈQUE TIC 80 % -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.2mm; height:100%; border-right:1px dashed rgba(35,22,16,0.28); padding-right:6mm;">
          <div style="background:#231610; padding:0.45rem 0.65rem; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.84rem; font-weight:800; color:#EFE2D0;">01. Chèque TIC sous Mandat</span>
            <span style="background:#00C2A8; color:#061A17; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:0.58rem; padding:2px 6px; border-radius:4px;">80 % / 40 %</span>
          </div>
          <div style="background:#FFFDF9; border-left:3px solid #991B1B; border-radius:4px; padding:0.45rem 0.6rem; font-size:0.69rem; color:#7F1D1D; line-height:1.38;">
            <strong>Effet incitatif (UE 651/2014 Art. 6) :</strong> aucune commande ni facture avant l'Accusé de Réception régional. Sinon, l'aide est perdue.
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; background:#F7EFE4; padding:0.45rem 0.65rem; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#231610;">01 — Mandat Jalon 1 &amp; Cadrage</div>
            <p style="font-size:0.69rem; color:#4B3226; margin:3px 0 0; line-height:1.4;">500 € HT (<strong>reste réel 100 € HT</strong> après prise en charge 80 %), Note d'Impact 3P et devis proforma aux libellés FEDER.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; background:#FFFDF9; padding:0.45rem 0.65rem; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#007D6B;">02 — Dépôt &amp; Accusé de Réception</div>
            <p style="font-size:0.69rem; color:#4B3226; margin:3px 0 0; line-height:1.4;">Vérification des pièces justificatives (Kbis, DGFIP, CGSS, CNI, RIB) et dépôt Région. <strong>Achats autorisés dès l'AR (48–72h).</strong></p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid rgba(35,22,16,0.35); background:#F7EFE4; padding:0.45rem 0.65rem; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#231610;">03 — Arrêté d'Attribution Régional</div>
            <p style="font-size:0.69rem; color:#4B3226; margin:3px 0 0; line-height:1.4;">Vote de la Commission Permanente réservant votre subvention (option prudente avant engagement matériel).</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; background:#FFFDF9; padding:0.45rem 0.65rem; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#231610;">04 — Clôture Jalon 2 &amp; Virement RIB</div>
            <p style="font-size:0.69rem; color:#4B3226; margin:3px 0 0; line-height:1.4;">Jalon 2 (500 € HT • reste 100 €), PV de recette, liasse ASP et <strong>virement direct sur votre RIB professionnel</strong>.</p>
          </div>
        </div>

        <!-- VOLET 2 : MÉTHODE EN 4 TEMPS & GARANTIES -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.2mm; height:100%; border-right:1px dashed rgba(35,22,16,0.28); padding-right:6mm;">
          <div style="background:#231610; padding:0.45rem 0.65rem; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.84rem; font-weight:800; color:#EFE2D0;">02. Méthode &amp; Garanties</span>
            <span style="background:#EFE2D0; color:#231610; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:0.58rem; padding:2px 6px; border-radius:4px;">SUR MESURE</span>
          </div>
          <div style="flex:1.5; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; padding:0.5rem 0.65rem; background:#FFFDF9; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; font-weight:800; color:#231610; margin-bottom:4px;">Démarche en 4 temps</div>
            <p style="font-size:0.685rem; color:#4B3226; line-height:1.45; margin:0;">
              <strong>1. Appel Flash (15 min) :</strong> gains de temps et choix entre Voie Directe sans délai ou Chèque TIC.<br>
              <strong>2. Lancement &amp; Collecte :</strong> cadrage en 3 axes, collecte des contenus web et création des comptes Stripe, Make et Drive.<br>
              <strong>3. Mise en Œuvre Réelle :</strong> passerelles, THEMIS, site mobile ou appli testés sur vos vrais cas sans couper l'activité.<br>
              <strong>4. Clôture &amp; Autonomie :</strong> PV de recette, formation, remise des accès et liasse ASP si subvention.
            </p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; padding:0.45rem 0.65rem; background:#F7EFE4; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#231610; margin-bottom:2px;">Zéro bouleversement &amp; Souveraineté</div>
            <p style="font-size:0.685rem; color:#4B3226; margin:0; line-height:1.4;">Vos données restent chez vous en Guadeloupe (bases locales SQLite) avec option multi-postes sur serveurs français OVH.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; padding:0.45rem 0.65rem; background:#FFFDF9; border-radius:0 0 6px 6px;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; font-weight:800; color:#231610; margin-bottom:2px;">Licence permanente &amp; Proximité</div>
            <p style="font-size:0.685rem; color:#4B3226; margin:0; line-height:1.4;">Aucun loyer forcé pour ouvrir vos dossiers, et un interlocuteur direct à Capesterre-Belle-Eau.</p>
          </div>
        </div>

        <!-- VOLET 3 : COUVERTURE (RECTO UNE FOIS PLIÉE) -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.4mm; height:100%;">
          <div style="text-align:center; padding-top:1mm;">
            <img src="assets/images/logo_dhamusoft.png" alt="Logo Dhamusoft" style="width:100%; max-width:205px; margin:0 auto; display:block;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:0.60rem; font-weight:700; letter-spacing:0.10em; color:#007D6B; margin-top:4px;">
              CAPESTERRE-BELLE-EAU • GUADELOUPE
            </div>
          </div>

          <div style="background:#FFFDF9; border:1px solid rgba(35,22,16,0.16); border-radius:8px; padding:0.6rem 0.75rem;">
            <div style="font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:1.25rem; line-height:1.08; color:#231610;">
              <div>Élan.</div>
              <div style="margin-left:14px;">Liberté.</div>
              <div style="margin-left:28px; display:inline-block; margin-top:2px; padding:2px 9px; border-radius:6px; background:#231610; color:#EFE2D0;">Richesse.</div>
            </div>
            <div style="font-family:'La Belle Aurore',cursive; font-size:0.86rem; color:rgba(35,22,16,0.68); border-top:1px solid rgba(35,22,16,0.14); margin-top:6px; padding-top:5px; line-height:1.25;">
              Vos outils s'accordent en silence, pour retrouver votre essence.
            </div>
          </div>

          <div style="border-top:1px solid rgba(35,22,16,0.18); padding-top:5px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:0.56rem; font-weight:700; color:#007D6B; letter-spacing:0.08em; margin-bottom:3px;">DOMAINES D'INTERVENTION</div>
            <div style="font-size:0.70rem; font-weight:700; color:#231610; line-height:1.45;">
              Ingénierie numérique Guadeloupe • Passerelles de données • Site web &amp; e-commerce • Éditeur logiciel THEMIS
            </div>
            <div style="font-size:0.64rem; color:#735749; margin-top:4px; line-height:1.35;">
              <strong>Conçu pour :</strong> Artisans &amp; BTP • Professionnels de Santé • Prestataires &amp; TPE • Associations
            </div>
          </div>

          <div style="background:#231610; color:#EFE2D0; padding:0.65rem 0.8rem; border-radius:10px;">
            <div style="font-family:'JetBrains Mono',monospace; font-size:0.60rem; font-weight:700; color:#00C2A8; letter-spacing:0.08em; border-bottom:1px solid rgba(239,226,208,0.18); padding-bottom:4px; margin-bottom:6px;">
              CONTACT DIRECT &amp; RENDEZ-VOUS
            </div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div style="font-size:0.69rem; line-height:1.5; color:#E8DFD1;">
                <strong style="color:#FFFFFF; font-size:0.82rem; font-family:'Bricolage Grotesque',sans-serif;">Andy VAUBIEN</strong><br>
                <span style="color:#00C2A8; font-size:0.65rem; font-weight:700;">Concepteur SI &amp; Fondateur</span><br>
                Tél : <strong style="color:#FFF;">0690 05 11 44</strong><br>
                Mail : <strong style="color:#FFF;">dhamusoft@gmail.com</strong><br>
                Web : <strong style="color:#FFF;">www.dhamusoft.fr</strong>
              </div>
              <div style="flex-shrink:0; text-align:center;">
                ${qrSiteHtml}
                <span style="display:block; font-family:'JetBrains Mono',monospace; font-size:0.52rem; color:#00C2A8; font-weight:700; margin-top:2px;">SCANNER</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- PAGE 2 (VERSO INTÉRIEUR DU TRIPTYQUE) -->
      <div class="triptyque-sheet" style="background:#EFE2D0; color:#231610; font-family:'Plus Jakarta Sans',-apple-system,sans-serif; min-height:192mm; height:192mm; display:grid; grid-template-columns:1fr 1fr 1fr; gap:6mm; padding:5mm 6mm; box-sizing:border-box; border:1px solid rgba(35,22,16,0.22); border-radius:8px; page-break-before:always;">

        <!-- VOLET 4 : CONNECTEURS & LOGICIEL THEMIS -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.4mm; height:100%; border-right:1px dashed rgba(35,22,16,0.28); padding-right:6mm;">
          <div style="background:#231610; padding:0.45rem 0.65rem; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.84rem; font-weight:800; color:#EFE2D0;">03. Connecteurs &amp; THEMIS</span>
            <span style="background:#00C2A8; color:#061A17; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:0.58rem; padding:2px 6px; border-radius:4px;">CŒUR MÉTIER</span>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; background:#FFFDF9; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Connecteurs logiciels &amp; Robots PDF</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Suppression des copier-coller entre vos PDF, e-mails, tableaux Excel et logiciels métiers pour récupérer plusieurs heures par semaine.</p>
          </div>
          <div style="flex:1.15; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; background:#F7EFE4; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Suite THEMIS ERP (Éditeur)</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Devis et contrats en 5 minutes, factures Factur-X PDF/A-3 2026 (Art. 286 CGI), suivi URSSAF / TVA DOM 8,5 % et rapprochement bancaire.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; background:#FFFDF9; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Encaissements &amp; Relances Automatisées</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Paiement CB comptant ou 4X CB Stripe, envois e-mail et WhatsApp synchronisés avec votre trésorerie.</p>
          </div>
        </div>

        <!-- VOLET 5 : SITES WEB, APPLICATIONS MÉTIER & VOIE DIRECTE -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.4mm; height:100%; border-right:1px dashed rgba(35,22,16,0.28); padding-right:6mm;">
          <div style="background:#007D6B; padding:0.45rem 0.65rem; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.84rem; font-weight:800; color:#FFFFFF;">04. Web Mobile &amp; Terrain</span>
            <span style="background:#EFE2D0; color:#231610; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:0.58rem; padding:2px 6px; border-radius:4px;">SUR MESURE</span>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; background:#FFFDF9; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Sites Vitrine, Boutique &amp; Mobile</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Sites rapides en 4G (&lt; 1 s) adaptés au téléphone, à la tablette et à l'ordinateur, avec prise de rendez-vous et vente en ligne par carte bancaire.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #007D6B; background:#F7EFE4; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Applications Métier &amp; Hors-Ligne</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Fiches de chantier utilisables sans réseau 4G, outils hospitaliers et tableaux de pilotage bâtis pour vos contraintes réelles.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:center; border-top:2px solid #231610; background:#FFFDF9; padding:0.5rem 0.65rem; border-radius:0 0 6px 6px;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.80rem; color:#231610;">Voie Directe ou Chèque TIC</strong>
            <p style="font-size:0.69rem; color:#4B3226; margin:4px 0 0; line-height:1.42;">Entreprise récente ou besoin immédiat : démarrage sans attente en voie directe. Entreprise de plus d'un an : montage Chèque TIC jusqu'à 80 %.</p>
          </div>
        </div>

        <!-- VOLET 6 : REPERES TARIFAIRES & BARÈME -->
        <div style="display:flex; flex-direction:column; justify-content:space-between; gap:2.2mm; height:100%;">
          <div style="background:#231610; padding:0.45rem 0.65rem; border-radius:6px; display:flex; justify-content:space-between; align-items:center;">
            <span style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.84rem; font-weight:800; color:#EFE2D0;">05. Prestations Phares</span>
            <span style="background:#00C2A8; color:#061A17; font-family:'JetBrains Mono',monospace; font-weight:700; font-size:0.58rem; padding:2px 6px; border-radius:4px;">TARIFS HT</span>
          </div>
          <div style="background:#FFFDF9; border:1px solid rgba(0,125,107,0.32); border-radius:6px; padding:0.45rem 0.6rem;">
            <strong style="font-size:0.72rem; color:#007D6B;">Barème Région Guadeloupe (plafond 10 000 €) :</strong>
            <p style="font-size:0.67rem; color:#231610; margin:2px 0 0; line-height:1.38;">• <strong>80 % :</strong> Site web, sécurité, sauvegardes, AMO.<br>• <strong>40 % :</strong> Passerelles, THEMIS ERP, applis &amp; matériel.</p>
          </div>
          <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between; background:#F7EFE4; border:1px solid rgba(35,22,16,0.16); border-radius:6px; padding:0.45rem 0.6rem; font-size:0.68rem; color:#231610;">
            <div style="display:flex; justify-content:space-between; border-bottom:1px dashed rgba(35,22,16,0.16); padding-bottom:3px;"><span>Passerelles &amp; Automatisations</span><strong>dès 250 € HT</strong></div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px dashed rgba(35,22,16,0.16); padding-bottom:3px;"><span>Site Web Pro, RDV &amp; CB (80 %)</span><strong>dès 950 € HT</strong></div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px dashed rgba(35,22,16,0.16); padding-bottom:3px;"><span>Déploiement THEMIS ERP (40 %)</span><strong>dès 890 € HT</strong></div>
            <div style="display:flex; justify-content:space-between; border-bottom:1px dashed rgba(35,22,16,0.16); padding-bottom:3px;"><span>Application Métier &amp; Hors-Ligne</span><strong>dès 1 200 € HT</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Mandat AMO Chèque TIC (reste 100 €/j)</span><strong>500 € × 2</strong></div>
          </div>
          <div style="background:#FFFDF9; border-left:3px solid #231610; border-radius:4px; padding:0.42rem 0.6rem; font-size:0.67rem; color:#4B3226; line-height:1.38;">
            <strong>Exemple concret artisan :</strong> Site &amp; sauvegardes 5 000 € (80 %) + Logiciel/PC 2 800 € (40 %) ➔ <strong>5 120 € versés sur votre RIB</strong>.
          </div>
          <div style="background:#00C2A8; color:#061A17; padding:0.55rem 0.7rem; border-radius:8px; text-align:center;">
            <strong style="font-family:'Bricolage Grotesque',sans-serif; font-size:0.78rem; display:block;">APPEL FLASH 15 MIN OFFERT</strong>
            <span style="font-family:'JetBrains Mono',monospace; font-size:0.66rem; font-weight:700;">www.dhamusoft.fr • 0690 05 11 44</span>
          </div>
        </div>
      </div>
    `;

    window.imprimerPlaquettePro = function () {
      const pw = window.open('', '_blank');
      if (!pw) return;
      pw.document.write(
        '<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><title>Plaquette_Dhamusoft</title>' +
        '<link rel="preconnect" href="https://fonts.googleapis.com">' +
        '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
        '<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=JetBrains+Mono:wght@500;700&family=La+Belle+Aurore&family=Plus+Jakarta+Sans:wght@400;600;700;800&display=swap" rel="stylesheet">' +
        '<style>@page{size:A4 landscape;margin:5mm 6mm;}*{box-sizing:border-box;margin:0;padding:0;font-style:normal!important;}body{font-family:"Plus Jakarta Sans",-apple-system,sans-serif;color:#231610;background:#fff;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important;}</style>' +
        '</head><body>' + getPlaquetteHtml() + '</body></html>'
      );
      pw.document.close();
      pw.focus();
      const triggerPrint = () => setTimeout(() => pw.print(), 450);
      if (pw.document.fonts && pw.document.fonts.ready) {
        pw.document.fonts.ready.then(triggerPrint).catch(triggerPrint);
      } else {
        setTimeout(triggerPrint, 700);
      }
    };

    openModalHtml(`
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.2rem;border-bottom:1px solid rgba(35,22,16,0.16);padding-bottom:0.8rem;flex-wrap:wrap;gap:10px;">
        <div>
          <span style="font-family:var(--mono);font-size:10.5px;font-weight:700;color:#007D6B;letter-spacing:0.12em;">PLAQUETTE TRIPTYQUE A4 PAYSAGE</span>
          <h2 style="font-family:var(--display);font-size:1.5rem;font-weight:800;color:#231610;margin:2px 0 0;">Plaquette Cabinet Dhamusoft</h2>
        </div>
        <button type="button" onclick="window.imprimerPlaquettePro()" style="background:#00C2A8;color:#061A17;padding:0.7rem 1.4rem;border-radius:999px;border:none;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:8px;">
          <span>Imprimer / Enregistrer en PDF</span>
        </button>
      </div>
      ${getPlaquetteHtml()}
    `);
  };

  /* MANDAT TACTILE JALON 1 + MAKE WEBHOOK */
  let mandatCanvas = null, mandatCtx = null, mandatHasDrawn = false;
  window.effacerMandatCanvas = function () {
    if (mandatCtx && mandatCanvas) {
      mandatCtx.clearRect(0, 0, mandatCanvas.width, mandatCanvas.height);
      mandatHasDrawn = false;
    }
  };

  function initMandatCanvas() {
    mandatCanvas = document.getElementById('mandat-canvas');
    if (!mandatCanvas) return;
    const r = mandatCanvas.getBoundingClientRect();
    mandatCanvas.width = r.width || 640;
    mandatCanvas.height = r.height || 130;
    mandatCtx = mandatCanvas.getContext('2d');
    mandatCtx.strokeStyle = '#231610';
    mandatCtx.lineWidth = 2.5;
    mandatCtx.lineCap = 'round';
    mandatCtx.lineJoin = 'round';
    mandatHasDrawn = false;
    let drawing = false;
    const pos = (ev) => { const b = mandatCanvas.getBoundingClientRect(); return { x: ev.clientX - b.left, y: ev.clientY - b.top }; };
    mandatCanvas.addEventListener('pointerdown', (ev) => { ev.preventDefault(); mandatCanvas.setPointerCapture(ev.pointerId); drawing = true; mandatHasDrawn = true; const p = pos(ev); mandatCtx.beginPath(); mandatCtx.moveTo(p.x, p.y); });
    mandatCanvas.addEventListener('pointermove', (ev) => { if (!drawing) return; ev.preventDefault(); const p = pos(ev); mandatCtx.lineTo(p.x, p.y); mandatCtx.stroke(); });
    const stop = () => { drawing = false; };
    mandatCanvas.addEventListener('pointerup', stop);
    mandatCanvas.addEventListener('pointercancel', stop);
  }

  window.openMandatModal = function () {
    const p = new URLSearchParams(window.location.search);
    const refDevis = p.get('devis') || p.get('numero_devis') || p.get('ref') || 'PROFORMA-DIRECT';
    const ste = p.get('ste') || p.get('entreprise') || p.get('client_societe') || '';
    const siret = p.get('siret') || p.get('SIRET') || p.get('client_siret') || '';
    const rep = p.get('rep') || p.get('dirigeant') || p.get('nom') || p.get('client_nom') || '';
    const tel = p.get('tel') || p.get('telephone') || p.get('client_telephone') || '';
    const email = p.get('email') || p.get('Email') || p.get('mail') || p.get('destinataire_email') || p.get('client_email') || '';
    const esc = (s) => String(s || '').replace(/"/g, '&quot;');

    openModalHtml(`
      <div style="border-bottom:2px solid #E8DFD1;padding-bottom:10px;margin-bottom:1rem;">
        <span style="font-size:11px;font-weight:800;color:#007D6B;background:rgba(0,194,168,0.14);padding:4px 8px;border-radius:4px;">CONVENTION D'AMO &amp; MANDAT EXPRÈS • JALON 1</span>
        <h2 style="font-size:1.5rem;font-weight:800;color:#231610;margin:6px 0 2px;">Sécurisation de votre subvention Chèque TIC (80 %)</h2>
        <p style="font-size:0.85rem;color:#735749;">Rattaché au Devis Proforma : <strong>${esc(refDevis)}</strong></p>
      </div>
      <div style="background:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:10px 12px;font-size:0.82rem;color:#991B1B;margin-bottom:1rem;">
        <strong>Règle d'Effet Incitatif (UE 651/2014) :</strong> Ce mandat autorise le dépôt de votre dossier pour déclencher l'Accusé de Réception officiel avant toute commande ferme.<br>
        <strong>Obligation de moyens :</strong> La décision appartient au Comité Régional. Dhamusoft applique une obligation de moyens stricte : audit préalable, devis calibrés aux libellés FEDER, rédaction de la Note d'Impact 3P et vérification de vos 5 pièces Drive avant dépôt.
      </div>
      <form id="mandat-quick-form">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:1rem;">
          <div><label style="font-size:11px;font-weight:700;color:#4B3226;">Société / Raison Sociale *</label><input type="text" id="m-ste" required class="modal-input" value="${esc(ste)}"></div>
          <div><label style="font-size:11px;font-weight:700;color:#4B3226;">Numéro SIRET (14 chiffres) *</label><input type="text" id="m-siret" required class="modal-input" value="${esc(siret)}"></div>
          <div><label style="font-size:11px;font-weight:700;color:#4B3226;">Nom du Dirigeant *</label><input type="text" id="m-rep" required class="modal-input" value="${esc(rep)}"></div>
          <div><label style="font-size:11px;font-weight:700;color:#4B3226;">Téléphone portable *</label><input type="tel" id="m-tel" required class="modal-input" value="${esc(tel)}"></div>
          <div style="grid-column:span 2;"><label style="font-size:11px;font-weight:700;color:#4B3226;">Adresse e-mail professionnelle *</label><input type="email" id="m-email" required class="modal-input" value="${esc(email)}"></div>
        </div>
        <div style="background:#231610;color:#FAF7F2;padding:1rem 1.2rem;border-radius:10px;margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div>
            <span style="font-size:0.72rem;color:#00C2A8;font-weight:800;">MISSION D'AMO JALON 1 FACTURÉE CE JOUR :</span>
            <div style="font-size:1.5rem;font-weight:900;">500,00 € HT</div>
            <small style="color:#E8DFD1;">Reste à charge réel après aide 80 % : <strong>100,00 € HT</strong></small>
          </div>
          <div style="text-align:right;font-size:0.75rem;color:#D6C4B0;">Jalon 2 (Clôture &amp; ASP) : 500 € HT<br>Exigible après arrêté Région</div>
        </div>
        <div style="border:2px dashed #94A3B8;border-radius:8px;background:#FAF7F2;padding:10px;margin-bottom:1rem;">
          <div style="display:flex;justify-content:space-between;font-size:11px;font-weight:bold;margin-bottom:6px;color:#231610;">
            <span>✍️ APPOSEZ VOTRE SIGNATURE MANUSCRITE</span>
            <button type="button" onclick="window.effacerMandatCanvas()" style="border:none;background:none;color:#B91C1C;cursor:pointer;font-weight:bold;">↺ Effacer</button>
          </div>
          <canvas id="mandat-canvas" style="background:#FFFFFF;border:1px solid #CBD5E1;border-radius:6px;width:100%;height:130px;touch-action:none;cursor:crosshair;display:block;"></canvas>
        </div>
        <label style="display:flex;align-items:flex-start;gap:10px;font-size:12px;color:#231610;font-weight:700;margin-bottom:1.2rem;cursor:pointer;">
          <input type="checkbox" id="chk-mandat" required style="width:18px;height:18px;margin-top:2px;">
          <span>Je mandate expressément le Cabinet Dhamusoft pour déposer le dossier Chèque TIC et valide l'étude préalable Jalon 1 (500 € HT / reste réel 100 €).</span>
        </label>
        <button type="submit" id="btn-submit-mandat" style="width:100%;background:#231610;color:#FAF7F2;padding:1rem;border:none;border-radius:8px;font-weight:800;font-size:1rem;cursor:pointer;">
          🚀 Sceller mon Mandat &amp; Bloquer mon Accusé de Réception
        </button>
      </form>
    `);

    setTimeout(() => {
      initMandatCanvas();
      const f = document.getElementById('mandat-quick-form');
      if (f) f.addEventListener('submit', window.submitMandat);
    }, 60);
  };

  window.submitMandat = async function (e) {
    e.preventDefault();
    if (!mandatHasDrawn) { alert('⚠️ Veuillez apposer votre signature manuscrite.'); return; }
    const btn = document.getElementById('btn-submit-mandat');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Scellement et enregistrement...'; }

    const p = new URLSearchParams(window.location.search);
    const refDevis = p.get('devis') || p.get('numero_devis') || p.get('ref') || 'DIRECT-WEB';
    const sigB64 = mandatCanvas.toDataURL('image/png');
    const emailS = (document.getElementById('m-email') || {}).value || p.get('email') || '';
    const steS = (document.getElementById('m-ste') || {}).value || '';
    const siretS = (document.getElementById('m-siret') || {}).value || '';
    const repS = (document.getElementById('m-rep') || {}).value || '';
    const telS = (document.getElementById('m-tel') || {}).value || '';

    const payloadMandat = {
      type_evenement: 'MANDAT_SIGNE',
      event: 'mandat_jalon1_signe_web',
      formule_libelle: 'CONVENTION_AMO_MANDAT_OFFICIEL_500_500',
      devis_themis_ref: refDevis, Devis_Ref: refDevis, devis_ref: refDevis, numero_devis: refDevis, Numero_Devis: refDevis,
      entreprise: steS, Entreprise: steS, client_societe: steS, Societe: steS,
      siret: siretS, SIRET: siretS, client_siret: siretS,
      representant_legal: repS, representant: repS, dirigeant: repS, Dirigeant: repS, client_nom: repS,
      telephone: telS, Telephone: telS, Téléphone: telS, client_telephone: telS,
      email: emailS, destinataire_email: emailS, Email: emailS,
      jalon_1_montant_ht: 500.00, jalon_1_reste_charge_ht: 100.00,
      jalon_2_montant_ht: 500.00, jalon_2_reste_charge_ht: 100.00, total_mission_ht: 1000.00,
      signature_png: sigB64, date_signature: new Date().toLocaleDateString('fr-FR'), heure_signature: new Date().toLocaleTimeString('fr-FR'),
      _subject: '[MANDAT CHÈQUE TIC] ' + steS + ' (Réf: ' + refDevis + ')'
    };

    try {
      const ctrl = new AbortController();
      const tid = setTimeout(() => ctrl.abort(), 6000);
      await fetch(MAKE_MANDAT_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadMandat), signal: ctrl.signal });
      clearTimeout(tid);
    } catch (err) {
      console.warn('Transmission Webhook :', err);
    }

    if (modalBody) {
      modalBody.innerHTML = `
        <div style="text-align:center;padding:2rem 1rem;">
          <div style="font-size:3rem;margin-bottom:10px;">⚖️✅</div>
          <h2 style="color:#231610;font-size:1.6rem;font-weight:800;margin-bottom:0.6rem;">Mandat Validé avec Succès !</h2>
          <p style="color:#4B3226;font-size:0.95rem;max-width:520px;margin:0 auto 1.4rem;">
            Votre convention Jalon 1 (500,00 € HT • reste réel 100 €) pour <strong>${steS}</strong> est scellée et rattachée à <strong>${refDevis}</strong>. Confirmation envoyée à <strong>${emailS}</strong>.
          </p>
          <button type="button" onclick="window.closeModal()" style="background:#231610;color:#FAF7F2;padding:0.8rem 1.8rem;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Fermer</button>
        </div>
      `;
    }
  };

  /* 4. THEMIS SIMULATEUR & CARROUSEL 5 ACTES */
  function setThemisMode(mode) {
    document.querySelectorAll('#themis-mode-row .choice-pill').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    const box = document.getElementById('themis-preview');
    if (!box) return;
    if (mode === 'direct') {
      box.innerHTML =
        '<div class="seal-line"><span>Devis &amp; contrat</span><strong>Signés tout de suite, sans attente</strong></div>' +
        '<div class="seal-line"><span>Cadre administratif</span><strong>Voie directe : sans dossier Chèque TIC ni mandat</strong></div>' +
        '<div class="seal-line"><span>Suivi &amp; clôture</span><strong>Validation finale et factures acquittées</strong></div>' +
        '<div class="seal-line"><span>Conformité 2026</span><strong>Factures conformes et archivées en lieu sûr</strong></div>';
    } else {
      box.innerHTML =
        '<div class="seal-line"><span>Étape 1 (Effet incitatif)</span><strong>Devis proforma + Mandat Jalon 1 avant toute dépense</strong></div>' +
        '<div class="seal-line"><span>Étape 2 (Dépôt Région)</span><strong>Note d\'Impact + pièces justificatives → Accusé de Réception</strong></div>' +
        '<div class="seal-line"><span>Étape 3 (Après l\'AR)</span><strong>Signature du devis, réalisation et Jalon 2</strong></div>' +
        '<div class="seal-line"><span>Clôture &amp; versement</span><strong>Dossier final complet + logo UE → virement sur votre RIB</strong></div>';
    }
  }
  document.querySelectorAll('#themis-mode-row .choice-pill').forEach((b) => b.addEventListener('click', () => setThemisMode(b.dataset.mode)));
  setThemisMode('direct');

  let slideIdx = 0;
  function showSlide(n) {
    slideIdx = (n + 5) % 5;
    for (let i = 0; i < 5; i++) {
      const s = document.getElementById('themis-slide-' + i);
      if (s) s.classList.toggle('active', i === slideIdx);
    }
    document.querySelectorAll('.themis-step-pill').forEach((p) => p.classList.toggle('active', parseInt(p.dataset.slide, 10) === slideIdx));
  }
  const prevT = document.getElementById('themis-prev');
  const nextT = document.getElementById('themis-next');
  const carouselEl = document.getElementById('themis-narrative-carousel');
  const panel3El = document.getElementById('panel-3');
  let carouselPaused = false;
  let carouselTimer = null;

  const startCarouselTimer = () => {
    if (carouselTimer) clearInterval(carouselTimer);
    carouselTimer = setInterval(() => {
      if (!carouselPaused && !document.hidden && panel3El && panel3El.classList.contains('active')) {
        showSlide(slideIdx + 1);
      }
    }, 4200);
  };

  if (carouselEl) {
    carouselEl.addEventListener('mouseenter', () => { carouselPaused = true; });
    carouselEl.addEventListener('mouseleave', () => { carouselPaused = false; });
  }
  if (prevT) prevT.addEventListener('click', () => { showSlide(slideIdx - 1); startCarouselTimer(); });
  if (nextT) nextT.addEventListener('click', () => { showSlide(slideIdx + 1); startCarouselTimer(); });
  document.querySelectorAll('.themis-step-pill').forEach((p) => {
    p.addEventListener('click', () => {
      showSlide(parseInt(p.dataset.slide, 10));
      startCarouselTimer();
    });
  });
  startCarouselTimer();
  
  /* PLATEAU TOURNANT 3D FIXÉ ET CENTRÉ DE MANIÈRE ABSOLUE (PAGE 06) */
  let turntableTimeline = null;

  function initTurntableScrub() {
    if (turntableTimeline) {
      turntableTimeline.kill();
      turntableTimeline = null;
    }
	
	const stage = document.getElementById('turntable-stage');
    const ring = document.getElementById('turntable-ring');
    const panel5 = document.getElementById('panel-5');
    const guideLabel = document.getElementById('turntable-guide-label');
    if (!stage || !ring || !panel5 || !panel5.classList.contains('active')) return;

    // Sur smartphone et tablette : cartes tarifaires affichées en liste sans épinglage lourd
    if (window.innerWidth < 900 || window.matchMedia('(max-width: 900px)').matches) {
      if (ring) gsap.set(ring, { clearProps: 'all' });
      [0, 1, 2, 3, 4].forEach((i) => {
        const c = document.getElementById(`tt-card-${i}`);
        if (c) gsap.set(c, { clearProps: 'all' });
      });
      return;
    }

    const cards = [0, 1, 2, 3, 4].map((i) => document.getElementById(`tt-card-${i}`));
    if (cards.some((c) => !c)) return;

    const R = 460;
    const cardStep = 530;
    const finalX = [-2 * cardStep, -1 * cardStep, 0, 1 * cardStep, 2 * cardStep];

    // AXE DE ROTATION STRICTEMENT ALIGNÉ AU CENTRE DU CYLINDRE ÉLARGI
    gsap.set(ring, {
      xPercent: -50,
      yPercent: -50,
      left: '50%',
      top: '50%',
      transformOrigin: `50% 50% -${R}px`,
      rotationY: 0,
      scale: 1
    });

    // Positionnement des cinq cartes rayonnant autour du même axe central
    cards.forEach((card, idx) => {
      gsap.set(card, {
        transformOrigin: `50% 50% -${R}px`,
        rotationY: idx * 72,
        x: 0,
        y: 0,
        z: 0,
        scale: 1,
        opacity: 1
      });
    });

    ScrollTrigger.refresh();

    let isP6AtEnd = false;
    const btnSkipP6 = document.getElementById('btn-skip-p6');
    if (btnSkipP6) {
      btnSkipP6.innerHTML = '<span>Voir les offres à plat</span> <i data-lucide="arrow-down" class="icon-xs"></i>';
      if (window.lucide) try { lucide.createIcons(); } catch (err) {}
    }

    turntableTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: stage,
        start: 'top top+=75',
        end: '+=800%',
        pin: true,
        pinSpacing: true,
        scrub: 1.0,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          if (guideLabel) {
            if (self.progress < 0.40) {
              guideLabel.textContent = 'EXPLORATION DES 5 FORMULES • DÉFILEZ POUR COMPARER';
            } else {
              guideLabel.textContent = 'COMPARATIF COMPLET • LES 5 FORMULES ALIGNÉES';
            }
          }
          if (btnSkipP6) {
            if (self.progress >= 0.95 && !isP6AtEnd) {
              isP6AtEnd = true;
              btnSkipP6.innerHTML = '<i data-lucide="arrow-left" class="icon-xs"></i> <span>Retour à l\'accueil</span>';
              if (window.lucide) try { lucide.createIcons(); } catch (err) {}
            } else if (self.progress < 0.95 && isP6AtEnd) {
              isP6AtEnd = false;
              btnSkipP6.innerHTML = '<span>Voir les offres à plat</span> <i data-lucide="arrow-down" class="icon-xs"></i>';
              if (window.lucide) try { lucide.createIcons(); } catch (err) {}
            }
          }
        }
      }
    });

    // 1. ROTATION CENTRÉE SUR L'AXE GÉOMÉTRIQUE MÉDIAN DU PLATEAU (0.00 -> 0.40)
    turntableTimeline.to(ring, {
      rotationY: -360,
      duration: 0.40,
      ease: 'none'
    });

    // 2. STABILISATION DU PLATEAU FACE À L'ÉCRAN
    turntableTimeline.set(ring, {
      rotationY: 0,
      transformOrigin: '50% 50% 0px'
    }, 0.40);

    // 3. DÉROULEMENT À PLAT : CHAQUE CARTE REJOINT SON EMPLACEMENT SANS DÉFORMATION
    turntableTimeline.to(cards[0], {
      transformOrigin: '50% 50% 0px',
      rotationY: 0,
      z: 0,
      x: finalX[0],
      duration: 0.10,
      ease: 'power2.out'
    }, 0.42);

    turntableTimeline.to(cards[1], {
      transformOrigin: '50% 50% 0px',
      rotationY: 0,
      z: 0,
      x: finalX[1],
      duration: 0.10,
      ease: 'power2.out'
    }, 0.50);

    turntableTimeline.to(cards[2], {
      transformOrigin: '50% 50% 0px',
      rotationY: 0,
      z: 0,
      x: finalX[2],
      duration: 0.10,
      ease: 'power2.out'
    }, 0.58);

    turntableTimeline.to(cards[3], {
      transformOrigin: '50% 50% 0px',
      rotationY: 0,
      z: 0,
      x: finalX[3],
      duration: 0.10,
      ease: 'power2.out'
    }, 0.66);

    turntableTimeline.to(cards[4], {
      transformOrigin: '50% 50% 0px',
      rotationY: 0,
      z: 0,
      x: finalX[4],
      duration: 0.10,
      ease: 'power2.out'
    }, 0.74);

    // Échelle proportionnelle pour l'affichage complet de la rangée élargie
    const targetScale = Math.min(1.0, (window.innerWidth * 0.95) / (5 * cardStep));
    if (targetScale < 1.0) {
      turntableTimeline.to(ring, {
        scale: targetScale,
        duration: 0.15,
        ease: 'power1.out'
      }, 0.70);
    }
	
	if (lenis) {
      lenis.resize();
      ScrollTrigger.refresh();
    }
  }

  /* 5. MÉTHODE 4 ÉTAPES */
  const wfScenarios = {
    web: {
      1: {
        b: 'ÉTAPE 1 / 4 • EXEMPLE COURANT : SITE WEB',
        t: 'On fait le point ensemble, simplement',
        d: "Prenons l'exemple de la création d'un site web, le projet que l'on retrouve le plus souvent : en quinze minutes, vous me racontez votre activité, ce que vous voulez montrer et si vous souhaitez prendre des rendez-vous ou encaisser en ligne. Je vous dis tout de suite ce qui est utile, à quel prix, et si vous pouvez profiter du Chèque TIC.",
        p: '✓ Simple, direct et sans engagement'
      },
      2: {
        b: 'ÉTAPE 2 / 4 • EXEMPLE COURANT : SITE WEB',
        t: 'On rassemble vos textes, vos photos et vos accès',
        d: "Vous n'avez rien à préparer tout seul dans votre coin : lors de cette rencontre, on récupère vos photos de chantier ou de cabinet, vos tarifs, votre nom de domaine et l'on crée ensemble votre compte de paiement si besoin. Si vous passez par le Chèque TIC, on dépose d'abord le dossier régional avant de lancer la fabrication.",
        p: '✓ Zéro prise de tête technique'
      },
      3: {
        b: 'ÉTAPE 3 / 4 • EXEMPLE COURANT : SITE WEB',
        t: 'Votre site prend vie sur téléphone et ordinateur',
        d: "Je construis votre site et vous le testez directement sur votre propre téléphone, même avec peu de réseau, pour vérifier que tout est clair et rapide. On ajuste ensemble les mots, les boutons et les formulaires jusqu'à ce que cela vous ressemble vraiment.",
        p: '✓ Testé en conditions réelles'
      },
      4: {
        b: 'ÉTAPE 4 / 4 • EXEMPLE COURANT : SITE WEB',
        t: 'Mise en ligne et prise en main tranquille',
        d: 'Une fois que tout vous convient, on signe le feu vert final, je mets le site en ligne et je vous montre comment tout gérer sereinement au quotidien. Vous repartez avec les clés de votre site, sans dépendre de personne.',
        p: '✓ Vous gardez la main à 100 %'
      }
    },
    ponts: {
      1: {
        b: 'ÉTAPE 1 / 4 • CONNECTEURS & ROBOTS PDF',
        t: "On regarde d'où viennent vos pertes de temps",
        d: 'Vous me montrez les tableaux, PDF ou e-mails que vous recopiez encore à la main chaque semaine. En quinze minutes, on repère les connecteurs les plus rentables à brancher sans changer vos habitudes.',
        p: '✓ Vos outils actuels restent en place'
      },
      2: {
        b: 'ÉTAPE 2 / 4 • CONNECTEURS & ROBOTS PDF',
        t: 'On rassemble vos vrais fichiers et vos accès',
        d: 'Vous me confiez quelques vrais exemples de bons de commande, factures ou fiches, et on ouvre ensemble les connecteurs entre vos comptes existants (Stripe, Make, Drive). On travaille directement sur votre matière réelle.',
        p: '✓ Branché sur vos vrais documents'
      },
      3: {
        b: 'ÉTAPE 3 / 4 • CONNECTEURS & ROBOTS PDF',
        t: 'Le connecteur tourne sur vos vrais documents',
        d: 'Les données passent automatiquement de vos PDF ou formulaires vers vos tableaux et votre facturation, sans aucune erreur de frappe. On vérifie chaque cas ensemble sans jamais couper votre activité en cours.',
        p: '✓ Zéro coupure pendant les essais'
      },
      4: {
        b: 'ÉTAPE 4 / 4 • CONNECTEURS & ROBOTS PDF',
        t: 'Validation finale et suivi serein',
        d: "On contrôle les premiers envois ensemble, je vous montre comment suivre l'activité en un coup d'œil et vous gardez le contrôle total sur vos fichiers.",
        p: '✓ Temps récupéré dès le premier jour'
      }
    },
    themis: {
      1: {
        b: 'ÉTAPE 1 / 4 • THEMIS & OUTILS MÉTIER',
        t: 'On cible l’outil qui vous manque au quotidien',
        d: 'Que ce soit pour sortir vos devis en cinq minutes avec THEMIS ou pour équiper vos équipes d’une application utilisable sans réseau sur le terrain, on pose clairement vos besoins en quinze minutes.',
        p: '✓ Adapté à votre métier réel'
      },
      2: {
        b: 'ÉTAPE 2 / 4 • THEMIS & OUTILS MÉTIER',
        t: 'On cale votre outil sur votre façon de travailler',
        d: "On récupère vos modèles de devis, vos tarifs, vos logos et vos fiches habituelles, puis on règle vos comptes bancaires ou de paiement. L'outil s'adapte à votre métier, jamais l'inverse.",
        p: '✓ Vos tarifs et modèles déjà intégrés'
      },
      3: {
        b: 'ÉTAPE 3 / 4 • THEMIS & OUTILS MÉTIER',
        t: 'Essais concrets sur vos dossiers ou chantiers',
        d: 'Vous testez le logiciel sur de vrais devis ou sur une vraie intervention sans 4G pour vérifier que tout est fluide et lisible. On affine chaque bouton selon vos retours.',
        p: '✓ Éprouvé sur le terrain'
      },
      4: {
        b: 'ÉTAPE 4 / 4 • THEMIS & OUTILS MÉTIER',
        t: 'Formation pratique et licence à vous pour de bon',
        d: 'On valide la prise en main avec votre équipe, vos factures 2026 sont prêtes et votre outil vous appartient définitivement, sans loyer mensuel obligatoire.',
        p: '✓ Licence définitive et équipe formée'
      }
    },
    tic: {
      1: {
        b: 'ÉTAPE 1 / 4 • AVEC CHÈQUE TIC (80 %)',
        t: 'On vérifie votre éligibilité en 15 minutes',
        d: 'Si votre entreprise en Guadeloupe a plus d’un an et est à jour DGFIP et CGSS, on estime tout de suite le montant de votre aide (jusqu’à 80 %) et votre reste à charge réel.',
        p: '✓ Réponse claire dès le premier appel'
      },
      2: {
        b: 'ÉTAPE 2 / 4 • AVEC CHÈQUE TIC (80 %)',
        t: 'Mandat Jalon 1 et dépôt avant toute commande',
        d: "On signe d'abord le Mandat Jalon 1 (500 € HT, soit 100 € HT de reste réel), je rédige la Note d'Impact et on rassemble vos pièces justificatives pour obtenir l'Accusé de Réception régional avant la moindre dépense.",
        p: '✓ Subvention protégée par la date de dépôt'
      },
      3: {
        b: 'ÉTAPE 3 / 4 • AVEC CHÈQUE TIC (80 %)',
        t: 'Fabrication dès le feu vert régional',
        d: "Une fois l'Accusé de Réception obtenu, on déploie votre site, vos passerelles ou vos logiciels en toute sécurité juridique, sans risquer de perdre votre aide.",
        p: '✓ Déploiement serein après AR Région'
      },
      4: {
        b: 'ÉTAPE 4 / 4 • AVEC CHÈQUE TIC (80 %)',
        t: 'Recette, Jalon 2 et virement sur votre RIB',
        d: "À la livraison, on signe le procès-verbal, on boucle la liasse finale (Jalon 2 : 500 € HT, reste 100 €) et l'aide est versée directement par l'ASP sur le compte de votre entreprise.",
        p: '✓ Liasse ASP prête et virement sur votre RIB'
      }
    }
  };

  let currentWfMode = 'web';
  let currentWfStep = 1;

  function renderWorkflowScreen() {
    const modeData = wfScenarios[currentWfMode] || wfScenarios.web;
    const cur = modeData[currentWfStep];
    if (!cur) return;
    const bEl = document.getElementById('wf-screen-badge');
    const tEl = document.getElementById('wf-screen-title');
    const dEl = document.getElementById('wf-screen-desc');
    const pEl = document.getElementById('wf-screen-pill');
    if (bEl) bEl.textContent = cur.b;
    if (tEl) tEl.textContent = cur.t;
    if (dEl) dEl.textContent = cur.d;
    if (pEl) pEl.textContent = cur.p;
  }

  document.querySelectorAll('#wf-mode-row .choice-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#wf-mode-row .choice-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentWfMode = btn.dataset.wfMode || 'web';
      renderWorkflowScreen();
    });
  });

  document.querySelectorAll('.wf-nav-step').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.wf-nav-step').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentWfStep = parseInt(btn.dataset.wf, 10) || 1;
      renderWorkflowScreen();
    });
  });
  renderWorkflowScreen();

  /* 6. SIMULATEUR CHÈQUE TIC, CHRONO-GUIDE & FAQ */
  const checkLoc = document.getElementById('check-loc');
  const checkAge = document.getElementById('check-age');
  const checkFisc = document.getElementById('check-fisc');
  const inputWeb = document.getElementById('input-web');
  const inputSecu = document.getElementById('input-secu');
  const inputLog = document.getElementById('input-logiciel');

  function calculateTic() {
    if (!inputWeb || !inputSecu || !inputLog) return;
    const ok = (!checkLoc || checkLoc.checked) && (!checkAge || checkAge.checked) && (!checkFisc || checkFisc.checked);
    [inputWeb, inputSecu, inputLog].forEach((el) => {
      if (el) el.disabled = !ok;
    });
    const eligBadge = document.getElementById('tic-elig-badge');
    if (eligBadge) {
      eligBadge.classList.toggle('is-eligible', ok);
      eligBadge.textContent = ok
        ? '✓ Éligible au Chèque TIC — Saisissez vos montants HT ci-dessous'
        : 'Cochez les 3 critères ci-dessus pour débloquer la simulation';
    }

    const w = Math.max(0, parseFloat(inputWeb.value) || 0);
    const s = Math.max(0, parseFloat(inputSecu.value) || 0);
    const l = Math.max(0, parseFloat(inputLog.value) || 0);
    const tot = w + s + l;
    let subv = ok ? ((w + s) * 0.80 + l * 0.40) : 0;
    if (subv > 10000) subv = 10000;
    const rac = Math.max(0, tot - subv);
    const pct = tot > 0 ? Math.round((subv / tot) * 100) : 0;
    const fmt = (v) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);

    const simTot = document.getElementById('sim-total');
    const simSub = document.getElementById('sim-subvention');
    const simRac = document.getElementById('sim-rac');
    const ringNum = document.getElementById('ring-num');
    const ringProg = document.getElementById('ring-progress');
    if (simTot) simTot.textContent = fmt(tot) + ' HT';
    if (simSub) simSub.textContent = ok ? fmt(subv) : (tot > 0 ? '0 € (Cochez les 3 critères)' : '0 €');
    if (simRac) simRac.textContent = fmt(rac) + ' HT';
    if (ringNum) ringNum.textContent = pct + ' %';
    if (ringProg) ringProg.style.strokeDashoffset = (414.69 * (1 - pct / 100)).toFixed(2);
  }
  [checkLoc, checkAge, checkFisc, inputWeb, inputSecu, inputLog].forEach((el) => {
    if (el) { el.addEventListener('input', calculateTic); el.addEventListener('change', calculateTic); }
  });
  calculateTic();
  
  const pupitreBtns = document.querySelectorAll('.tic-pupitre-btn');
  pupitreBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cardNum = btn.dataset.ticCard;
      pupitreBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tic-stack-card').forEach((card, idx) => {
        card.classList.toggle('active-mobile', (idx + 1) === parseInt(cardNum, 10));
      });
      if (cardNum === '2') calculateTic();
    });
  });

  const btnPresse = document.getElementById('btn-mode-presse');
  const btnPrudent = document.getElementById('btn-mode-prudent');
  function setChrono(mode) {
    const b1 = document.getElementById('badge-moment-1');
    const b2 = document.getElementById('badge-moment-2');
    const c2 = document.getElementById('card-step-2');
    const c3 = document.getElementById('card-step-3');
    const tagEl = document.getElementById('chrono-exp-tag');
    const titleEl = document.getElementById('chrono-exp-title');
    const descEl = document.getElementById('chrono-exp-desc');
    if (mode === 'presse') {
      if (btnPresse) btnPresse.classList.add('active');
      if (btnPrudent) btnPrudent.classList.remove('active');
      if (b1) b1.classList.remove('hidden');
      if (b2) b2.classList.add('hidden');
      if (c2) c2.classList.add('active-step');
      if (c3) c3.classList.remove('active-step');
      if (tagEl) tagEl.textContent = 'STRATÉGIE CLIENT PRESSÉ';
      if (titleEl) titleEl.textContent = "Achats débloqués dès l'Accusé de Réception (Étape 2)";
      if (descEl) descEl.textContent = "En droit européen (Art. 6 RGEC 651/2014), l'effet incitatif est acquis dès l'AR régional : vous gagnez plusieurs mois pour signer votre devis et équiper votre entreprise.";
    } else {
      if (btnPrudent) btnPrudent.classList.add('active');
      if (btnPresse) btnPresse.classList.remove('active');
      if (b1) b1.classList.add('hidden');
      if (b2) b2.classList.remove('hidden');
      if (c3) c3.classList.add('active-step');
      if (c2) c2.classList.remove('active-step');
      if (tagEl) tagEl.textContent = 'STRATÉGIE CLIENT PRUDENT';
      if (titleEl) titleEl.textContent = "Signature et achats après l'Arrêté Régional (Étape 3)";
      if (descEl) descEl.textContent = "Vous attendez la notification officielle du vote de la Région avant d'engager le moindre acompte matériel ou logiciel.";
    }
  }
  if (btnPresse) btnPresse.addEventListener('click', () => setChrono('presse'));
  if (btnPrudent) btnPrudent.addEventListener('click', () => setChrono('prudent'));

  document.querySelectorAll('.tic-faq-question').forEach((q) => {
    q.addEventListener('click', () => {
      const item = q.closest('.tic-faq-item');
      if (!item) return;
      const open = item.classList.contains('open');
      document.querySelectorAll('.tic-faq-item').forEach((el) => el.classList.remove('open'));
      if (!open) item.classList.add('open');
    });
  });

  /* 7. PORTFOLIO DYNAMIQUE (PROJECTS.JSON + JS/DATA.JS) & DRAWER */
  const showroomGrid = document.getElementById('showroom-grid');
  const drawer = document.getElementById('project-drawer');
  let activeProjects = (typeof projectsData !== 'undefined') ? projectsData.slice() : [];
  let activeFilter = 'all';

  function cleanCap(cap, url) {
    const c = String(cap || '').trim();
    if (!c || c === 'Erreur IA' || c.indexOf('Quota atteint') !== -1) {
      return String(url || '').split('/').pop().replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim() || 'Aperçu';
    }
    return c;
  }

  function normProj(p, map) {
    const base = map[p.id] || {};
    let dl = p.download_url || base.download_url || '#';
    if (p.id === 'themis' && String(dl).indexOf('optitime') !== -1) dl = 'https://themis-flet-production.up.railway.app';
    if (dl && dl !== '#' && !/^https?:\/\//i.test(dl) && !dl.startsWith('apps/')) dl = 'https://' + dl;
    return Object.assign({}, base, p, {
      download_url: dl,
      screenshots: (p.screenshots || base.screenshots || []).map((s) => ({ url: s.url, caption: cleanCap(s.caption, s.url) })),
      videos: (p.videos && p.videos.length) ? p.videos : (base.videos || []),
      features: (p.features && p.features.length) ? p.features : (base.features || []),
      roadmap: (p.roadmap && p.roadmap.length) ? p.roadmap : (base.roadmap || []),
      moteur: p.moteur || base.moteur || '',
      donnees: p.donnees || base.donnees || '',
      algo: p.algo || base.algo || ''
    });
  }

  function openProjectDrawer(project) {
    if (!drawer || !project) return;
    document.getElementById('drawer-badge').textContent = project.badge || '';
    document.getElementById('drawer-hospital').classList.toggle('hidden', !project.hospital);
    document.getElementById('drawer-title').textContent = project.title || '';
    document.getElementById('drawer-desc').textContent = project.description || '';

    const enjeuEl = document.getElementById('drawer-enjeu');
    enjeuEl.innerHTML = project.enjeu ? '<strong>Enjeu :</strong> ' + project.enjeu : '';
    enjeuEl.classList.toggle('hidden', !project.enjeu);

    const fWrap = document.getElementById('drawer-features-wrap');
    const fList = document.getElementById('drawer-features');
    if (project.features && project.features.length) {
      fList.innerHTML = project.features.map((f) => '<li>' + f + '</li>').join('');
      fWrap.classList.remove('hidden');
    } else fWrap.classList.add('hidden');

    const vWrap = document.getElementById('drawer-videos-wrap');
    const vBox = document.getElementById('drawer-videos');
    if (project.videos && project.videos.length) {
      vBox.innerHTML = project.videos.map((v) => '<div class="drawer-video-card"><video controls preload="metadata" playsinline src="' + encodeURI(v.url) + '"></video>' + (v.focus ? '<p>' + v.focus + '</p>' : '') + '</div>').join('');
      vWrap.classList.remove('hidden');
    } else { vBox.innerHTML = ''; vWrap.classList.add('hidden'); }

    const sWrap = document.getElementById('drawer-shots-wrap');
    const sBox = document.getElementById('drawer-shots');
    if (project.screenshots && project.screenshots.length) {
      sBox.innerHTML = project.screenshots.map((s) => '<div class="drawer-shot-card"><a href="' + encodeURI(s.url) + '" target="_blank"><img src="' + encodeURI(s.url) + '" alt="' + s.caption + '" loading="lazy" onerror="this.style.display=\'none\';"></a><span>' + s.caption + '</span></div>').join('');
      sWrap.classList.remove('hidden');
    } else { sBox.innerHTML = ''; sWrap.classList.add('hidden'); }

    document.getElementById('drawer-moteur').textContent = project.moteur || 'Architecture Python / Web dédiée';
    document.getElementById('drawer-donnees').textContent = project.donnees || 'Stockage local souverain';
    document.getElementById('drawer-algo').textContent = project.algo || 'Automatisation métier';

    const rWrap = document.getElementById('drawer-roadmap-wrap');
    const rBox = document.getElementById('drawer-roadmap');
    if (project.roadmap && project.roadmap.length) {
      rBox.innerHTML = project.roadmap.map((r) => '<div class="drawer-roadmap-item"><strong>' + r.title + ' (' + r.status + ')</strong><span>' + r.desc + '</span></div>').join('');
      rWrap.classList.remove('hidden');
    } else { rBox.innerHTML = ''; rWrap.classList.add('hidden'); }

    document.getElementById('drawer-stack').innerHTML = (project.tags || []).map((t) => '<span class="tech-tag">' + t + '</span>').join('');
    const launchBtn = document.getElementById('drawer-launch-btn');
    if (project.download_url && project.download_url !== '#') {
      launchBtn.href = project.download_url;
      launchBtn.classList.remove('hidden');
    } else launchBtn.classList.add('hidden');

    drawer.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
  }

  function closeProjectDrawer() {
    if (!drawer) return;
    drawer.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
    drawer.querySelectorAll('video').forEach((v) => v.pause());
  }

  function matchFilter(p) {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'health') return Boolean(p.hospital);
    if (activeFilter === 'web') return p.type === 'web_standalone' || p.id === 'webstudio' || p.id === 'themis';
    return !p.hospital && p.type !== 'web_standalone' && p.id !== 'webstudio' && p.id !== 'themis';
  }

  let selectedConsoleProject = null;

  function updateConsoleMonitor(project, index, total) {
    if (!project) return;
    selectedConsoleProject = project;

    const idxEl = document.getElementById('monitor-index');
    const badgeEl = document.getElementById('monitor-badge');
    const hospEl = document.getElementById('monitor-hospital');
    const imgEl = document.getElementById('monitor-img');
    const titleEl = document.getElementById('monitor-title');
    const enjeuTextEl = document.getElementById('monitor-enjeu-text');
    const stackEl = document.getElementById('monitor-stack');
    const btnDrawer = document.getElementById('monitor-btn-drawer');

    if (idxEl) {
      const pos = String(index + 1).padStart(2, '0');
      const tot = String(total).padStart(2, '0');
      idxEl.textContent = `${pos} / ${tot}`;
    }
    if (badgeEl) badgeEl.textContent = (project.badge || 'APPLICATION MÉTIER').toUpperCase();
    if (hospEl) hospEl.classList.toggle('hidden', !project.hospital);

    if (imgEl) {
      let shotUrl = (project.screenshots && project.screenshots.length) ? project.screenshots[0].url : 'assets/images/themis/themis_04_interface.png';
      if (!shotUrl || shotUrl.includes('themis_dashboard.png')) {
        shotUrl = 'assets/images/themis/themis_04_interface.png';
      }
      imgEl.src = encodeURI(shotUrl);
      imgEl.style.display = 'block';
      imgEl.alt = project.title || 'Aperçu application';
    }

    if (titleEl) titleEl.textContent = project.title || '';
    if (enjeuTextEl) {
      enjeuTextEl.textContent = project.enjeu || project.description || 'Application métier conçue sur mesure.';
    }

    if (stackEl) {
      stackEl.innerHTML = (project.tags || []).map((t) => '<span class="tech-tag">' + t + '</span>').join('');
    }

    if (btnDrawer) {
      btnDrawer.onclick = () => openProjectDrawer(project);
    }

    document.querySelectorAll('.console-item').forEach((item) => {
      item.classList.toggle('is-active', item.dataset.projectId === project.id);
    });

    if (window.lucide) {
      try { lucide.createIcons(); } catch (e) {}
    }
  }

  function renderGrid() {
    if (!showroomGrid) return;
    showroomGrid.innerHTML = '';
    const filtered = activeProjects.filter(matchFilter);

    filtered.forEach((p, idx) => {
      const numStr = String(idx + 1).padStart(2, '0');
      const card = document.createElement('article');
      card.className = 'console-item';
      card.dataset.projectId = p.id;
      card.setAttribute('role', 'tab');
      card.setAttribute('tabindex', '0');
      card.innerHTML =
        '<div class="console-item-left">' +
          '<span class="console-num">' + numStr + '</span>' +
          '<div class="console-meta">' +
            '<h4 class="console-title">' + p.title + '</h4>' +
            '<span class="console-sub">' + (p.badge || 'Application métier') + (p.hospital ? ' <span class="project-hosp-tag">• Milieu hospitalier</span>' : '') + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="console-item-right">' +
          '<i data-lucide="arrow-up-right" class="icon-xs console-arrow"></i>' +
        '</div>';

      card.addEventListener('mouseenter', () => updateConsoleMonitor(p, idx, filtered.length));
      card.addEventListener('focus', () => updateConsoleMonitor(p, idx, filtered.length));
      card.addEventListener('click', () => {
        updateConsoleMonitor(p, idx, filtered.length);
        openProjectDrawer(p);
      });
      showroomGrid.appendChild(card);
    });

    if (filtered.length > 0) {
      const activeIndex = filtered.findIndex((x) => x.id === (selectedConsoleProject && selectedConsoleProject.id));
      const targetIndex = activeIndex >= 0 ? activeIndex : 0;
      updateConsoleMonitor(filtered[targetIndex], targetIndex, filtered.length);
    }

    if (window.lucide) {
      try { lucide.createIcons(); } catch (e) {}
    }
  }

  async function chargerProjets() {
    const map = {};
    activeProjects.forEach((x) => { map[x.id] = x; });
    renderGrid();
    try {
      const r = await fetch('projects.json?_=' + Date.now());
      if (!r.ok) return;
      const list = await r.json();
      if (!Array.isArray(list) || !list.length) return;
      const merged = list.map((x) => normProj(x, map));
      const ids = new Set(merged.map((x) => x.id));
      activeProjects.forEach((x) => { if (!ids.has(x.id)) merged.push(x); });
      activeProjects = merged;
      renderGrid();
    } catch (e) {}
  }

  document.querySelectorAll('#portfolio-filters .choice-pill').forEach((b) => {
    b.addEventListener('click', () => {
      activeFilter = b.dataset.filter || 'all';
      document.querySelectorAll('#portfolio-filters .choice-pill').forEach((x) => x.classList.remove('active'));
      b.classList.add('active');
      renderGrid();
    });
  });
  chargerProjets();

  const btnCloseD = document.getElementById('btn-close-drawer');
  if (btnCloseD) btnCloseD.addEventListener('click', closeProjectDrawer);
  if (drawer) drawer.addEventListener('click', (e) => { if (e.target === drawer) closeProjectDrawer(); });

  /* 8. CÂBLAGE DE TOUS LES BOUTONS, CARTES & CTRL+K */
  document.querySelectorAll('[data-rdv-trigger]').forEach((btn) => {
    btn.addEventListener('click', window.openCalendlyModal);
  });

  document.querySelectorAll('[data-sim-offer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (inputWeb) inputWeb.value = btn.dataset.w || '0';
      if (inputSecu) inputSecu.value = btn.dataset.s || '0';
      if (inputLog) inputLog.value = btn.dataset.l || '0';
      calculateTic();
      window.openItem(1, '#panel-1 .tic-layout');
    });
  });

  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  };
  bind('btn-back-map', window.closeContent);
  bind('btn-logo-home', window.closeContent);
  bind('btn-rdv-top', window.openCalendlyModal);
  bind('btn-rdv-hero', window.openCalendlyModal);

  /* DÉTECTION MAGNÉTIQUE DU SAS INTERMÉDIAIRE & BOUCLE INFINIE */
  let sasScrollCooldown = false;

  window.addEventListener('scroll', () => {
    if (!document.body.classList.contains('is-open') || sasScrollCooldown) return;

    const activePanel = document.querySelector('.panel.active');
    if (!activePanel) return;

    const sas = activePanel.querySelector('.inter-page-sas');
    if (!sas) return;

    const rect = sas.getBoundingClientRect();
    const windowH = window.innerHeight;

    if (rect.top <= windowH * 0.72 && rect.bottom >= 0) {
      sasScrollCooldown = true;
      const nextArc = parseInt(sas.dataset.nextArc, 10);
      const isLoop = (nextArc === 0);

      window.showToast(isLoop ? 'Boucle infinie : retour au Chapitre 01...' : `Enchaînement automatique vers le Chapitre 0${nextArc + 1}...`);

      setTimeout(() => {
        window.openItem(nextArc);
        setTimeout(() => { sasScrollCooldown = false; }, 900);
      }, 450);
    }
  }, { passive: true });
  bind('btn-plaquette-hero', window.openPlaquetteModal);
  document.querySelectorAll('.pos-head-row').forEach((row) => {
    row.addEventListener('click', () => {
      const card = row.closest('.pos-card, .tic-cascade-card');
      if (!card) return;
      const expanded = card.classList.toggle('is-expanded');
      const btn = row.querySelector('.pos-cascade-btn');
      if (btn) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  });
   bind('btn-go-p1', () => window.openItem(2));
  bind('btn-go-p2', () => window.openItem(1));
  bind('btn-go-p3', () => window.openItem(3));
  bind('btn-go-p4', () => window.openItem(4));

  /* GESTIONNAIRE INTERACTIF DE LA PAGE 05 (BANC D'ESSAI 4G & STUDIO WEB) */
  const btnRunBenchmark = document.getElementById('btn-run-benchmark');
  if (btnRunBenchmark) {
    btnRunBenchmark.addEventListener('click', () => {
      const barCms = document.getElementById('bench-cms-bar');
      const barDhamu = document.getElementById('bench-dhamu-bar');
      const timeCms = document.getElementById('bench-cms-time');
      const timeDhamu = document.getElementById('bench-dhamu-time');

      btnRunBenchmark.disabled = true;
      btnRunBenchmark.innerHTML = '<i data-lucide="loader" class="icon-xs"></i> <span>Simulation réseau en cours...</span>';
      if (window.lucide) try { lucide.createIcons(); } catch (e) {}

      if (barCms) barCms.style.width = '0%';
      if (barDhamu) barDhamu.style.width = '0%';
      if (timeCms) timeCms.textContent = '...';
      if (timeDhamu) timeDhamu.textContent = '...';

      setTimeout(() => {
        if (barDhamu) barDhamu.style.width = '96%';
        if (timeDhamu) timeDhamu.textContent = '0,6 s';
      }, 600);

      setTimeout(() => {
        if (barCms) barCms.style.width = '14%';
        if (timeCms) timeCms.textContent = '7,8 s';
        btnRunBenchmark.disabled = false;
        btnRunBenchmark.innerHTML = '<i data-lucide="check" class="icon-xs"></i> <span>Test 4G actualisé</span>';
        if (window.lucide) try { lucide.createIcons(); } catch (e) {}
      }, 1500);
    });
  }

  const studioPills = Array.from(document.querySelectorAll('.studio-pill'));
  const studioSummaryList = document.getElementById('studio-summary-list');
  const btnResetStudio = document.getElementById('btn-reset-studio');
  const btnStudioCta = document.getElementById('btn-studio-cta');
  const btnDownloadCadrage = document.getElementById('btn-download-cadrage');

  function renderStudioSummary() {
    if (!studioSummaryList) return;
    const activePills = studioPills.filter((p) => p.classList.contains('active'));
    studioSummaryList.innerHTML = '';

    if (activePills.length === 0) {
      studioSummaryList.innerHTML = '<span style="font-size:0.85rem;color:var(--choco-muted);font-style:italic;">Cochez librement les fonctionnalités utiles à gauche pour constituer votre fiche de cadrage.</span>';
      return;
    }

    activePills.forEach((p) => {
      const badge = document.createElement('div');
      badge.className = 'summary-item-badge';
      badge.innerHTML = `<span class="summary-item-dot"></span><span>${p.dataset.label}</span>`;
      studioSummaryList.appendChild(badge);
    });
  }

  studioPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pill.classList.toggle('active');
      renderStudioSummary();
    });
  });

  if (btnResetStudio) {
    btnResetStudio.addEventListener('click', () => {
      studioPills.forEach((p) => p.classList.remove('active'));
      renderStudioSummary();
      window.showToast('Studio réinitialisé : toutes les options sont décochées.');
    });
  }

  function imprimerFicheCadrageWeb() {
    const activePills = studioPills.filter((p) => p.classList.contains('active'));
    if (activePills.length === 0) {
      window.showToast('Cochez au moins une fonctionnalité pour éditer votre fiche de cadrage.');
      return;
    }

    const todayFr = new Date().toLocaleDateString('fr-FR');
    const itemsHtml = activePills.map((p, idx) => `
      <tr>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;font-weight:700;color:#231610;font-size:12px;">${idx + 1}. ${p.dataset.label}</td>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;color:#007D6B;font-weight:700;font-size:11px;text-align:center;">${p.dataset.category || 'Architecture Web'}</td>
        <td style="padding:10px 12px;border:1px solid #CBD5E1;color:#047857;font-weight:800;font-size:11px;text-align:center;">Retenu ✓</td>
      </tr>
    `).join('');

    const pw = window.open('', '_blank');
    if (!pw) return;

    pw.document.write(`
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Fiche_Cadrage_Web_Dhamusoft_${Date.now()}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm; }
          * { box-sizing: border-box; margin: 0; padding: 0; font-style: normal !important; }
          body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; background: #fff; color: #231610; padding: 20px; line-height: 1.5; }
          .sheet { max-width: 190mm; margin: 0 auto; background: #fff; }
          .header-row { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #231610; padding-bottom: 12px; margin-bottom: 20px; }
          .tag { font-family: monospace; font-size: 10px; font-weight: 700; color: #007D6B; background: rgba(0,194,168,0.14); padding: 3px 8px; border-radius: 4px; }
          h1 { font-size: 18px; font-weight: 800; color: #231610; margin-top: 6px; }
          .box { background: #F7EFE4; border: 1px solid rgba(35,22,16,0.18); border-radius: 8px; padding: 14px; margin: 16px 0; font-size: 12px; line-height: 1.6; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; }
          th { background: #231610; color: #EFE2D0; font-size: 11px; padding: 8px 12px; text-align: left; }
          .footer-box { border-top: 1px solid #CBD5E1; padding-top: 14px; margin-top: 28px; display: flex; justify-content: space-between; font-size: 11px; color: #6E5346; }
        </style>
      </head>
      <body>
        <div class="sheet">
          <div class="header-row">
            <div>
              <span class="tag">CABINET DHAMUSOFT • STUDIO TECHNIQUE</span>
              <h1>Fiche de Cadrage Opérationnel — Site Web</h1>
            </div>
            <div style="text-align:right;font-size:11px;color:#6E5346;">
              Date : <strong>${todayFr}</strong><br>
              Capesterre-Belle-Eau, Guadeloupe
            </div>
          </div>
          <div class="box">
            <strong>DOCUMENT DE LIAISON TECHNIQUE :</strong><br>
            Cette synthèse consigne les composantes retenues par l'entrepreneur lors de sa configuration sur dhamusoft.fr. Elle sert de support de cadrage préalable lors de l'appel d'évaluation de 15 minutes.
          </div>
          <table>
            <thead>
              <tr>
                <th style="width:60%;">Composante Métier Retenue</th>
                <th style="width:25%;text-align:center;">Domaine</th>
                <th style="width:15%;text-align:center;">Option</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
          <div class="box" style="background:#FFFDF9;border-color:#007D6B;">
            <strong>ENGAGEMENTS TECHNIQUES DU PROJET :</strong><br>
            • <strong>Performance mobile 4G :</strong> Code épuré sans CMS lourd, affichage sous la seconde garanti.<br>
            • <strong>Souveraineté des accès :</strong> Vous conservez les clés et la pleine propriété de votre nom de domaine et de vos données.<br>
            • <strong>Prise en charge possible :</strong> Éligible au financement Chèque TIC jusqu'à 80 % pour les entreprises de plus d'un an.
          </div>
          <div class="footer-box">
            <div>
              <strong>Cabinet Dhamusoft — Andy Vaubien</strong><br>
              Tél : 0690 05 11 44 • Mail : dhamusoft@gmail.com<br>
              Web : www.dhamusoft.fr
            </div>
            <div style="text-align:right;">
              Document édité depuis la vitrine officielle.<br>
              Valable pour préparation du devis contractuel.
            </div>
          </div>
        </div>
      </body>
      </html>
    `);
    pw.document.close();
    pw.focus();
    setTimeout(() => pw.print(), 350);
  }

  if (btnDownloadCadrage) {
    btnDownloadCadrage.addEventListener('click', imprimerFicheCadrageWeb);
  }

  if (btnStudioCta) {
    btnStudioCta.addEventListener('click', () => {
      const activeLabels = studioPills.filter((p) => p.classList.contains('active')).map((p) => p.dataset.label);
      if (activeLabels.length > 0) {
        window.showToast(`Cadrage enregistré (${activeLabels.length} composantes). Bloquez votre créneau.`);
      }
      window.openCalendlyModal();
    });
  }
  renderStudioSummary();

  bind('btn-ribbon-sim', () => window.openItem(1));
  bind('btn-inspect-themis', () => openProjectDrawer(activeProjects.find((x) => x.id === 'themis') || activeProjects[0]));

  const btnSkipP3 = document.getElementById('btn-skip-p3');
  if (btnSkipP3) {
    btnSkipP3.addEventListener('click', (e) => {
      e.stopPropagation();
      const st = connectorsScrubTimeline ? connectorsScrubTimeline.scrollTrigger : null;
      if (st) {
        const targetY = st.start + (st.end - st.start) * 0.92;
        if (lenis) lenis.scrollTo(targetY, { duration: 1.2, immediate: false });
        else window.scrollTo({ top: targetY, behavior: 'smooth' });
      } else {
        window.openItem(3);
      }
    });
  }

  const btnSkipP6 = document.getElementById('btn-skip-p6');
  if (btnSkipP6) {
    btnSkipP6.addEventListener('click', (e) => {
      e.stopPropagation();
      const st = turntableTimeline ? turntableTimeline.scrollTrigger : null;
      const bannerP6 = document.querySelector('#panel-5 .rdv-banner');
      if (st && st.progress < 0.98) {
        const extraOffset = bannerP6 ? Math.min(260, bannerP6.offsetHeight + 40) : 180;
        const targetY = st.end + extraOffset;
        if (lenis) lenis.scrollTo(targetY, { duration: 1.3, immediate: false });
        else window.scrollTo({ top: targetY, behavior: 'smooth' });
        btnSkipP6.innerHTML = '<i data-lucide="arrow-left" class="icon-xs"></i> <span>Retour à l\'accueil</span>';
        if (window.lucide) try { lucide.createIcons(); } catch (err) {}
      } else {
        window.closeContent();
      }
    });
  }
  let ticMotionRAF = null;
  let ticMotionRecorder = null;
  let ticMotionRecordedChunks = [];

  function initTicVideoAccordion() {
    const btnToggle = document.getElementById('btn-toggle-video-tic');
    const stage = document.getElementById('tic-video-stage');
    const lblTitle = document.getElementById('lbl-video-toggle-title');
    const discIco = document.getElementById('disc-toggle-ico');
    if (!btnToggle || !stage) return;

    btnToggle.onclick = () => {
      const isOpen = stage.classList.toggle('is-open');
      btnToggle.classList.toggle('is-active', isOpen);
      btnToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

      const videoEl = document.getElementById('tic-real-video');

      if (lblTitle) {
        lblTitle.textContent = isOpen
          ? "Replier l'explication vidéo"
          : "Déplier l'explication vidéo (1 min 15 s)";
      }
      if (discIco) {
        discIco.innerHTML = `<i data-lucide="${isOpen ? 'chevron-up' : 'play'}" class="icon-xs"></i>`;
        if (window.lucide) try { lucide.createIcons(); } catch (e) {}
      }

      if (isOpen && videoEl) {
        videoEl.play().catch(() => {});
      } else if (videoEl) {
        videoEl.pause();
      }

      if (lenis) {
        lenis.resize();
        if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
      }
    };
  }

  function demarrerMoteurMotionCanvas() {
    const canvas = document.getElementById('tic-motion-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const subEl = document.getElementById('tic-motion-sub');
    const progEl = document.getElementById('tic-progress');
    const timeEl = document.getElementById('tic-time');
    const trackEl = document.getElementById('tic-track');
    const btnPlay = document.getElementById('btn-tic-playpause');
    const lblPlay = document.getElementById('lbl-playpause');
    const btnRestart = document.getElementById('btn-tic-restart');
    const btnExport = document.getElementById('btn-tic-export');

    const DUREE_TOTALE = 40.0;
    let temps = 0.0;
    let enLecture = true;
    let dernierTs = performance.now();

    const sequence = [
      {
        debut: 0.0, fin: 10.0,
        sub: "La Région Guadeloupe et le FEDER financent jusqu'à 80 % de votre transition numérique.",
        render: (t, localT) => {
          const pct = Math.min(Math.round((localT / 7.0) * 80), 80);
          const montant = Math.min(Math.round((localT / 7.0) * 10000), 10000);
          ctx.fillStyle = "#EFE2D0"; ctx.fillRect(0, 0, 1280, 720);
          ctx.strokeStyle = "#231610"; ctx.lineWidth = 4; ctx.strokeRect(60, 50, 1160, 620);
          ctx.fillStyle = "#00C2A8"; ctx.font = "bold 32px 'JetBrains Mono', monospace";
          ctx.fillText("01 / FINANCEMENT RÉGIONAL", 110, 120);
          ctx.fillStyle = "#231610"; ctx.font = "800 52px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Jusqu'à 80 % pris en charge", 110, 190);
          ctx.beginPath(); ctx.arc(960, 360, 140, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(35,22,16,0.15)"; ctx.lineWidth = 24; ctx.stroke();
          ctx.beginPath(); ctx.arc(960, 360, 140, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (pct / 100)));
          ctx.strokeStyle = "#00C2A8"; ctx.lineWidth = 24; ctx.lineCap = "round"; ctx.stroke();
          ctx.fillStyle = "#231610"; ctx.font = "900 68px 'Bricolage Grotesque', sans-serif";
          ctx.textAlign = "center"; ctx.fillText(pct + " %", 960, 375);
          ctx.font = "bold 20px 'JetBrains Mono', monospace"; ctx.fillStyle = "#735749";
          ctx.fillText("FINANCÉ", 960, 415); ctx.textAlign = "left";
          ctx.fillStyle = "#231610"; ctx.font = "800 42px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Plafond de subvention :", 110, 320);
          ctx.fillStyle = "#007D6B"; ctx.font = "900 58px 'JetBrains Mono', monospace";
          ctx.fillText(new Intl.NumberFormat('fr-FR').format(montant) + " € versés sur votre RIB", 110, 395);
          ctx.fillStyle = "#4B3226"; ctx.font = "500 24px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText("• 80 % : Site web, e-commerce, cybersécurité et accompagnement AMO.", 110, 470);
          ctx.fillText("• 40 % : Logiciels métiers, passerelles et équipements informatiques.", 110, 515);
        }
      },
      {
        debut: 10.0, fin: 20.0,
        sub: "Règle stricte européenne : aucune commande ni facture avant l'Accusé de Réception régional.",
        render: (t, localT) => {
          ctx.fillStyle = "#EFE2D0"; ctx.fillRect(0, 0, 1280, 720);
          ctx.strokeStyle = "#231610"; ctx.lineWidth = 4; ctx.strokeRect(60, 50, 1160, 620);
          ctx.fillStyle = "#991B1B"; ctx.font = "bold 32px 'JetBrains Mono', monospace";
          ctx.fillText("02 / EFFET INCITATIF LÉGAL", 110, 120);
          ctx.fillStyle = "#231610"; ctx.font = "800 52px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Zéro commande avant l'Accusé de Réception", 110, 190);
          const alerteRouge = localT < 5.0;
          ctx.fillStyle = alerteRouge ? "#FEE2E2" : "#ECFDF5";
          ctx.strokeStyle = alerteRouge ? "#DC2626" : "#047857";
          ctx.lineWidth = 3;
          ctx.fillRect(110, 240, 1060, 150); ctx.strokeRect(110, 240, 1060, 150);
          ctx.fillStyle = alerteRouge ? "#991B1B" : "#065F46";
          ctx.font = "800 30px 'Bricolage Grotesque', sans-serif";
          ctx.fillText(alerteRouge ? "⛔ INTERDICTION FORMELLE AVANT DÉPÔT" : "✅ FEU VERT : ACCUSÉ DE RÉCEPTION OBTENU (48H-72H)", 140, 300);
          ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText(alerteRouge ? "Tout devis signé ou acompte versé avant le dépôt officiel annule l'aide régionale." : "En droit européen (Art. 6 RGEC), vos achats sont sécurisés dès l'Accusé de Réception.", 140, 350);
          ctx.fillStyle = "#231610"; ctx.font = "700 26px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Option A : Pressé ➔ Démarrez vos achats dès l'AR horodaté sans attendre le vote.", 110, 460);
          ctx.fillText("Option B : Prudent ➔ Attendez la notification formelle de l'Arrêté régional.", 110, 510);
        }
      },
      {
        debut: 20.0, fin: 30.0,
        sub: "Dhamusoft instruit le dossier sous mandat : l'ASP verse la subvention directement sur votre compte.",
        render: (t, localT) => {
          ctx.fillStyle = "#EFE2D0"; ctx.fillRect(0, 0, 1280, 720);
          ctx.strokeStyle = "#231610"; ctx.lineWidth = 4; ctx.strokeRect(60, 50, 1160, 620);
          ctx.fillStyle = "#007D6B"; ctx.font = "bold 32px 'JetBrains Mono', monospace";
          ctx.fillText("03 / MANDAT D'ASSISTANCE ADMINISTRATIVE", 110, 120);
          ctx.fillStyle = "#231610"; ctx.font = "800 52px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Sécurisation intégrale de votre dossier", 110, 190);
          ctx.fillStyle = "#FFFDF9"; ctx.strokeStyle = "#231610"; ctx.lineWidth = 2;
          ctx.fillRect(110, 260, 300, 180); ctx.strokeRect(110, 260, 300, 180);
          ctx.fillStyle = "#231610"; ctx.font = "800 24px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Cabinet Dhamusoft", 135, 310);
          ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#4B3226";
          ctx.fillText("• Audit d'éligibilité", 135, 350);
          ctx.fillText("• Note d'impact 3P", 135, 385);
          ctx.fillText("• Liasse ASP scellée", 135, 420);
          const pulse = Math.sin(localT * 4) * 10;
          ctx.strokeStyle = "#00C2A8"; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.moveTo(430, 350); ctx.lineTo(820 + pulse, 350); ctx.stroke();
          ctx.fillStyle = "#FFFDF9"; ctx.strokeStyle = "#007D6B"; ctx.lineWidth = 3;
          ctx.fillRect(840, 260, 330, 180); ctx.strokeRect(840, 260, 330, 180);
          ctx.fillStyle = "#007D6B"; ctx.font = "800 24px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("Votre Entreprise", 865, 310);
          ctx.fillStyle = "#047857"; ctx.font = "900 22px 'JetBrains Mono', monospace";
          ctx.fillText("Virement direct ASP", 865, 365);
          ctx.fillStyle = "#4B3226"; ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText("Aucun fonds public ne transite par Dhamusoft.", 110, 510);
        }
      },
      {
        debut: 30.0, fin: 40.0,
        sub: "Barème officiel : 100 € de reste réel par jalon d'intervention (500 € HT pris en charge à 80 %).",
        render: (t, localT) => {
          ctx.fillStyle = "#EFE2D0"; ctx.fillRect(0, 0, 1280, 720);
          ctx.strokeStyle = "#231610"; ctx.lineWidth = 4; ctx.strokeRect(60, 50, 1160, 620);
          ctx.fillStyle = "#00C2A8"; ctx.font = "bold 32px 'JetBrains Mono', monospace";
          ctx.fillText("04 / ENGAGEMENT CLAIR SANS SURPRISE", 110, 120);
          ctx.fillStyle = "#231610"; ctx.font = "800 52px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("100 € de reste réel par jalon", 110, 190);
          ctx.fillStyle = "#231610"; ctx.fillRect(110, 260, 500, 200);
          ctx.fillStyle = "#EFE2D0"; ctx.font = "800 28px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("JALON 1 • DÉPÔT RÉGION", 140, 320);
          ctx.font = "900 48px 'JetBrains Mono', monospace"; ctx.fillStyle = "#00C2A8";
          ctx.fillText("100 € HT net", 140, 385);
          ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#D6C4B0";
          ctx.fillText("(500 € HT facturés • remboursés à 80 %)", 140, 425);
          ctx.fillStyle = "#231610"; ctx.fillRect(670, 260, 500, 200);
          ctx.fillStyle = "#EFE2D0"; ctx.font = "800 28px 'Bricolage Grotesque', sans-serif";
          ctx.fillText("JALON 2 • LIQUIDATION ASP", 700, 320);
          ctx.font = "900 48px 'JetBrains Mono', monospace"; ctx.fillStyle = "#00C2A8";
          ctx.fillText("100 € HT net", 700, 385);
          ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif"; ctx.fillStyle = "#D6C4B0";
          ctx.fillText("(500 € HT exigibles à la livraison finale)", 700, 425);
          ctx.fillStyle = "#05231A"; ctx.font = "800 24px 'Plus Jakarta Sans', sans-serif";
          ctx.fillText("Bloquez votre créneau d'appel de 15 min ou signez votre mandat en ligne.", 110, 520);
        }
      }
    ];

    function boucleRendu(now) {
      if (!canvas || !canvas.isConnected) return;
      const dt = (now - dernierTs) / 1000.0;
      dernierTs = now;

      if (enLecture) {
        temps += dt;
        if (temps >= DUREE_TOTALE) temps = 0.0;
      }

      const activeScene = sequence.find((s) => temps >= s.debut && temps < s.fin) || sequence[sequence.length - 1];
      activeScene.render(temps, temps - activeScene.debut);

      if (subEl) subEl.textContent = activeScene.sub;
      if (progEl) progEl.style.width = ((temps / DUREE_TOTALE) * 100).toFixed(1) + '%';
      if (timeEl) {
        const s = Math.floor(temps % 60);
        timeEl.textContent = `00:${String(s).padStart(2, '0')} / 00:40`;
      }

      ticMotionRAF = requestAnimationFrame(boucleRendu);
    }

    if (ticMotionRAF) cancelAnimationFrame(ticMotionRAF);
    ticMotionRAF = requestAnimationFrame(boucleRendu);

    if (btnPlay) {
      btnPlay.onclick = () => {
        enLecture = !enLecture;
        btnPlay.innerHTML = `<i data-lucide="${enLecture ? 'pause' : 'play'}" class="icon-xs"></i><span id="lbl-playpause">${enLecture ? 'Pause' : 'Lecture'}</span>`;
        if (window.lucide) try { lucide.createIcons(); } catch (e) {}
      };
    }
    if (btnRestart) {
      btnRestart.onclick = () => { temps = 0.0; enLecture = true; };
    }
    if (trackEl) {
      trackEl.onclick = (e) => {
        const rect = trackEl.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        temps = ratio * DUREE_TOTALE;
      };
    }

    if (btnExport) {
      btnExport.onclick = () => {
        try {
          if (typeof MediaRecorder === 'undefined') {
            alert("L'export vidéo direct n'est pas supporté par votre navigateur.");
            return;
          }
          btnExport.disabled = true;
          btnExport.innerHTML = '<span>⏳ Enregistrement (40s)...</span>';
          ticMotionRecordedChunks = [];
          temps = 0.0;
          enLecture = true;

          const stream = canvas.captureStream(30);
          const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
            ? 'video/webm;codecs=vp9'
            : (MediaRecorder.isTypeSupported('video/webm') ? 'video/webm' : 'video/mp4');

          ticMotionRecorder = new MediaRecorder(stream, { mimeType });
          ticMotionRecorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) ticMotionRecordedChunks.push(ev.data);
          };
          ticMotionRecorder.onstop = () => {
            const blob = new Blob(ticMotionRecordedChunks, { type: mimeType });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Dhamusoft_Cheque_TIC_Explication.webm';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            btnExport.disabled = false;
            btnExport.innerHTML = '<i data-lucide="download" class="icon-xs"></i><span>Vidéo téléchargée !</span>';
            if (window.lucide) try { lucide.createIcons(); } catch (e) {}
          };

          ticMotionRecorder.start();
          setTimeout(() => {
            if (ticMotionRecorder && ticMotionRecorder.state === 'recording') {
              ticMotionRecorder.stop();
            }
          }, 40200);
        } catch (err) {
          btnExport.disabled = false;
          alert("Erreur lors de la capture vidéo : " + err);
        }
      };
    }
  }

  initTicVideoAccordion();
  bind('btn-mandat', window.openMandatModal);
  bind('btn-mandat-top', window.openMandatModal);
  bind('btn-mandat-bottom', window.openMandatModal);
  bind('btn-offer-mandat', window.openMandatModal);
  bind('drawer-contact-btn', () => { closeProjectDrawer(); window.openCalendlyModal(); });

  const cmdActions = [
    { label: 'Prendre rendez-vous (15 min offert)', tag: 'Agenda', run: window.openCalendlyModal },
    { label: 'Consulter la Méthode en 4 étapes', tag: '01', run: () => window.openItem(0) },
    { label: 'Simuler mon aide Chèque TIC (80 %)', tag: '02', run: () => window.openItem(1) },
    { label: 'Connecteurs logiciels & Gains de temps', tag: '03', run: () => window.openItem(2) },
    { label: 'Découvrir les Outils métier & le Portfolio', tag: '04', run: () => window.openItem(3) },
    { label: 'Créer ou refondre votre Site Web', tag: '05', run: () => window.openItem(4) },
    { label: 'Consulter les Tarifs & Prestations', tag: '06', run: () => window.openItem(5) },
    { label: 'Ouvrir la Plaquette A4 (PDF)', tag: 'PDF', run: window.openPlaquetteModal },
    { label: 'Signer mon Mandat Jalon 1 Chèque TIC', tag: 'Mandat', run: window.openMandatModal }
  ];
  const cmdOverlay = document.getElementById('cmd-overlay');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');

  function renderCmd(q) {
    if (!cmdList) return;
    cmdList.innerHTML = '';
    cmdActions.filter((a) => a.label.toLowerCase().includes((q || '').toLowerCase())).forEach((a) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item';
      btn.innerHTML = '<span>' + a.label + '</span><span>' + a.tag + '</span>';
      btn.onclick = () => {
        if (cmdOverlay) cmdOverlay.classList.remove('open');
        if (lenis) lenis.start();
        a.run();
      };
      cmdList.appendChild(btn);
    });
  }
  function openCmd() {
    if (!cmdOverlay || !cmdInput) return;
    cmdOverlay.classList.add('open');
    if (lenis) lenis.stop();
    cmdInput.value = '';
    renderCmd('');
    setTimeout(() => cmdInput.focus(), 40);
  }
  bind('open-cmd', openCmd);
  if (cmdOverlay) cmdOverlay.addEventListener('click', (e) => { if (e.target === cmdOverlay) { cmdOverlay.classList.remove('open'); if (lenis) lenis.start(); } });
  if (cmdInput) cmdInput.addEventListener('input', () => renderCmd(cmdInput.value));
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
    if (e.key === 'Escape') {
      if (cmdOverlay && cmdOverlay.classList.contains('open')) { cmdOverlay.classList.remove('open'); if (lenis) lenis.start(); }
      closeProjectDrawer();
      window.closeModal();
    }

    const isInputActive = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
    if (!isInputActive && document.body.classList.contains('is-open')) {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        const nextIdx = (currentOpen + 1) % 6;
        window.openItem(nextIdx);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        const prevIdx = (currentOpen - 1 + 6) % 6;
        window.openItem(prevIdx);
      }
    }
  });

  /* 9. PARTAGE & OUVERTURE AUTO ?action=mandat */
  const shareBtn = document.getElementById('btn-partager');
  if (shareBtn) {
    shareBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const url = 'https://www.dhamusoft.fr';
      const copy = () => navigator.clipboard ? navigator.clipboard.writeText(url).then(() => window.showToast('Lien copié dans le presse-papier.')) : window.showToast(url);
      if (navigator.share && location.protocol === 'https:') navigator.share({ title: 'Dhamusoft', url }).catch(copy);
      else copy();
    });
  }

  const paramsInit = new URLSearchParams(window.location.search);
  if (paramsInit.get('action') === 'mandat' || paramsInit.get('mandat') === 'vip') {
    setTimeout(() => window.openMandatModal(), 300);
  }
});