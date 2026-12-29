'use strict';
const find = selector => document.querySelector(selector);
const list = selector => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Each illustration is a different projection or curve.
const forms = [
  ['knot', 'Blue trefoil knot with fine luminous ridges'],
  ['eight', 'Twisted blue figure eight'],
  ['loop', 'Blue trefoil viewed from a different angle']
];
const sculpture = find('.sculpture');
let current = 0;
sculpture.addEventListener('click', async () => {
  const i = current = (current + 1) % forms.length;
  const next = new Image();
  next.src = 'assets/' + forms[i][0] + '.webp';
  try {await next.decode()} catch {return}
  if (current !== i) return;
  const artwork = find('#form');
  artwork.src = next.src;
  artwork.alt = forms[i][1];
  if (!reducedMotion.matches && artwork.animate) {
    artwork.animate([{opacity:.45,transform:'scale(.91) rotate(-6deg)'},{opacity:1}],{duration:430,easing:'ease-out'});
  }
});

// Project details have shareable URLs, with browser Back and Escape support.
const projects = list('dialog');
const projectLinks = list('[data-project]');
function renderRoute() {
  const id = location.hash.slice(1);
  const selected = projects.find(d => d.id === id);
  projects.forEach(d => {if (d !== selected && d.open) d.close()});
  if (selected && !selected.open) {
    selected.showModal();
    selected.scrollTop = 0;
  }
}
function dismiss(d) {
  if (!d.open) return;
  if (history.state?.project === d.id) {
    history.back();
  } else {
    d.close();
    const source = projectLinks.find(a => a.dataset.project === d.id);
    history.replaceState(null, '', '#' + source.closest('section').id);
    source.focus({preventScroll:true});
    source.scrollIntoView({block:'center',behavior:'instant'});
  }
}
projectLinks.forEach(a => a.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  history.pushState({project:a.dataset.project},'',a.hash);
  renderRoute();
}));
projects.forEach(d => {
  d.querySelector('.close').onclick = () => dismiss(d);
  d.oncancel = e => {e.preventDefault(); dismiss(d)};
  d.addEventListener('click', e => { if (e.target === d) dismiss(d) });
});
window.addEventListener('popstate', renderRoute);
window.addEventListener('hashchange', renderRoute);

// Illustrative top-down shot. The ball inherits sideways velocity from the chassis.
function showAim() {
  const speed = Number(find('#speed').value);
  const correction = find('#compensate').checked;
  const travel = .5 * speed;
  const offset = correction ? -travel : 0;
  const direction = x => x > 0 ? 'right' : 'left';
  const aimX = 240 + offset * 5;
  const endX = aimX + travel * 5;
  find('#speed-value').textContent = speed ? Math.abs(speed) + ' in/s ' + direction(speed) : 'Stopped';
  find('#aim-line').setAttribute('x2', aimX);
  find('#shot-line').setAttribute('x2', endX);
  find('#target-pip').setAttribute('cx', aimX);
  find('#shot-pip').setAttribute('cx', endX);
  find('#turret').setAttribute('transform','rotate(' + Math.atan2(aimX - 240,154) * 180/Math.PI + ')');
  find('#aim-note').textContent = !speed ? 'At rest, we can aim at the center.' : correction ?
    'Aim ' + Math.abs(offset) + ' inches ' + direction(offset) + ' of center. The robot’s motion carries the ball back to the middle.' :
    'Aiming at the center, the ball lands ' + Math.abs(travel) + ' inches to the ' + direction(travel) + '.';
}
find('#speed').oninput = showAim;
find('#compensate').onchange = showAim;
showAim();

// Three controlled runs on one chart. Each view uses a shared scale for its three bars.
const passages = [
  [[50,36,38],'Planning the fingertips together cut total collision time from 2.67 to 1.02 seconds.'],
  [[6,0,0],'All six misses in these three seconds disappeared with the paired planner.'],
  [[5,5,0],'The fingertip change alone left all five misses here. Guiding hand orientation cleared them.']
];
function showPassage(index) {
  const [counts,note] = passages[index];
  list('.pills button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i === index)));
  list('.bars > div').forEach((bar,i)=>{
    bar.querySelector('strong').textContent = counts[i];
    bar.querySelector('i').style.width = (100 * counts[i] / Math.max(...counts)) + '%';
  });
  find('#result-note').textContent = note;
}
list('.pills button').forEach(b => b.onclick = () => showPassage(Number(b.dataset.portion)));
showPassage(0);

const choices = list('.answers button');
choices.forEach((button,index) => button.onclick = () => {
  choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  find('#solution').textContent = [
    'Look at mira and tora. Both words end in ra, and both describe moons. Try again.',
    'Yes! Mi means blue and ki means stars. The color comes first.',
    'Tora and toki are both gold, so to marks gold. Try a different start.'
  ][index];
});
const digits = [
  '01110 10001 10001 10001 01110','00100 01100 00100 00100 01110',
  '11110 00001 01110 10000 11111','11110 00001 01110 00001 11110',
  '10010 10010 11111 00010 00010','11111 10000 11110 00001 11110',
  '01110 10000 11110 10001 01110','11111 00010 00100 01000 01000',
  '01110 10001 01110 10001 01110','01110 10001 01111 00001 01110'
];
function display(digit) {
  const pattern = digits[digit] || '01010 11111 11111 01110 00100';
  const lights = Array.from(pattern.replaceAll(' ',''), bit => {
    const led = document.createElement('i');
    if (bit === '1') led.className = 'lit';
    return led;
  });
  find('#display').replaceChildren(...lights);
  find('#display').setAttribute('aria-label','LED display showing ' + (digit ?? 'a heart'));
}
find('#send').onclick = () => {
  const digit = find('#digit').value;
  display(digit);
  find('#sent').textContent = 'The board now shows ' + digit + '.';
};
display();
renderRoute();
