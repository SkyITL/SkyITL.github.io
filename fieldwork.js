(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const photos = [...document.querySelectorAll('[data-photo]')];
  const triggers = [...photos, ...document.querySelectorAll('[data-run]')];
  if (!triggers.length) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'media-view';
  dialog.innerHTML = `<button type="button" class="dismiss" aria-label="Close" autofocus>×</button><div class="media-content"></div>`;
  document.body.append(dialog);
  const content = dialog.querySelector('.media-content');
  const dismiss = dialog.querySelector('.dismiss');
  dismiss.onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target === dialog) dialog.close();
  };
  let pending;
  let objectUrl;
  dialog.addEventListener('close', () => {
    pending?.abort();
    const video = content.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    content.replaceChildren();
  });
  let current = 0;
  function displayPhoto(index) {
    current = (index + photos.length) % photos.length;
    const source = photos[current];
    const image = content.querySelector('img');
    image.alt = source.querySelector('img').alt;
    image.src = source.href;
    content.querySelector('output').textContent = (current + 1) + ' / ' + photos.length;
  }
  function openAlbum(source) {
    dialog.setAttribute('aria-label', photos.length === 2 ? 'Pedro Pathing sketches' : 'Pomelo Bay classroom photos');
    content.innerHTML = `<div class="enlarged"><img alt="">
      <div class="album-nav"><button type="button" aria-label="Previous photo">←</button>
      <output aria-live="polite"></output>
      <button type="button" aria-label="Next photo">→</button></div></div>`;
    const [back, next] = content.querySelectorAll('button');
    back.onclick = () => displayPhoto(current - 1);
    next.onclick = () => displayPhoto(current + 1);
    displayPhoto(photos.indexOf(source));
    dialog.showModal();
  }
  dialog.addEventListener('keydown', event => {
    if (!content.querySelector('.enlarged')) return;
    if (event.key === 'ArrowRight') displayPhoto(current + 1);
    if (event.key === 'ArrowLeft') displayPhoto(current - 1);
  });
  async function playbackUrl(url, signal) {
    // Basic static servers respond with 200 to byte ranges. Their streams restart
    // at zero when seeking. Give the player a seekable local URL in that case.
    if (!/^https?:/.test(url)) return url;
    const info = await fetch(url, {method:'HEAD', signal});
    if (!info.ok || info.headers.get('Accept-Ranges') === 'bytes') return url;
    const response = await fetch(url, {signal});
    if (!response.ok) return url;
    const blob = await response.blob();
    if (signal.aborted) return;
    objectUrl = URL.createObjectURL(blob);
    return objectUrl;
  }
  async function openFilm(source) {
    dialog.setAttribute('aria-label', 'Our first moving shots');
    content.innerHTML = `<div class="run-view">
      <video playsinline muted controls preload="none" aria-label="Team 19600 shooting on the move" aria-describedby="run-description"></video>
      <div class="run-story">
        <small>FTC 19600 · DECODE · 2025</small>
        <h2>Our first moving shots.</h2>
        <p id="run-description">Watch the purple ball as we pass the goal. Every shot in this run went in.</p>
        <p>We took the old robot out again for Halloween in 2026. Still just as accurate.</p>
        <div class="replay-tools" role="group" aria-label="Jump to a shot or toggle half speed">
          <button type="button" data-time="6.4" aria-label="Replay shot at 7 seconds">0:07</button>
          <button type="button" data-time="15.3" aria-label="Replay shot at 16 seconds">0:16</button>
          <button type="button" data-time="48.5" aria-label="Replay shot at 49 seconds">0:49</button>
          <button type="button" class="slow" aria-pressed="false" aria-label="Half speed">½×</button>
        </div>
        <span class="loading-film" role="status">Loading video…</span>
        <a class="run-file" hidden>Open the video file ↗</a>
      </div></div>`;
    const film = content.querySelector('video');
    const fallback = content.querySelector('.run-file');
    const slow = content.querySelector('.slow');
    fallback.href = source.href;
    film.addEventListener('error', () => {
      if (!film.isConnected) return;
      content.querySelector('.loading-film')?.remove();
      fallback.hidden = false;
    });
    const play = () => film.play().catch(() => { /* Native controls remain available. */ });
    slow.onclick = () => {
      film.playbackRate = film.playbackRate === 0.5 ? 1 : 0.5;
    };
    film.onratechange = () => slow.setAttribute('aria-pressed', String(film.playbackRate === 0.5));
    content.querySelectorAll('[data-time]').forEach(button => {
      button.onclick = () => {
        // Begin just before release so the viewer sees the robot accelerating.
        film.currentTime = Number(button.dataset.time);
        play();
      };
    });
    dialog.showModal();
    film.poster = new URL('first-run.webp', source.href).href;
    pending = new AbortController();
    const {signal} = pending;
    const tools = content.querySelectorAll('.replay-tools button');
    tools.forEach(button => button.disabled = true);
    const url = await playbackUrl(source.href, signal).catch(() => source.href);
    if (signal.aborted || !film.isConnected || !dialog.open) return;
    film.src = url;
    film.onloadedmetadata = () => tools.forEach(button => button.disabled = false);
    film.onloadeddata = () => content.querySelector('.loading-film')?.remove();
    play();
  }
  for (const link of triggers) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (link.hasAttribute('data-run')) openFilm(link);
      else openAlbum(link);
    });
  }
})();
