// Malvee Farms: small progressive enhancements. The page works without this file.
(() => {
  // Mobile menu
  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      menu.classList.toggle('open', !open);
    });
    menu.addEventListener('click', (e) => {
      if (e.target.closest('a')) { toggle.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); }
    });
  }

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Staggered groups: each child fades in a beat after the one before
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((child, i) => {
      child.classList.add('reveal');
      child.style.setProperty('--d', `${Math.min(i * 0.12, 0.6)}s`);
    });
  });

  // Count up numbers (e.g. 220M+) when they come into view
  const countUp = (el) => {
    const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
    if (still) return;
    const t0 = performance.now(), dur = 1600;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(end * e) + suffix;
      if (k < 1) requestAnimationFrame(step);
    };
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  };

  // Reveal on scroll (also grows the orange underline under each heading)
  const items = document.querySelectorAll('.reveal, .tag, [data-count]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        if (en.target.dataset.count) countUp(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
  }

  // Scroll progress bar
  const bar = document.querySelector('.progress');
  if (bar) {
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // The hen: tap to make her flap, hop and lay an egg
  const hen = document.querySelector('.hen');
  if (hen) {
    hen.addEventListener('click', () => {
      if (still || hen.classList.contains('is-flapping')) return;
      hen.classList.add('is-flapping');
      setTimeout(() => hen.classList.remove('is-flapping'), 950);
      const badge = hen.parentElement;
      const egg = document.createElement('span');
      egg.className = 'egg';
      egg.style.left = `${hen.offsetLeft + hen.offsetWidth * 0.5 - 10}px`;
      egg.style.top = `${hen.offsetTop + hen.offsetHeight - 18}px`;
      badge.appendChild(egg);
      egg.addEventListener('animationend', () => egg.remove());
    });
  }

  // Year
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Enquiry form: opens the visitor's email app, addressed to data-email on the form.
  const form = document.getElementById('enquiry');
  if (form) {
    const note = form.querySelector('.form__note');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll('[required]').forEach((f) => {
        const bad = !f.value.trim();
        f.setAttribute('aria-invalid', String(bad));
        if (bad) ok = false;
      });
      if (!ok) { note.style.color = '#C0392B'; note.textContent = 'Please fill in every field.'; return; }
      const d = new FormData(form);
      const to = form.dataset.email;
      if (!to) { note.style.color = '#C0392B'; note.textContent = 'Enquiries are not connected yet. Please check back soon.'; return; }
      const subject = `Enquiry: ${d.get('interest')}`;
      const body = `Name: ${d.get('name')}\nContact: ${d.get('contact')}\nInterest: ${d.get('interest')}\n\n${d.get('message')}`;
      window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      note.style.color = ''; note.textContent = 'Opening your email app…';
    });
  }
})();
