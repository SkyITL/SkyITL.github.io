'use strict';
const find = selector => document.querySelector(selector);
const list = selector => [...document.querySelectorAll(selector)];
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
showPassage(2);

