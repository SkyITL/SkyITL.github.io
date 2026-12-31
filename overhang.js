(() => {
  const slider = document.querySelector('#books');
  const drawing = document.querySelector('#stack-drawing');
  const width = 174;
  function draw() {
    const count = slider.valueAsNumber;
    let reach = 0;
    let books = '';
    const h = Math.min(32, 220 / count);
    for (let i = count; i >= 1; i--) {
      // At the limit, the center of mass of i books sits at the previous right edge.
      const step = width / (2 * i);
      reach += step;
      const x = 194 + reach - width;
      const y = 272 - h * (count - i + 1);
      books += `<g transform="translate(${x} ${y})">
        <rect width="${width}" height="${h}" rx="4" fill="url(#binding)" stroke="#074039"/>
        <rect x="7" y="3" width="${width-7}" height="${h-6}" fill="#fffce6"/>
        <path d="M9 ${h/2}h162" stroke="#dbd2b6"/>
        <circle cx="${width-step}" cy="${h/2}" r="4" fill="#db4d1a"/>
        </g>`;
    }
    drawing.innerHTML = books + `<path d="M194 20v12m0 -6h${reach}m0 -6v12" fill="none" stroke="#006150" stroke-width="2"/>`;
    document.querySelector('#quantity').value = count;
    document.querySelector('#extent').textContent = (reach/width).toFixed(3);
  }
  slider.addEventListener('input', draw);
  draw();
  slider.closest('figure').hidden = false;
})();
