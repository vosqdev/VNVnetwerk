(() => {
  const isEn = document.documentElement.lang === 'en';
  const copy = isEn
    ? {
        menuOpen: 'Close',
        menuClosed: 'Menu',
        calHide: 'Hide calendar',
        calShow: 'Show calendar on this page',
        calTitle: 'Vastgoed Netwerk Veluwe Calendar',
        errRequired: 'Please complete all required fields (*) before submitting.',
        errEmail: 'Please enter a valid email address.',
        sending: 'Sending...',
        errNetlify: 'Submission failed. Please try again later or reach out by email.',
        errGeneric: 'Could not submit your request. Please check your details and try again.',
        errNetwork: 'Could not connect to the server. Please try again later.',
        confirmText: (name) =>
          `Thank you, ${name}. We have received your inquiry and will get in touch with you shortly.`,
        pdfTitle: 'House Rules Vastgoed Netwerk Veluwe',
      }
    : {
        menuOpen: 'Sluiten',
        menuClosed: 'Menu',
        calHide: 'Verberg agenda',
        calShow: 'Toon agenda op deze pagina',
        calTitle: 'Agenda van Vastgoed Netwerk Veluwe',
        errRequired: 'Vul alle verplichte velden (*) in voordat je het formulier verstuurt.',
        errEmail: 'Vul een geldig e-mailadres in.',
        sending: 'Bezig met versturen...',
        errNetlify: 'Het versturen is niet gelukt. Probeer het later nog eens of neem contact op via e-mail.',
        errGeneric: 'Het versturen is niet gelukt. Controleer je invoer en probeer het opnieuw.',
        errNetwork: 'Er kon geen verbinding worden gemaakt. Probeer het later nog eens.',
        confirmText: (name) =>
          `Bedankt, ${name}. We hebben je kennismakingsaanvraag ontvangen en nemen binnenkort contact met je op.`,
        pdfTitle: 'Huisregels Vastgoed Netwerk Veluwe',
      };

  const menuBtn = document.querySelector('.menu');
  const nav = document.getElementById('navigatie');

  if (menuBtn && nav) {
    const labelEl = menuBtn.querySelector('.menu-label');

    const setMenuOpen = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      if (labelEl) {
        labelEl.textContent = open ? copy.menuOpen : copy.menuClosed;
      }
    };

    const closeMenu = () => setMenuOpen(false);

    menuBtn.addEventListener('click', () => {
      const expanded = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!expanded);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    const desktopMedia = window.matchMedia('(min-width: 961px)');
    const handleMediaChange = (event) => {
      if (event.matches && nav.classList.contains('is-open')) {
        closeMenu();
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleMediaChange);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        menuBtn.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (
        nav.classList.contains('is-open') &&
        !nav.contains(event.target) &&
        !menuBtn.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  const agendaBtn = document.getElementById('agenda-knop');
  const agendaBox = document.getElementById('agenda-inhoud');

  if (agendaBtn && agendaBox) {
    agendaBtn.hidden = false;
    let loaded = false;

    agendaBtn.addEventListener('click', () => {
      const expanded = agendaBtn.getAttribute('aria-expanded') === 'true';
      const next = !expanded;
      agendaBtn.setAttribute('aria-expanded', String(next));
      agendaBtn.textContent = next ? copy.calHide : copy.calShow;
      agendaBox.classList.toggle('is-open', next);

      if (next && !loaded) {
        const baseUrl = agendaBox.getAttribute('data-url');
        if (baseUrl) {
          const isMobile = window.innerWidth < 680;
          const url =
            isMobile && !baseUrl.includes('mode=')
              ? `${baseUrl}&mode=AGENDA`
              : baseUrl;
          const iframe = document.createElement('iframe');
          iframe.src = url;
          iframe.title = copy.calTitle;
          iframe.loading = 'lazy';
          iframe.referrerPolicy = 'no-referrer-when-downgrade';
          agendaBox.appendChild(iframe);
          loaded = true;
        }
      }
    });
  }

  const introForm = document.getElementById('kennismaking-form');
  const statusEl = document.getElementById('kennismaking-status');
  const submitBtn = document.getElementById('kennismaking-submit');
  const confirmBox = document.getElementById('kennismaking-bevestiging');
  const resetBtn = document.getElementById('kennismaking-opnieuw');

  if (introForm && statusEl && submitBtn && confirmBox) {
    const showError = (msg) => {
      statusEl.textContent = msg;
      statusEl.hidden = false;
    };

    const clearError = () => {
      statusEl.textContent = '';
      statusEl.hidden = true;
    };

    introForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearError();

      const data = new FormData(introForm);
      const payload = {
        naam: String(data.get('naam') || '').trim(),
        organisatie: String(data.get('organisatie') || '').trim(),
        functie: String(data.get('functie') || '').trim(),
        discipline: String(data.get('discipline') || '').trim(),
        email: String(data.get('email') || '').trim(),
        telefoon: String(data.get('telefoon') || '').trim(),
        type: String(data.get('type') || '').trim(),
        bericht: String(data.get('bericht') || '').trim(),
        website: String(data.get('website') || '').trim(),
      };

      if (
        !payload.naam ||
        !payload.organisatie ||
        !payload.functie ||
        !payload.discipline ||
        !payload.email ||
        !payload.bericht
      ) {
        showError(copy.errRequired);
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        showError(copy.errEmail);
        return;
      }

      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = copy.sending;

      try {
        let result = null;
        const response = await fetch('/api/kennismaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const contentType = response.headers.get('content-type') || '';
        if (
          response.status === 404 ||
          response.status === 405 ||
          !contentType.includes('application/json')
        ) {
          const encoded = new URLSearchParams({
            'form-name': 'kennismaking',
            ...payload,
          }).toString();
          const netlifyResponse = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: encoded,
          });
          if (!netlifyResponse.ok) {
            showError(copy.errNetlify);
            return;
          }
          result = {
            ok: true,
            naam: payload.naam,
            organisatie: payload.organisatie,
            type: payload.type,
          };
        } else {
          result = await response.json().catch(() => ({}));
          if (!response.ok || !result.ok) {
            showError(result.error || copy.errGeneric);
            return;
          }
        }

        const textEl = document.getElementById('bevestiging-tekst');
        const nameEl = document.getElementById('bevestiging-naam');
        const orgEl = document.getElementById('bevestiging-organisatie');
        const typeEl = document.getElementById('bevestiging-type');

        if (textEl) {
          textEl.textContent = copy.confirmText(result.naam);
        }
        if (nameEl) nameEl.textContent = result.naam;
        if (orgEl) orgEl.textContent = result.organisatie;
        if (typeEl) typeEl.textContent = result.type;

        introForm.hidden = true;
        confirmBox.hidden = false;
        confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch {
        showError(copy.errNetwork);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        introForm.reset();
        clearError();
        confirmBox.hidden = true;
        introForm.hidden = false;
      });
    }
  }

  let lastModalTrigger = null;

  document.querySelectorAll('[data-modal-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const id = trigger.getAttribute('data-modal-open');
      const dialog = id ? document.getElementById(id) : null;
      if (dialog && typeof dialog.showModal === 'function') {
        const pdfWrap = dialog.querySelector('[data-pdf-src]');
        if (pdfWrap && !pdfWrap.querySelector('iframe')) {
          const pdfSrc = pdfWrap.getAttribute('data-pdf-src');
          if (pdfSrc && pdfSrc.startsWith('/assets/')) {
            const iframe = document.createElement('iframe');
            iframe.className = 'pdf-frame';
            iframe.src = pdfSrc;
            iframe.title = copy.pdfTitle;
            pdfWrap.appendChild(iframe);
          }
        }
        lastModalTrigger = trigger;
        dialog.showModal();
      }
    });
  });

  document.querySelectorAll('dialog.modal').forEach((dialog) => {
    dialog.querySelectorAll('[data-modal-close]').forEach((closeBtn) => {
      closeBtn.addEventListener('click', () => dialog.close());
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', () => {
      if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
        lastModalTrigger.focus();
        lastModalTrigger = null;
      }
    });
  });

  const counters = Array.from(document.querySelectorAll('[data-count-to]'));
  if (counters.length > 0) {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animateCounter = (el) => {
      if (el.dataset.counted === 'true') return;
      el.dataset.counted = 'true';

      const target = Number(el.getAttribute('data-count-to'));
      const start = Number(el.getAttribute('data-count-from') || '0');
      const duration = Number(el.getAttribute('data-count-duration') || '1200');

      if (!Number.isFinite(target) || prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }

      const startTime = performance.now();
      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);
        el.textContent = String(current);
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };

      el.textContent = String(start);
      window.requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      counters.forEach((el) => observer.observe(el));
    } else {
      counters.forEach(animateCounter);
    }
  }
})();



