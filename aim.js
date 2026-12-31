'use strict';
const find = selector => document.querySelector(selector);
const list = selector => [...document.querySelectorAll(selector)];
// Illustrative top-down shot. The ball inherits sideways velocity from the chassis.
let frame, timer;
function resetShot(){
 cancelAnimationFrame(frame);
 clearTimeout(timer);
 find('#chassis').removeAttribute('transform');
 find('#ball').setAttribute('visibility','hidden');
}
function showAim() {
  resetShot();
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


find('.fire').onclick=()=>{
 resetShot();
 const end=Number(find('#shot-pip').getAttribute('cx'));
 const travel=Number(find('#speed').value)*2.5;
 const start=performance.now();
 function draw(now){
   const t=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,Math.max(0,(now-start)/500));
   find('#ball').setAttribute('visibility','visible');
   find('#ball').setAttribute('cx',240+t*(end-240));
   find('#ball').setAttribute('cy',184-151*t);
   find('#chassis').setAttribute('transform','translate('+travel*t+' 0)');
   if(t<1)frame=requestAnimationFrame(draw);
   else timer=setTimeout(resetShot,650);
 }
 frame=requestAnimationFrame(draw);
};
