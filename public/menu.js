(() => {
  const menuBtn = document.querySelector('.menu');
  const nav = document.getElementById('navigatie');

  if (menuBtn && nav) {
    const labelEl = menuBtn.querySelector('.menu-label');

    const setMenuOpen = (open) => {
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      if (labelEl) {
        labelEl.textContent = open ? 'Sluiten' : 'Menu';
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
      agendaBtn.textContent = next
        ? 'Verberg agenda'
        : 'Toon agenda op deze pagina';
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
          iframe.title = 'Agenda van Vastgoed Netwerk Veluwe';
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
        showError('Vul alle verplichte velden (*) in voordat je het formulier verstuurt.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        showError('Vul een geldig e-mailadres in.');
        return;
      }

      submitBtn.disabled = true;
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = 'Bezig met versturen...';

      try {
        const response = await fetch('/api/kennismaking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) {
          showError(
            result.error || 'Het versturen is niet gelukt. Controleer je invoer en probeer het opnieuw.'
          );
          return;
        }

        const textEl = document.getElementById('bevestiging-tekst');
        const nameEl = document.getElementById('bevestiging-naam');
        const orgEl = document.getElementById('bevestiging-organisatie');
        const typeEl = document.getElementById('bevestiging-type');

        if (textEl) {
          textEl.textContent = `Bedankt, ${result.naam}. We hebben je kennismakingsaanvraag ontvangen en nemen binnenkort contact met je op.`;
        }
        if (nameEl) nameEl.textContent = result.naam;
        if (orgEl) orgEl.textContent = result.organisatie;
        if (typeEl) typeEl.textContent = result.type;

        introForm.hidden = true;
        confirmBox.hidden = false;
        confirmBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } catch {
        showError('Er kon geen verbinding worden gemaakt. Probeer het later nog eens.');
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
})();


