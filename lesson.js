'use strict';
const find = selector => document.querySelector(selector);
const list = selector => [...document.querySelectorAll(selector)];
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
