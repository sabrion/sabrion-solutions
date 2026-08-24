(() => {
  const header = document.getElementById('siteHeader');
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');

  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 36);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  const setMenu = (open) => {
    if (!nav || !navToggle) return;
    nav.classList.toggle('open', open);
    navToggle.classList.toggle('active', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('menu-open', open);
  };
  navToggle?.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  document.getElementById('year').textContent = new Date().getFullYear();

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scrollTopButton = document.getElementById('scrollTopButton');
  const updateScrollTopButton = () => scrollTopButton?.classList.toggle('visible', window.scrollY > 500);
  updateScrollTopButton();
  window.addEventListener('scroll', updateScrollTopButton, { passive: true });
  scrollTopButton?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
  const reveals = [...document.querySelectorAll('.reveal')];
  reveals.forEach(el => {
    const delay = Number(el.dataset.delay || 0);
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('in-view'));
  } else {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
    reveals.forEach(el => observer.observe(el));
  }

  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    if (submit) { submit.disabled = true; submit.firstChild.textContent = 'Sending... '; }
    if (status) { status.textContent = ''; status.classList.remove('error'); }
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      if (status) status.textContent = "Thanks. We'll get back to you within one business day.";
    } catch (error) {
      if (status) { status.textContent = 'Something went wrong. Please try again or email info@sabrion.ca.'; status.classList.add('error'); }
    } finally {
      if (submit) { submit.disabled = false; submit.firstChild.textContent = 'Send enquiry '; }
    }
  });

  const notice = document.getElementById('cookieNotice');
  const accept = document.getElementById('acceptCookies');
  const acknowledged = document.cookie.split('; ').some(cookie => cookie.startsWith('sabrion_cookie_notice=accepted'));
  if (notice && !acknowledged) {
    notice.classList.add('show');
    document.body.classList.add('cookie-visible');
  }
  accept?.addEventListener('click', () => {
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `sabrion_cookie_notice=accepted; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
    notice?.classList.remove('show');
    document.body.classList.remove('cookie-visible');
  });
})();
