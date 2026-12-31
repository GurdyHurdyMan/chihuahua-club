const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

// menu
const menu = $('#menu'), opener = $('#menu-button');
opener.addEventListener('click', () => { menu.showModal(); opener.setAttribute('aria-expanded', 'true'); });
menu.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
$('#menu-close').addEventListener('click', () => menu.close());
$$('#menu nav a').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  const target = $(a.hash);
  menu.close();
  history.pushState(null, '', a.hash);
  target.focus({ preventScroll: true });
  target.scrollIntoView();
}));

// wall: each item spans as many 8px rows as it is tall (desktop grid only)
const grid = $('#wall-grid');
const sizer = new ResizeObserver((entries) => entries.forEach(({ target }) => {
  target.style.gridRowEnd = `span ${Math.ceil((target.offsetHeight + 28) / 8)}`;
}));
grid.classList.add('measured');
$$('.wall-item').forEach((item) => sizer.observe(item));

let shuffles = 0;
$('#shuffle').addEventListener('click', () => {
  // try many random orders and keep the shortest (best packed); the first card always changes, so the move is visible
  const before = [...grid.children];
  let best, height = Infinity;
  for (let tries = 0; tries < 60; tries++) {
    const items = [...before];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    if (items[0] === before[0]) continue;
    grid.append(...items);
    if (grid.offsetHeight < height) [best, height] = [items, grid.offsetHeight];
  }
  grid.append(...best);
  grid.classList.remove('wobble');
  void grid.offsetWidth; // restart the animation
  grid.classList.add('wobble');
  $('#shuffle-status').textContent = `Wall shuffled (${++shuffles}). Same faces, new order.`;
});

// specimen
const PRICES = { Pink: ['218', '£2.18'], Black: ['221', '£2.21'], Brown: ['224', '£2.24'], White: ['228', '£2.28'] };
const specimens = {
  Pink: ['pink', 'Pink plush chihuahua with a white mohawk, white ear tufts and dangling tongue, on a white background', 'Factory default. Arrives already surprised.'],
  White: ['white', 'Very pale blue-white plush chihuahua on a white clip, held over a road by a hand with long yellow nails', 'Looks faintly blue out of doors. We have not asked why.'],
  Brown: ['brown', 'Brown plush chihuahua with yellow hand-sign hands and a pale tongue, dangling from a hand in front of a slatted blind', 'Comes with strong opinions, signed in yellow.'],
  Black: ['black', 'Dark grey plush chihuahua with big white eyes on a black clip, resting on an open hand over a road', 'Listed as black. Photographs as thundercloud.'],
};
const swatches = $$('.swatch');
swatches.forEach((button) => button.addEventListener('click', () => {
  const colour = button.dataset.colour, [file, alt, caption] = specimens[colour];
  swatches.forEach((s) => s.setAttribute('aria-pressed', s === button));
  Object.assign($('#specimen-photo'), { src: `img/${file}.jpg`, alt });
  $('#specimen-colour').textContent = colour;
  $('#specimen-caption').textContent = caption;
  $('#specimen-price').textContent = PRICES[colour][1] + ' incl. VAT';
}));

// certificate
const form = $('#cert-form'), cert = $('#certificate');
function update() {
  const name = $('#cert-name-input').value.trim() || 'Kevin';
  const serial = name.toUpperCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'KEVIN';
  $('#cert-name').textContent = name;
  const colour = form.elements['cert-colour'].value;
  $('#cert-colour').textContent = colour;
  $('#cert-price').textContent = PRICES[colour][1];
  $('#cert-num').textContent = PRICES[colour][0];
  $('#cert-serial').textContent = serial;
  cert.classList.remove('is-stamped');
  $('#stamp-status').textContent = '';
}
form.addEventListener('input', update);
form.addEventListener('submit', (e) => e.preventDefault());
$('#stamp').addEventListener('click', () => {
  cert.classList.remove('is-stamped');
  void cert.offsetWidth;
  cert.classList.add('is-stamped');
  $('#stamp-status').textContent = 'Certificate stamped: approved, by nobody official.';
  cert.scrollIntoView({ block: 'nearest' });
});
update(); // browsers may restore form values on reload
