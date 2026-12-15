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

  // Reveal on scroll
  const items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('is-in'));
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
