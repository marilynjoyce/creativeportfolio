{
  const stereo = document.getElementById('stereo');
  document.querySelector('.listener').addEventListener('click', event => {
    if (!stereo.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    stereo.showModal();
  });
  stereo.querySelector('.show-jump').addEventListener('click', () => stereo.close());
  stereo.addEventListener('click', event => {
    if (event.target !== stereo) return;
    const box = stereo.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) stereo.close();
  });
}
