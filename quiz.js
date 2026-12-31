'use strict';
const find = selector => document.querySelector(selector);
const list = selector => [...document.querySelectorAll(selector)];
const choices = list('.answers button');
choices.forEach((button,index) => button.onclick = () => {
  choices.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  find('#solution').textContent = [
    'Look at mira and tora. Both words end in ra, and both describe moons. Try again.',
    'Yes! Mi means blue and ki means stars. The color comes first.',
    'Tora and toki are both gold, so to marks gold. Try a different start.'
  ][index];
});
