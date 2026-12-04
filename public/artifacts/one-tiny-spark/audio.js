'use strict';
document.addEventListener('play', (event) => {
  if (!(event.target instanceof HTMLAudioElement)) return;
  for (const sibling of document.querySelectorAll('audio')) {
    if (sibling !== event.target) sibling.pause();
  }
}, true);
