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
  function dance() {
    // The clip sways left and right over two beats. Use the audio clock even after tab suspension.
    const beats = (music.currentTime - firstKick) / beat;
    const pose = Math.floor(((beats % 2 + 2) % 2) * 7.5);
    pair.style.backgroundPositionX = (pose * 100 / 14) + '%';
    frame = requestAnimationFrame(dance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const active = !music.paused && !music.error;
    control.classList.toggle('playing',active);
    for (const button of [control, pair]) button.setAttribute('aria-label',active ? 'Pause music' : 'Play music');
    if (active && !reduced.matches) dance();
  }
  function play() {
    if (!film.open) music.play().catch(sync);
  }
  function remember(value) {
    try { localStorage.setItem('room-music',value); } catch {}
  }
  for (const button of [control, pair]) button.addEventListener('click',()=>{
    if (music.paused) { remember('on'); play(); }
    else { remember('off'); music.pause(); }
  });
  for (const event of ['playing','pause','error']) music.addEventListener(event,sync);
  reduced.addEventListener('change',sync);
  new MutationObserver(()=>{
    if (film.open) {
      resume = !music.paused;
      music.pause();
    } else if (resume) { resume = false; play(); }
  }).observe(film,{attributes:true,attributeFilter:['open']});
  let autoplay = true;
  try { autoplay = localStorage.getItem('room-music') !== 'off'; } catch {}
  if (autoplay) play();
}
