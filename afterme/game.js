'use strict';
const rail = document.querySelector('.rail');
const frames = Array.from(rail.querySelectorAll('.frame'));
const galleryButtons = Array.from(document.querySelectorAll('[data-scroll]'));
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

function updateControls() {
  galleryButtons[0].disabled = rail.scrollLeft <= 2;
  galleryButtons[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
}
function scrollFrames(direction) {
  const step = frames[1].offsetLeft - frames[0].offsetLeft;
  rail.scrollBy({ left: direction * step * Math.max(1, Math.floor(rail.clientWidth / step)), behavior: reduce.matches ? 'auto' : 'smooth' });
}
galleryButtons.forEach(button => button.addEventListener('click', () => scrollFrames(Number(button.dataset.scroll))));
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
  picture.alt = frame.querySelector('img').alt;
  picture.src = frame.href;
  caption.textContent = frame.querySelector('span').lastChild.textContent + ' · ' + (current + 1) + '/' + frames.length;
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
    if (!video.hasAttribute('src')) video.src = watch.href;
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
}
