{
  const control = document.getElementById('room-music');
  const pair = document.querySelector('.room-scene .pair');
  const film = document.getElementById('film-dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const music = new Audio();
  music.loop = true;
  music.volume = 0.36;
  let frame, resume = false;
  // Matching kicks in fly.mp3 at 8.180 and 84.5246 seconds, 152 beats apart.
  const firstKick = 8.18;
  const beat = (84.5246 - firstKick) / 152;
  const opened = performance.now();
  let waitingForSound = true;
  const hint = document.createElement('span');
  hint.textContent = 'tap for sound';
  hint.setAttribute('aria-hidden','true');
  hint.style.cssText = 'position:absolute;right:48px;bottom:9px;white-space:nowrap;font:12px/26px "DM Sans",sans-serif;color:#ffe6cf;background:#191622df;border-radius:14px;padding:0 10px';
  hint.hidden = true;
  control.append(hint);
  // Load the small MP3 into a seekable source even on hosts without byte ranges.
  async function prepareMusic() {
    try {
      const response = await fetch(control.dataset.src);
      if (!response.ok) throw new Error('Audio unavailable');
      music.src = URL.createObjectURL(await response.blob());
    } catch {
      music.src = control.dataset.src;
    }
    music.currentTime = firstKick;
    if (waitingForSound) play();
  }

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
    if (film.open) return;
    music.play().catch(error => {
      if (waitingForSound && music.paused && error.name === 'NotAllowedError') hint.hidden = false;
      sync();
    });
  }
  function stopWaiting() {
    waitingForSound = false;
    hint.hidden = true;
    document.removeEventListener('pointerup', retry);
    document.removeEventListener('click', retry);
  }
  function retry(event) {
    if (film.open || event.target.closest('#room-music, .pair, #film-dialog, #tv-motion, #tv-open, #tv-watch, .film-card')) return;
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

  document.addEventListener('pointerup', retry, {passive:true});
  document.addEventListener('click', retry);
  sync();
  prepareMusic();
}
