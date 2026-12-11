// Page behaviour: header state, mobile nav, reveal on scroll, hero parallax,
// and the enquiry form that hands a ready-written message to WhatsApp.

import { GYM } from './data.js';
import { initExplorer } from './explorer.js';

const header = document.querySelector('.site-header');
const navToggle = document.querySelector('#nav-toggle');
const nav = document.querySelector('#site-nav');

// header state
const onScroll = () => {
  header.classList.toggle('is-stuck', window.scrollY > 24);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// mobile nav
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('nav-open', open);
  });
  nav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
    })
  );
}

// reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('in'));
}

// hero parallax (pointer + scroll), skipped for reduced motion
const hero = document.querySelector('.hero');
const heroGrid = document.querySelector('.hero-grid');
if (hero && heroGrid && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let px = 0, py = 0, cx = 0, cy = 0, sy = 0, raf = 0;
  const loop = () => {
    cx += (px - cx) * 0.06;
    cy += (py - cy) * 0.06;
    const target = window.scrollY * 0.12;
    sy += (target - sy) * 0.1;
    heroGrid.style.transform = `translate3d(${cx * 14}px, ${cy * 10 + sy}px, 0)`;
    raf = Math.abs(px - cx) > 0.001 || Math.abs(py - cy) > 0.001 || Math.abs(target - sy) > 0.5
      ? requestAnimationFrame(loop)
      : 0;
  };
  window.addEventListener('pointermove', (e) => {
    px = (e.clientX / window.innerWidth - 0.5) * 2;
    py = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  window.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(loop); }, { passive: true });
}

// explorer
const explorerRoot = document.querySelector('#explore');
if (explorerRoot) initExplorer(explorerRoot);

// keep the floating WhatsApp button clear of the explorer controls
const stageEl = document.querySelector('#explore-stage');
if (stageEl && 'IntersectionObserver' in window) {
  const sio = new IntersectionObserver(
    (entries) => entries.forEach((e) => document.body.classList.toggle('stage-focus', e.intersectionRatio > 0.35)),
    { threshold: [0, 0.35, 0.6, 1] }
  );
  sio.observe(stageEl);
}

// enquiry form -> WhatsApp
const form = document.querySelector('#enquiry-form');
const preview = document.querySelector('#wa-preview');
const status = document.querySelector('#form-status');

function buildMessage() {
  const name = (form.querySelector('#f-name').value || '').trim();
  const goal = form.querySelector('#f-goal').value;
  const when = form.querySelector('#f-when').value;
  const note = (form.querySelector('#f-note').value || '').trim();
  let text = `Hi Fusion Fit Gym, I'm ${name || '—'}. I'd like to know about ${goal}.`;
  if (when) text += ` Best time to reach me: ${when}.`;
  if (note) text += ` ${note}`;
  return text;
}

if (form) {
  const update = () => {
    if (!preview) return;
    preview.textContent = buildMessage();
  };
  form.addEventListener('input', update);
  update();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = form.querySelector('#f-name');
    if (!nameEl.value.trim()) {
      status.textContent = 'Add your name so the gym knows who is writing.';
      status.dataset.tone = 'warn';
      nameEl.focus();
      return;
    }
    const url = `https://wa.me/${GYM.whatsapp}?text=${encodeURIComponent(buildMessage())}`;
    status.dataset.tone = 'ok';
    status.textContent = 'Opening WhatsApp with your message ready to send. If nothing opens, call ' + GYM.phoneDisplay + '.';
    window.open(url, '_blank', 'noopener');
  });
}

// footer year
const year = document.querySelector('#year');
if (year) year.textContent = String(new Date().getFullYear());

// quality note: keep the first paint honest about what is loading
window.addEventListener('load', () => {
  document.documentElement.classList.add('is-loaded');
});
