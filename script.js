(() => {
  'use strict';

  /* ===== Mobil menyu ===== */
  const menuBtn = document.getElementById('menu-btn');
  const nav = document.getElementById('asosiy-menu');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const ochilgan = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(ochilgan));
      menuBtn.setAttribute('aria-label', ochilgan ? 'Menyuni yopish' : 'Menyuni ochish');
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Menyuni ochish');
      });
    });
  }

  /* ===== Header soyasi (scroll paytida) ===== */
  const header = document.querySelector('.header');
  const headerShadow = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  headerShadow();
  window.addEventListener('scroll', headerShadow, { passive: true });

  /* ===== Ko'rinishga chiqqanda animatsiya ===== */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  /* ===== Ariza formasi: /api/ariza orqali Telegram kanalga yuboriladi ===== */
  const form = document.getElementById('ariza-form');
  const success = document.getElementById('form-success');
  const errorBox = document.getElementById('form-error');
  const submitBtn = form?.querySelector('button[type="submit"]');

  if (form && success) {
    form.addEventListener('input', (event) => {
      const field = event.target.closest('input, select, textarea');
      if (field) field.closest('.form__row')?.classList.remove('is-invalid');
      if (errorBox) errorBox.hidden = true;
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      success.hidden = true;
      if (errorBox) errorBox.hidden = true;

      let xato = false;
      const ism = form.querySelector('#ism');
      const telefon = form.querySelector('#telefon');
      const maktab = form.querySelector('#maktab');
      const sinf = form.querySelector('#sinf');

      const shartlar = [
        [ism, ism.value.trim().length >= 2],
        [telefon, telefon.value.replace(/[^\d]/g, '').length >= 7],
        [maktab, maktab.value.trim().length >= 2],
        [sinf, Boolean(sinf.value)]
      ];

      shartlar.forEach(([field, yaroqli]) => {
        const row = field.closest('.form__row');
        row.classList.toggle('is-invalid', !yaroqli);
        if (!yaroqli) xato = true;
      });

      if (xato) {
        form.querySelector('.is-invalid input, .is-invalid select')?.focus();
        return;
      }

      const malumot = {
        ism: ism.value.trim(),
        telefon: telefon.value.trim(),
        maktab: maktab.value.trim(),
        sinf: sinf.value,
        izoh: form.querySelector('#izoh').value.trim()
      };

      const aslMatn = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Yuborilyapti...';
      }

      try {
        const javob = await fetch('/api/ariza', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(malumot)
        });
        const natija = await javob.json().catch(() => ({ ok: false }));

        if (!javob.ok || !natija.ok) {
          throw new Error(natija.message || "Yuborish muvaffaqiyatsiz tugadi. Keyinroq qayta urining.");
        }

        success.hidden = false;
        success.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        form.reset();
      } catch (xatolik) {
        if (errorBox) {
          errorBox.textContent = location.protocol === 'file:'
            ? "Arizani yuborish uchun saytni server orqali oching: node server.js"
            : (xatolik.message || "Yuborish muvaffaqiyatsiz tugadi.");
          errorBox.hidden = false;
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = aslMatn;
        }
      }
    });
  }

  /* ===== Yil ===== */
  const yil = document.getElementById('yil');
  if (yil) yil.textContent = String(new Date().getFullYear());
})();
