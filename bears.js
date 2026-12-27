{
  const control = document.getElementById('room-music');
  const pair = control.querySelector('.pair');
  const film = document.getElementById('film-dialog');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const music = new Audio(control.dataset.src);
  music.loop = true;
  music.volume = 0.36;
  let frame, resume = false;
  const cycle = 120 / Number(control.dataset.bpm);
  function dance() {
    const pose = Math.floor((music.currentTime % cycle) / cycle * 15);
    pair.style.backgroundPositionX = (pose * 100 / 14) + '%';
    frame = requestAnimationFrame(dance);
  }
  function sync() {
    cancelAnimationFrame(frame);
    const active = !music.paused && !music.error;
    control.classList.toggle('playing',active);
    control.setAttribute('aria-label',active ? 'Pause music' : 'Play music');
    if (active && !reduced.matches) dance();
  }
  function play() {
    if (!film.open) music.play().catch(sync);
  }
  function remember(value) {
    try { localStorage.setItem('room-music',value); } catch {}
  }
  control.addEventListener('click',()=>{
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
