/* =====================================================
   SOU SHALINI TRUST – MAIN SCRIPT
   Edit API paths here only if you move the php/ folder.
   ===================================================== */
(function () {
  'use strict';

  const API = {
    status: 'php/status.php',
    createOrder: 'php/create-order.php',
    verifyPayment: 'php/verify-payment.php',
    volunteer: 'php/volunteer.php'
  };

  const MIN_DONATION = 100;        // ₹
  const MAX_DONATION = 500000;     // ₹

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Navbar: transparent -> solid on scroll ---------- */
  const nav = $('#mainNav');
  const backTop = $('#backToTop');
  function onScroll() {
    const y = window.scrollY;
    if (nav) nav.classList.toggle('scrolled', y > 80);
    if (backTop) backTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Close mobile menu after clicking a link */
  $$('#navMenu .nav-link, #navMenu .btn-donate').forEach(link => {
    link.addEventListener('click', () => {
      const menu = $('#navMenu');
      if (menu && menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });

  /* ---------- Active nav highlighting ---------- */
  const sectionIds = ['home', 'about', 'mission', 'campaigns', 'events', 'volunteer', 'contact'];
  const navLinks = $$('#navMenu .nav-link');
  const linkFor = id => navLinks.find(a => a.getAttribute('href') === '#' + id);
  const welcomeMap = { welcome: 'home' }; // welcome section belongs to Home

  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      let id = entry.target.id;
      if (welcomeMap[id]) id = welcomeMap[id];
      navLinks.forEach(a => a.classList.remove('active'));
      const link = linkFor(id);
      if (link) link.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sectionIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });
  const welcomeEl = document.getElementById('welcome');
  if (welcomeEl) spy.observe(welcomeEl);

  /* ---------- Hero slider ---------- */
  const slides = $$('.hero-slide');
  const dots = $$('.slider-dots .dot');
  let current = 0;
  let sliderTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    current = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === current));
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }
  function startSlider() {
    stopSlider();
    sliderTimer = setInterval(() => showSlide(current + 1), 5500);
  }
  function stopSlider() { if (sliderTimer) clearInterval(sliderTimer); }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      showSlide(parseInt(dot.dataset.slide, 10));
      startSlider();
    });
  });
  if (slides.length) startSlider();
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopSlider() : startSlider();
  });

  /* ---------- Counters ---------- */
  const counters = $$('.counter');
  const counterObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1600;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.floor(eased * target).toLocaleString('en-IN');
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('en-IN');
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: .6 });
  counters.forEach(c => counterObs.observe(c));

  /* ---------- Back to top ---------- */
  if (backTop) backTop.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* =====================================================
     VALIDATION HELPERS
     ===================================================== */

  /* Turn technical errors into a short message for donors */
  function friendlyError(err, fallback) {
    const isNetwork = err instanceof TypeError || /Failed to fetch|NetworkError|Load failed|unreachable/i.test(String(err && err.message));
    if (isNetwork) {
      return 'Online service is not reachable right now. Please try again in a few minutes, or call us at +91 99222 72545 / +91 88057 91918.';
    }
    return (err && err.message) ? err.message : fallback;
  }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE = /^[6-9]\d{9}$/;   // 10-digit Indian mobile

  function normalizePhone(raw) {
    let p = String(raw || '').replace(/[\s\-()]/g, '');
    if (p.startsWith('+91')) p = p.slice(3);
    else if (p.startsWith('91') && p.length === 12) p = p.slice(2);
    else if (p.startsWith('0') && p.length === 11) p = p.slice(1);
    return p;
  }
  const isValidEmail = v => EMAIL_RE.test(String(v || '').trim());
  const isValidPhone = v => PHONE_RE.test(normalizePhone(v));
  const isValidName = v => /^[A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F .'-]{2,99}$/.test(String(v || '').trim());

  function setFieldState(input, valid) {
    input.classList.toggle('is-invalid', !valid);
    input.classList.toggle('is-valid', valid);
    return valid;
  }

  function showAlert(el, type, message) {
    el.className = 'alert alert-' + type;
    el.textContent = message;
    el.classList.remove('d-none');
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: false });
  }
  function hideAlert(el) { el.classList.add('d-none'); el.textContent = ''; }

  function setBusy(btn, busy, text) {
    const label = $('.btn-label', btn);
    const spin = $('.spinner-border', btn);
    btn.disabled = busy;
    if (spin) spin.classList.toggle('d-none', !busy);
    if (label && text) label.textContent = text;
  }

  async function postJSON(url, data) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    let body = null;
    try { body = await res.json(); } catch (_) { body = null; }
    if (!body) throw new Error('unreachable');          // server missing or not PHP (e.g. 404 page)
    if (!res.ok) throw new Error(body.message || 'Please check the details and try again.');
    return body;
  }

  /* =====================================================
     VOLUNTEER FORM
     ===================================================== */
  const volForm = $('#volunteerForm_el');
  const volAlert = $('#volunteerAlert');
  const volBtn = $('#volunteerBtn');

  if (volForm) {
    const fields = {
      name: $('#vName'), email: $('#vEmail'), phone: $('#vPhone'),
      city: $('#vCity'), message: $('#vMessage')
    };

    const validators = {
      name: v => isValidName(v),
      email: v => isValidEmail(v),
      phone: v => isValidPhone(v),
      city: v => String(v).trim().length >= 2,
      message: v => String(v).trim().length >= 10
    };

    Object.keys(fields).forEach(key => {
      fields[key].addEventListener('blur', () => {
        if (fields[key].value.trim() !== '' || fields[key].classList.contains('is-invalid'))
          setFieldState(fields[key], validators[key](fields[key].value));
      });
      fields[key].addEventListener('input', () => {
        if (fields[key].classList.contains('is-invalid'))
          setFieldState(fields[key], validators[key](fields[key].value));
      });
    });

    volForm.addEventListener('submit', async e => {
      e.preventDefault();
      hideAlert(volAlert);

      // honeypot
      if ($('#vWebsite').value) return;

      let firstInvalid = null;
      let allValid = true;
      Object.keys(fields).forEach(key => {
        const ok = setFieldState(fields[key], validators[key](fields[key].value));
        if (!ok) { allValid = false; if (!firstInvalid) firstInvalid = fields[key]; }
      });
      if (!allValid) {
        showAlert(volAlert, 'danger', 'Please correct the highlighted fields and try again.');
        firstInvalid.focus();
        return;
      }

      const payload = {
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        phone: normalizePhone(fields.phone.value),
        city: fields.city.value.trim(),
        message: fields.message.value.trim()
      };

      setBusy(volBtn, true, 'Submitting…');
      try {
        const result = await postJSON(API.volunteer, payload);
        if (result.success) {
          showAlert(volAlert, 'success', result.message || 'Thank you! Your volunteer registration has been received.');
          volForm.reset();
          Object.values(fields).forEach(f => f.classList.remove('is-valid', 'is-invalid'));
        } else {
          showAlert(volAlert, 'danger', result.message || 'Submission failed. Please try again.');
        }
      } catch (err) {
        showAlert(volAlert, 'danger', friendlyError(err, 'Could not submit your registration. Please try again or call us.'));
      } finally {
        setBusy(volBtn, false, 'Submit Registration');
      }
    });
  }

  /* =====================================================
     DONATION – RAZORPAY
     ===================================================== */
  const donateForm = $('#donateForm');
  const donateBtn = $('#donateBtn');
  const donateAlert = $('#donateAlert');
  const donateSuccess = $('#donateSuccess');
  const chips = $$('.amount-chip');
  const customWrap = $('#customWrap');
  const customInput = $('#dAmountCustom');
  const hiddenAmount = $('#dAmount');
  const amountError = $('#amountError');
  const modeBadge = $('#modeBadge');

  let selectedAmount = 0;

  function selectChip(chip) {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      selectChip(chip);
      if (chip.dataset.amount === 'custom') {
        customWrap.classList.remove('d-none');
        customInput.focus();
        selectedAmount = parseInt(customInput.value, 10) || 0;
      } else {
        customWrap.classList.add('d-none');
        customInput.classList.remove('is-invalid');
        selectedAmount = parseInt(chip.dataset.amount, 10);
      }
      hiddenAmount.value = selectedAmount || '';
      amountError.classList.add('d-none');
    });
  });

  if (customInput) {
    customInput.addEventListener('input', () => {
      selectedAmount = parseInt(customInput.value, 10) || 0;
      hiddenAmount.value = selectedAmount || '';
      customInput.classList.remove('is-invalid');
    });
  }

  function getAmount() {
    const active = $('.amount-chip.active');
    if (!active) return { ok: false, msg: 'Please select or enter a donation amount.' };
    let amt = active.dataset.amount === 'custom'
      ? parseInt(customInput.value, 10)
      : parseInt(active.dataset.amount, 10);
    if (active.dataset.amount === 'custom' && (!amt || amt < MIN_DONATION || amt > MAX_DONATION)) {
      customInput.classList.add('is-invalid');
      return { ok: false, msg: 'Enter an amount between ₹100 and ₹5,00,000.' };
    }
    return { ok: true, amount: amt };
  }

  // Show test/live mode from server (secret keys never reach the browser)
  if (modeBadge) {
    fetch(API.status, { headers: { Accept: 'application/json' } })
      .then(r => r.json())
      .then(d => {
        const live = d.mode === 'live';
        modeBadge.textContent = live ? 'LIVE MODE – real payments' : 'TEST MODE – no real money';
        modeBadge.classList.toggle('live', live);
      })
      .catch(() => { modeBadge.classList.add('d-none'); });
  }

  function showReceipt(details) {
    const box = $('#receiptBox');
    box.innerHTML = '';
    [
      ['Donor', details.name],
      ['Amount', '₹' + Number(details.amount).toLocaleString('en-IN')],
      ['Payment ID', details.payment_id],
      ['Order ID', details.order_id],
      ['Receipt', details.receipt],
      ['Date', new Date().toLocaleString('en-IN')]
    ].forEach(([k, v]) => {
      const row = document.createElement('div');
      const sp = document.createElement('span'); sp.textContent = k;
      const b = document.createElement('b'); b.textContent = v || '-';
      row.appendChild(sp); row.appendChild(b);
      box.appendChild(row);
    });
    donateForm.classList.add('d-none');
    hideAlert(donateAlert);
    donateSuccess.classList.remove('d-none');
    donateSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const againBtn = $('#donateAgain');
  if (againBtn) againBtn.addEventListener('click', () => {
    donateSuccess.classList.add('d-none');
    donateForm.classList.remove('d-none');
    donateForm.reset();
    chips.forEach(c => c.classList.remove('active'));
    customWrap.classList.add('d-none');
    $$('#donateForm .is-valid, #donateForm .is-invalid').forEach(el => el.classList.remove('is-valid', 'is-invalid'));
  });

  if (donateForm) {
    const dName = $('#dName'), dEmail = $('#dEmail'), dPhone = $('#dPhone');

    [[dName, v => isValidName(v)], [dEmail, v => isValidEmail(v)], [dPhone, v => isValidPhone(v)]]
      .forEach(([input, fn]) => {
        input.addEventListener('blur', () => {
          if (input.value.trim() !== '') setFieldState(input, fn(input.value));
        });
        input.addEventListener('input', () => {
          if (input.classList.contains('is-invalid')) setFieldState(input, fn(input.value));
        });
      });

    donateForm.addEventListener('submit', async e => {
      e.preventDefault();
      hideAlert(donateAlert);

      const amt = getAmount();
      amountError.classList.toggle('d-none', amt.ok);
      if (!amt.ok) {
        amountError.textContent = amt.msg;
        showAlert(donateAlert, 'danger', amt.msg);
        return;
      }

      const okName = setFieldState(dName, isValidName(dName.value));
      const okEmail = setFieldState(dEmail, isValidEmail(dEmail.value));
      const okPhone = setFieldState(dPhone, isValidPhone(dPhone.value));
      if (!(okName && okEmail && okPhone)) {
        showAlert(donateAlert, 'danger', 'Please fill in your name, email and mobile number correctly.');
        return;
      }

      if (typeof window.Razorpay === 'undefined') {
        showAlert(donateAlert, 'danger', 'Payment gateway could not load. Check your internet connection and refresh the page.');
        return;
      }

      const donor = {
        name: dName.value.trim(),
        email: dEmail.value.trim(),
        phone: normalizePhone(dPhone.value)
      };

      setBusy(donateBtn, true, 'Preparing secure payment…');
      try {
        // 1) Server creates the Razorpay order (uses secret key on server only)
        const order = await postJSON(API.createOrder, { ...donor, amount: amt.amount });
        if (!order.success) throw new Error(order.message || 'Could not start payment.');

        // 2) Open Razorpay Checkout with the server-created order
        const rzp = new window.Razorpay({
          key: order.key_id,
          amount: order.amount,              // in paise
          currency: order.currency || 'INR',
          name: order.org_name,
          description: 'Donation for cancer patients',
          ...(order.logo ? { image: order.logo } : {}),
          retry: { enabled: true, max_count: 3 },
          order_id: order.order_id,
          prefill: { name: donor.name, email: donor.email, contact: donor.phone },
          notes: { receipt: order.receipt },
          theme: { color: '#7626A8' },
          modal: {
            ondismiss: () => {
              setBusy(donateBtn, false, 'Donate Securely Now');
              showAlert(donateAlert, 'info', 'Payment window closed. No amount was charged. You can try again anytime.');
            }
          },
          handler: async resp => {
            setBusy(donateBtn, true, 'Verifying payment…');
            try {
              // 3) Server verifies signature (HMAC SHA256 with secret key)
              const verify = await postJSON(API.verifyPayment, {
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
                receipt: order.receipt
              });
              if (verify.success) {
                showReceipt({
                  name: donor.name,
                  amount: amt.amount,
                  payment_id: resp.razorpay_payment_id,
                  order_id: resp.razorpay_order_id,
                  receipt: order.receipt
                });
              } else {
                showAlert(donateAlert, 'danger', verify.message || 'Payment could not be verified. If money was debited, contact us with your payment ID.');
              }
            } catch (err) {
              showAlert(donateAlert, 'danger', 'Payment verification failed: ' + err.message + ' If money was debited, please contact us with your payment ID.');
            } finally {
              setBusy(donateBtn, false, 'Donate Securely Now');
            }
          }
        });

        rzp.on('payment.failed', resp => {
          const reason = (resp && resp.error && resp.error.description) || 'Payment failed.';
          showAlert(donateAlert, 'danger', 'Payment failed: ' + reason + ' Please try again.');
          setBusy(donateBtn, false, 'Donate Securely Now');
        });

        setBusy(donateBtn, false, 'Donate Securely Now');
        rzp.open();
      } catch (err) {
        showAlert(donateAlert, 'danger', friendlyError(err, 'Online donation is not available right now. Please try again later.'));
        setBusy(donateBtn, false, 'Donate Securely Now');
      }
    });
  }

  /* =====================================================
     MOBILE BOTTOM ACTION BAR
     - Share: native share sheet, else copy link
     - Hides while the donation form is on screen (avoids duplicate CTA)
     ===================================================== */
  const mab = document.getElementById('mobileActionBar');
  const toast = document.getElementById('shareToast');
  const shareBtn = document.getElementById('mabShare');

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => toast.classList.remove('show'), 2400);
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const data = {
        title: document.title,
        text: 'Support cancer patients with Sou Shalini Cancer Treatment Assistance Trust, Kolhapur.',
        url: window.location.href.split('#')[0]
      };
      try {
        if (navigator.share) {
          await navigator.share(data);
          return;
        }
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(data.url);
        } else {
          const ta = document.createElement('textarea');
          ta.value = data.url; document.body.appendChild(ta);
          ta.select(); document.execCommand('copy'); ta.remove();
        }
        showToast('Link copied to clipboard');
      } catch (err) {
        if (err && err.name === 'AbortError') return; // user closed share sheet
        showToast('Could not share. Please copy the URL manually.');
      }
    });
  }

  // Hide the bar while the donation section is visible
  const donateEl = document.getElementById('donate');
  if (mab && donateEl) {
    const barObs = new IntersectionObserver(entries => {
      entries.forEach(e => mab.classList.toggle('hidden', e.isIntersecting));
    }, { threshold: .15 });
    barObs.observe(donateEl);
  }

  /* ---------- Sticky CTA: measure the card so it can sit centred without a transform ---------- */
  (function setupStickyCta() {
    const card = document.querySelector('.cta-card');
    if (!card) return;
    const apply = () => document.documentElement.style.setProperty('--cta-h', card.offsetHeight + 'px');
    apply();
    window.addEventListener('resize', apply, { passive: true });
    window.addEventListener('orientationchange', apply);
    if (window.ResizeObserver) new ResizeObserver(apply).observe(card);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(apply);
  })();

  /* Floating CTA banner: close button hides it for this visit */
  (function setupCtaClose() {
    const btn = document.querySelector('.cta-close');
    const front = document.querySelector('.cta-layer-front');
    if (!btn || !front) return;
    btn.addEventListener('click', () => front.classList.add('cta-dismissed'));
  })();
})();
