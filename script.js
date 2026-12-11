const card = document.querySelector('.card');
const challenge = document.querySelector('.challenge');
const success = document.querySelector('.success');
const status = document.querySelector('#status');
const digits = [...document.querySelectorAll('.digits input')];
const DEMO_CODE = '4827';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const tumble = [[96, -126], [34, -92], [-34, 91], [-96, 128]];

function updateOrbit() {
  const filled = digits.filter(input => input.value).length;
  card.style.setProperty('--charge', (filled * 90) + 'deg');
}
let locked = false;

function checkCode() {
  if (locked || !digits.every(input => input.value)) return;
  if (digits.map(input => input.value).join('') !== DEMO_CODE) {
    status.textContent = 'Try the demo code: 4827.';
    digits[0].focus();
    digits[0].select();
    return;
  }

  locked = true;
  document.activeElement.blur();
  digits.forEach((input, index) => {
    input.style.setProperty('--drift', tumble[index][0] + 'px');
    input.style.setProperty('--spin', tumble[index][1] + 'deg');
    input.style.setProperty('--delay', (index * 45) + 'ms');
    input.readOnly = true;
  });
  challenge.inert = true;
  card.classList.add('falling');
  setTimeout(() => {
    challenge.hidden = true;
    success.hidden = false;
    success.querySelector('h2').focus();
  }, reducedMotion.matches ? 0 : 795);
}

function fillFrom(index, text) {
  const numbers = text.replace(/[^0-9]/g, '');
  if (!numbers || locked) return;
  status.textContent = '';
  const start = numbers.length >= digits.length ? 0 : index;
  const slots = digits.slice(start, start + numbers.length);
  slots.forEach((input, offset) => { input.value = numbers[offset]; });
  updateOrbit();
  const next = digits[Math.min(start + slots.length, digits.length - 1)];
  next.focus();
  next.select();
  checkCode();
}

digits.forEach((input, index) => {
  input.addEventListener('focus', () => input.select());
  input.addEventListener('input', () => {
    const text = input.value;
    input.value = '';
    updateOrbit();
    fillFrom(index, text);
  });
  input.addEventListener('paste', event => {
    event.preventDefault();
    fillFrom(index, event.clipboardData.getData('text'));
  });
  input.addEventListener('keydown', event => {
    const back = event.key === 'Backspace' && !input.value;
    const direction = event.key === 'ArrowLeft' || back ? -1 : event.key === 'ArrowRight' ? 1 : 0;
    if (direction && digits[index + direction]) {
      event.preventDefault();
      const target = digits[index + direction];
      if (back) { target.value = ''; updateOrbit(); }
      target.focus();
    }
  });
});

function reset() {
  locked = false;
  status.textContent = '';
  card.classList.remove('falling');
  success.hidden = true;
  challenge.hidden = false;
  challenge.inert = false;
  digits.forEach(input => { input.value = ''; input.readOnly = false; });
  updateOrbit();
  digits[0].focus();
}

document.querySelector('#clear').addEventListener('click', reset);
document.querySelector('#replay').addEventListener('click', reset);
