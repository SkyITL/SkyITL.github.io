'use strict';
// Use the visible results table as the data source. The full table also works without JS.
const controls = document.querySelector('.switch');
const buttons = [...controls.children];
const readings = document.querySelector('#readings');
const rows = document.querySelectorAll('#horizons tbody tr');

function compare(index) {
  const [time, v0, v1, r0, r1] = [...rows[index].cells].map(cell => parseFloat(cell.textContent));
  buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === index)));
  const scales = [Math.max(v0,v1),Math.max(r0,r1)];
  readings.querySelectorAll('.line').forEach((line,i) => {
    const value = [v0,v1,r0,r1][i];
    line.querySelector('b').textContent = value.toFixed(2);
    line.querySelector('i').style.setProperty('--w', (100 * value / scales[Math.floor(i/2)]) + '%');
  });
  const reduction = Math.round(100 * (1 - v1/v0));
  const increase = Math.round(100 * (r1/r0 - 1));
  readings.querySelector('p').textContent = 'At ' + time + ' ms, velocity error fell ' + reduction + '% and simulated range error rose ' + increase + '%.';
}
buttons.forEach((button,i) => button.addEventListener('click', () => compare(i)));
compare(3);
controls.hidden = false;
