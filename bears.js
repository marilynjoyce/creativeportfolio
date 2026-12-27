{
  const control = document.getElementById('room-music');
  const pair = document.querySelector('.room-scene .pair');
  const film = document.getElementById('film-dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const music = new Audio(control.dataset.src);
  music.loop = true;
  music.volume = 0.36;
  let frame, resume = false;
  // Matching kicks in fly.mp3 at 8.180 and 84.5246 seconds, 152 beats apart.
  const firstKick = 8.18;
  const beat = (84.5246 - firstKick) / 152;
  const opened = performance.now();
  let waitingForSound = true;
  music.currentTime = firstKick;

  function dance() {
    // Start silently when autoplay is blocked. Follow playback as soon as sound starts.
    const seconds = waitingForSound ? (performance.now() - opened) / 1000 : music.currentTime - firstKick;
    const beats = seconds / beat;
    const pose = Math.floor(((beats % 2 + 2) % 2) * 7.5);
    pair.style.backgroundPositionX = (pose * 100 / 14) + '%';
    frame = requestAnimationFrame(dance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const active = !music.paused && !music.error;
    control.classList.toggle('playing', active);
    for (const button of [control, pair]) button.setAttribute('aria-label', active ? 'Pause music' : 'Play music');
    if ((active || waitingForSound) && !film.open && !reduced.matches) dance();
  }
  function play() {
    if (!film.open) music.play().catch(sync);
  }
  function stopWaiting() {
    waitingForSound = false;
    document.removeEventListener('click', retry);
  }
  function retry(event) {
    if (film.open || event.target.closest('#room-music, .pair, #film-dialog, #tv-open, #tv-watch, .film-card')) return;
    if (waitingForSound && music.paused) play();
  }
  for (const button of [control, pair]) button.addEventListener('click', () => {
    if (music.paused) play();
    else { stopWaiting(); music.pause(); }
  });
  music.addEventListener('playing', () => { stopWaiting(); sync(); });
  music.addEventListener('pause', sync);
  music.addEventListener('error', sync);
  reduced.addEventListener('change', sync);
  new MutationObserver(() => {
    if (film.open) {
      resume = !music.paused;
      music.pause();
    } else if (resume) { resume = false; play(); }
    sync();
  }).observe(film, {attributes:true, attributeFilter:['open']});

  document.addEventListener('click', retry);
  sync();
  play();
}
