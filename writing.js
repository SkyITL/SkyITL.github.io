(() => {
  const filters = document.querySelector('.filters');
  const url = new URL(location.href);
  const store = () => history.replaceState(history.state, '', url);
  if (filters) {
    const choices = filters.querySelectorAll('button');
    function update(size) {
      if (![...choices].some(b => b.dataset.size === size)) size = 'all';
      choices.forEach(b => b.setAttribute('aria-pressed', b.dataset.size === size));
      document.querySelectorAll('[data-length]').forEach(li => {
        li.hidden = size !== 'all' && li.dataset.length !== size;
        const link = li.querySelector('a');
        const path = link.getAttribute('href').split('?')[0];
        link.setAttribute('href', size === 'all' ? path : path + '?list=' + size);
      });
    }
    choices.forEach(b => b.addEventListener('click', () => {
      const size = b.dataset.size;
      update(size);
      if (document.getElementById(url.hash.slice(1))?.hidden) url.hash = "";
      if (size === 'all') url.searchParams.delete('length');
      else url.searchParams.set('length', size);
      store();
    }));
    update(url.searchParams.get('length'));
    filters.hidden = false;
    return;
  }
  const reader = document.querySelector('.reader');
  const bar = reader.querySelector('.reading-bar');
  const trail = document.querySelector('.location-bar');
  const next = reader.querySelector('.next-text');
  const sourceList = next.dataset.group;
  const filtered = sourceList && url.searchParams.get('list') === sourceList;
  if (filtered) {
    next.href = next.dataset.next;
    const label = next.querySelector('small');
    label.textContent = sourceList === 'short' ? 'Next short read' : 'Next long read';
    label.nextSibling.textContent = next.dataset.title + ' ';
    for (const link of document.querySelectorAll('a[href^="../writing/#essay-"]')) {
      link.search = '?length=' + sourceList;
    }
  }
  const controls = reader.querySelector('.switcher');
  const buttons = controls.querySelectorAll('button');
  function display(mode, preserve) {
    if (!['zh','both'].includes(mode)) mode = 'en';
    // Anchor the first visible passage when switching languages mid-essay.
    const offset = trail.offsetHeight;
    const anchor = preserve && bar.getBoundingClientRect().top <= offset + 1 &&
      [...reader.querySelectorAll('.prose > *')].find(el => el.getBoundingClientRect().bottom > offset + bar.offsetHeight);
    const top = anchor && anchor.getBoundingClientRect().top;
    reader.dataset.view = mode;
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
    const params = new URLSearchParams();
    if (filtered) params.set('list', sourceList);
    if (mode !== 'en') params.set('lang', mode);
    next.search = params.toString();
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - Math.max(top, offset + bar.offsetHeight - anchor.offsetHeight + 40));
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    display(mode, true);
    if (mode === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', mode);
    store();
  }));
  display(url.searchParams.get('lang'));
  controls.hidden = false;
})();

// Each thumbnail links to its full image, including when scripting is off.
(() => {
  const photos = [...document.querySelectorAll('.original .enlarge')];
  if (!photos.length || typeof HTMLDialogElement === 'undefined') return;
  const viewer = document.createElement('dialog');
  viewer.className = 'plate-view';
  viewer.setAttribute('aria-label','Original illustrations');
  viewer.innerHTML = `<div class="plate-tools">
    <button type="button" aria-label="Previous image">←</button>
    <span class="position" aria-live="polite"></span>
    <button type="button" aria-label="Next image">→</button>
    <button type="button" aria-label="Close" autofocus>×</button>
    </div><img alt=""><div class="caption"></div>`;
  document.querySelector('.reader').append(viewer);
  const [prev, next, close] = viewer.querySelectorAll('button');
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('.caption');
  let index;
  if (photos.length === 1) prev.hidden = next.hidden = true;
  function show(i) {
    index = (i + photos.length) % photos.length;
    const link = photos[index];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    caption.replaceChildren(...[...link.nextElementSibling.children].map(e=>e.cloneNode(true)));
    viewer.querySelector('.position').textContent = (index+1) + ' / ' + photos.length;
  }
  photos.forEach((photo,i) => {
    photo.setAttribute('aria-haspopup','dialog');
    photo.addEventListener('click', e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button) return;
      e.preventDefault();
      show(i);
      viewer.showModal();
    });
  });
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  close.onclick = () => viewer.close();
  viewer.addEventListener('keydown', e=>{
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') prev.click();
  });
  viewer.addEventListener('click', e=>{
    if (e.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => { if (!viewer.open) image.removeAttribute('src'); });
})();
