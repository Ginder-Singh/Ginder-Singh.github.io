'use strict';
const rail = document.querySelector('.rail');
const frames = Array.from(rail.querySelectorAll('.frame'));
const galleryButtons = Array.from(document.querySelectorAll('[data-scroll]'));
const range = document.querySelector('.range');
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function visibleFrames() {
  const width = frames[0].getBoundingClientRect().width;
  const count = Math.floor((rail.clientWidth + 1) / width);
  const last = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  // On phones the next poster peeks in, so the last one snaps to the right edge.
  const start = last ? frames.length - count : Math.round(rail.scrollLeft / width);
  return { width, count, start, last };
}
function updateControls() {
  const { count, start, last } = visibleFrames();
  galleryButtons[0].disabled = rail.scrollLeft <= 2;
  galleryButtons[1].disabled = last;
  const number = n => String(n).padStart(2, '0');
  const end = count > 1 ? '–' + number(start + count) : '';
  const text = number(start + 1) + end + ' / ' + frames.length;
  if (range.textContent !== text) range.textContent = text;
}
function scrollFrames(direction) {
  const { width, count, start } = visibleFrames();
  const page = direction > 0 ? Math.floor(start / count) + 1 : Math.ceil(start / count) - 1;
  rail.scrollTo({ left: page * count * width, behavior: reduce.matches ? 'auto' : 'smooth' });
}
range.parentElement.hidden = false;
galleryButtons.forEach(button => button.addEventListener('click', () => scrollFrames(Number(button.dataset.scroll))));
rail.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  if (event.target === rail) {
    scrollFrames(event.key === 'ArrowLeft' ? -1 : 1);
  } else {
    const next = frames.indexOf(event.target) + (event.key === 'ArrowLeft' ? -1 : 1);
    frames[next]?.focus();
  }
});
rail.addEventListener('scroll', updateControls, { passive: true });
window.addEventListener('resize', updateControls);
window.addEventListener('load', updateControls);
updateControls();

const player = document.querySelector('#cinema');
const video = player.querySelector('video');
const viewer = document.querySelector('#viewer');
const caption = viewer.querySelector('span');
const picture = viewer.querySelector('img');
const watch = document.querySelector('#watch');
let current = 0;

function showImage(index) {
  current = (index + frames.length) % frames.length;
  const frame = frames[current];
  const source = frame.querySelector('source');
  picture.alt = frame.querySelector('img').alt;
  picture.src = window.matchMedia(source.media).matches ? source.srcset : frame.href;
  caption.textContent = frame.dataset.title + ' · ' + (current + 1) + '/' + frames.length;
}
function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}
if (typeof player.showModal === 'function') {
  for (const dialog of [player, viewer]) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  }
  watch.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    player.showModal();
    if (!video.hasAttribute('src')) {
      const mobile = window.matchMedia('(max-width: 730px), (pointer: coarse)').matches;
      video.poster = video.dataset.poster;
      video.src = mobile || navigator.connection?.saveData ? watch.dataset.mobile : watch.href;
    }
    video.play().catch(() => { /* Native controls remain available. */ });
  });
  player.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
  frames.forEach((frame, index) => frame.addEventListener('click', event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    showImage(index);
    viewer.showModal();
  }));
  viewer.querySelectorAll('[data-image]').forEach(button => button.addEventListener('click', () => showImage(current + Number(button.dataset.image))));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') showImage(current - 1);
    if (event.key === 'ArrowRight') showImage(current + 1);
  });
  let touch;
  picture.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  picture.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) showImage(current + (dx < 0 ? 1 : -1));
  });
}
