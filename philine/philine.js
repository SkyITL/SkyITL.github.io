// One silent, illustrative approach. The note's distance is speed times time remaining.
(() => {
  const rail = document.querySelector('#rail');
  const bead = document.querySelector('#bead');
  const scrub = document.querySelector('#scrub');
  const play = document.querySelector('#play-line');
  const feedback = document.querySelector('#feedback');
  const offset = document.querySelector('#offset');
  const duration = 2000;
  const speed = 0.167; // SVG units per millisecond
  let frame, hitAt = null;

  function draw(ms) {
    const t = 1 + ms / duration;
    const x = 395 - 210 * t;
    const angle = 34 + 97 * t;
    rail.setAttribute('transform', `translate(${x} 260) rotate(${angle})`);
    bead.setAttribute('transform', `translate(${ms * speed} 0)`);
    scrub.value = ms;
    const label = ms === 0 ? 'On target' : `${Math.abs(ms)} ms ${ms < 0 ? 'before' : 'after'}`;
    offset.value = label;
    scrub.setAttribute('aria-valuetext', label);
  }

  function stop(message) {
    cancelAnimationFrame(frame);
    hitAt = null;
    play.removeAttribute('data-playing');
    play.textContent = 'Retry';
    feedback.value = message;
  }

  function tick() {
    const ms = Math.round(performance.now() - hitAt);
    draw(Math.min(ms, 250));
    if (ms >= 250) stop('Missed the ring');
    else frame = requestAnimationFrame(tick);
  }

  function act() {
    if (hitAt === null) {
      hitAt = performance.now() + duration;
      play.dataset.playing = '';
      play.textContent = 'Hit';
      feedback.value = 'Watch the ring';
      tick();
      return;
    }
    const ms = Math.round(performance.now() - hitAt);
    draw(Math.min(ms, 250));
    if (ms > 250) stop('Missed the ring');
    else stop(ms === 0 ? 'Right on time!' : `${Math.abs(ms)} ms ${ms < 0 ? 'early' : 'late'}`);
  }

  play.addEventListener('click', act);
  document.addEventListener('keydown', e => {
    if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.key.toLowerCase() !== 'd') return;
    act();
  });
  scrub.addEventListener('input', () => {
    const ms = scrub.valueAsNumber;
    stop(ms === 0 ? 'On target' : 'Paused');
    play.textContent = 'Start';
    draw(ms);
  });
  function pause() {
    if (hitAt !== null) stop('Paused');
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  window.addEventListener('pagehide', pause);
  draw(scrub.valueAsNumber);
  document.querySelector('.phi-controls').hidden = false;
})();
